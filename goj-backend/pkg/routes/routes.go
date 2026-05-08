package routes

import (
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/auth"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/controllers"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine) {
	// 添加工作目录日志
	pwd, err := os.Getwd()
	if err != nil {
		log.Printf("Failed to get working directory: %v", err)
	} else {
		log.Printf("Working directory: %s", pwd)
	}

	// 修改静态文件服务配置 - 将这部分移到最前面
	// 确保目录存在
	os.MkdirAll("public/images/avatars", 0755)

	// 使用绝对路径配置静态文件服务
	publicDir := filepath.Join(pwd, "public")
	r.Static("/images", publicDir+"/images")

	// 添加调试日志
	r.Use(func(c *gin.Context) {
		if strings.HasPrefix(c.Request.URL.Path, "/images/") {
			log.Printf("Static file request: %s", c.Request.URL.Path)
			filePath := filepath.Join(publicDir, c.Request.URL.Path)
			if _, err := os.Stat(filePath); os.IsNotExist(err) {
				log.Printf("File not found: %s", filePath)
			} else {
				log.Printf("File exists: %s", filePath)
			}
		}
		c.Next()
	})

	// 其他中间件
	r.Use(middleware.Logger())
	r.Use(middleware.ErrorHandler())
	r.Use(middleware.CORSMiddleware())

	// 将讨论路由的设置移到其他路由之前
	SetupDiscussRoutes(r)

	// API 路由组
	api := r.Group("/api")

	// 公开路由 - 只保留登录
	public := api.Group("")
	{
		public.POST("/auth/login", auth.Login)
		public.GET("/website/settings", controllers.GetWebsiteSettings) // 公开的网站设置
		// [Disabled] 禁用公开注册
		// public.POST("/auth/register", auth.Register)
		// [Disabled] 禁用排名功能
		// public.GET("/rank", rank.GetRankList)
		// [Disabled] 禁用判题状态查询
		// public.GET("/judge/status", controllers.GetJudgeStatus)
	}

	// 需要认证的路由
	protected := api.Group("")
	protected.Use(middleware.AuthMiddleware())
	{
		// 提交相关路由（管理员访问提交列表，普通用户提交代码）
		protected.GET("/submissions", middleware.AdminRequired(), controllers.GetSubmissions)         // [Admin Only] 通用查询，支持所有查询参数
		protected.GET("/submission/:ID", middleware.AdminRequired(), controllers.GetSubmissionDetail) // [Admin Only] 获取单个提交
		protected.POST("/submit", controllers.CreateSubmission)                                       // 创建提交（兼容编程题）
		protected.POST("/run", controllers.RunCode)                                                   // 运行测试样例（不保存）
		protected.POST("/submit/exam", controllers.SubmitExamAnswer)                                  // 提交考试答案（选择题/填空题）

		// 用户相关路由
		protected.GET("/user/profile", auth.GetProfile)
		protected.PUT("/user/profile", auth.UpdateProfile)
		// 头像上传已暂时保留为注释，若需要恢复解除下一行注释
		// protected.POST("/user/avatar", auth.UploadAvatar)
		protected.PUT("/user/password", auth.UpdatePassword)
		// 允许查看其他用户信息（前端用户详情页需要）
		protected.GET("/users/profile/:username", auth.GetUserProfile)
		protected.GET("/users/:username/submissions", auth.GetUserSubmissions)
		protected.GET("/users/:username/solved-problems", auth.GetUserSolvedProblems)
		protected.GET("/users/:username/contests", auth.GetUserContests)

		// 题目相关路由（恢复，前端需要这些接口）
		protected.POST("/problems/add", controllers.AddProblem)
		protected.POST("/problems/exam/add", controllers.CreateExamQuestion) // 创建考试题目（选择题/填空题）
		protected.GET("/problems", controllers.GetProblems)
		protected.GET("/problems/:id", controllers.GetProblemDetail)

		// 考试相关路由
		protected.GET("/exam/:id/answers", controllers.GetExamAnswers) // 获取考试答案
		// [Disabled] 禁用手动判题接口
		// protected.POST("/exam/:id/judge", controllers.JudgeExamAnswers) // 判题（考试结束时）
		protected.POST("/contests/:id/answers/batch", controllers.BatchSubmitAnswers) // 批量提交答案
		protected.GET("/contests/:id/answers", controllers.GetUserAnswers)            // 获取用户已保存答案
		protected.GET("/contests/:id/results", controllers.GetContestResults)         // 获取判题结果

		// 比赛相关路由
		protected.GET("/contests", controllers.GetContests)
		protected.POST("/contests", middleware.AdminRequired(), controllers.CreateContest)                  // [Admin Only]
		protected.POST("/contests/:id/enter", controllers.EnterContest)                                     // 进入考试
		protected.POST("/contests/:id/finish", controllers.FinishContest)                                   // 交卷
		protected.GET("/contests/problems/:id", controllers.GetContestProblems)                             // 获取考试题目列表
		protected.GET("/contests/problem/:id/:problemId", controllers.GetContestProblem)                    // 获取单个题目
		protected.PUT("/contests/:id", middleware.AdminRequired(), controllers.UpdateContest)               // [Admin Only]
		protected.POST("/contests/:id/clone", middleware.AdminRequired(), controllers.CloneContest)         // [Admin Only]
		protected.POST("/contests/reorder/all", middleware.AdminRequired(), controllers.ReorderAllContests) // [Admin Only]
		protected.DELETE("/contests/:id", middleware.AdminRequired(), controllers.DeleteContest)            // [Admin Only]
		// [Disabled] 禁用排名功能
		// protected.GET("/contests/:id/rank", controllers.GetContestRank)
		protected.GET("/contests/:id", controllers.GetContest)                                          // 获取考试详情
		protected.GET("/contests/:id/scores", middleware.AdminRequired(), controllers.GetContestScores) // [Admin Only] 获取成绩统计
		// [Disabled] 禁用排名导出
		// protected.GET("/contests/:id/rank/export", controllers.ExportContestRank)

		// 监控相关路由
		protected.GET("/monitor/status/:examId", controllers.GetMonitorStatus)                                         // 获取监控状态
		protected.POST("/monitor/upload-chunk", controllers.UploadMonitorChunk)                                        // 上传视频分片
		protected.POST("/monitor/upload-snapshot", controllers.UploadMonitorSnapshot)                                  // 上传随机监控截图
		protected.POST("/monitor/log-event", controllers.LogMonitorEvent)                                              // 记录监控事件（含违规、中断等）
		protected.POST("/monitor/finish", controllers.FinishMonitorRecording)                                          // 结束录制
		protected.GET("/monitor/review/:examId/:userId", middleware.AdminRequired(), controllers.GetUserMonitorReview) // [Admin Only] 获取用户监控审核数据
		protected.GET("/monitor/summary/:examId", middleware.AdminRequired(), controllers.GetExamMonitorSummary)       // [Admin Only] 获取考试监控汇总
		protected.GET("/admin/monitor/file", middleware.AdminRequired(), controllers.DownloadMonitorFile)              // [Admin Only] 下载监控文件
		protected.GET("/admin/monitor/snapshot", middleware.AdminRequired(), controllers.GetMonitorSnapshot)           // [Admin Only] 查看监控截图

		// [Disabled] 禁用 WebSocket 路由
		// protected.GET("/ws", func(c *gin.Context) {
		// 	// 从认证中间件获取用户ID
		// 	userID, exists := c.Get("userID")
		// 	if !exists {
		// 		c.JSON(http.StatusUnauthorized, gin.H{
		// 			"code":    401,
		// 			"message": "未授权访问",
		// 		})
		// 		return
		// 	}

		// 	// 类型转换
		// 	uid, ok := userID.(uint)
		// 	if !ok {
		// 		c.JSON(http.StatusInternalServerError, gin.H{
		// 			"code":    500,
		// 			"message": "用户ID类型错误",
		// 		})
		// 		return
		// 	}

		// 	// 处理 WebSocket 连接
		// 	handler.HandleWebSocket(c.Writer, c.Request, uid)
		// })
	}

	// [Disabled] 禁用公开的网站设置路由
	// r.GET("/api/website/settings", controllers.GetPublicWebsiteSettings)

	// 移除 /help 路由的处理
	r.NoRoute(func(c *gin.Context) {
		c.JSON(http.StatusNotFound, gin.H{
			"code":    404,
			"message": "页面不存在",
			"data":    nil,
		})
	})

	// 替换默认的日志中间件
	r.Use(gin.LoggerWithConfig(gin.LoggerConfig{
		Output: io.Discard, // 完全禁用请求日志
	}))

	// 或者完全移除日志中间件
	// r.Use(gin.Recovery()) // 只保留 Recovery 中间件

	// 添加健康检查路由
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status": "ok",
		})
	})
}
