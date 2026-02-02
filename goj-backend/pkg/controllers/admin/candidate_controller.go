package admin

import (
	"crypto/rand"
	"fmt"
	"net/http"
	"strconv"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/utils"
	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

// AddCandidateRequest 添加候选人请求结构
type AddCandidateRequest struct {
	Name  string `json:"name" binding:"required"`
	Email string `json:"email" binding:"required,email"`
	// 可选的额外信息
	Phone string `json:"phone"`
}

// UpdateCandidateRequest 更新候选人请求结构
type UpdateCandidateRequest struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"` // 可选：若不为空则修改密码
}

// GenerateRandomPassword 生成随机密码
func GenerateRandomPassword(length int) string {
	bytes := make([]byte, length)
	rand.Read(bytes)
	const letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	result := make([]byte, length)
	for i, b := range bytes {
		result[i] = letters[b%byte(len(letters))]
	}
	return string(result)
}

// AddCandidate 添加候选人，自动创建 User 账号
func AddCandidate(c *gin.Context) {
	var req AddCandidateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误: " + err.Error()})
		return
	}

	// 1. 检查邮箱是否已存在
	var existingUser models.User
	if err := config.DB.Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "该邮箱已注册"})
		return
	}

	// 2. 生成随机密码
	randomPwd := GenerateRandomPassword(8)

	// 3. 加密密码
	hash, err := bcrypt.GenerateFromPassword([]byte(randomPwd), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "密码加密失败"})
		return
	}

	// 4. 创建账号
	newUser := models.User{
		Username:     req.Name, // 候选人姓名直接作为用户名
		Email:        req.Email,
		PasswordHash: string(hash),
		Role:         "user", // 默认角色
	}

	if err := config.DB.Create(&newUser).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建用户失败"})
		return
	}

	// 5. 发送账号密码邮件
	emailBody := fmt.Sprintf(`
		<h3>欢迎加入考试平台</h3>
		<p>您的账号已创建：</p>
		<ul>
			<li>用户名: %s</li>
			<li>密码: %s</li>
		</ul>
		<p>请妥善保管。</p>
	`, newUser.Username, randomPwd)

	go utils.SendEmail(req.Email, "您的考试平台账号", emailBody)

	c.JSON(http.StatusOK, gin.H{
		"message": "候选人账号创建成功",
		"data": gin.H{
			"userId":   newUser.ID,
			"username": newUser.Username,
			"email":    newUser.Email,
			"password": randomPwd, // 返回明文密码，HR可手动告知或通过上述邮件逻辑发送
		},
	})
}

// GetCandidates 获取候选人列表 (支持分页和搜索)
func GetCandidates(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "10"))
	keyword := c.Query("keyword")

	var users []models.User
	var total int64

	// 仅筛选普通用户作为候选人 (假设管理员是admin, 候选人是user)
	query := config.DB.Model(&models.User{}).Where("role = ?", "user")

	if keyword != "" {
		query = query.Where("username LIKE ? OR email LIKE ?", "%"+keyword+"%", "%"+keyword+"%")
	}

	query.Count(&total)

	offset := (page - 1) * pageSize
	if err := query.Order("id desc").Offset(offset).Limit(pageSize).Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取列表失败"})
		return
	}

	// 转换返回格式，清除敏感信息
	var result []gin.H
	for _, u := range users {
		result = append(result, gin.H{
			"id":        u.ID,
			"username":  u.Username,
			"email":     u.Email,
			"createdAt": u.CreatedAt,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"list":  result,
		"total": total,
	})
}

// UpdateCandidate 更新候选人信息
func UpdateCandidate(c *gin.Context) {
	id := c.Param("id")
	var req UpdateCandidateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	var user models.User
	if err := config.DB.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
		return
	}

	updates := make(map[string]interface{})
	if req.Name != "" {
		updates["username"] = req.Name
	}
	if req.Email != "" {
		// 简单的查重
		var exist models.User
		if err := config.DB.Where("email = ? AND id != ?", req.Email, id).First(&exist).Error; err == nil {
			c.JSON(http.StatusConflict, gin.H{"error": "邮箱已被使用"})
			return
		}
		updates["email"] = req.Email
	}
	if req.Password != "" {
		hash, _ := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
		updates["password_hash"] = string(hash)
	}

	if err := config.DB.Model(&user).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "更新失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "更新成功"})
}

// DeleteCandidate 删除候选人
func DeleteCandidate(c *gin.Context) {
	id := c.Param("id")

	if err := config.DB.Delete(&models.User{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}
