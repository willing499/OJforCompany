package controllers

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
	"github.com/gin-gonic/gin"
)

const monitorDataDir = "data/monitor"

// UploadMonitorChunk 视频分片上传（追加模式）
// POST /api/monitor/upload-chunk
func UploadMonitorChunk(c *gin.Context) {
	userID, _ := c.Get("userID")
	uid := userID.(uint)

	examID := c.PostForm("exam_id")
	recordType := c.PostForm("type") // "screen" or "camera"

	if examID == "" || recordType == "" {
		c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "缺少必要参数"})
		return
	}

	// 验证考试存在且开启监控
	var contest models.Contest
	if err := config.DB.Where("id = ?", examID).First(&contest).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "考试不存在"})
		return
	}
	if !contest.EnableMonitor {
		c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "该考试未开启监控"})
		return
	}

	// 获取上传的分片
	chunk, err := c.FormFile("chunk")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "获取分片数据失败"})
		return
	}

	// 构建存储路径: ./data/monitor/{exam_id}/{user_id}/{type}.webm
	dir := filepath.Join(monitorDataDir, examID, fmt.Sprintf("%d", uid))
	if err := os.MkdirAll(dir, 0755); err != nil {
		log.Printf("[Monitor] Failed to create dir %s: %v", dir, err)
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "创建存储目录失败"})
		return
	}

	filename := recordType + ".webm"
	filePath := filepath.Join(dir, filename)

	// 以追加模式写入文件
	f, err := os.OpenFile(filePath, os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0644)
	if err != nil {
		log.Printf("[Monitor] Failed to open file %s: %v", filePath, err)
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "打开文件失败"})
		return
	}
	defer f.Close()

	src, err := chunk.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "读取分片失败"})
		return
	}
	defer src.Close()

	buf := make([]byte, chunk.Size)
	n, err := src.Read(buf)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "读取分片数据失败"})
		return
	}

	if _, err := f.Write(buf[:n]); err != nil {
		log.Printf("[Monitor] Failed to write chunk: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "写入分片失败"})
		return
	}

	// 确定资源类型
	resourceType := models.ResourceTypeScreen
	if recordType == "camera" {
		resourceType = models.ResourceTypeCamera
	}

	// 更新或创建数据库记录（Upsert）
	var record models.ExamMonitorRecord
	result := config.DB.Where("exam_id = ? AND user_id = ? AND resource_type = ?", examID, uid, resourceType).First(&record)

	if result.RowsAffected == 0 {
		record = models.ExamMonitorRecord{
			ExamID:       examID,
			UserID:       uid,
			ResourceType: resourceType,
			FilePath:     filePath,
			StorageType:  models.StorageTypeLocal,
			Status:       models.RecordStatusRecording,
		}
		config.DB.Create(&record)
	} else {
		// 更新 updated_at 作为心跳
		config.DB.Model(&record).Update("updated_at", time.Now())
	}

	c.JSON(http.StatusOK, gin.H{"code": 200, "message": "分片上传成功"})
}

// LogMonitorEvent 违规事件日志
// POST /api/monitor/log-event
func LogMonitorEvent(c *gin.Context) {
	userID, _ := c.Get("userID")
	uid := userID.(uint)

	var req struct {
		ExamID    string `json:"exam_id" binding:"required"`
		EventType string `json:"event_type" binding:"required"` // screen_switch, tab_switch, window_blur, fullscreen_exit
		Timestamp int64  `json:"timestamp"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "参数错误"})
		return
	}

	if req.Timestamp == 0 {
		req.Timestamp = time.Now().UnixMilli()
	}

	// 构建日志文件路径: ./data/monitor/{exam_id}/{user_id}/events.log
	dir := filepath.Join(monitorDataDir, req.ExamID, fmt.Sprintf("%d", uid))
	if err := os.MkdirAll(dir, 0755); err != nil {
		log.Printf("[Monitor] Failed to create log dir: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "创建日志目录失败"})
		return
	}

	logPath := filepath.Join(dir, "events.log")
	f, err := os.OpenFile(logPath, os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0644)
	if err != nil {
		log.Printf("[Monitor] Failed to open log file: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "打开日志文件失败"})
		return
	}
	defer f.Close()

	// 写入日志行
	logLine := fmt.Sprintf("[%s] user=%d event=%s timestamp=%d\n",
		time.Now().Format("2006-01-02 15:04:05"), uid, req.EventType, req.Timestamp)
	f.WriteString(logLine)

	// 更新或创建日志类型的监控记录
	var record models.ExamMonitorRecord
	result := config.DB.Where("exam_id = ? AND user_id = ? AND resource_type = ?", req.ExamID, uid, models.ResourceTypeEventLog).First(&record)

	if result.RowsAffected == 0 {
		record = models.ExamMonitorRecord{
			ExamID:       req.ExamID,
			UserID:       uid,
			ResourceType: models.ResourceTypeEventLog,
			FilePath:     logPath,
			StorageType:  models.StorageTypeLocal,
			Status:       models.RecordStatusRecording,
		}
		config.DB.Create(&record)
	} else {
		config.DB.Model(&record).Update("updated_at", time.Now())
	}

	c.JSON(http.StatusOK, gin.H{"code": 200, "message": "事件已记录"})
}

// FinishMonitorRecording 结束监控录制（考试交卷时调用）
// POST /api/monitor/finish
func FinishMonitorRecording(c *gin.Context) {
	userID, _ := c.Get("userID")
	uid := userID.(uint)

	var req struct {
		ExamID string `json:"exam_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "参数错误"})
		return
	}

	// 将该用户的所有录制记录状态设为已完成
	config.DB.Model(&models.ExamMonitorRecord{}).
		Where("exam_id = ? AND user_id = ? AND status = ?", req.ExamID, uid, models.RecordStatusRecording).
		Update("status", models.RecordStatusCompleted)

	c.JSON(http.StatusOK, gin.H{"code": 200, "message": "录制已结束"})
}

// GetMonitorStatus 获取考试监控状态（前端进入考试时调用）
// GET /api/monitor/status/:examId
func GetMonitorStatus(c *gin.Context) {
	examID := c.Param("examId")

	var contest models.Contest
	if err := config.DB.Where("id = ?", examID).First(&contest).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "考试不存在"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code": 200,
		"data": gin.H{
			"enableMonitor": contest.EnableMonitor,
		},
	})
}
