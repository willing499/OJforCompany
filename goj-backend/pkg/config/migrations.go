package config

import (
	"fmt"
	"log"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
)

func AutoMigrate() error {
	// 自动迁移所有模型
	if err := DB.AutoMigrate(
		&models.User{},
		&models.Problem{},
		&models.Submission{},
		&models.Contest{},
		&models.ContestParticipant{},
		&models.Discussion{},
		&models.Comment{},
		&models.UserProblemStatus{},
		&models.ContestSubmissionStatus{},
		&models.DiscussionLike{},
		&models.DiscussionStar{},
		&models.RatingHistory{},
		&models.WebsiteSetting{},
		&models.ContestUser{},
		&models.ExamQuestion{},
		&models.UserExamAnswer{},
		&models.ProblemSample{},      // 题目样例配置表
		&models.ExamMonitorRecord{},  // 考试监控记录表
		&models.ExamMonitorEvent{},   // 监控事件日志表（NEW）
		&models.ExamMonitorSession{}, // 监控会话汇总表（NEW）
	); err != nil {
		log.Printf("Failed to migrate database: %v", err)
		return err
	}

	// 添加新的列
	if err := DB.AutoMigrate(&models.Submission{}); err != nil {
		return fmt.Errorf("failed to migrate database: %v", err)
	}

	// 检查列是否存在，如果不存在则添加
	if !DB.Migrator().HasColumn(&models.Submission{}, "testcases_status") {
		if err := DB.Migrator().AddColumn(&models.Submission{}, "testcases_status"); err != nil {
			return fmt.Errorf("failed to add testcases_status column: %v", err)
		}
	}

	if !DB.Migrator().HasColumn(&models.Submission{}, "testcases_info") {
		if err := DB.Migrator().AddColumn(&models.Submission{}, "testcases_info"); err != nil {
			return fmt.Errorf("failed to add testcases_info column: %v", err)
		}
	}

	// 添加 question_type 列到 problems 表
	if !DB.Migrator().HasColumn(&models.Problem{}, "question_type") {
		if err := DB.Migrator().AddColumn(&models.Problem{}, "question_type"); err != nil {
			return fmt.Errorf("failed to add question_type column: %v", err)
		}
		log.Println("Added question_type column to problems table")

		// 将现有题目的类型设置为 PROGRAM（编程题）
		if err := DB.Exec("UPDATE problems SET question_type = 'PROGRAM' WHERE question_type IS NULL OR question_type = ''").Error; err != nil {
			return fmt.Errorf("failed to update existing problems question_type: %v", err)
		}
		log.Println("Updated existing problems to PROGRAM type")

		// 根据 exam_questions 表更新题目类型
		if err := DB.Exec(`
			UPDATE problems p
			INNER JOIN exam_questions eq ON p.id = eq.problem_id
			SET p.question_type = eq.question_type
		`).Error; err != nil {
			log.Printf("Warning: failed to sync question_type from exam_questions: %v", err)
		} else {
			log.Println("Synced question_type from exam_questions table")
		}
	}

	// 添加 real_name 和 school 列到 users 表
	if !DB.Migrator().HasColumn(&models.User{}, "real_name") {
		if err := DB.Migrator().AddColumn(&models.User{}, "real_name"); err != nil {
			return fmt.Errorf("failed to add real_name column: %v", err)
		}
		log.Println("Added real_name column to users table")
	}

	if !DB.Migrator().HasColumn(&models.User{}, "school") {
		if err := DB.Migrator().AddColumn(&models.User{}, "school"); err != nil {
			return fmt.Errorf("failed to add school column: %v", err)
		}
		log.Println("Added school column to users table")
	}

	// 添加 problem_scores 列到 contests 表
	if !DB.Migrator().HasColumn(&models.Contest{}, "problem_scores") {
		if err := DB.Migrator().AddColumn(&models.Contest{}, "problem_scores"); err != nil {
			return fmt.Errorf("failed to add problem_scores column: %v", err)
		}
		log.Println("Added problem_scores column to contests table")
	}

	// 添加 total_score 列到 contests 表
	if !DB.Migrator().HasColumn(&models.Contest{}, "total_score") {
		if err := DB.Migrator().AddColumn(&models.Contest{}, "total_score"); err != nil {
			return fmt.Errorf("failed to add total_score column: %v", err)
		}
		log.Println("Added total_score column to contests table")

		// 设置默认值为 0
		if err := DB.Exec("UPDATE contests SET total_score = 0 WHERE total_score IS NULL").Error; err != nil {
			log.Printf("Warning: failed to set default total_score: %v", err)
		}
	}

	// 创建 discussion_seq 表
	if err := DB.Exec(`
		CREATE TABLE IF NOT EXISTS discussion_seq (
			id BIGINT NOT NULL AUTO_INCREMENT,
			PRIMARY KEY (id)
		) ENGINE=InnoDB;
	`).Error; err != nil {
		return fmt.Errorf("failed to create discussion_seq table: %v", err)
	}

	// 添加 enable_monitor 列到 contests 表
	if !DB.Migrator().HasColumn(&models.Contest{}, "enable_monitor") {
		if err := DB.Migrator().AddColumn(&models.Contest{}, "enable_monitor"); err != nil {
			return fmt.Errorf("failed to add enable_monitor column: %v", err)
		}
		log.Println("Added enable_monitor column to contests table")
	}

	log.Println("Database migration completed successfully")
	return nil
}
