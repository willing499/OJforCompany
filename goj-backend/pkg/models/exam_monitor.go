package models

import (
	"time"

	"gorm.io/gorm"
)

// ExamMonitorRecord 监控记录表
type ExamMonitorRecord struct {
	ID           uint   `json:"id" gorm:"primarykey;autoIncrement"`
	ExamID       string `json:"examId" gorm:"type:varchar(10);index;not null"`       // 关联考试ID
	UserID       uint   `json:"userId" gorm:"index;not null"`                        // 关联用户ID
	ResourceType int    `json:"resourceType" gorm:"type:tinyint;not null;default:0"` // 0:屏幕录制 1:摄像头 2:异常日志
	FilePath     string `json:"filePath" gorm:"type:varchar(500);not null"`          // 本地存储路径
	StorageType  int    `json:"storageType" gorm:"type:tinyint;not null;default:0"`  // 0:Local 1:OSS
	Status       int    `json:"status" gorm:"type:tinyint;not null;default:0"`       // 0:录制中 1:已完成 2:异常
	CreatedAt    time.Time
	UpdatedAt    time.Time
	DeletedAt    gorm.DeletedAt `gorm:"index"`
}

func (ExamMonitorRecord) TableName() string {
	return "exam_monitor_records"
}

// 资源类型常量
const (
	ResourceTypeScreen   = 0 // 屏幕录制
	ResourceTypeCamera   = 1 // 摄像头
	ResourceTypeEventLog = 2 // 异常日志
)

// 存储类型常量
const (
	StorageTypeLocal = 0
	StorageTypeOSS   = 1
)

// 录制状态常量
const (
	RecordStatusRecording = 0
	RecordStatusCompleted = 1
	RecordStatusError     = 2
)
