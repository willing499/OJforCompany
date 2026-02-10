package controllers

import (
	"log"
	"net/http"
	"strconv"
	"time"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
	"github.com/gin-gonic/gin"
)

// BatchSubmitAnswersRequest 批量提交答案请求
type BatchSubmitAnswersRequest struct {
	Answers []struct {
		ProblemID  string `json:"problemId" binding:"required"`
		UserAnswer string `json:"userAnswer"`
	} `json:"answers" binding:"required"`
}

// BatchSubmitAnswers 批量提交考试答案
func BatchSubmitAnswers(c *gin.Context) {
	contestID := c.Param("id")
	userID := c.GetUint("userID")

	var req BatchSubmitAnswersRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "参数错误: " + err.Error(),
			"data":    nil,
		})
		return
	}

	// 检查考试是否存在
	var contest models.Contest
	if err := config.DB.First(&contest, "id = ?", contestID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"code":    404,
			"message": "考试不存在",
			"data":    nil,
		})
		return
	}

	// 转换contestID为uint
	contestIDUint, err := strconv.ParseUint(contestID, 10, 64)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "考试ID格式错误",
			"data":    nil,
		})
		return
	}

	// 检查权限（管理员除外）
	userRole := c.GetString("role")
	if contest.Role != "public" && userRole != "admin" {
		var cu models.ContestUser
		if err := config.DB.Where("contest_id = ? AND user_id = ?", contestID, userID).First(&cu).Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{
				"code":    403,
				"message": "未获得此考试授权",
				"data":    nil,
			})
			return
		}

		if cu.Status == "submitted" {
			c.JSON(http.StatusForbidden, gin.H{
				"code":    403,
				"message": "已交卷，无法提交答案",
				"data":    nil,
			})
			return
		}
	}

	// 批量保存答案
	successCount := 0
	submitTime := time.Now().Unix()

	for _, ans := range req.Answers {
		// 跳过空答案
		if ans.UserAnswer == "" {
			continue
		}

		// 检查是否为考试题目（选择题或填空题）
		var examQuestion models.ExamQuestion
		if err := config.DB.Where("problem_id = ?", ans.ProblemID).First(&examQuestion).Error; err != nil {
			log.Printf("[BatchSubmit] Problem %s is not exam question, skip", ans.ProblemID)
			continue
		}

		// 查找已有答案
		var existingAnswer models.UserExamAnswer
		result := config.DB.Where("exam_id = ? AND user_id = ? AND problem_id = ?",
			uint(contestIDUint), userID, ans.ProblemID).First(&existingAnswer)

		if result.Error == nil {
			// 更新已有答案
			existingAnswer.UserAnswer = ans.UserAnswer
			existingAnswer.SubmitTime = submitTime
			if err := config.DB.Save(&existingAnswer).Error; err != nil {
				log.Printf("[BatchSubmit] Failed to update answer for %s: %v", ans.ProblemID, err)
				continue
			}
		} else {
			// 创建新答案
			newAnswer := models.UserExamAnswer{
				ExamID:     uint(contestIDUint),
				UserID:     userID,
				ProblemID:  ans.ProblemID,
				UserAnswer: ans.UserAnswer,
				IsCorrect:  nil,
				Score:      0,
				SubmitTime: submitTime,
			}
			if err := config.DB.Create(&newAnswer).Error; err != nil {
				log.Printf("[BatchSubmit] Failed to create answer for %s: %v", ans.ProblemID, err)
				continue
			}
		}
		successCount++
	}

	log.Printf("[BatchSubmit] User %d submitted %d answers to contest %s", userID, successCount, contestID)

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "答案提交成功",
		"data": gin.H{
			"successCount": successCount,
			"totalCount":   len(req.Answers),
		},
	})
}

