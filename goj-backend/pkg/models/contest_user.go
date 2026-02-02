package models

import (
	"time"

	"gorm.io/gorm"
)

// ContestUser 考试-候选人关联表 (即“准考证”表)
// 记录谁被邀请参加哪场考试，以及考试的状态和最终成绩
type ContestUser struct {
	ID        uint           `gorm:"primarykey" json:"id"`
	CreatedAt time.Time      `json:"createdAt"`
	UpdatedAt time.Time      `json:"updatedAt"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// 核心关联：只有存在这条记录，才代表被邀请了
	ContestID string `gorm:"index;not null;uniqueIndex:idx_contest_user" json:"contestId"` // 注意：原项目 ContestID 是 string 类型的 ID
	UserID    uint   `gorm:"index;not null;uniqueIndex:idx_contest_user" json:"userId"`

	Score int `gorm:"default:0" json:"score"` // 最终得分

	// 权限与流程控制字段
	// 1. 唯一准考证号/Token：用于生成专属链接，防止简单的URL猜测
	AccessKey string `gorm:"size:64;unique;not null" json:"accessKey"`

	// 2. 状态机：严格控制流程
	// allowed：已授予考试权限，尚未开始
	// running: 正在答题中
	// submitted: 已交卷 (不可再进)
	Status string `gorm:"size:20;default:'allowed'" json:"status"`

	// 3. 时间锁：防止一人多次刷题或超时重考
	FirstLoginTime *time.Time `json:"firstLoginTime"` // 第一次进入考试的时间
	SubmitTime     *time.Time `json:"submitTime"`     // 交卷时间

	// 4. 设备/IP指纹 (可选，防代考)
	LoginIP string `gorm:"size:50" json:"loginIp"`
}

func (ContestUser) TableName() string {
	return "contest_users"
}
