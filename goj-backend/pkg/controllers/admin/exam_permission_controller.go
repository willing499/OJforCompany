package admin

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/utils"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// GrantExamPermissionRequest 授予权限请求
type GrantExamPermissionRequest struct {
	ContestID string `json:"contestId" binding:"required"`
	UserID    uint   `json:"userId" binding:"required"`
}

// GenerateAccessKey 生成唯一 Token (简单实现)
func GenerateAccessKey() string {
	bytes := make([]byte, 16)
	if _, err := rand.Read(bytes); err != nil {
		return ""
	}
	return hex.EncodeToString(bytes)
}

// GrantExamPermission 授予候选人考试权限
func GrantExamPermission(c *gin.Context) {
	var req GrantExamPermissionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	// 1. 检查是否重复授予 (含软删除记录)
	var existing models.ContestUser
	accessKey := ""
	if err := config.DB.Unscoped().Where("contest_id = ? AND user_id = ?", req.ContestID, req.UserID).First(&existing).Error; err == nil {
		if !existing.DeletedAt.Valid {
			// 已存在则返回现有信息
			c.JSON(http.StatusOK, gin.H{
				"message": "该候选人已拥有此考试权限",
				"data": gin.H{
					"accessKey": existing.AccessKey,
					"link":      "/exam/enter?token=" + existing.AccessKey, // 示例前台链接
				},
			})
			return
		}

		// 软删除记录恢复并重新发放 AccessKey
		accessKey = GenerateAccessKey()
		updates := map[string]interface{}{
			"deleted_at":       nil,
			"access_key":       accessKey,
			"status":           "allowed",
			"first_login_time": nil,
			"submit_time":      nil,
			"login_ip":         "",
			"score":            0,
			"updated_at":       time.Now(),
		}

		if err := config.DB.Unscoped().Model(&models.ContestUser{}).
			Where("contest_id = ? AND user_id = ?", req.ContestID, req.UserID).
			Updates(updates).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "恢复权限失败: " + err.Error()})
			return
		}
	} else if !errors.Is(err, gorm.ErrRecordNotFound) {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询权限失败: " + err.Error()})
		return
	}

	// 2. 如果不存在记录则创建 ContestUser 记录
	if accessKey == "" {
		accessKey = GenerateAccessKey()
		newRecord := models.ContestUser{
			ContestID: req.ContestID,
			UserID:    req.UserID,
			AccessKey: accessKey,
			Status:    "allowed",
		}

		if err := config.DB.Create(&newRecord).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "数据库写入失败: " + err.Error()})
			return
		}
	}

	// 4. 获取辅助信息用于邮件 (这里查一下信息返回给HR前端)
	var user models.User
	var contest models.Contest
	config.DB.First(&user, req.UserID)
	config.DB.First(&contest, req.ContestID)

	// 5. 发送正式邮件
	emailBody := fmt.Sprintf(`
		<h3>您被邀请参加考试: %s</h3>
		<p>亲爱的 %s:</p>
		<p>您已获准参加考试 <b>%s</b>。</p>
		<p><b>开始时间:</b> %s UTC</p>
		<p><b>考试时长:</b> %d 分钟 (0表示不限制)</p>
		<p>请登录平台查看并参加考试。</p>
	`, contest.Title, user.Username, contest.Title, contest.StartTime.Format("2006-01-02 15:04"), contest.Duration)

	go utils.SendEmail(user.Email, "考试邀请函: "+contest.Title, emailBody)

	c.JSON(http.StatusOK, gin.H{
		"message": "权限授予成功，准备发送邮件",
		"data": gin.H{
			"contestTitle": contest.Title,
			"candidate":    user.Username,
			"accessKey":    accessKey,
			"inviteLink":   "http://your-company-oj.com/exam/invite/" + accessKey, // 专属链接示例
		},
	})
}

// RevokeExamPermission 撤销考试权限
func RevokeExamPermission(c *gin.Context) {
	contestID := c.Query("contestId")
	userID := c.Query("userId")

	if contestID == "" || userID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "缺少参数"})
		return
	}

	// 执行软删除
	if err := config.DB.Where("contest_id = ? AND user_id = ?", contestID, userID).Delete(&models.ContestUser{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "撤销失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "权限已撤销"})
}

// GetExamCandidatesList 获取某场考试的候选人列表
func GetExamCandidatesList(c *gin.Context) {
	contestID := c.Param("contestId")
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "10"))

	var items []struct { // 定义临时结构用于Join查询结果，包含ContestUser和User的信息
		models.ContestUser
		Username string `json:"username"`
		Email    string `json:"email"`
	}
	var total int64

	// 查询该场考试的所有关联记录 (过滤软删除)
	// 注意表名：contest_users, users
	db := config.DB.Table("contest_users").
		Select("contest_users.*, users.username, users.email").
		Joins("left join users on users.id = contest_users.user_id").
		Where("contest_users.contest_id = ? AND contest_users.deleted_at IS NULL", contestID)

	db.Count(&total)

	offset := (page - 1) * pageSize
	if err := db.Order("contest_users.id desc").Offset(offset).Limit(pageSize).Scan(&items).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取列表失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"list":  items,
		"total": total,
	})
}
