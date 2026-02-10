package controllers

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/judge/manager"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/judge/types"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
	"github.com/gin-gonic/gin"
)

// 提交代码请求
type SubmitRequest struct {
	ProblemID  string `json:"problemId" binding:"required"`
	Language   string `json:"language"` // 编程题必填
	Code       string `json:"code"`     // 编程题必填
	ContestID  string `json:"contestId"`
	UserAnswer string `json:"userAnswer"` // 选择题/填空题必填
}

// CreateSubmission 处理代码提交（兼容编程题、选择题、填空题）
func CreateSubmission(c *gin.Context) {
	var req SubmitRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("Invalid submission request: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "参数错误",
			"data":    nil,
		})
		return
	}

	// 获取用户ID
	userID := c.GetUint("userID")

	// 检查题目类型
	var examQuestion models.ExamQuestion
	isExamQuestion := false
	if err := config.DB.Where("problem_id = ?", req.ProblemID).First(&examQuestion).Error; err == nil {
		isExamQuestion = true
		log.Printf("[Submission] Exam question detected - Type: %s, ProblemID: %s",
			examQuestion.QuestionType, req.ProblemID)
	}

	// 如果是选择题/填空题，使用专门的提交逻辑
	if isExamQuestion && (examQuestion.QuestionType == models.QuestionTypeChoice ||
		examQuestion.QuestionType == models.QuestionTypeBlank) {
		submitExamQuestionAnswer(c, req, userID, examQuestion)
		return
	}

	// 编程题的原有逻辑
	if req.Language == "" || req.Code == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "编程题必须提供language和code",
			"data":    nil,
		})
		return
	}

	log.Printf("[Submission] New programming submission - ProblemID: %s, Language: %s, CodeLength: %d",
		req.ProblemID, req.Language, len(req.Code))

	// 验证比赛权限 (Company Mode)
	if req.ContestID != "" {
		var contest models.Contest
		if err := config.DB.First(&contest, "id = ?", req.ContestID).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "比赛不存在"})
			return
		}

		// 检查时间
		now := time.Now()
		if now.Before(contest.StartTime) {
			c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "比赛尚未开始"})
			return
		}
		if now.After(contest.EndTime) {
			c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "比赛已结束"})
			return
		}

		// 检查权限 (私有比赛)
		if contest.Role != "public" {
			var cu models.ContestUser
			if err := config.DB.Where("contest_id = ? AND user_id = ?", req.ContestID, userID).First(&cu).Error; err != nil {
				c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "无权提交到此比赛"})
				return
			}
			// 管理员可以绕过已交卷限制
			userRole := c.GetString("role")
			if cu.Status == "submitted" && userRole != "admin" {
				c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "已交卷，无法提交"})
				return
			}
			// 检查个人考试时长限制
			// 如果设置了Duration，且用户已开始考试
			if contest.Duration > 0 && cu.FirstLoginTime != nil {
				deadline := cu.FirstLoginTime.Add(time.Duration(contest.Duration) * time.Minute)
				// 容忍30秒网络延迟
				if now.After(deadline.Add(30 * time.Second)) {
					c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "考试时间已耗尽"})
					return
				}
			}
		}
	}

	// 检查题目是否存在
	var problem models.Problem
	if err := config.DB.First(&problem, "id = ?", req.ProblemID).Error; err != nil {
		log.Printf("[Submission] Problem not found: %s", req.ProblemID)
		c.JSON(http.StatusNotFound, gin.H{
			"code":    404,
			"message": "题目不存在",
			"data":    nil,
		})
		return
	}

	// 打印题目信息
	log.Printf("\033[31m[Submit] Problem limits from database - Problem: %s, Time: %d ms, Memory: %d MB\033[0m",
		problem.ID, problem.TimeLimit, problem.MemoryLimit)

	// 检查语言是否持
	if !isLanguageSupported(req.Language, problem.Languages) {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "不支持的编程语言",
			"data":    nil,
		})
		return
	}

	// 添加数据库连接检查
	if err := config.DB.Raw("SELECT 1").Error; err != nil {
		log.Printf("[Submission] Database connection error: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "数据库连接错误",
			"data":    nil,
		})
		return
	}

	// 创建提交记录
	submission := models.Submission{
		UserID:     userID,
		ProblemID:  req.ProblemID,
		ContestID:  req.ContestID,
		Language:   req.Language,
		Code:       req.Code,
		Status:     types.StatusPending,
		SubmitTime: time.Now(),
	}

	// 保存提交记录
	if err := config.DB.Create(&submission).Error; err != nil {
		log.Printf("[Submission] Failed to save submission: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "创建提交记录失败",
			"data":    nil,
		})
		return
	}

	log.Printf("[Submission] Successfully saved submission with ID: %d", submission.ID)

	// 创建评测任务
	task := &types.JudgeTask{
		ID:          submission.ID,
		ProblemID:   req.ProblemID,
		Language:    req.Language,
		Code:        req.Code,
		UserID:      userID,
		TimeLimit:   problem.TimeLimit,
		MemoryLimit: problem.MemoryLimit,
		UseSPJ:      problem.UseSPJ,
	}

	// 打印任务信息
	log.Printf("\033[31m[Submit] Created judge task - ID: %d, Time: %d ms, Memory: %d MB\033[0m",
		task.ID, task.TimeLimit, task.MemoryLimit)

	// 发送到评测队列
	if err := manager.SendToJudgeQueue(task); err != nil {
		// 更新提交状态为系统错误
		config.DB.Model(&submission).Update("status", types.StatusSystemError)

		log.Printf("[Submission] Failed to send task to judge queue: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "提交失败",
			"data":    nil,
		})
		return
	}

	log.Printf("[Submission] Successfully sent task to judge queue")

	// 等待评测完成（简单方案：轮询数据库）
	maxAttempts := 60 // 最多等待60秒
	for attempts := 0; attempts < maxAttempts; attempts++ {
		// 每次等待1秒
		time.Sleep(1 * time.Second)

		// 重新查询提交记录状态
		var currentSubmission models.Submission
		if err := config.DB.First(&currentSubmission, submission.ID).Error; err != nil {
			log.Printf("[Submission] Failed to query submission status: %v", err)
			continue
		}

		// 如果评测完成（状态不是Pending或Compiling或Running）
		if currentSubmission.Status != types.StatusPending &&
			currentSubmission.Status != types.StatusCompiling &&
			currentSubmission.Status != types.StatusRunning {
			log.Printf("[Submission] Judge completed with status: %s", currentSubmission.Status)

			// 构造完整的返回数据（包含测试用例详情）
			response := gin.H{
				"id":           currentSubmission.ID,
				"status":       currentSubmission.Status,
				"timeUsed":     currentSubmission.TimeUsed,
				"memoryUsed":   currentSubmission.MemoryUsed,
				"errorInfo":    currentSubmission.ErrorInfo,
				"testcases":    []gin.H{},
				"compileError": "",
			}

			// 解析测试用例结果
			if currentSubmission.TestCaseResults != "" {
				var results []types.TestCaseResult
				if err := json.Unmarshal([]byte(currentSubmission.TestCaseResults), &results); err == nil {
					testcases := make([]gin.H, len(results))
					for i, tc := range results {
						testcases[i] = gin.H{
							"id":     i + 1,
							"status": tc.Status,
							"time":   tc.TimeUsed,
							"memory": tc.MemoryUsed,
						}
					}
					response["testcases"] = testcases
				}
			}

			// 如果有编译错误
			if currentSubmission.ErrorInfo != "" && currentSubmission.Status == types.StatusCompileError {
				response["compileError"] = currentSubmission.ErrorInfo
			}

			c.JSON(http.StatusOK, gin.H{
				"code":    200,
				"message": "提交成功",
				"data":    response,
			})
			return
		}
	}

	// 超时：评测未在60秒内完成
	log.Printf("[Submission] Judge timeout after 60 seconds")
	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "提交成功，评测中...",
		"data": gin.H{
			"id":     submission.ID,
			"status": types.StatusPending,
		},
	})
}

