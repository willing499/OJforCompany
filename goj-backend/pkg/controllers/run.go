package controllers

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"sync"
	"time"

	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/config"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/judge/manager"
	"github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"
	"github.com/gin-gonic/gin"
)

// RunRequest 运行测试样例请求
type RunRequest struct {
	ProblemID string `json:"problemId" binding:"required"`
	Language  string `json:"language" binding:"required"`
	Code      string `json:"code" binding:"required"`
	Input     string `json:"input"`     // 用户输入的测试数据
	ContestID string `json:"contestId"` // 考试ID（可选）
}

// RunResult 运行结果
type RunResult struct {
	Output string `json:"output"` // 程序输出
	Time   int    `json:"time"`   // 运行时间(ms)
	Memory int    `json:"memory"` // 内存使用(KB)
	Error  string `json:"error"`  // 错误信息
}

// 频率限制器
type RateLimiter struct {
	mu       sync.Mutex
	counters map[uint]*Counter
}

type Counter struct {
	count      int
	resetTime  time.Time
	lastAccess time.Time
}

var (
	rateLimiter = &RateLimiter{
		counters: make(map[uint]*Counter),
	}
	maxRequestsPerMinute = 10 // 每分钟最多10次
	cleanupInterval      = 5 * time.Minute
)

func init() {
	// 启动定期清理过期的计数器
	go func() {
		ticker := time.NewTicker(cleanupInterval)
		defer ticker.Stop()
		for range ticker.C {
			rateLimiter.cleanup()
		}
	}()
}

// checkRateLimit 检查频率限制
func (rl *RateLimiter) checkRateLimit(userID uint) bool {
	rl.mu.Lock()
	defer rl.mu.Unlock()

	now := time.Now()
	counter, exists := rl.counters[userID]

	if !exists {
		rl.counters[userID] = &Counter{
			count:      1,
			resetTime:  now.Add(time.Minute),
			lastAccess: now,
		}
		return true
	}

	// 如果已经过了重置时间，重置计数器
	if now.After(counter.resetTime) {
		counter.count = 1
		counter.resetTime = now.Add(time.Minute)
		counter.lastAccess = now
		return true
	}

	// 更新最后访问时间
	counter.lastAccess = now

	// 检查是否超过限制
	if counter.count >= maxRequestsPerMinute {
		return false
	}

	counter.count++
	return true
}

// cleanup 清理超过1小时未访问的计数器
func (rl *RateLimiter) cleanup() {
	rl.mu.Lock()
	defer rl.mu.Unlock()

	now := time.Now()
	for userID, counter := range rl.counters {
		if now.Sub(counter.lastAccess) > time.Hour {
			delete(rl.counters, userID)
		}
	}
}

// RunCode 运行测试样例
func RunCode(c *gin.Context) {
	var req RunRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("[Run] Invalid request: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "参数错误",
			"data":    nil,
		})
		return
	}

	// 获取用户ID
	userID := c.GetUint("userID")
	if userID == 0 {
		c.JSON(http.StatusUnauthorized, gin.H{
			"code":    401,
			"message": "请先登录",
			"data":    nil,
		})
		return
	}

	// 检查频率限制
	if !rateLimiter.checkRateLimit(userID) {
		c.JSON(http.StatusTooManyRequests, gin.H{
			"code":    429,
			"message": fmt.Sprintf("请求过于频繁，每分钟最多%d次", maxRequestsPerMinute),
			"data":    nil,
		})
		return
	}

	// 验证代码长度
	if len(req.Code) > 65536 {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "代码长度超过限制(64KB)",
			"data":    nil,
		})
		return
	}

	// 验证输入长度
	if len(req.Input) > 1048576 {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "输入数据超过限制(1MB)",
			"data":    nil,
		})
		return
	}

	// 如果是比赛题目，检查是否已交卷
	if req.ContestID != "" {
		var contest models.Contest
		if err := config.DB.First(&contest, "id = ?", req.ContestID).Error; err == nil {
			// 检查权限（私有比赛）
			if contest.Role != "public" {
				userRole := c.GetString("role")
				// 管理员可以绕过
				if userRole != "admin" {
					var cu models.ContestUser
					if err := config.DB.Where("contest_id = ? AND user_id = ?", req.ContestID, userID).First(&cu).Error; err == nil {
						if cu.Status == "submitted" {
							c.JSON(http.StatusForbidden, gin.H{
								"code":    403,
								"message": "已交卷，无法运行代码",
								"data":    nil,
							})
							return
						}
					}
				}
			}
		}
	}

	// 检查题目是否存在（可选，用于获取限制）
	var problem models.Problem
	timeLimit := int64(2000)  // 默认2秒
	memoryLimit := int64(256) // 默认256MB

	if req.ProblemID != "" {
		if err := config.DB.First(&problem, "id = ?", req.ProblemID).Error; err == nil {
			timeLimit = problem.TimeLimit
			memoryLimit = problem.MemoryLimit
		}
	}

	// 获取语言配置
	langConfig, ok := config.Language.Languages[req.Language]
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "不支持的编程语言",
			"data":    nil,
		})
		return
	}

	log.Printf("[Run] User %d running code - Language: %s, CodeLength: %d, InputLength: %d",
		userID, req.Language, len(req.Code), len(req.Input))

	// 执行代码运行
	result := executeCode(langConfig, req.Code, req.Input, timeLimit, memoryLimit)

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "运行完成",
		"data":    result,
	})
}