// GetContestResults 获取考试判题结果
func GetContestResults(c *gin.Context) {
	contestID := c.Param("id")
	userID := c.GetUint("userID")

	// 检查考试是否存在
	var contest models.Contest
	if err := config.DB.First(&contest, "id = ?", contestID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"code":    404,
			"message": "考试不存在",
			"data":    nil,
		})
		return
	}

	// 转换contestID
	contestIDUint, err := strconv.ParseUint(contestID, 10, 64)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "考试ID格式错误",
			"data":    nil,
		})
		return
	}

	// 检查是否有权限查看结果
	now := time.Now()
	canViewResults := false
	isFinished := false

	// 公开考试：考试结束后可查看
	if contest.Role == "public" {
		canViewResults = now.After(contest.EndTime)
		isFinished = canViewResults
	} else {
		// 私有考试：已交卷或考试结束后可查看
		var cu models.ContestUser
		if err := config.DB.Where("contest_id = ? AND user_id = ?", contestID, userID).First(&cu).Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{
				"code":    403,
				"message": "未获得此考试授权",
				"data":    nil,
			})
			return
		}

		isFinished = cu.Status == "submitted" || now.After(contest.EndTime)
		canViewResults = isFinished
	}

	// 获取用户答题记录
	var answers []models.UserExamAnswer
	if err := config.DB.Where("exam_id = ? AND user_id = ?", uint(contestIDUint), userID).
		Find(&answers).Error; err != nil {
		log.Printf("[GetResults] Failed to get answers: %v", err)
	}

	// 构建返回结果
	type AnswerResult struct {
		ProblemID     string  `json:"problemId"`
		QuestionType  string  `json:"questionType"`
		UserAnswer    string  `json:"userAnswer"`
		CorrectAnswer *string `json:"correctAnswer,omitempty"` // 仅考试结束后返回
		IsCorrect     *bool   `json:"isCorrect,omitempty"`     // 仅考试结束后返回
		Score         int     `json:"score"`
		SubmitTime    int64   `json:"submitTime"`
	}

	results := make([]AnswerResult, 0)
	totalScore := 0

	for _, ans := range answers {
		// 获取题目类型
		var examQuestion models.ExamQuestion
		if err := config.DB.Where("problem_id = ?", ans.ProblemID).First(&examQuestion).Error; err != nil {
			continue
		}

		result := AnswerResult{
			ProblemID:    ans.ProblemID,
			QuestionType: examQuestion.QuestionType,
			UserAnswer:   ans.UserAnswer,
			Score:        ans.Score,
			SubmitTime:   ans.SubmitTime,
		}

		// 如果已判题，返回正确答案和判题结果
		if canViewResults && ans.IsCorrect != nil {
			result.IsCorrect = ans.IsCorrect

			// 获取正确答案
			if examQuestion.QuestionType == models.QuestionTypeChoice && examQuestion.ChoiceDetail != nil {
				result.CorrectAnswer = &examQuestion.ChoiceDetail.CorrectAnswer
			} else if examQuestion.QuestionType == models.QuestionTypeBlank && examQuestion.BlankDetail != nil {
				// 填空题返回第一个正确答案作为示例
				if len(examQuestion.BlankDetail.CorrectAnswers) > 0 {
					correctAns := examQuestion.BlankDetail.CorrectAnswers[0]
					result.CorrectAnswer = &correctAns
				}
			}

			totalScore += ans.Score
		}

		results = append(results, result)
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "获取成功",
		"data": gin.H{
			"answers":    results,
			"totalScore": totalScore,
			"isFinished": isFinished,
		},
	})
}

// GetUserAnswers 获取用户在考试中的所有已保存答案（用于页面刷新恢复）
func GetUserAnswers(c *gin.Context) {
	contestID := c.Param("id")
	userID := c.GetUint("userID")

	// 转换contestID
	contestIDUint, err := strconv.ParseUint(contestID, 10, 64)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "考试ID格式错误",
			"data":    nil,
		})
		return
	}

	// 获取用户所有已保存的答案
	var answers []models.UserExamAnswer
	if err := config.DB.Where("exam_id = ? AND user_id = ?", uint(contestIDUint), userID).
		Find(&answers).Error; err != nil {
		log.Printf("[GetUserAnswers] Failed to get answers: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "获取答案失败",
			"data":    nil,
		})
		return
	}

	// 构建返回结果：map[problemId]userAnswer
	answersMap := make(map[string]string)
	for _, ans := range answers {
		answersMap[ans.ProblemID] = ans.UserAnswer
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "获取成功",
		"data":    answersMap,
	})
}