// 检查语言是否支持
func isLanguageSupported(lang, supportedLangs string) bool {
	langs := strings.Split(supportedLangs, ",")
	for _, l := range langs {
		if l == lang {
			return true
		}
	}
	return false
}

// 辅助函数：获取分页参数
func getPaginationParams(c *gin.Context) (page int, pageSize int) {
	page, _ = strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ = strconv.Atoi(c.DefaultQuery("pageSize", "20"))

	// 确保页码和每页数量在合理范围内
	if page < 1 {
		page = 1
	}
	if pageSize < 1 {
		pageSize = 20
	}
	if pageSize > 100 {
		pageSize = 100
	}

	return
}

// GetSubmissions 获取提交列表
func GetSubmissions(c *gin.Context) {
	// 只从查询参数获取所有筛选条件
	problemId := c.Query("problemId")
	problemIndex := c.Query("problemIndex") // 新增：比赛内题目序号(1,2,3...)
	username := c.Query("username")
	contestId := c.Query("contestId")
	status := c.Query("status")

	// 如果指定了 contestId 和 problemIndex，将序号转换为原始题目ID
	if contestId != "" && problemIndex != "" {
		var contest models.Contest
		if err := config.DB.Select("problems").First(&contest, "id = ?", contestId).Error; err == nil {
			problemList := strings.Split(contest.Problems, ",")
			index, err := strconv.Atoi(problemIndex)
			if err == nil && index > 0 && index <= len(problemList) {
				// 1-based索引转0-based，并trim空格
				problemId = strings.TrimSpace(problemList[index-1])
			}
		}
	}

	// 构建查询
	query := config.DB.Model(&models.Submission{}).
		Select("submissions.*, problems.title as problem_title, users.username, users.avatar").
		Joins("LEFT JOIN problems ON submissions.problem_id = problems.id").
		Joins("LEFT JOIN users ON submissions.user_id = users.id")

	// 添加所有筛选条件
	if problemId != "" {
		query = query.Where("submissions.problem_id = ?", problemId)
	}
	if username != "" {
		query = query.Where("users.username = ?", username)
	}
	if contestId != "" {
		query = query.Where("submissions.contest_id = ?", contestId)
	}
	if status != "" {
		query = query.Where("submissions.status = ?", status)
	}

	// 获取提交列表 - 限制最新5000条记录
	var submissions []struct {
		models.Submission
		ProblemTitle string `json:"problemTitle"`
		Username     string `json:"username"`
		Avatar       string `json:"userAvatar"`
		DisplayID    string `json:"displayId"` // 新增显示ID
	}

	if err := query.Order("submissions.created_at DESC").
		Limit(5000).
		Find(&submissions).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "获取提交记录失败",
			"data":    nil,
		})
		return
	}

	// 收集所有唯一的比赛ID，用于批量查询并建立映射
	contestIDSet := make(map[string]bool)
	for _, sub := range submissions {
		if sub.ContestID != "" {
			contestIDSet[sub.ContestID] = true
		}
	}

	// 批量查询所有相关比赛的题目列表，建立映射缓存
	contestProblemMaps := make(map[string]map[string]string) // contestID -> (problemID -> displayIndex)
	if len(contestIDSet) > 0 {
		contestIDs := make([]string, 0, len(contestIDSet))
		for cid := range contestIDSet {
			contestIDs = append(contestIDs, cid)
		}

		var contests []models.Contest
		if err := config.DB.Select("id, problems").Where("id IN ?", contestIDs).Find(&contests).Error; err == nil {
			for _, contest := range contests {
				problemList := strings.Split(contest.Problems, ",")
				problemMap := make(map[string]string)
				for i, pid := range problemList {
					trimmedPid := strings.TrimSpace(pid)
					if trimmedPid != "" {
						problemMap[trimmedPid] = strconv.Itoa(i + 1) // 1-based索引
					}
				}
				contestProblemMaps[contest.ID] = problemMap
			}
		}
	}

	// 为每条提交记录设置 DisplayID
	for i := range submissions {
		if submissions[i].ContestID != "" {
			// 有比赛ID的提交，尝试映射为序号
			if problemMap, exists := contestProblemMaps[submissions[i].ContestID]; exists {
				if idx, ok := problemMap[submissions[i].ProblemID]; ok {
					submissions[i].DisplayID = idx
				} else {
					// 题目不在比赛列表中（可能已被移除），显示原始ID
					submissions[i].DisplayID = "#" + submissions[i].ProblemID
				}
			} else {
				// 比赛不存在，显示原始ID
				submissions[i].DisplayID = "#" + submissions[i].ProblemID
			}
		} else {
			// 非比赛提交，显示原始ID
			submissions[i].DisplayID = "#" + submissions[i].ProblemID
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "获取成功",
		"data": gin.H{
			"submissions": submissions,
			"total":       len(submissions),
		},
	})
}

