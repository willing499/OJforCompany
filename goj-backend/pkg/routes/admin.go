package routes

import (
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/controllers"
	admin_controllers "github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/controllers/admin"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/middleware"

	"github.com/gin-gonic/gin"
)

func SetupAdminRoutes(router *gin.Engine) {
	admin := router.Group("/api/admin")
	admin.Use(middleware.AuthMiddleware())
	{
		admin.GET("/stats", controllers.GetAdminStats)
		// 系统还原
		admin.POST("/system/restore", controllers.RestoreSystem)
		// 题目管理
		admin.POST("/problems/add", controllers.AddProblem)              // 添加编程题
		admin.POST("/problems/exam/add", controllers.CreateExamQuestion) // 添加考试题目（选择题/填空题）
		admin.GET("/problems", controllers.GetAdminProblems)
		admin.DELETE("/problems/:id", controllers.DeleteProblem)
		admin.GET("/problems/:id", controllers.GetProblemDetail)
		admin.PUT("/problems/:id", controllers.UpdateProblem)
		admin.GET("/problems/:id/spj", controllers.GetProblemSPJCode)

		// 添加清除缓存的路由
		admin.POST("/cache/clear", controllers.ClearCache)

		// 题目数据管理
		admin.GET("/problem/data/:id", controllers.GetProblemDataFiles)
		admin.POST("/problem/data/upload", controllers.UploadProblemData)
		admin.GET("/problem/data/:id/:filename", controllers.GetProblemDataFile)
		admin.GET("/problem/data/:id/:filename/download", controllers.DownloadProblemDataFile)
		admin.GET("/problem/data/:id/download-all", controllers.DownloadAllProblemData)
		admin.DELETE("/problem/data/:id/:filename", controllers.DeleteProblemDataFile)
		admin.DELETE("/problem/data/:id/batch", controllers.BatchDeleteProblemData)

		// 样例配置管理
		admin.GET("/problem/sample/:id", controllers.GetProblemSampleConfig)    // 获取样例配置
		admin.PUT("/problem/sample/:id", controllers.UpdateProblemSampleConfig) // 更新样例配置
		admin.GET("/problem/sample/:id/data", controllers.GetProblemSamples)    // 获取样例数据

		// 开发工具
		admin.POST("/devtools/set-samples", controllers.DevToolSetAllSamples) // 批量设置样例数量

		// 用户管理
		admin.GET("/users", controllers.GetUsers)
		admin.GET("/users/:id/submissions", controllers.GetAdminUserSubmissions)
		admin.GET("/users/:id/submissions/:kind/:submissionId", controllers.GetAdminUserSubmissionDetail)
		admin.GET("/users/:id", controllers.GetAdminUserDetail)
		admin.PUT("/users/:id/role", controllers.SetUserRole)
		admin.DELETE("/users/:id", controllers.DeleteUser)
		admin.POST("/users/batch-create", controllers.BatchCreateUsers)

		// 候选人管理 (Exclusive for Company Mode)
		admin.POST("/candidates", admin_controllers.AddCandidate)
		admin.GET("/candidates", admin_controllers.GetCandidates)
		admin.PUT("/candidates/:id", admin_controllers.UpdateCandidate)
		admin.DELETE("/candidates/:id", admin_controllers.DeleteCandidate)

		// 考试权限管理 (Exclusive for Company Mode)
		admin.POST("/exam-permissions", admin_controllers.GrantExamPermission)
		admin.DELETE("/exam-permissions", admin_controllers.RevokeExamPermission)
		admin.GET("/contest/:contestId/candidates", admin_controllers.GetExamCandidatesList)

		// 比赛管理
		admin.POST("/contest/:id/update-rating", controllers.UpdateContestRating)
		admin.POST("/contests/:contestId/open-submissions", controllers.OpenContestSubmissions)

		// 题目导入导出
		admin.POST("/problems/import", controllers.ImportProblems)
		admin.POST("/problems/:id/export", controllers.ExportProblem)
		admin.POST("/problems/export-batch", controllers.ExportBatchProblems)
		admin.POST("/problems/export-all", controllers.ExportAllProblems)

		// 网站设置
		admin.GET("/website/settings", controllers.GetWebsiteSettings)
		admin.POST("/website/settings", controllers.UpdateWebsiteSettings)
	}
}
