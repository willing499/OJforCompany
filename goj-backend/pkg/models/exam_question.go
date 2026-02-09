package models

import (
	"database/sql/driver"
	"encoding/json"
)

// QuestionType 题目类型
const (
	QuestionTypeProgram = "PROGRAM" // 编程题
	QuestionTypeChoice  = "CHOICE"  // 选择题
	QuestionTypeBlank   = "BLANK"   // 填空题
)

// ChoiceType 选择题类型
const (
	ChoiceTypeSingle   = "SINGLE"   // 单选
	ChoiceTypeMultiple = "MULTIPLE" // 多选
)

// ChoiceDetail 选择题详情
type ChoiceDetail struct {
	ChoiceType    string            `json:"choiceType"`    // SINGLE 或 MULTIPLE
	Options       map[string]string `json:"options"`       // {"A": "选项A内容", "B": "选项B内容", ...}
	CorrectAnswer string            `json:"correctAnswer"` // 单选: "A", 多选: "A,B,C"
}

// Value 实现 driver.Valuer 接口
func (cd ChoiceDetail) Value() (driver.Value, error) {
	return json.Marshal(cd)
}

// Scan 实现 sql.Scanner 接口
func (cd *ChoiceDetail) Scan(value interface{}) error {
	if value == nil {
		return nil
	}
	bytes, ok := value.([]byte)
	if !ok {
		return json.Unmarshal([]byte(value.(string)), cd)
	}
	return json.Unmarshal(bytes, cd)
}

// BlankDetail 填空题详情
type BlankDetail struct {
	CorrectAnswers []string `json:"correctAnswers"` // 可能有多个正确答案
	CaseSensitive  bool     `json:"caseSensitive"`  // 是否区分大小写
	BlankCount     int      `json:"blankCount"`     // 空格数量（默认1）
}

// Value 实现 driver.Valuer 接口
func (bd BlankDetail) Value() (driver.Value, error) {
	return json.Marshal(bd)
}

// Scan 实现 sql.Scanner 接口
func (bd *BlankDetail) Scan(value interface{}) error {
	if value == nil {
		return nil
	}
	bytes, ok := value.([]byte)
	if !ok {
		return json.Unmarshal([]byte(value.(string)), bd)
	}
	return json.Unmarshal(bytes, bd)
}

// ExamQuestion 考试题目表（用于选择题和填空题）
type ExamQuestion struct {
	ID           uint          `gorm:"primarykey;autoIncrement"`
	ProblemID    string        `gorm:"index;type:varchar(10);not null"` // 关联到Problem表
	QuestionType string        `gorm:"type:varchar(20);not null"`       // CHOICE 或 BLANK
	ChoiceDetail *ChoiceDetail `gorm:"type:json"`                       // 选择题详情（仅选择题有值）
	BlankDetail  *BlankDetail  `gorm:"type:json"`                       // 填空题详情（仅填空题有值）
}

func (ExamQuestion) TableName() string {
	return "exam_questions"
}

// UserExamAnswer 用户答题记录表
type UserExamAnswer struct {
	ID         uint   `gorm:"primarykey;autoIncrement"`
	ExamID     uint   `gorm:"index;not null"`                  // 考试ID（对应Contest）
	UserID     uint   `gorm:"index;not null"`                  // 用户ID
	ProblemID  string `gorm:"index;type:varchar(10);not null"` // 题目ID
	UserAnswer string `gorm:"type:text"`                       // 用户答案
	IsCorrect  *bool  `gorm:"type:boolean"`                    // 是否正确（考试结束后才判定）
	Score      int    `gorm:"default:0"`                       // 得分
	SubmitTime int64  `gorm:"not null"`                        // 提交时间戳
}

func (UserExamAnswer) TableName() string {
	return "user_exam_answers"
}