// GetSubmissionDetail 获取提交详情
func GetSubmissionDetail(c *gin.Context) {
	var submission struct {
		models.Submission
		Username     string `json:"username"`
		UserAvatar   string `json:"userAvatar"`
		ProblemTitle string `json:"problemTitle"`
	}

	// 获取用户信息
	role, exists := c.Get("role")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"code":    401,
			"message": "未登录",
		})
		return
	}

	var userID uint
	if id, exists := c.Get("userID"); exists {
		userID = id.(uint)
	}

	// 先查询提交记录
	if err := config.DB.Model(&models.Submission{}).
		Select("submissions.*, users.username, users.avatar as user_avatar, problems.title as problem_title").
		Joins("LEFT JOIN users ON submissions.user_id = users.id").
		Joins("LEFT JOIN problems ON submissions.problem_id = problems.id").
		Where("submissions.id = ?", c.Param("ID")).
		First(&submission).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"code":    404,
			"message": "提交记录不存在",
		})
		return
	}

	// 查询题目信息以获取role
	var problem models.Problem
	if err := config.DB.First(&problem, "id = ?", submission.ProblemID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"code":    404,
			"message": "提交记录不存在",
		})
		return
	}

	// 权限检查：
	// 1. 管理员可以看所有提交
	// 2. 用户只能看自己的提交
	// 3. 如果题目是管理员题目，非管理员用户只能看自己的提交
	if role != "admin" {
		if problem.Role == "admin" && submission.UserID != userID {
			c.JSON(http.StatusNotFound, gin.H{
				"code":    404,
				"message": "提交记录不存在",
			})
			return
		}
	}

	// 构造返回数据
	response := gin.H{
		"id":           submission.ID,
		"userId":       submission.UserID,
		"username":     submission.Username,
		"userAvatar":   submission.UserAvatar,
		"problemId":    submission.ProblemID,
		"problemTitle": submission.ProblemTitle,
		"language":     submission.Language,
		"code":         submission.Code,
		"status":       submission.Status,
		"timeUsed":     submission.TimeUsed,
		"memoryUsed":   submission.MemoryUsed,
		"errorInfo":    submission.ErrorInfo,
		"submitTime":   submission.SubmitTime,
		"judgeTime":    submission.JudgeTime,
		"testcases":    []gin.H{}, // 前端期望的字段名
		"compileError": "",        // 编译错误
	}

	// 解析详细的测试点结果
	if submission.TestCaseResults != "" {
		var results []types.TestCaseResult
		if err := json.Unmarshal([]byte(submission.TestCaseResults), &results); err == nil {
			testcases := make([]gin.H, len(results))
			for i, tc := range results {
				testcases[i] = gin.H{
					"id":     i + 1,
					"status": tc.Status,
					"time":   tc.TimeUsed,
					"memory": tc.MemoryUsed,
					"error":  tc.ErrorInfo,
				}
			}
			response["testcases"] = testcases
		}
	} else if len(submission.TestcasesStatus) > 0 {
		// 兼容旧版测试点状态
		testcases := make([]gin.H, len(submission.TestcasesStatus))
		for i, status := range submission.TestcasesStatus {
			tc := gin.H{
				"id":     i + 1,
				"status": status,
				"time":   0,
				"memory": 0,
				"error":  nil,
			}
			if i < len(submission.TestcasesInfo) {
				tc["error"] = submission.TestcasesInfo[i]
			}
			testcases[i] = tc
		}
		response["testcases"] = testcases
	}

	// 如果有编译错误，设置compileError字段
	if submission.Status == types.StatusCompileError && submission.ErrorInfo != "" {
		response["compileError"] = submission.ErrorInfo
	}

	c.JSON(http.StatusOK, gin.H{
		"code": 200,
		"data": response,
	})
}

