package controllers

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
	"github.com/gin-gonic/gin"
)

// SampleData 样例数据结构
type SampleData struct {
	Input  string `json:"input"`
	Output string `json:"output"`
}

// GetProblemSampleConfig 获取题目样例配置
func GetProblemSampleConfig(c *gin.Context) {
	problemID := c.Param("id")

	// 检查题目是否存在
	var problem models.Problem
	if err := config.DB.Where("id = ?", problemID).First(&problem).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"code":    404,
			"message": "题目不存在",
		})
		return
	}

	// 获取样例配置
	var sampleConfig models.ProblemSample
	if err := config.DB.Where("problem_id = ?", problemID).First(&sampleConfig).Error; err != nil {
		// 如果没有配置，创建默认配置（1组样例）
		sampleConfig = models.ProblemSample{
			ProblemID:   problemID,
			SampleCount: 1,
		}
		config.DB.Create(&sampleConfig)
		c.JSON(http.StatusOK, gin.H{
			"code": 200,
			"data": gin.H{
				"problemId":   problemID,
				"sampleCount": 1,
			},
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code": 200,
		"data": gin.H{
			"problemId":   sampleConfig.ProblemID,
			"sampleCount": sampleConfig.SampleCount,
		},
	})
}

// UpdateProblemSampleConfig 更新题目样例配置
func UpdateProblemSampleConfig(c *gin.Context) {
	problemID := c.Param("id")

	var req struct {
		SampleCount int `json:"sampleCount" binding:"required,min=0,max=10"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "参数错误：样例数量必须在0-10之间",
		})
		return
	}

	// 检查题目是否存在
	var problem models.Problem
	if err := config.DB.Where("id = ?", problemID).First(&problem).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"code":    404,
			"message": "题目不存在",
		})
		return
	}

	// 检查测试数据文件是否足够
	if req.SampleCount > 0 {
		dataDir := filepath.Join("data", "problems", problemID, "data")
		for i := 1; i <= req.SampleCount; i++ {
			inputPath := filepath.Join(dataDir, fmt.Sprintf("test%d.in", i))
			outputPath := filepath.Join(dataDir, fmt.Sprintf("test%d.out", i))

			if _, err := os.Stat(inputPath); os.IsNotExist(err) {
				c.JSON(http.StatusBadRequest, gin.H{
					"code":    400,
					"message": fmt.Sprintf("测试数据不足：缺少 test%d.in", i),
				})
				return
			}
			if _, err := os.Stat(outputPath); os.IsNotExist(err) {
				c.JSON(http.StatusBadRequest, gin.H{
					"code":    400,
					"message": fmt.Sprintf("测试数据不足：缺少 test%d.out", i),
				})
				return
			}
		}
	}

	// 更新或创建配置
	var sampleConfig models.ProblemSample
	result := config.DB.Where("problem_id = ?", problemID).First(&sampleConfig)

	if result.Error != nil {
		// 不存在，创建新记录
		sampleConfig = models.ProblemSample{
			ProblemID:   problemID,
			SampleCount: req.SampleCount,
		}
		if err := config.DB.Create(&sampleConfig).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "保存样例配置失败",
			})
			return
		}
	} else {
		// 已存在，更新
		if err := config.DB.Model(&sampleConfig).Update("sample_count", req.SampleCount).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "更新样例配置失败",
			})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "更新成功",
		"data": gin.H{
			"problemId":   problemID,
			"sampleCount": req.SampleCount,
		},
	})
}

// GetProblemSamples 获取题目样例数据（从文件读取）
func GetProblemSamples(c *gin.Context) {
	problemID := c.Param("id")

	// 获取样例配置
	var sampleConfig models.ProblemSample
	if err := config.DB.Where("problem_id = ?", problemID).First(&sampleConfig).Error; err != nil {
		c.JSON(http.StatusOK, gin.H{
			"code": 200,
			"data": gin.H{
				"sampleCount": 0,
				"samples":     []SampleData{},
			},
		})
		return
	}

	if sampleConfig.SampleCount == 0 {
		c.JSON(http.StatusOK, gin.H{
			"code": 200,
			"data": gin.H{
				"sampleCount": 0,
				"samples":     []SampleData{},
			},
		})
		return
	}

	// 读取样例数据（能读几个读几个，处理文件不足的情况）
	samples := readSampleData(problemID, sampleConfig.SampleCount)

	c.JSON(http.StatusOK, gin.H{
		"code": 200,
		"data": gin.H{
			"sampleCount": len(samples),
			"samples":     samples,
		},
	})
}

// readSampleData 读取题目的样例数据（能读几个读几个，不抛出错误）
func readSampleData(problemID string, sampleCount int) []SampleData {
	samples := make([]SampleData, 0, sampleCount)
	dataDir := filepath.Join("data", "problems", problemID, "data")

	for i := 1; i <= sampleCount; i++ {
		inputPath := filepath.Join(dataDir, fmt.Sprintf("test%d.in", i))
		outputPath := filepath.Join(dataDir, fmt.Sprintf("test%d.out", i))

		inputData, err := os.ReadFile(inputPath)
		if err != nil {
			// 文件不存在，停止读取后续样例
			break
		}

		outputData, err := os.ReadFile(outputPath)
		if err != nil {
			// 文件不存在，停止读取后续样例
			break
		}

		samples = append(samples, SampleData{
			Input:  string(inputData),
			Output: string(outputData),
		})
	}

	return samples
}
