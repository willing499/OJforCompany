package models

import (
	"time"

	"gorm.io/datatypes"
	"gorm.io/gorm"
)

// ExamMonitorEvent 监控事件日志（记录所有监控过程中的事件）
type ExamMonitorEvent struct {
	ID        uint           `json:"id" gorm:"primarykey;autoIncrement"`
	ExamID    string         `json:"examId" gorm:"type:varchar(10);index;not null"` // 关联考试ID
	UserID    uint           `json:"userId" gorm:"index;not null"`                  // 关联用户ID
	SessionID string         `json:"sessionId" gorm:"type:varchar(100);index"`      // 会话ID（每次监控启动生成唯一ID）
	EventType string         `json:"eventType" gorm:"type:varchar(50);not null"`    // 事件类型
	Timestamp int64          `json:"timestamp" gorm:"not null"`                     // 事件时间戳（毫秒）
	Metadata  datatypes.JSON `json:"metadata" gorm:"type:json"`                     // 元数据（JSON格式）
	CreatedAt time.Time
	DeletedAt gorm.DeletedAt `gorm:"index"`
}

func (ExamMonitorEvent) TableName() string {
	return "exam_monitor_events"
}

// 事件类型常量
const (
	EventTypeMonitorStart     = "monitor_start"      // 监控启动
	EventTypeMonitorStop      = "monitor_stop"       // 监控正常结束
	EventTypeMonitorInterrupt = "monitor_interrupt"  // 监控中断（刷新/关闭页面）
	EventTypeScreenSwitch     = "screen_switch"      // 切屏行为
	EventTypeWindowBlur       = "window_blur"        // 窗口失焦
	EventTypePermissionRevoke = "permission_revoked" // 权限被撤销
	EventTypeNetworkError     = "network_error"      // 网络错误
)

// ExamMonitorSession 监控会话汇总（用于计算监控覆盖率）
type ExamMonitorSession struct {
	ID             uint           `json:"id" gorm:"primarykey;autoIncrement"`
	ExamID         string         `json:"examId" gorm:"type:varchar(10);index;not null"`
	UserID         uint           `json:"userId" gorm:"index;not null"`
	SessionID      string         `json:"sessionId" gorm:"type:varchar(100);uniqueIndex;not null"` // 唯一会话ID
	StartTime      int64          `json:"startTime" gorm:"not null"`                               // 监控开始时间（毫秒时间戳）
	EndTime        int64          `json:"endTime"`                                                 // 监控结束时间
	Duration       int64          `json:"duration"`                                                // 持续时长（毫秒）
	EndReason      string         `json:"endReason" gorm:"type:varchar(50)"`                       // 结束原因：normal_finish/page_unload/timeout
	ViolationCount int            `json:"violationCount" gorm:"default:0"`                         // 违规次数
	Metadata       datatypes.JSON `json:"metadata" gorm:"type:json"`                               // 额外元数据
	CreatedAt      time.Time
	UpdatedAt      time.Time
	DeletedAt      gorm.DeletedAt `gorm:"index"`
}

func (ExamMonitorSession) TableName() string {
	return "exam_monitor_sessions"
}
