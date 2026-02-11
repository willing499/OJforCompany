package main

import (
	"io"
	"log"
	"os"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/judge"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/judge/handler"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/rank"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/routes"

	"github.com/gin-gonic/gin"
)

func main() {
	// 设置 Gin 为 Release 模式，关闭默认日志
	gin.SetMode(gin.ReleaseMode)

	// 如果需要完全禁用 Gin 的日志输出
	gin.DefaultWriter = io.Discard

	// 初始化配置
	config.Init()
	config.InitRedis()
	config.InitJudgeConfig()

	// 初始化 WebSocket 管理器
	handler.InitWebSocketManager()

	// 初始化评测系统
	if err := judge.Init(); err != nil {
		log.Fatalf("Failed to initialize judge system: %v", err)
	}

	// 初始化数据库（必须在rank.InitRankUpdateTask之前）
	if err := config.InitDB(); err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}

	// 执行数据库迁移
	if err := config.AutoMigrate(); err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	// 初始化排行榜更新任务（需要数据库连接）
	rank.InitRankUpdateTask()

	log.Println("Creating Gin instance...")
	// 创建 Gin 实例
	r := gin.Default()

	log.Println("Setting up routes...")
	// 设置路由
	routes.SetupRoutes(r)
	routes.SetupAdminRoutes(r)

	log.Println("Starting server...")
	// 启动服务器
	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}

	log.Printf("Server listening on port %s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
