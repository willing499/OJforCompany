package controllers

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

const monitorDataDir = "data/monitor"

type monitorSnapshotItem struct {
	Path      string `json:"path"`
	Type      string `json:"type"`
	Timestamp int64  `json:"timestamp"`
	Size      int64  `json:"size"`
	URL       string `json:"url"`
}

func validateMonitorPath(filePath string) (string, error) {
	absPath, err := filepath.Abs(filePath)
	if err != nil {
		return "", fmt.Errorf("非法路径")
	}

	cwd, _ := os.Getwd()
	monitorAbsDir := filepath.Join(cwd, monitorDataDir)
	rel, err := filepath.Rel(monitorAbsDir, absPath)
	if err != nil || strings.HasPrefix(rel, "..") || filepath.IsAbs(rel) {
		return "", fmt.Errorf("无权访问此文件")
	}

	return absPath, nil
}

func listMonitorSnapshots(examID string, userID string) []monitorSnapshotItem {
	snapshotDir := filepath.Join(monitorDataDir, examID, userID, "snapshots")
	entries, err := os.ReadDir(snapshotDir)
	if err != nil {
		return []monitorSnapshotItem{}
	}

	snapshots := make([]monitorSnapshotItem, 0, len(entries))
	for _, entry := range entries {
		if entry.IsDir() {
			continue
		}

		info, err := entry.Info()
		if err != nil {
			continue
		}

		name := entry.Name()
		ext := strings.ToLower(filepath.Ext(name))
		if ext != ".jpg" && ext != ".jpeg" && ext != ".webp" && ext != ".png" {
			continue
		}

		snapshotType := "screen"
		if strings.HasPrefix(name, "camera_") {
			snapshotType = "camera"
		}

		timestamp := info.ModTime().UnixMilli()
		nameWithoutExt := strings.TrimSuffix(name, filepath.Ext(name))
		parts := strings.Split(nameWithoutExt, "_")
		if len(parts) >= 2 {
			if parsed, err := time.Parse("20060102150405", parts[len(parts)-1]); err == nil {
				timestamp = parsed.UnixMilli()
			}
		}

		path := filepath.Join(snapshotDir, name)
		snapshots = append(snapshots, monitorSnapshotItem{
			Path:      path,
			Type:      snapshotType,
			Timestamp: timestamp,
			Size:      info.Size(),
			URL:       "/api/admin/monitor/snapshot?path=" + path,
		})
	}

	return snapshots
}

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

// UploadMonitorSnapshot 随机截图上传
// POST /api/monitor/upload-snapshot
func UploadMonitorSnapshot(c *gin.Context) {
	userID, _ := c.Get("userID")
	uid := userID.(uint)

	examID := c.PostForm("exam_id")
	snapshotType := c.PostForm("type") // "screen" or "camera"
	sessionID := c.PostForm("session_id")

	if examID == "" || snapshotType == "" {
		c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "缺少必要参数"})
		return
	}
	if snapshotType != "screen" && snapshotType != "camera" {
		c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "截图类型错误"})
		return
	}

	var contest models.Contest
	if err := config.DB.Where("id = ?", examID).First(&contest).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "考试不存在"})
		return
	}
	if !contest.EnableMonitor {
		c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "该考试未开启监控"})
		return
	}

	snapshot, err := c.FormFile("snapshot")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "获取截图失败"})
		return
	}

	dir := filepath.Join(monitorDataDir, examID, fmt.Sprintf("%d", uid), "snapshots")
	if err := os.MkdirAll(dir, 0755); err != nil {
		log.Printf("[Monitor] Failed to create snapshot dir %s: %v", dir, err)
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "创建截图目录失败"})
		return
	}

	now := time.Now()
	filename := fmt.Sprintf("%s_%s.jpg", snapshotType, now.Format("20060102150405"))
	filePath := filepath.Join(dir, filename)

	src, err := snapshot.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "读取截图失败"})
		return
	}
	defer src.Close()

	dst, err := os.OpenFile(filePath, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0644)
	if err != nil {
		log.Printf("[Monitor] Failed to open snapshot %s: %v", filePath, err)
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "保存截图失败"})
		return
	}
	defer dst.Close()

	if _, err := io.Copy(dst, src); err != nil {
		log.Printf("[Monitor] Failed to write snapshot: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "写入截图失败"})
		return
	}

	metadata := map[string]interface{}{
		"type":      snapshotType,
		"path":      filePath,
		"timestamp": now.UnixMilli(),
	}
	metadataJSON, _ := json.Marshal(metadata)
	config.DB.Create(&models.ExamMonitorEvent{
		ExamID:    examID,
		UserID:    uid,
		SessionID: sessionID,
		EventType: "monitor_snapshot",
		Timestamp: now.UnixMilli(),
		Metadata:  metadataJSON,
	})

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "截图上传成功",
		"data": gin.H{
			"path":      filePath,
			"type":      snapshotType,
			"timestamp": now.UnixMilli(),
		},
	})
}

