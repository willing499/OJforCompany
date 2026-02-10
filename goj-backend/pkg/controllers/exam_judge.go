package controllers

import (
	"log"
	"strings"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
)

// JudgeUserExamAnswers 判定用户所有选择题和填空题答案
func JudgeUserExamAnswers(contestID uint, userID uint) (int, error) {
	// 获取比赛信息以读取题目分数配置
	var contest models.Contest
	if err := config.DB.First(&contest, contestID).Error; err != nil {
		log.Printf("[Judge] Failed to get contest %d: %v", contestID, err)
		return 0, err
	}

	// 获取用户所有答题记录
	var answers []models.UserExamAnswer
	if err := config.DB.Where("exam_id = ? AND user_id = ?", contestID, userID).
		Find(&answers).Error; err != nil {
		return 0, err
	}

	judgedCount := 0

	for _, answer := range answers {
		// 获取题目详情
		var examQuestion models.ExamQuestion
		if err := config.DB.Where("problem_id = ?", answer.ProblemID).First(&examQuestion).Error; err != nil {
			log.Printf("[Judge] Failed to get exam question for problem %s: %v", answer.ProblemID, err)
			continue
		}

		// 从比赛配置中获取题目分数
		maxScore := 10 // 默认10分
		if contest.ProblemScores != nil {
			if configuredScore, exists := contest.ProblemScores[answer.ProblemID]; exists && configuredScore > 0 {
				maxScore = configuredScore
			}
		}

		// 根据题型判题
		var isCorrect bool
		var score int

		if examQuestion.QuestionType == models.QuestionTypeChoice {
			isCorrect, score = judgeChoiceQuestion(&answer, &examQuestion, maxScore)
		} else if examQuestion.QuestionType == models.QuestionTypeBlank {
			isCorrect, score = judgeBlankQuestion(&answer, &examQuestion, maxScore)
		} else {
			// 编程题不在这里判
			continue
		}

		// 更新判题结果
		if err := config.DB.Model(&answer).Updates(map[string]interface{}{
			"is_correct": isCorrect,
			"score":      score,
		}).Error; err != nil {
			log.Printf("[Judge] Failed to update answer for problem %s: %v", answer.ProblemID, err)
			continue
		}

		judgedCount++
		log.Printf("[Judge] Problem %s: %v, Score: %d/%d", answer.ProblemID, isCorrect, score, maxScore)
	}

	return judgedCount, nil
}

// judgeChoiceQuestion 判定选择题
func judgeChoiceQuestion(answer *models.UserExamAnswer, examQuestion *models.ExamQuestion, maxScore int) (bool, int) {
	if examQuestion.ChoiceDetail == nil {
		return false, 0
	}

	correctAnswer := examQuestion.ChoiceDetail.CorrectAnswer
	userAnswer := strings.TrimSpace(answer.UserAnswer)

	// 标准化答案（去除空格，按字母排序）
	correctOptions := strings.Split(correctAnswer, ",")
	userOptions := strings.Split(userAnswer, ",")

	// 去除空格并排序
	for i := range correctOptions {
		correctOptions[i] = strings.TrimSpace(correctOptions[i])
	}
	for i := range userOptions {
		userOptions[i] = strings.TrimSpace(userOptions[i])
	}

	// 转换为map方便比较
	correctMap := make(map[string]bool)
	for _, opt := range correctOptions {
		if opt != "" {
			correctMap[opt] = true
		}
	}

	userMap := make(map[string]bool)
	for _, opt := range userOptions {
		if opt != "" {
			userMap[opt] = true
		}
	}

	// 计算正确数和错误数
	correctCount := 0
	wrongCount := 0

	for opt := range userMap {
		if correctMap[opt] {
			correctCount++
		} else {
			wrongCount++
		}
	}

	// 判断是否完全正确
	if correctCount == len(correctMap) && wrongCount == 0 {
		return true, maxScore
	}

	// 多选题部分得分逻辑
	if examQuestion.ChoiceDetail.ChoiceType == "MULTIPLE" {
		// 有错选：0分
		if wrongCount > 0 {
			return false, 0
		}
		// 部分正确（未选全但没有错选）：按比例给分 × 0.5
		if correctCount > 0 && correctCount < len(correctMap) {
			partialScore := int(float64(maxScore) * float64(correctCount) / float64(len(correctMap)) * 0.5)
			return false, partialScore
		}
	}

	// 单选题或其他情况：不正确不得分
	return false, 0
}

// judgeBlankQuestion 判定填空题
func judgeBlankQuestion(answer *models.UserExamAnswer, examQuestion *models.ExamQuestion, maxScore int) (bool, int) {
	if examQuestion.BlankDetail == nil {
		return false, 0
	}

	userAnswer := answer.UserAnswer
	correctAnswers := examQuestion.BlankDetail.CorrectAnswers
	caseSensitive := examQuestion.BlankDetail.CaseSensitive

	// 去除首尾空格
	userAnswer = strings.TrimSpace(userAnswer)

	// 检查是否匹配任意一个正确答案
	for _, correctAns := range correctAnswers {
		correctAns = strings.TrimSpace(correctAns)

		var match bool
		if caseSensitive {
			match = userAnswer == correctAns
		} else {
			match = strings.EqualFold(userAnswer, correctAns)
		}

		if match {
			return true, maxScore
		}
	}

	return false, 0
}