// executeCode 执行代码运行
func executeCode(langConfig config.LangConfig, code, input string, timeLimit, memoryLimit int64) *RunResult {
	result := &RunResult{}

	// 获取沙箱地址
	sandboxAddr := os.Getenv("JUDGE_ADDR")
	if sandboxAddr == "" {
		sandboxAddr = "http://goj-judge:5050" // Docker内部默认值
	}

	log.Printf("[Run] Sandbox address: %s, Language: %s, Compile: %v",
		sandboxAddr, langConfig.Name, langConfig.Compile != nil)

	var execFileId string

	// 如果需要编译，先执行编译
	if langConfig.Compile != nil {
		var err error
		execFileId, err = compileCode(sandboxAddr, langConfig, code)
		if err != nil {
			result.Error = fmt.Sprintf("编译错误: %s", err.Error())
			return result
		}
		log.Printf("[Run] Compilation successful, fileId: %s", execFileId)
	}

	// 执行运行
	runResp, err := runCodeInSandbox(sandboxAddr, langConfig, code, input, execFileId, timeLimit, memoryLimit)
	if err != nil {
		result.Error = err.Error()
		return result
	}

	// 检查运行状态
	switch runResp.Status {
	case "Accepted":
		// 成功运行
		result.Output = runResp.Files["stdout"]
		result.Time = int(runResp.Time / 1000000)  // ns -> ms
		result.Memory = int(runResp.Memory / 1024) // bytes -> KB

	case "Time Limit Exceeded":
		result.Error = "运行超时"
		result.Time = int(runResp.Time / 1000000)

	case "Memory Limit Exceeded":
		result.Error = "内存超限"
		result.Memory = int(runResp.Memory / 1024)

	case "Runtime Error":
		stderr := runResp.Files["stderr"]
		if stderr != "" {
			result.Error = fmt.Sprintf("运行错误: %s", stderr)
		} else {
			result.Error = "运行错误"
		}
		result.Time = int(runResp.Time / 1000000)
		result.Memory = int(runResp.Memory / 1024)

	case "Output Limit Exceeded":
		result.Error = "输出超限"

	default:
		result.Error = fmt.Sprintf("未知错误: %s", runResp.Status)
	}

	return result
}