// LogMonitorEvent 记录监控事件（包括启动、停止、中断、违规等所有事件）
// POST /api/monitor/log-event
func LogMonitorEvent(c *gin.Context) {
	userID, _ := c.Get("userID")
	uid := userID.(uint)

	var req struct {
		ExamID    string                 `json:"exam_id" binding:"required"`
		SessionID string                 `json:"session_id"` // 会话ID（可选，monitor_start时前端生成）
		EventType string                 `json:"event_type" binding:"required"`
		Timestamp int64                  `json:"timestamp"`
		Metadata  map[string]interface{} `json:"metadata"` // 元数据（JSON对象）
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "参数错误: " + err.Error()})
		return
	}

	if req.Timestamp == 0 {
		req.Timestamp = time.Now().UnixMilli()
	}

	// 1. 写入文件系统日志（便于直接查看）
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

	// 格式化日志行：[时间] session=xxx event=xxx metadata={...}
	logLine := fmt.Sprintf("[%s] session=%s event=%s timestamp=%d metadata=%v\n",
		time.Now().Format("2006-01-02 15:04:05"), req.SessionID, req.EventType, req.Timestamp, req.Metadata)
	f.WriteString(logLine)

	// 2. 写入数据库事件表
	event := models.ExamMonitorEvent{
		ExamID:    req.ExamID,
		UserID:    uid,
		SessionID: req.SessionID,
		EventType: req.EventType,
		Timestamp: req.Timestamp,
	}

	// 转换 metadata 为 JSON（使用 gorm 的 datatypes.JSON）
	if req.Metadata != nil {
		metadataJSON, err := json.Marshal(req.Metadata)
		if err == nil {
			event.Metadata = metadataJSON
		}
	}

	if err := config.DB.Create(&event).Error; err != nil {
		log.Printf("[Monitor] Failed to save event to DB: %v", err)
	}

	// 3. 处理特定事件类型的逻辑
	switch req.EventType {
	case models.EventTypeMonitorStart:
		// 创建新会话记录
		session := models.ExamMonitorSession{
			ExamID:    req.ExamID,
			UserID:    uid,
			SessionID: req.SessionID,
			StartTime: req.Timestamp,
		}
		config.DB.Create(&session)
		log.Printf("[Monitor] 会话启动: exam=%s user=%d session=%s", req.ExamID, uid, req.SessionID)

	case models.EventTypeMonitorStop, models.EventTypeMonitorInterrupt:
		// 更新会话结束信息
		var session models.ExamMonitorSession
		if err := config.DB.Where("session_id = ?", req.SessionID).First(&session).Error; err == nil {
			endReason := "normal_finish"
			if req.EventType == models.EventTypeMonitorInterrupt {
				endReason = "page_unload"
			}
			if reasonVal, ok := req.Metadata["reason"].(string); ok {
				endReason = reasonVal
			}

			duration := req.Timestamp - session.StartTime
			if durationVal, ok := req.Metadata["duration"].(float64); ok {
				duration = int64(durationVal)
			}

			config.DB.Model(&session).Updates(map[string]interface{}{
				"end_time":   req.Timestamp,
				"duration":   duration,
				"end_reason": endReason,
			})
			log.Printf("[Monitor] 会话结束: session=%s reason=%s duration=%dms", req.SessionID, endReason, duration)
		}

	case models.EventTypeScreenSwitch, models.EventTypeWindowBlur, models.EventTypePermissionRevoke:
		// 增加违规计数
		if req.SessionID != "" {
			config.DB.Model(&models.ExamMonitorSession{}).
				Where("session_id = ?", req.SessionID).
				UpdateColumn("violation_count", gorm.Expr("violation_count + 1"))
		}
	}

	// 4. 更新或创建日志类型的监控记录（保持向后兼容）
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
		ExamID    string `json:"exam_id" binding:"required"`
		SessionID string `json:"session_id"` // 可选
		Duration  int64  `json:"duration"`   // 可选（毫秒）
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "参数错误"})
		return
	}

	// 1. 将该用户的所有录制记录状态设为已完成
	config.DB.Model(&models.ExamMonitorRecord{}).
		Where("exam_id = ? AND user_id = ? AND status = ?", req.ExamID, uid, models.RecordStatusRecording).
		Update("status", models.RecordStatusCompleted)

	// 2. 如果提供了 session_id，更新会话结束状态
	if req.SessionID != "" {
		var session models.ExamMonitorSession
		if err := config.DB.Where("session_id = ?", req.SessionID).First(&session).Error; err == nil {
			updates := map[string]interface{}{
				"end_time":   time.Now().UnixMilli(),
				"end_reason": "normal_finish",
			}
			if req.Duration > 0 {
				updates["duration"] = req.Duration
			} else {
				updates["duration"] = time.Now().UnixMilli() - session.StartTime
			}
			config.DB.Model(&session).Updates(updates)
			log.Printf("[Monitor] 会话正常结束: session=%s duration=%dms", req.SessionID, updates["duration"])
		}
	}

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

