package controllers

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"time"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/utils"
	"github.com/gin-gonic/gin"
)

// CreateExamQuestionRequest 创建考试题目请求（统一接口）
type CreateExamQuestionRequest struct {
	Title        string `json:"title" binding:"required"`
	Content      string `json:"content"`      // 题目描述（支持Markdown）
	QuestionType string `json:"questionType"` // CHOICE, BLANK, PROGRAM
	Score        int    `json:"score"`        // 分值

	// 选择题相关字段
	ChoiceType    string            `json:"choiceType"`    // SINGLE 或 MULTIPLE
	Options       map[string]string `json:"options"`       // {"A": "选项A", "B": "选项B"}
	CorrectAnswer string            `json:"correctAnswer"` // 单选: "A", 多选: "A,B,C"

	// 填空题相关字段
	CorrectAnswers []string `json:"correctAnswers"` // 正确答案数组
	CaseSensitive  bool     `json:"caseSensitive"`  // 是否区分大小写
	BlankCount     int      `json:"blankCount"`     // 空格数量

	// 编程题字段（继承原有的Problem字段）
	Languages   []string `json:"languages"`
	TimeLimit   int      `json:"timeLimit"`
	MemoryLimit int      `json:"memoryLimit"`
	UseSPJ      bool     `json:"useSPJ"`
	SPJCode     string   `json:"spjCode"`
	Role        string   `json:"role"`
}

// SubmitExamAnswerRequest 提交答案请求（统一接口）
type SubmitExamAnswerRequest struct {
	ProblemID  string `json:"problemId" binding:"required"`
	ContestID  string `json:"contestId"`
	UserAnswer string `json:"userAnswer" binding:"required"` // 选择题/填空题的答案

	// 为了兼容编程题，保留这些字段
	Language string `json:"language"`
	Code     string `json:"code"`
}

// ExamAnswerResponse 答题响应
type ExamAnswerResponse struct {
	ProblemID     string `json:"problemId"`
	QuestionType  string `json:"questionType"`
	IsCorrect     *bool  `json:"isCorrect,omitempty"` // 考试进行中不返回
	Score         *int   `json:"score,omitempty"`     // 考试进行中不返回
	UserAnswer    string `json:"userAnswer"`
	CorrectAnswer string `json:"correctAnswer,omitempty"` // 考试结束后返回
	SubmitTime    int64  `json:"submitTime"`
}

// CreateExamQuestion 创建考试题目（选择题/填空题）
func CreateExamQuestion(c *gin.Context) {
	var req CreateExamQuestionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误: " + err.Error()})
		return
	}

	// 验证题目类型
	if req.QuestionType != models.QuestionTypeChoice && req.QuestionType != models.QuestionTypeBlank {
		c.JSON(http.StatusBadRequest, gin.H{"error": "题目类型必须是CHOICE或BLANK"})
		return
	}

	// 生成题目ID
	problemID, err := generateProblemID()
	if err != nil {
		log.Printf("Error generating problem ID: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": fmt.Sprintf("生成题目ID失败: %v", err)})
		return
	}

	// 创建Problem记录
	problem := models.Problem{
		ID:           problemID,
		Title:        req.Title,
		QuestionType: req.QuestionType, // 设置题目类型（CHOICE 或 BLANK）
	}

	if err := config.DB.Create(&problem).Error; err != nil {
		log.Printf("Error creating problem: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": fmt.Sprintf("创建题目失败: %v", err)})
		return
	}

	// 创建ExamQuestion记录
	examQuestion := models.ExamQuestion{
		ProblemID:    problemID,
		QuestionType: req.QuestionType,
	}

	// 根据题型设置详情
	if req.QuestionType == models.QuestionTypeChoice {
		if req.ChoiceType == "" || req.Options == nil || req.CorrectAnswer == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "选择题必须提供choiceType、options和correctAnswer"})
			return
		}
		examQuestion.ChoiceDetail = &models.ChoiceDetail{
			ChoiceType:    req.ChoiceType,
			Options:       req.Options,
			CorrectAnswer: req.CorrectAnswer,
		}
	} else if req.QuestionType == models.QuestionTypeBlank {
		if len(req.CorrectAnswers) == 0 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "填空题必须提供correctAnswers"})
			return
		}
		blankCount := req.BlankCount
		if blankCount == 0 {
			blankCount = 1
		}
		examQuestion.BlankDetail = &models.BlankDetail{
			CorrectAnswers: req.CorrectAnswers,
			CaseSensitive:  req.CaseSensitive,
			BlankCount:     blankCount,
		}
	}

	if err := config.DB.Create(&examQuestion).Error; err != nil {
		log.Printf("Error creating exam question: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": fmt.Sprintf("创建考试题目失败: %v", err)})
		return
	}

	// 创建题目内容文件
	problemData := map[string]interface{}{
		"id":           problemID,
		"title":        req.Title,
		"content":      req.Content,
		"questionType": req.QuestionType,
		"score":        req.Score,
	}

	if req.QuestionType == models.QuestionTypeChoice {
		problemData["choiceType"] = req.ChoiceType
		problemData["options"] = req.Options
		problemData["correctAnswer"] = req.CorrectAnswer
	} else if req.QuestionType == models.QuestionTypeBlank {
		problemData["correctAnswers"] = req.CorrectAnswers
		problemData["caseSensitive"] = req.CaseSensitive
		problemData["blankCount"] = req.BlankCount
	}

	// 保存到文件
	problemDir := filepath.Join("data", "problems", problemID)
	os.MkdirAll(problemDir, 0755)

	problemFile := filepath.Join(problemDir, "problem.json")
	data, _ := json.MarshalIndent(problemData, "", "  ")
	if err := os.WriteFile(problemFile, data, 0644); err != nil {
		log.Printf("Failed to save problem file: %v", err)
	}

	c.JSON(http.StatusOK, gin.H{
		"message":   "题目创建成功",
		"problemId": problemID,
	})
}

