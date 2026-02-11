package models

import (
	"database/sql/driver"
	"encoding/json"
	"time"

	"gorm.io/gorm"
)

type Contest struct {
	ID               string `json:"id" gorm:"primarykey;type:varchar(10)"` // 5位数字编号
	CreatedAt        time.Time
	UpdatedAt        time.Time
	DeletedAt        gorm.DeletedAt   `gorm:"index"`
	Title            string           `json:"title" gorm:"type:varchar(100);not null"`
	Description      string           `json:"description" gorm:"type:text"`
	StartTime        time.Time        `json:"startTime" gorm:"type:datetime;not null"`
	EndTime          time.Time        `json:"endTime" gorm:"type:datetime;not null"`
	Role             string           `json:"role" gorm:"type:varchar(20);default:public"` // public, private
	Status           string           `json:"status" gorm:"type:varchar(20)"`              // not_started, running, ended
	ParticipantCount int64            `json:"participantCount" gorm:"default:0"`
	Problems         string           `json:"problems" gorm:"type:text"`          // 题目ID列表，用逗号分隔
	ProblemScores    ProblemScoresMap `json:"problemScores" gorm:"type:json"`     // 题目分数映射
	TotalScore       int              `json:"totalScore" gorm:"default:0"`        // 比赛总分
	PenaltyTime      int              `json:"penaltyTime" gorm:"default:20"`      // 罚时（分钟）
	Duration         int              `json:"duration" gorm:"default:0"`          // 考试时长限制（分钟），0代表不限制（以起止时间为准）
	EnableMonitor    bool             `json:"enableMonitor" gorm:"default:false"` // 是否开启监控
}

func (Contest) TableName() string {
	return "contests"
}

// ProblemScoresMap 题目分数映射
type ProblemScoresMap map[string]int

// Value 实现 driver.Valuer 接口
func (ps ProblemScoresMap) Value() (driver.Value, error) {
	if ps == nil {
		return json.Marshal(map[string]int{})
	}
	return json.Marshal(ps)
}

// Scan 实现 sql.Scanner 接口
func (ps *ProblemScoresMap) Scan(value interface{}) error {
	if value == nil {
		*ps = make(ProblemScoresMap)
		return nil
	}
	bytes, ok := value.([]byte)
	if !ok {
		bytes = []byte(value.(string))
	}
	var m map[string]int
	if err := json.Unmarshal(bytes, &m); err != nil {
		*ps = make(ProblemScoresMap)
		return err
	}
	*ps = m
	return nil
}

// 添加自定义 JSON 序列化方法
func (c Contest) MarshalJSON() ([]byte, error) {
	type Alias Contest
	return json.Marshal(&struct {
		Alias
		StartTime string `json:"startTime"`
		EndTime   string `json:"endTime"`
	}{
		Alias:     Alias(c),
		StartTime: c.StartTime.UTC().Format(time.RFC3339),
		EndTime:   c.EndTime.UTC().Format(time.RFC3339),
	})
}
