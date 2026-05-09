package main

import (
	"fmt"
	"log"
	"os"
	"strconv"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/devtools"
)

func main() {
	if len(os.Args) < 3 {
		printUsage()
		return
	}

	// 初始化数据库
	fmt.Println("[初始化] 连接数据库...")
	if err := config.InitDB(); err != nil {
		log.Fatalf("[ERROR] 数据库初始化失败: %v\n", err)
	}
	fmt.Println("[✓] 数据库连接成功")
	fmt.Println()

	command := os.Args[1]

	if command != "set-samples" {
		fmt.Printf("[ERROR] 未知命令: %s\n", command)
		printUsage()
		return
	}

	// 解析样例数量参数
	count, err := strconv.Atoi(os.Args[2])
	if err != nil {
		fmt.Printf("[ERROR] 样例数量参数无效: %s\n", os.Args[2])
		printUsage()
		return
	}

	if count < 0 || count > 10 {
		fmt.Println("[ERROR] 样例数量必须在 0-10 之间")
		return
	}

	devtools.SetAllProblemSamples(count)
}

func printUsage() {
	fmt.Print(`
开发工具脚本 - 批量设置题目样例数量

用法:
  go run cmd/devtools/main.go set-samples <count>

参数:
  count - 样例数量 (0-10)，所有题目将设置为此值

示例:
  go run cmd/devtools/main.go set-samples 1   # 所有题目设置1个样例
  go run cmd/devtools/main.go set-samples 2   # 所有题目设置2个样例
  go run cmd/devtools/main.go set-samples 0   # 所有题目不显示样例
`)
}