// SubmitExamAnswer 提交考试答案（选择题/填空题）
func SubmitExamAnswer(c *gin.Context) {
	var req SubmitExamAnswerRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误: " + err.Error()})
		return
	}

	userID := c.GetUint("userID")

	// 检查题目类型
	var examQuestion models.ExamQuestion
	if err := config.DB.Where("problem_id = ?", req.ProblemID).First(&examQuestion).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "题目不存在"})
		return
	}

	// 获取考试ID
	var contestID uint
	if req.ContestID != "" {
		var contest models.Contest
		if err := config.DB.Where("id = ?", req.ContestID).First(&contest).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "考试不存在"})
			return
		}
		// Contest.ID是string类型，需要转换为uint
		var err error
		contestIDVal, err := strconv.ParseUint(contest.ID, 10, 64)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "考试ID格式错误"})
			return
		}
		contestID = uint(contestIDVal)

		// 检查考试是否在进行中
		now := time.Now()
		if now.Before(contest.StartTime) {
			c.JSON(http.StatusForbidden, gin.H{"error": "考试尚未开始"})
			return
		}
		if now.After(contest.EndTime) {
			c.JSON(http.StatusForbidden, gin.H{"error": "考试已结束"})
			return
		}

		// 检查是否已交卷（管理员除外）
		userRole := c.GetString("role")
		if contest.Role != "public" && userRole != "admin" {
			var cu models.ContestUser
			if err := config.DB.Where("contest_id = ? AND user_id = ?", contest.ID, userID).First(&cu).Error; err == nil {
				if cu.Status == "submitted" {
					c.JSON(http.StatusForbidden, gin.H{"error": "已交卷，无法提交答案"})
					return
				}
			}
		}
	}

	// 检查是否已经提交过
	var existingAnswer models.UserExamAnswer
	result := config.DB.Where("exam_id = ? AND user_id = ? AND problem_id = ?",
		contestID, userID, req.ProblemID).First(&existingAnswer)

	submitTime := time.Now().Unix()

	if result.Error == nil {
		// 更新已有答案
		existingAnswer.UserAnswer = req.UserAnswer
		existingAnswer.SubmitTime = submitTime
		if err := config.DB.Save(&existingAnswer).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "保存答案失败"})
			return
		}
	} else {
		// 创建新答案记录（考试进行中不判题）
		answer := models.UserExamAnswer{
			ExamID:     contestID,
			UserID:     userID,
			ProblemID:  req.ProblemID,
			UserAnswer: req.UserAnswer,
			IsCorrect:  nil, // 考试结束后才判定
			Score:      0,
			SubmitTime: submitTime,
		}

		if err := config.DB.Create(&answer).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "保存答案失败"})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"message":    "答案已提交",
		"problemId":  req.ProblemID,
		"submitTime": submitTime,
	})
}

