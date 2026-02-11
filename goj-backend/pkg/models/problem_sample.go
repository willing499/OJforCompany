package models

import (
	"time"

	"gorm.io/gorm"
)

// ProblemSample 题目样例配置
type ProblemSample struct {
	ProblemID   string `json:"problemId" gorm:"primarykey;type:varchar(10)"`   // 题目ID
	SampleCount int    `json:"sampleCount" gorm:"type:int;not null;default:0"` // 样例数量（前n组测试数据）
	CreatedAt   time.Time
	UpdatedAt   time.Time
	DeletedAt   gorm.DeletedAt `gorm:"index"`
}

func (ProblemSample) TableName() string {
	return "problem_samples"
}
