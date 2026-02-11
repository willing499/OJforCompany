package controllers

import (
	"net/http"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/devtools"
	"github.com/gin-gonic/gin"
)

// DevToolSetAllSamples 批量设置所有题目样例数量
func DevToolSetAllSamples(c *gin.Context) {
	var req struct {
		Count int `json:"count" binding:"required,min=0,max=10"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "参数错误：样例数量必须在0-10之间",
		})
		return
	}

	devtools.SetAllProblemSamples(req.Count)

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "样例数量设置完成，请查看后端控制台日志",
	})
}