// submitExamQuestionAnswer 处理选择题/填空题的提交
func submitExamQuestionAnswer(c *gin.Context, req SubmitRequest, userID uint, examQuestion models.ExamQuestion) {
	if req.UserAnswer == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "选择题/填空题必须提供userAnswer",
			"data":    nil,
		})
		return
	}

	log.Printf("[Submission] Exam answer submission - ProblemID: %s, Answer: %s",
		req.ProblemID, req.UserAnswer)

	// 验证比赛权限（如果有）
	var contestID uint
	if req.ContestID != "" {
		var contest models.Contest
		if err := config.DB.First(&contest, "id = ?", req.ContestID).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "考试不存在"})
			return
		}
		// Contest.ID是string类型，需要转换为uint
		contestIDVal, err := strconv.ParseUint(contest.ID, 10, 64)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "考试ID格式错误"})
			return
		}
		contestID = uint(contestIDVal)

		// 检查时间
		now := time.Now()
		if now.Before(contest.StartTime) {
			c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "考试尚未开始"})
			return
		}
		if now.After(contest.EndTime) {
			c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "考试已结束"})
			return
		}

		// 检查权限（私有考试）
		if contest.Role != "public" {
			var cu models.ContestUser
			if err := config.DB.Where("contest_id = ? AND user_id = ?", req.ContestID, userID).First(&cu).Error; err != nil {
				c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "无权提交到此考试"})
				return
			}
			// 管理员可以绕过已交卷限制
			userRole := c.GetString("role")
			if cu.Status == "submitted" && userRole != "admin" {
				c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "已交卷，无法提交"})
				return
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
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "保存答案失败",
				"data":    nil,
			})
			return
		}
	} else {
		// 创建新答案记录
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
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "保存答案失败",
				"data":    nil,
			})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "答案已提交",
		"data": gin.H{
			"problemId":    req.ProblemID,
			"submitTime":   submitTime,
			"questionType": examQuestion.QuestionType,
		},
	})
}