// JudgeExamAnswers 判题（考试结束时调用）
func JudgeExamAnswers(c *gin.Context) {
	contestID := c.Param("contestId")
	userID := c.GetUint("userID")

	var contest models.Contest
	if err := config.DB.First(&contest, "id = ?", contestID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "考试不存在"})
		return
	}

	// 获取用户所有答案
	var answers []models.UserExamAnswer
	if err := config.DB.Where("exam_id = ? AND user_id = ?", contestID, userID).Find(&answers).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取答案失败"})
		return
	}

	judgeService := utils.NewExamJudgeService()
	totalScore := 0

	// 逐题判分
	for i := range answers {
		answer := &answers[i]

		var examQuestion models.ExamQuestion
		if err := config.DB.Where("problem_id = ?", answer.ProblemID).First(&examQuestion).Error; err != nil {
			continue
		}

		// 读取题目分数
		problemFile := filepath.Join("data", "problems", answer.ProblemID, "problem.json")
		var problemData struct {
			Score int `json:"score"`
		}
		if data, err := os.ReadFile(problemFile); err == nil {
			json.Unmarshal(data, &problemData)
		}

		var isCorrect bool
		score := 0

		if examQuestion.QuestionType == models.QuestionTypeChoice {
			fullCorrect, partialCorrect := judgeService.JudgeChoiceQuestion(answer.UserAnswer, examQuestion.ChoiceDetail)
			isCorrect = fullCorrect

			// 计算得分
			totalOptions := len(examQuestion.ChoiceDetail.CorrectAnswer)
			score = judgeService.CalculateScore(problemData.Score, fullCorrect, partialCorrect, totalOptions)
		} else if examQuestion.QuestionType == models.QuestionTypeBlank {
			isCorrect = judgeService.JudgeBlankQuestion(answer.UserAnswer, examQuestion.BlankDetail)
			if isCorrect {
				score = problemData.Score
			}
		}

		answer.IsCorrect = &isCorrect
		answer.Score = score
		totalScore += score

		config.DB.Save(answer)
	}

	c.JSON(http.StatusOK, gin.H{
		"message":    "判题完成",
		"totalScore": totalScore,
	})
}

// GetExamAnswers 获取考试答案（考试结束后返回正确答案）
func GetExamAnswers(c *gin.Context) {
	contestID := c.Param("contestId")
	userID := c.GetUint("userID")

	var contest models.Contest
	if err := config.DB.First(&contest, "id = ?", contestID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "考试不存在"})
		return
	}

	// 检查考试是否结束
	isFinished := time.Now().After(contest.EndTime)

	// 获取用户答案
	var answers []models.UserExamAnswer
	if err := config.DB.Where("exam_id = ? AND user_id = ?", contestID, userID).Find(&answers).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取答案失败"})
		return
	}

	var responses []ExamAnswerResponse
	for _, answer := range answers {
		var examQuestion models.ExamQuestion
		config.DB.Where("problem_id = ?", answer.ProblemID).First(&examQuestion)

		resp := ExamAnswerResponse{
			ProblemID:    answer.ProblemID,
			QuestionType: examQuestion.QuestionType,
			UserAnswer:   answer.UserAnswer,
			SubmitTime:   answer.SubmitTime,
		}

		// 只有考试结束后才返回正确答案和得分
		if isFinished {
			resp.IsCorrect = answer.IsCorrect
			resp.Score = &answer.Score

			if examQuestion.QuestionType == models.QuestionTypeChoice && examQuestion.ChoiceDetail != nil {
				resp.CorrectAnswer = examQuestion.ChoiceDetail.CorrectAnswer
			} else if examQuestion.QuestionType == models.QuestionTypeBlank && examQuestion.BlankDetail != nil {
				// 只返回第一个正确答案作为示例
				if len(examQuestion.BlankDetail.CorrectAnswers) > 0 {
					resp.CorrectAnswer = examQuestion.BlankDetail.CorrectAnswers[0]
				}
			}
		}

		responses = append(responses, resp)
	}

	c.JSON(http.StatusOK, gin.H{
		"answers":    responses,
		"isFinished": isFinished,
	})
}

// generateProblemID 生成题目ID（可复用现有逻辑）
func generateProblemID() (string, error) {
	var maxID string
	var newIDNum int

	// 查询最大题目ID（与 AddProblem 保持一致）
	if err := config.DB.Raw("SELECT MAX(id) FROM problems").Scan(&maxID).Error; err != nil || maxID == "" {
		// 如果没有题目，从10001开始
		newIDNum = 10001
	} else {
		// 将字符串ID转为数字，加1
		var parseErr error
		newIDNum, parseErr = strconv.Atoi(maxID)
		if parseErr != nil {
			return "", fmt.Errorf("解析题目ID失败: %v", parseErr)
		}
		newIDNum++
	}

	problemID := fmt.Sprintf("%05d", newIDNum)
	return problemID, nil
}
