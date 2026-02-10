package models

import (
	"time"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/types"

	"gorm.io/gorm"
)

type User struct {
	ID           uint `gorm:"primarykey"`
	CreatedAt    time.Time
	UpdatedAt    time.Time
	DeletedAt    gorm.DeletedAt `gorm:"index"`
	Username     string         `gorm:"size:50;not null"`
	Email        string         `gorm:"size:100;not null;unique"`
	PasswordHash string         `gorm:"size:255;not null"`

	// 个人信息字段
	RealName string `gorm:"size:100"` // 真实姓名
	School   string `gorm:"size:200"` // 学校

	// 以下弃用
	Avatar           string `gorm:"size:255"`             // 用户头像URL
	Bio              string `gorm:"type:text"`            // 用户个人简介
	Role             string `gorm:"size:20;default:user"` // 用户角色，如"user", "admin"
	Submissions      int64  `gorm:"default:0"`
	AcceptedProblems int64  `gorm:"default:0"`
	Rating           int64  `gorm:"default:1500"`
	AcceptedCount    uint   `gorm:"default:0" json:"acceptedCount"`
}

func (User) TableName() string {
	return "users"
}

func (u *User) ToDTO() *types.User {
	return &types.User{
		ID:               u.ID,
		Username:         u.Username,
		Email:            u.Email,
		RealName:         u.RealName,
		School:           u.School,
		Avatar:           u.Avatar,
		Bio:              u.Bio,
		Role:             u.Role,
		Submissions:      u.Submissions,
		AcceptedProblems: u.AcceptedProblems,
		Rating:           u.Rating,
		CreatedAt:        u.CreatedAt,
		UpdatedAt:        u.UpdatedAt,
	}
}
