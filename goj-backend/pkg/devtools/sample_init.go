package devtools

import (
	"fmt"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
)

// SetAllProblemSamples 批量设置所有题目的样例数量
// count: 样例数量，所有未配置的题目将设置为此值
func SetAllProblemSamples(count int) {
	fmt.Printf("[DevTool] 开始设置所有题目样例数量为 %d...\n", count)

	// 获取所有题目
	var problems []models.Problem
	if err := config.DB.Find(&problems).Error; err != nil {
		fmt.Printf("[ERROR] 获取题目列表失败: %v\n", err)
		return
	}

	fmt.Printf("[DevTool] 找到 %d 个题目\n", len(problems))

	createdCount := 0
	updatedCount := 0
	errorCount := 0

	for _, problem := range problems {
		var sampleConfig models.ProblemSample
		result := config.DB.Where("problem_id = ?", problem.ID).First(&sampleConfig)

		if result.RowsAffected == 0 {
			// 不存在，创建新配置
			sampleConfig = models.ProblemSample{
				ProblemID:   problem.ID,
				SampleCount: count,
			}
			if err := config.DB.Create(&sampleConfig).Error; err != nil {
				fmt.Printf("[ERROR] 创建题目 %s 样例配置失败: %v\n", problem.ID, err)
				errorCount++
			} else {
				fmt.Printf("[CREATE] 题目 %s: 样例数量 = %d\n", problem.ID, count)
				createdCount++
			}
		} else {
			// 已存在，更新配置
			if err := config.DB.Model(&sampleConfig).Update("sample_count", count).Error; err != nil {
				fmt.Printf("[ERROR] 更新题目 %s 样例配置失败: %v\n", problem.ID, err)
				errorCount++
			} else {
				fmt.Printf("[UPDATE] 题目 %s: 样例数量 = %d\n", problem.ID, count)
				updatedCount++
			}
		}
	}

	fmt.Println("\n==================== 完成 ====================")
	fmt.Printf("新创建: %d 个\n", createdCount)
	fmt.Printf("已更新: %d 个\n", updatedCount)
	fmt.Printf("失败: %d 个\n", errorCount)
	fmt.Println("==============================================")
}
