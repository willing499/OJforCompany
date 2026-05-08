package controllers

import (
	"fmt"
	"log"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"

	"github.com/gin-gonic/gin"
)

// sortProblemsByDifficultyAndID 按类型、难度和ID排序题目列表
// 第一关键字：题目类型（CHOICE < BLANK < PROGRAM）
// 第二关键字：难度
// 第三关键字：题目ID
func sortProblemsByDifficultyAndID(problemIDs []string) ([]string, error) {
	if len(problemIDs) == 0 {
		return problemIDs, nil
	}

	// 获取题目详情
	var problems []models.Problem
	if err := config.DB.Where("id IN ?", problemIDs).Find(&problems).Error; err != nil {
		return nil, err
	}

	// 创建ID到Problem的映射
	problemMap := make(map[string]models.Problem)
	for _, p := range problems {
		problemMap[p.ID] = p
	}

	// 类型排序权重（CHOICE最小，PROGRAM最大）
	typeOrder := map[string]int{
		"CHOICE":  0,
		"BLANK":   1,
		"PROGRAM": 2,
	}

	// 排序
	sort.Slice(problemIDs, func(i, j int) bool {
		p1, ok1 := problemMap[problemIDs[i]]
		p2, ok2 := problemMap[problemIDs[j]]

		if !ok1 || !ok2 {
			return problemIDs[i] < problemIDs[j]
		}

		// 第一关键字：题目类型
		type1 := typeOrder[p1.QuestionType]
		type2 := typeOrder[p2.QuestionType]
		if type1 != type2 {
			return type1 < type2
		}

		// 第二关键字：难度
		if p1.Difficulty != p2.Difficulty {
			return p1.Difficulty < p2.Difficulty
		}

		// 第三关键字：题目ID（字符串比较）
		return p1.ID < p2.ID
	})

	return problemIDs, nil
}

// 获取比赛列表的请求参数
type ContestListParams struct {
	Page     int    `form:"page,default=1"`
	PageSize int    `form:"pageSize,default=20"`
	Search   string `form:"search"`
	Status   string `form:"status"`
}

// 添加比赛请求结构
type AddContestRequest struct {
	Title         string                  `json:"title" binding:"required"`
	Description   string                  `json:"description" binding:"required"`
	StartTime     string                  `json:"startTime" binding:"required"`
	EndTime       string                  `json:"endTime" binding:"required"`
	Role          string                  `json:"role" binding:"required"`
	Problems      []string                `json:"problems"`      // 题目列表（可选）
	ProblemScores models.ProblemScoresMap `json:"problemScores"` // 题目分数映射
	Duration      int                     `json:"duration"`      // 新增时长参数
	EnableMonitor bool                    `json:"enableMonitor"` // 考试监控开关
}

