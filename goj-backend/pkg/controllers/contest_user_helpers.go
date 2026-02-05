package controllers

import (
	"time"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
)

const contestSubmitGrace = 30 * time.Second

// maybeAutoSubmitContestUser 在私有赛中检查个人时长是否超时，超时则自动交卷。
// 返回值表示是否发生了自动交卷。
func maybeAutoSubmitContestUser(contest *models.Contest, cu *models.ContestUser, now time.Time) bool {
	if contest == nil || cu == nil {
		return false
	}
	if contest.Role == "public" {
		return false
	}
	if cu.Status == "submitted" {
		return false
	}
	if contest.Duration <= 0 || cu.FirstLoginTime == nil {
		return false
	}

	deadline := cu.FirstLoginTime.Add(time.Duration(contest.Duration) * time.Minute)
	if now.After(deadline.Add(contestSubmitGrace)) {
		_ = config.DB.Model(&models.ContestUser{}).Where("id = ?", cu.ID).Updates(map[string]any{
			"status":      "submitted",
			"submit_time": now,
		}).Error
		cu.Status = "submitted"
		return true
	}
	return false
}