// compileCode 编译代码，返回可执行文件的 fileId
func compileCode(sandboxAddr string, langConfig config.LangConfig, code string) (string, error) {
	req := manager.SandboxRequest{
		Cmd: []manager.SandboxCmd{
			{
				Args: langConfig.Compile.Command,
				Env:  langConfig.Env,
				Files: []interface{}{
					map[string]string{"content": ""},
					map[string]interface{}{
						"name": "stdout",
						"max":  langConfig.Compile.StderrMax,
					},
					map[string]interface{}{
						"name": "stderr",
						"max":  langConfig.Compile.StderrMax,
					},
				},
				CpuLimit:    langConfig.Compile.CPULimit,
				MemoryLimit: langConfig.Compile.MemoryLimit,
				ProcLimit:   langConfig.Compile.ProcLimit,
				CopyIn: map[string]interface{}{
					langConfig.Filename: map[string]string{
						"content": code,
					},
				},
				CopyOut:       []string{"stdout", "stderr"},
				CopyOutCached: []string{langConfig.Compile.CompiledName},
			},
		},
	}

	resp, err := sendToSandbox(sandboxAddr, req)
	if err != nil {
		return "", err
	}

	if len(resp) == 0 {
		return "", fmt.Errorf("empty response from sandbox")
	}

	if resp[0].Status != "Accepted" {
		stderr := resp[0].Files["stderr"]
		return "", fmt.Errorf("%s", stderr)
	}

	fileId := resp[0].FileIds[langConfig.Compile.CompiledName]
	return fileId, nil
}

// runCodeInSandbox 在沙箱中运行代码
func runCodeInSandbox(sandboxAddr string, langConfig config.LangConfig, code, input, execFileId string, timeLimit, memoryLimit int64) (*manager.SandboxResponse, error) {
	copyIn := make(map[string]interface{})

	// 根据是否有编译文件决定 copyIn 内容
	if execFileId != "" {
		// 编译型语言：使用编译后的可执行文件
		copyIn[langConfig.Compile.CompiledName] = map[string]string{
			"fileId": execFileId,
		}
	} else {
		// 解释型语言：使用源代码
		copyIn[langConfig.Filename] = map[string]string{
			"content": code,
		}
	}

	req := manager.SandboxRequest{
		Cmd: []manager.SandboxCmd{
			{
				Args: langConfig.Run.Command,
				Env:  langConfig.Env,
				Files: []interface{}{
					map[string]string{"content": input},
					map[string]interface{}{
						"name": "stdout",
						"max":  langConfig.Run.StdoutMax,
					},
					map[string]interface{}{
						"name": "stderr",
						"max":  langConfig.Run.StderrMax,
					},
				},
				CpuLimit:    timeLimit * 1000000,       // ms -> ns
				MemoryLimit: memoryLimit * 1024 * 1024, // MB -> bytes
				ProcLimit:   langConfig.Run.ProcLimit,
				CopyIn:      copyIn,
				CopyOut:     []string{"stdout", "stderr"},
			},
		},
	}

	resp, err := sendToSandbox(sandboxAddr, req)
	if err != nil {
		return nil, err
	}

	if len(resp) == 0 {
		return nil, fmt.Errorf("empty response from sandbox")
	}

	return &resp[0], nil
}

// sendToSandbox 发送请求到沙箱
func sendToSandbox(sandboxAddr string, req manager.SandboxRequest) ([]manager.SandboxResponse, error) {
	reqBody, err := json.Marshal(req)
	if err != nil {
		return nil, fmt.Errorf("无法构建请求: %v", err)
	}

	log.Printf("[Run] Sending request to %s/run, body size: %d bytes", sandboxAddr, len(reqBody))

	resp, err := http.Post(sandboxAddr+"/run", "application/json", bytes.NewReader(reqBody))
	if err != nil {
		return nil, fmt.Errorf("沙箱服务连接失败: %v", err)
	}
	defer resp.Body.Close()

	log.Printf("[Run] Sandbox response status: %d", resp.StatusCode)

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("读取响应失败: %v", err)
	}

	log.Printf("[Run] Received response body size: %d bytes", len(body))

	// 如果状态码不是 200，尝试解析错误信息
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("沙箱返回错误(状态码 %d): %s", resp.StatusCode, string(body))
	}

	// 解析沙箱响应
	var sandboxResp []manager.SandboxResponse
	if err := json.Unmarshal(body, &sandboxResp); err != nil {
		return nil, fmt.Errorf("解析响应失败: %v, body: %s", err, string(body[:min(len(body), 500)]))
	}

	return sandboxResp, nil
}

// min 返回两个整数中的较小值
func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