// GetContests 获取比赛列表
func GetContests(c *gin.Context) {
	var params ContestListParams
	if err := c.ShouldBindQuery(&params); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	// 检查权限并添加调试信息
	role := c.GetString("role")
	userIDVal, _ := c.Get("userID")
	userID, _ := userIDVal.(uint)

	if role == "" {
		role = "user"
	}

	query := config.DB.Model(&models.Contest{})

	// 非管理员只能看到公开比赛 或 被授权的比赛
	if role != "admin" {
		if userID > 0 {
			// 登录用户：公开比赛 OR (私有比赛 AND 已授权)
			// 注意：ContestUser.ContestID 是 string, Contest.ID 是 string
			query = query.Where("role = ? OR id IN (SELECT contest_id FROM contest_users WHERE user_id = ?)", "public", userID)
		} else {
			// 未登录用户：只能看公开
			query = query.Where("role = ?", "public")
		}
	}

	// 搜索条件
	if params.Search != "" {
		query = query.Where("title LIKE ?", "%"+params.Search+"%")
	}

	// 状态筛选
	if params.Status != "" {
		query = query.Where("status = ?", params.Status)
	}

	// 计算总数
	var total int64
	if err := query.Count(&total).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取比赛总数失败"})
		return
	}

	// 分页
	offset := (params.Page - 1) * params.PageSize
	var contests []models.Contest
	if err := query.Order("start_time DESC").
		Limit(params.PageSize).
		Offset(offset).
		Find(&contests).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取比赛列表失败"})
		return
	}

	// 更新比赛状态
	now := time.Now()
	for i := range contests {
		if now.Before(contests[i].StartTime) {
			contests[i].Status = "not_started"
		} else if now.After(contests[i].EndTime) {
			contests[i].Status = "ended"
		} else {
			contests[i].Status = "running"
		}
	}

	contestIDs := make([]string, 0, len(contests))
	for _, contest := range contests {
		contestIDs = append(contestIDs, contest.ID)
	}

	invitedCountMap := make(map[string]int64)
	completedCountMap := make(map[string]int64)
	if len(contestIDs) > 0 {
		var invitedRows []struct {
			ContestID string
			Count     int64
		}
		config.DB.Table("contest_users").
			Select("contest_id, COUNT(*) as count").
			Where("contest_id IN ? AND deleted_at IS NULL", contestIDs).
			Group("contest_id").
			Scan(&invitedRows)
		for _, row := range invitedRows {
			invitedCountMap[row.ContestID] = row.Count
		}

		var completedRows []struct {
			ContestID string
			Count     int64
		}
		config.DB.Table("contest_users").
			Select("contest_id, COUNT(*) as count").
			Where("contest_id IN ? AND status = ? AND deleted_at IS NULL", contestIDs, "submitted").
			Group("contest_id").
			Scan(&completedRows)
		for _, row := range completedRows {
			completedCountMap[row.ContestID] = row.Count
		}
	}

	type ContestListItem struct {
		ID               string                  `json:"id"`
		Title            string                  `json:"title"`
		Description      string                  `json:"description"`
		StartTime        string                  `json:"startTime"`
		EndTime          string                  `json:"endTime"`
		Role             string                  `json:"role"`
		Status           string                  `json:"status"`
		ParticipantCount int64                   `json:"participantCount"`
		InvitedCount     int64                   `json:"invitedCount"`
		CompletedCount   int64                   `json:"completedCount"`
		Problems         string                  `json:"problems"`
		ProblemScores    models.ProblemScoresMap `json:"problemScores"`
		TotalScore       int                     `json:"totalScore"`
		PenaltyTime      int                     `json:"penaltyTime"`
		Duration         int                     `json:"duration"`
		EnableMonitor    bool                    `json:"enableMonitor"`
	}

	contestItems := make([]ContestListItem, 0, len(contests))
	for _, contest := range contests {
		contestItems = append(contestItems, ContestListItem{
			ID:               contest.ID,
			Title:            contest.Title,
			Description:      contest.Description,
			StartTime:        contest.StartTime.UTC().Format(time.RFC3339),
			EndTime:          contest.EndTime.UTC().Format(time.RFC3339),
			Role:             contest.Role,
			Status:           contest.Status,
			ParticipantCount: contest.ParticipantCount,
			InvitedCount:     invitedCountMap[contest.ID],
			CompletedCount:   completedCountMap[contest.ID],
			Problems:         contest.Problems,
			ProblemScores:    contest.ProblemScores,
			TotalScore:       contest.TotalScore,
			PenaltyTime:      contest.PenaltyTime,
			Duration:         contest.Duration,
			EnableMonitor:    contest.EnableMonitor,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "获取成功",
		"data": gin.H{
			"contests": contestItems,
			"total":    total,
			"debug": gin.H{
				"role":          role,
				"filterApplied": role != "admin",
			},
		},
	})
}