// GetUserMonitorReview 获取用户的监控审核数据（管理员用）
// GET /api/monitor/review/:examId/:userId
func GetUserMonitorReview(c *gin.Context) {
	examID := c.Param("examId")
	userID := c.Param("userId")

	// 1. 获取所有会话记录
	var sessions []models.ExamMonitorSession
	config.DB.Where("exam_id = ? AND user_id = ?", examID, userID).
		Order("start_time ASC").
		Find(&sessions)

	// 2. 获取所有事件记录
	var events []models.ExamMonitorEvent
	config.DB.Where("exam_id = ? AND user_id = ?", examID, userID).
		Order("timestamp ASC").
		Find(&events)

	// 3. 计算监控统计数据
	var totalDuration int64 = 0
	var totalViolations int = 0
	var interruptCount int = 0

	for _, session := range sessions {
		totalDuration += session.Duration
		totalViolations += session.ViolationCount
		if session.EndReason == "page_unload" {
			interruptCount++
		}
	}

	// 4. 获取视频文件路径
	var records []models.ExamMonitorRecord
	config.DB.Where("exam_id = ? AND user_id = ?", examID, userID).Find(&records)
	snapshots := listMonitorSnapshots(examID, userID)
	sort.Slice(snapshots, func(i, j int) bool {
		return snapshots[i].Timestamp > snapshots[j].Timestamp
	})

	c.JSON(http.StatusOK, gin.H{
		"code": 200,
		"data": gin.H{
			"sessions":        sessions,
			"events":          events,
			"records":         records,
			"snapshots":       snapshots,
			"totalDuration":   totalDuration,   // 总监控时长（毫秒）
			"totalViolations": totalViolations, // 总违规次数
			"interruptCount":  interruptCount,  // 中断次数（刷新/关闭页面）
			"sessionCount":    len(sessions),   // 会话次数
		},
	})
}

// GetExamMonitorSummary 获取整个考试的监控汇总（管理员用）
// GET /api/monitor/summary/:examId
func GetExamMonitorSummary(c *gin.Context) {
	examID := c.Param("examId")

	// 获取所有参考学生的监控数据
	type UserSummary struct {
		UserID          uint   `json:"userId"`
		Username        string `json:"username"`
		SessionCount    int    `json:"sessionCount"`
		TotalDuration   int64  `json:"totalDuration"`
		ViolationCount  int    `json:"violationCount"`
		InterruptCount  int    `json:"interruptCount"`
		HasScreenRecord bool   `json:"hasScreenRecord"`
		HasCameraRecord bool   `json:"hasCameraRecord"`
	}

	// 查询所有用户的会话汇总
	var summaries []UserSummary
	config.DB.Raw(`
		SELECT 
			s.user_id,
			u.username,
			COUNT(DISTINCT s.id) as session_count,
			COALESCE(SUM(s.duration), 0) as total_duration,
			COALESCE(SUM(s.violation_count), 0) as violation_count,
			SUM(CASE WHEN s.end_reason = 'page_unload' THEN 1 ELSE 0 END) as interrupt_count,
			MAX(CASE WHEN r.resource_type = 0 THEN 1 ELSE 0 END) as has_screen_record,
			MAX(CASE WHEN r.resource_type = 1 THEN 1 ELSE 0 END) as has_camera_record
		FROM exam_monitor_sessions s
		LEFT JOIN users u ON s.user_id = u.id
		LEFT JOIN exam_monitor_records r ON s.exam_id = r.exam_id AND s.user_id = r.user_id
		WHERE s.exam_id = ?
		GROUP BY s.user_id, u.username
		ORDER BY violation_count DESC, interrupt_count DESC
	`, examID).Scan(&summaries)

	c.JSON(http.StatusOK, gin.H{
		"code": 200,
		"data": summaries,
	})
}

// DownloadMonitorFile 下载监控文件（管理员用）
// GET /api/admin/monitor/file?path=xxx
func DownloadMonitorFile(c *gin.Context) {
	filePath := c.Query("path")
	if filePath == "" {
		c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "缺少文件路径"})
		return
	}

	absPath, err := validateMonitorPath(filePath)
	if err != nil {
		c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "无权访问此文件"})
		return
	}

	// 检查文件是否存在
	if _, err := os.Stat(absPath); os.IsNotExist(err) {
		c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "文件不存在"})
		return
	}

	// 设置下载文件名
	fileName := filepath.Base(absPath)
	c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=%s", fileName))
	c.Header("Content-Type", "application/octet-stream")
	c.File(absPath)
}

// GetMonitorSnapshot 查看监控截图（管理员用）
// GET /api/admin/monitor/snapshot?path=xxx
func GetMonitorSnapshot(c *gin.Context) {
	filePath := c.Query("path")
	if filePath == "" {
		c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "缺少文件路径"})
		return
	}

	absPath, err := validateMonitorPath(filePath)
	if err != nil {
		c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "无权访问此文件"})
		return
	}

	if _, err := os.Stat(absPath); os.IsNotExist(err) {
		c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "文件不存在"})
		return
	}

	c.Header("Cache-Control", "private, max-age=300")
	c.File(absPath)
}
