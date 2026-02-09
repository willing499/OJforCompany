package utils

import (
	"sort"
	"strings"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
)

// ExamJudgeService 考试判题服务
type ExamJudgeService struct{}

// NewExamJudgeService 创建考试判题服务
func NewExamJudgeService() *ExamJudgeService {
	return &ExamJudgeService{}
}

// JudgeChoiceQuestion 判断选择题
// 返回值：是否完全正确，部分正确的数量（用于多选题部分得分）
func (s *ExamJudgeService) JudgeChoiceQuestion(userAnswer string, detail *models.ChoiceDetail) (bool, int) {
	if detail == nil {
		return false, 0
	}

	userAnswer = strings.TrimSpace(strings.ToUpper(userAnswer))
	correctAnswer := strings.TrimSpace(strings.ToUpper(detail.CorrectAnswer))

	if detail.ChoiceType == models.ChoiceTypeSingle {
		// 单选题：完全匹配
		return userAnswer == correctAnswer, 0
	}

	// 多选题处理
	userAnswers := strings.Split(userAnswer, ",")
	correctAnswers := strings.Split(correctAnswer, ",")

	// 去除空格并排序
	for i := range userAnswers {
		userAnswers[i] = strings.TrimSpace(userAnswers[i])
	}
	for i := range correctAnswers {
		correctAnswers[i] = strings.TrimSpace(correctAnswers[i])
	}

	// 去除空字符串
	userAnswers = removeEmpty(userAnswers)
	correctAnswers = removeEmpty(correctAnswers)

	sort.Strings(userAnswers)
	sort.Strings(correctAnswers)

	userStr := strings.Join(userAnswers, ",")
	correctStr := strings.Join(correctAnswers, ",")

	isCorrect := userStr == correctStr

	// 多选题部分正确逻辑（可选）
	partialScore := 0
	if !isCorrect {
		correctCount := 0
		wrongCount := 0

		// 统计正确选项数量
		for _, ua := range userAnswers {
			found := false
			for _, ca := range correctAnswers {
				if ua == ca {
					correctCount++
					found = true
					break
				}
			}
			if !found {
				wrongCount++
			}
		}

		// 只有没有选错时，才给部分分
		if wrongCount == 0 && correctCount > 0 {
			partialScore = correctCount
		}
	}

	return isCorrect, partialScore
}

// JudgeBlankQuestion 判断填空题
func (s *ExamJudgeService) JudgeBlankQuestion(userAnswer string, detail *models.BlankDetail) bool {
	if detail == nil || len(detail.CorrectAnswers) == 0 {
		return false
	}

	userAnswer = strings.TrimSpace(userAnswer)

	// 遍历所有可能的正确答案
	for _, correct := range detail.CorrectAnswers {
		correct = strings.TrimSpace(correct)

		if detail.CaseSensitive {
			// 区分大小写
			if userAnswer == correct {
				return true
			}
		} else {
			// 不区分大小写
			if strings.EqualFold(userAnswer, correct) {
				return true
			}
		}
	}

	return false
}

// CalculateScore 计算得分
// fullScore: 满分
// isFullCorrect: 是否完全正确
// partialCorrect: 部分正确数（仅用于多选题）
// totalOptions: 总选项数（仅用于多选题）
func (s *ExamJudgeService) CalculateScore(fullScore int, isFullCorrect bool, partialCorrect int, totalOptions int) int {
	if isFullCorrect {
		return fullScore
	}

	// 多选题部分得分逻辑
	if partialCorrect > 0 && totalOptions > 0 {
		// 部分分 = (正确选项数 / 总正确选项数) * 满分 * 0.5
		return int(float64(partialCorrect) / float64(totalOptions) * float64(fullScore) * 0.5)
	}

	return 0
}

// removeEmpty 移除空字符串
func removeEmpty(arr []string) []string {
	var result []string
	for _, s := range arr {
		if s != "" {
			result = append(result, s)
		}
	}
	return result
}