// CreateContest 创建比赛
func CreateContest(c *gin.Context) {
	var req AddContestRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "参数错误",
			"data":    nil,
		})
		return
	}

	// 开启事务
	tx := config.DB.Begin()
	if tx.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "创建比赛失败",
			"data":    nil,
		})
		return
	}

	// 获取新的比赛ID
	var seq struct {
		ID uint
	}

	// 创建序列表（如果不存在）
	tx.Exec(`
		CREATE TABLE IF NOT EXISTS contest_seq (
			id INT NOT NULL AUTO_INCREMENT PRIMARY KEY
		) AUTO_INCREMENT = 10001
	`)

	// 插入新记录获取ID
	if err := tx.Exec("INSERT INTO contest_seq VALUES (NULL)").Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "生成比赛ID失败",
			"data":    nil,
		})
		return
	}

	// 获取生成的ID
	if err := tx.Raw("SELECT LAST_INSERT_ID() as id").Scan(&seq).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "获取比赛ID失败",
			"data":    nil,
		})
		return
	}

	contestID := fmt.Sprintf("%05d", seq.ID)

	// 解析时间
	startTime, err := time.Parse("2006-01-02T15:04:05Z", req.StartTime)
	if err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "开始时间格式错误: " + err.Error(),
			"data":    nil,
		})
		return
	}

	// 将时间转换为UTC
	startTime = startTime.UTC()

	endTime, err := time.Parse("2006-01-02T15:04:05Z", req.EndTime)
	if err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "结束时间格式错误: " + err.Error(),
			"data":    nil,
		})
		return
	}

	// 将时间转换为UTC
	endTime = endTime.UTC()

	// 排序题目列表（按难度+ID）
	var problemsStr string
	if len(req.Problems) > 0 {
		sortedProblems, err := sortProblemsByDifficultyAndID(req.Problems)
		if err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "排序题目失败: " + err.Error(),
				"data":    nil,
			})
			return
		}
		problemsStr = strings.Join(sortedProblems, ",")
	}

	// 计算总分
	totalScore := calculateTotalScore(req.ProblemScores)

	// 创建比赛记录
	contest := models.Contest{
		ID:            contestID,
		Title:         req.Title,
		Description:   req.Description,
		StartTime:     startTime,
		EndTime:       endTime,
		Role:          req.Role,
		Problems:      problemsStr,
		ProblemScores: req.ProblemScores,
		TotalScore:    totalScore,        // 设置总分
		Duration:      req.Duration,      // Set duration
		EnableMonitor: req.EnableMonitor, // 设置监控开关
	}

	if err := tx.Create(&contest).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "保存比赛失败",
			"data":    nil,
		})
		return
	}

	// 提交事务
	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "提交事务失败",
			"data":    nil,
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "创建比赛成功",
		"data": gin.H{
			"id": contestID,
		},
	})
}

// UpdateContest 更新比赛
func UpdateContest(c *gin.Context) {
	contestID := c.Param("id")
	var req AddContestRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "参数错误",
			"data":    nil,
		})
		return
	}

	// Debug log
	fmt.Printf("[UpdateContest] Contest ID: %s, EnableMonitor: %v\n", contestID, req.EnableMonitor)

	// 解析时间
	startTime, err := time.Parse("2006-01-02T15:04:05Z", req.StartTime)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "开始时间格式错误: " + err.Error(),
			"data":    nil,
		})
		return
	}

	// 将时间转换为UTC
	startTime = startTime.UTC()

	endTime, err := time.Parse("2006-01-02T15:04:05Z", req.EndTime)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "结束时间格式错误: " + err.Error(),
			"data":    nil,
		})
		return
	}

	// 将时间转换为UTC
	endTime = endTime.UTC()

	// 排序题目列表（按难度+ID）
	var problemsStr string
	if len(req.Problems) > 0 {
		sortedProblems, err := sortProblemsByDifficultyAndID(req.Problems)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "排序题目失败: " + err.Error(),
				"data":    nil,
			})
			return
		}
		problemsStr = strings.Join(sortedProblems, ",")
	}

	// 计算总分
	totalScore := calculateTotalScore(req.ProblemScores)

	// 更新比赛
	contest := models.Contest{
		Title:         req.Title,
		Description:   req.Description,
		StartTime:     startTime,
		EndTime:       endTime,
		Role:          req.Role,
		Problems:      problemsStr,
		ProblemScores: req.ProblemScores, // 保存题目分数映射
		TotalScore:    totalScore,        // 设置总分
		Duration:      req.Duration,      // Update duration
		EnableMonitor: req.EnableMonitor, // 更新监控开关
	}

	if err := config.DB.Model(&models.Contest{}).Where("id = ?", contestID).Updates(&contest).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "更新比赛失败",
			"data":    nil,
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "更新成功",
		"data":    nil,
	})
}

// FinishContest 结束考试（交卷）
func FinishContest(c *gin.Context) {
	contestID := c.Param("id")
	userIDVal, _ := c.Get("userID")
	userID, _ := userIDVal.(uint)

	// 1. 检查比赛是否存在
	var contest models.Contest
	if err := config.DB.First(&contest, "id = ?", contestID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "比赛不存在"})
		return
	}

	// 2. 检查权限 (必须是私有比赛)
	if contest.Role == "public" {
		c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "公开比赛无需交卷"})
		return
	}

	// 3. 检查 ContestUser 记录
	var cu models.ContestUser
	if err := config.DB.Where("contest_id = ? AND user_id = ?", contestID, userID).First(&cu).Error; err != nil {
		c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "未获得此考试授权"})
		return
	}

	// 4. 如果已经交卷
	if cu.Status == "submitted" {
		c.JSON(http.StatusOK, gin.H{
			"code":    200,
			"message": "已交卷",
			"data": gin.H{
				"alreadySubmitted": true,
			},
		})
		return
	}

	// 5. 转换contestID为uint
	contestIDUint, err := strconv.ParseUint(contestID, 10, 64)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "考试ID格式错误"})
		return
	}

	// 6. 自动判题选择题和填空题
	judgeCount, err := JudgeUserExamAnswers(uint(contestIDUint), userID)
	if err != nil {
		log.Printf("[FinishContest] Failed to judge answers: %v", err)
		// 判题失败不影响交卷
	} else {
		log.Printf("[FinishContest] Judged %d answers for user %d", judgeCount, userID)
	}

	// 7. 计算总分（选择题+填空题+编程题AC）
	// 7.1 获取选择题和填空题得分
	var examScore int
	config.DB.Model(&models.UserExamAnswer{}).
		Where("exam_id = ? AND user_id = ?", uint(contestIDUint), userID).
		Select("COALESCE(SUM(score), 0)").
		Scan(&examScore)

	// 7.2 统计编程题AC得分（ACM模式：通过=全部分值，不通过=0）
	var programmingScore int
	problemIDs := strings.Split(contest.Problems, ",")
	for _, problemID := range problemIDs {
		problemID = strings.TrimSpace(problemID)
		if problemID == "" {
			continue
		}

		// 查询该题目是否是编程题
		var problem models.Problem
		if err := config.DB.Where("id = ?", problemID).First(&problem).Error; err != nil {
			continue
		}
		if problem.QuestionType == "PROGRAM" {
			// 检查该用户是否AC了这道题
			var acceptedCount int64
			config.DB.Model(&models.Submission{}).
				Where("user_id = ? AND problem_id = ? AND contest_id = ? AND status = ?",
					userID, problemID, uint(contestIDUint), "Accepted").
				Count(&acceptedCount)

			if acceptedCount > 0 {
				// AC了，获得全部分值
				problemScore := 10 // 默认分值
				if contest.ProblemScores != nil {
					if score, ok := contest.ProblemScores[problemID]; ok && score > 0 {
						problemScore = score
					}
				}
				programmingScore += problemScore
				log.Printf("[FinishContest] Problem %s: AC, score %d", problemID, problemScore)
			} else {
				log.Printf("[FinishContest] Problem %s: not AC, score 0", problemID)
			}
		}
	}

	totalScore := examScore + programmingScore
	log.Printf("[FinishContest] User %d total score: %d (exam: %d, programming: %d)", userID, totalScore, examScore, programmingScore)

	// 8. 更新状态为 submitted 并保存分数
	if err := config.DB.Model(&cu).Updates(map[string]interface{}{
		"status":      "submitted",
		"submit_time": time.Now(),
		"score":       totalScore,
	}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "交卷失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "交卷成功",
		"data": gin.H{
			"judgedCount": judgeCount,
			"totalScore":  totalScore,
		},
	})
}

// EnterContest 候选人进入考试
func EnterContest(c *gin.Context) {
	contestID := c.Param("id")
	userIDVal, _ := c.Get("userID")
	userID, _ := userIDVal.(uint)

	// 1. 检查比赛是否存在
	var contest models.Contest
	if err := config.DB.First(&contest, "id = ?", contestID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "比赛不存在"})
		return
	}

	// 2. 如果是公开比赛，直接允许
	if contest.Role == "public" {
		c.JSON(http.StatusOK, gin.H{"code": 200, "message": "进入成功"})
		return
	}

	// 3. 私有比赛检查授权（管理员跳过）
	userRole := c.GetString("role")
	if userRole == "admin" {
		c.JSON(http.StatusOK, gin.H{"code": 200, "message": "管理员进入成功"})
		return
	}

	var cu models.ContestUser
	if err := config.DB.Where("contest_id = ? AND user_id = ?", contestID, userID).First(&cu).Error; err != nil {
		c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "未获得此考试授权"})
		return
	}

	// 4. 检查状态（管理员已在上面返回）
	if cu.Status == "submitted" {
		c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "考试已交卷，无法再次进入"})
		return
	}

	// 5. 更新状态 (allowed -> running)
	now := time.Now()
	updates := map[string]interface{}{}

	if cu.Status == "allowed" {
		updates["status"] = "running"
	}
	if cu.FirstLoginTime == nil {
		updates["first_login_time"] = now
	}

	if len(updates) > 0 {
		config.DB.Model(&cu).Updates(updates)
		// 如果刚刚更新了 first_login_time，更新本地变量用于返回
		if flt, ok := updates["first_login_time"].(time.Time); ok {
			cu.FirstLoginTime = &flt
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "进入成功",
		"data": gin.H{
			"status":           "running",
			"first_login_time": cu.FirstLoginTime,
		},
	})
}

// CloneContest 克隆比赛
func CloneContest(c *gin.Context) {
	sourceContestID := c.Param("id")

	// 获取源比赛信息
	var sourceContest models.Contest
	if err := config.DB.First(&sourceContest, "id = ?", sourceContestID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"code":    404,
			"message": "源比赛不存在",
			"data":    nil,
		})
		return
	}

	// 开启事务
	tx := config.DB.Begin()
	if tx.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "克隆比赛失败",
			"data":    nil,
		})
		return
	}

	// 获取新的比赛ID
	var seq struct {
		ID uint
	}

	// 创建序列表（如果不存在）
	tx.Exec(`
		CREATE TABLE IF NOT EXISTS contest_seq (
			id INT NOT NULL AUTO_INCREMENT PRIMARY KEY
		) AUTO_INCREMENT = 10001
	`)

	// 插入新记录获取ID
	if err := tx.Exec("INSERT INTO contest_seq VALUES (NULL)").Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "生成比赛ID失败",
			"data":    nil,
		})
		return
	}

	// 获取生成的ID
	if err := tx.Raw("SELECT LAST_INSERT_ID() as id").Scan(&seq).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "获取比赛ID失败",
			"data":    nil,
		})
		return
	}

	newContestID := fmt.Sprintf("%05d", seq.ID)

	// 创建克隆的比赛记录
	now := time.Now()
	clonedContest := models.Contest{
		ID:          newContestID,
		Title:       sourceContest.Title + " (副本)",
		Description: sourceContest.Description,
		StartTime:   now,                     // 使用当前时间作为开始时间
		EndTime:     now.Add(24 * time.Hour), // 默认结束时间为24小时后
		Role:        sourceContest.Role,
		Problems:    sourceContest.Problems,
		Duration:    sourceContest.Duration,
	}

	if err := tx.Create(&clonedContest).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "保存克隆比赛失败",
			"data":    nil,
		})
		return
	}

	// 提交事务
	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "提交事务失败",
			"data":    nil,
		})
		return
	}

	log.Printf("[CloneContest] Successfully cloned contest %s to %s", sourceContestID, newContestID)

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "克隆成功",
		"data": gin.H{
			"id":    newContestID,
			"title": clonedContest.Title,
		},
	})
}

// ReorderAllContests 重新排序所有比赛的题目（用于刷新排序规则）
func ReorderAllContests(c *gin.Context) {
	// 检查权限（仅管理员）
	role := c.GetString("role")
	if role != "admin" {
		c.JSON(http.StatusForbidden, gin.H{
			"code":    403,
			"message": "无权限执行此操作",
		})
		return
	}

	// 获取所有比赛
	var contests []models.Contest
	if err := config.DB.Find(&contests).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "获取比赛列表失败",
			"data":    nil,
		})
		return
	}

	reorderedCount := 0
	var errors []string

	// 重新排序每个比赛的题目
	for _, contest := range contests {
		problemIDs := strings.Split(contest.Problems, ",")
		sortedProblems, err := sortProblemsByDifficultyAndID(problemIDs)
		if err != nil {
			errors = append(errors, fmt.Sprintf("比赛 %s 排序失败: %v", contest.ID, err))
			continue
		}

		// 检查排序是否有变化
		newProblemsStr := strings.Join(sortedProblems, ",")
		if newProblemsStr != contest.Problems {
			// 更新比赛记录
			if err := config.DB.Model(&models.Contest{}).Where("id = ?", contest.ID).Update("problems", newProblemsStr).Error; err != nil {
				errors = append(errors, fmt.Sprintf("比赛 %s 更新失败: %v", contest.ID, err))
				continue
			}
			reorderedCount++
			log.Printf("[ReorderAllContests] Contest %s (%s) reordered", contest.ID, contest.Title)
		}
	}

	message := fmt.Sprintf("完成！重新排序了 %d 个比赛", reorderedCount)
	if len(errors) > 0 {
		message += fmt.Sprintf("，出错 %d 个", len(errors))
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": message,
		"data": gin.H{
			"reorderedCount": reorderedCount,
			"errors":         errors,
		},
	})
}

// DeleteContest 删除比赛
func DeleteContest(c *gin.Context) {
	contestID := c.Param("id")

	// 开启事务
	tx := config.DB.Begin()
	if tx.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "删除比赛失",
			"data":    nil,
		})
		return
	}

	// 删除比赛记录
	if err := tx.Delete(&models.Contest{}, "id = ?", contestID).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "删除比赛记录失败",
			"data":    nil,
		})
		return
	}

	// 删除比赛参与记录
	if err := tx.Delete(&models.ContestParticipant{}, "contest_id = ?", contestID).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "删除参与者记录失败",
			"data":    nil,
		})
		return
	}

	// 删除考试授权记录 (Company Mode)
	if err := tx.Delete(&models.ContestUser{}, "contest_id = ?", contestID).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "删除考试授权记录失败",
			"data":    nil,
		})
		return
	}

	// 提交事务
	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "提交事务失败",
			"data":    nil,
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "删除成功",
		"data":    nil,
	})
}
