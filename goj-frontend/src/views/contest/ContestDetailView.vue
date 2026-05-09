<template>
  <div v-if="loading" class="loading-overlay">
    <div class="loading-spinner"></div>
    <div class="loading-text">加载中...</div>
  </div>

  <div class="contest-detail" v-show="!loading" :class="{ 'fade-in': !loading }">
    <div class="content-wrapper">
      <div class="left-section">
        <div class="contest-header">
          <div class="header-main">
            <h1>{{ contest.title }}</h1>
          </div>
          <div class="header-actions">
            <router-link
              v-if="userStore.userInfo?.role === 'admin'"
              :to="`/contest/${contestId}/scores`"
              class="admin-score-btn"
            >
              <i class="fas fa-chart-bar"></i> 成绩统计
            </router-link>
            <div class="contest-status" :class="getStatusClass(contest)">
              {{ getStatusText(contest) }}
            </div>
          </div>
          <div class="contest-info">
            <div class="time-section">
              <div class="time-item">
                <span class="time-label">ID：</span>
                <span class="time-value" style="font-weight: bold; color: var(--c600);">{{ contestId }}</span>
              </div>
              <div class="time-item">
                <span class="time-label">开始时间：</span>
                <span class="time-value">{{ new Date(contest.startTime).toLocaleString() }}</span>
              </div>
              <div class="time-item">
                <span class="time-label">结束时间：</span>
                <span class="time-value">{{ new Date(contest.endTime).toLocaleString() }}</span>
              </div>
             <div class="time-item" v-if="remainingTime > 0">
                <span class="time-label">倒计时：</span>
                <span class="time-value" style="color: #e6a23c; font-weight: bold; font-family: monospace; font-size: 1.2em;">
                   {{ formatTime(remainingTime) }}
                </span>
              </div>
              <div class="time-item" v-if="contest.userStatus === 'submitted'">
                <span class="time-label">状态：</span>
                <span class="time-value" style="color: #67c23a; font-weight: bold;">已交卷</span>
              </div>
              <div class="time-item" v-if="userStore.userInfo?.role === 'admin' && contest.userStatus === 'submitted' && contest.userScore !== undefined">
                <span class="time-label">得分：</span>
                <span class="time-value" style="color: #409eff; font-weight: bold; font-size: 1.2em;">{{ contest.userScore }} / {{ contest.totalScore }}</span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="renderedDescription" class="contest-description-box">
          <h2>比赛描述</h2>
          <div class="markdown-body" v-html="renderedDescription"></div>
        </div>

        <!-- 监控提示横幅 -->
        <div v-if="contest.enableMonitor" class="monitor-notice-banner">
          <div class="monitor-notice-icon">
            <i class="fas fa-video"></i>
          </div>
          <div class="monitor-notice-content">
            <h4>本场考试已开启监控</h4>
            <p>考试过程中将进行屏幕录制和摄像头录制，切屏/切窗口等行为将被记录。请确保摄像头可用并准备好屏幕共享权限。</p>
          </div>
        </div>

        <!-- 开始答题按钮区域 -->
        <div class="start-exam-section">
          <div v-if="needsToEnter" class="enter-exam-box">
            <h3>需要开始考试</h3>
            <p>本场考试为限时考试 ({{ contest.duration }} 分钟)。<br>点击下方按钮开始答题，计时开始后无法暂停。</p>
            <el-button type="primary" size="large" @click="handleStartExam" :loading="entering">
              <i class="fas fa-play-circle"></i>
              立即开始考试
            </el-button>
          </div>
          <div v-else-if="contest.userStatus !== 'submitted'" class="start-answer-box">
            <h3>准备就绪</h3>
            <p>共 {{ problems.length }} 道题目，祝你顺利完成！</p>
            <el-button type="success" size="large" @click="handleStartExam">
              <i class="fas fa-edit"></i>
              开始答题
            </el-button>
          </div>
          <div v-else class="submitted-box">
            <i class="fas fa-check-circle"></i>
            <h3>已交卷</h3>
            <p v-if="userStore.userInfo?.role === 'admin' && contest.userScore !== undefined">
              你的得分：<strong style="color: var(--c600); font-size: 1.5em;">{{ contest.userScore }}</strong> / {{ contest.totalScore }}
            </p>
            <p v-else>你已完成本次考试</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 监控确认对话框 -->
    <el-dialog
      v-model="showMonitorDialog"
      title="考试监控确认"
      width="560px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
      class="monitor-confirm-dialog"
    >
      <div class="monitor-dialog-body">
        <div class="monitor-dialog-info">
          <div class="info-item">
            <i class="fas fa-desktop"></i>
            <div>
              <strong>屏幕录制</strong>
              <p>考试期间将录制您共享的屏幕内容</p>
            </div>
          </div>
          <div class="info-item">
            <i class="fas fa-camera"></i>
            <div>
              <strong>摄像头录制</strong>
              <p>考试期间将通过摄像头录制您的操作画面</p>
            </div>
          </div>
          <div class="info-item warning">
            <i class="fas fa-exclamation-triangle"></i>
            <div>
              <strong>防作弊检测</strong>
              <p>切屏、切窗口等行为将被记录并标记为违规</p>
            </div>
          </div>
        </div>

        <!-- 摄像头自查预览 -->
        <div class="camera-test-section">
          <h4><i class="fas fa-eye"></i> 摄像头自查</h4>
          <p class="camera-hint">进入考试前必须完成摄像头检测。未授权摄像头或未检测到摄像头设备时，无法进入考试。</p>
          <div class="camera-preview-box" :class="{ 'camera-active': cameraTestReady }">
            <video ref="cameraTestRef" autoplay playsinline muted class="camera-test-video"></video>
            <div v-if="cameraTestLoading" class="camera-loading">
              <i class="fas fa-spinner fa-spin"></i>
              <span>正在启动摄像头...</span>
            </div>
            <div v-if="cameraTestError" class="camera-error">
              <i class="fas fa-exclamation-circle"></i>
              <span>{{ cameraTestError }}</span>
            </div>
            <div v-if="!cameraTestLoading && !cameraTestError && !cameraTestReady" class="camera-placeholder">
              <i class="fas fa-video-slash"></i>
              <span>点击下方按钮测试摄像头</span>
            </div>
          </div>
          <el-button
            v-if="!cameraTestReady && !cameraTestLoading"
            type="primary"
            plain
            @click="testCamera"
            style="margin-top: 0.5rem;"
          >
            <i class="fas fa-camera"></i> 测试摄像头
          </el-button>
          <div v-if="cameraTestReady" class="camera-ok-badge">
            <i class="fas fa-check-circle"></i> 摄像头正常
          </div>
        </div>
      </div>

      <template #footer>
        <div class="monitor-dialog-footer">
          <el-button @click="cancelMonitorConfirm">取消</el-button>
          <el-button
            type="primary"
            @click="confirmMonitorAndEnter"
            :loading="entering"
            :disabled="!canConfirmMonitor"
          >
            <i class="fas fa-check"></i> 我已知晓，进入考试
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'
import { ElMessage } from 'element-plus'
import { marked } from 'marked'
import { getContestStatus } from '@/api/contests'

// 添加接口定义
interface Contest {
  id: string
  title: string
  description: string
  startTime: string
  endTime: string
  status: string
  participantCount: number
  problems: string
  role: string
  duration: number
  enableMonitor?: boolean
  // 用户特定字段
  userStartTime?: string
  userEndTime?: string
  userStatus?: string
  userScore?: number
  totalScore?: number
}

interface Problem {
  id: string
  title: string
  status: string
  acceptedCount: number
  submissionCount: number
}

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const contestId = route.params.id as string

const contest = ref<Contest>({
  id: '',
  title: '',
  description: '',
  startTime: '',
  endTime: '',
  status: '',
  participantCount: 0,
  problems: '',
  role: 'public',
  duration: 0
})

const problems = ref<Problem[]>([])
const loading = ref(false)
const needsToEnter = ref(false)
const entering = ref(false)
const remainingTime = ref(0)
const timer = ref<any>(null)

// 监控确认相关
const showMonitorDialog = ref(false)
const cameraTestRef = ref<HTMLVideoElement | null>(null)
const cameraTestReady = ref(false)
const cameraTestLoading = ref(false)
const cameraTestError = ref('')
let cameraTestStream: MediaStream | null = null
// 记录当前操作类型：'enter' (需要调用进入API) 或 'start' (已进入直接开始答题)
let pendingAction: 'enter' | 'start' = 'enter'

const renderedDescription = computed(() => {
  try {
    return marked(contest.value.description || '')
  } catch (error) {
    console.error('Markdown渲染错误:', error)
    return '渲染错误'
  }
})

const canConfirmMonitor = computed(() => {
  return cameraTestReady.value && !cameraTestLoading.value
})

const canAccessProblem = computed(() => {
  // 如果是私有比赛且状态是 ended，检查是否是个人时间结束
  if (!userStore.userInfo) return false
  
  if (contest.value.role !== 'public') {
    if (contest.value.userStatus === 'submitted') return false
    // 如果 contest.status 是 'ended'，说明个人时间也到了或者全局结束了
    if (contest.value.status === 'ended') return false
  }
  
  const status = getContestStatus(contest.value.startTime, contest.value.endTime)
  return status === 'running' || status === 'ended'
})

const formatTime = (seconds: number) => {
  if(seconds <= 0) return '00:00:00'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

const startCountdown = () => {
  if (timer.value) clearInterval(timer.value)
  
  const update = () => {
    const now = new Date().getTime()
    let end = new Date(contest.value.endTime).getTime()
    
    // 如果有个人的结束时间（hiring mode），使用个人结束时间
    if (contest.value.userEndTime) {
      end = new Date(contest.value.userEndTime).getTime()
    }
    
    // 如果是普通模式且没有duration，就是全局结束时间
    
    const diff = Math.max(0, Math.floor((end - now) / 1000))
    remainingTime.value = diff
    
    if (diff <= 0) {
      clearInterval(timer.value)
      // 如果不是交卷状态，可以自动刷新一下状态
      if (contest.value.userStatus !== 'submitted' && contest.value.status === 'running') {
        contest.value.status = 'ended'
      }
    }
  }
  
  update()
  timer.value = setInterval(update, 1000)
}

// 修改函数签名，使用 Contest 接口
const getStatusText = (contest: Contest) => {
  const status = getContestStatus(contest.startTime, contest.endTime)
  switch (status) {
    case 'running':
      return '进行中'
    case 'not_started':
      return '即将开始'
    default:
      return '已结束'
  }
}

const getStatusClass = (contest: Contest) => {
  const status = getContestStatus(contest.startTime, contest.endTime)
  switch (status) {
    case 'running':
      return 'status-ongoing'
    case 'not_started':
      return 'status-upcoming'
    default:
      return 'status-ended'
  }
}

const calculateAcceptanceRate = (problem: Problem) => {
  if (!problem.submissionCount) return 0
  return ((problem.acceptedCount / problem.submissionCount) * 100).toFixed(1)
}

const fetchContestDetail = async () => {
  loading.value = true
  try {
    const response = await fetch(`/api/contests/${contestId}`, {
      headers: {
        Authorization: `Bearer ${userStore.token}`,
      },
    })

    if (!response.ok) {
      throw new Error('获取比赛信息失败')
    }

    const data = await response.json()
    console.log('[ContestDetail] Fetched contest data:', data.data)
    if (data.code === 200) {
      contest.value = data.data
      console.log('[ContestDetail] enableMonitor:', contest.value.enableMonitor, 'needsToEnter:', needsToEnter.value)
      
      // 更新状态和倒计时
      if (contest.value.role !== 'public' && contest.value.duration > 0) {
        // 如果是私有限时比赛
        if (contest.value.userStatus === 'submitted') {
          // 已交卷
          needsToEnter.value = false
        } else if (contest.value.userStartTime) {
          // 正在进行中
          startCountdown()
          needsToEnter.value = false
        } else {
             // 还没开始
             if (contest.value.status === 'running') {
                 needsToEnter.value = true
             }
        }
      } else {
        // 公开比赛或者普通私有比赛，直接使用全局倒计时
        startCountdown()
      }
      
      // 获取题目详情
      await fetchProblems()
    } else {
      throw new Error(data.message)
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '获取比赛信息失败')
    router.push('/contests')
  } finally {
    loading.value = false
  }
}

const fetchProblems = async () => {
  if (!contest.value.problems) return

  try {
    const response = await fetch(`/api/contests/problems/${contestId}`, {
      headers: {
        Authorization: `Bearer ${userStore.token}`,
      },
    })

    const data = await response.json()

    if (!response.ok) {
      if (response.status === 403 && (data.message && data.message.includes('进入考试'))) {
        needsToEnter.value = true
        return
      }
      throw new Error(data.message || '获取题目列表失败')
    }

    if (data.code === 200) {
      problems.value = data.data.problems
    } else {
      throw new Error(data.message)
    }
  } catch (error) {
    if (!needsToEnter.value) {
      ElMessage.error(error instanceof Error ? error.message : '获取题目列表失败')
    }
  }
}

/**
 * 统一处理"开始考试"按钮点击
 * 如果监控开启 → 弹出确认对话框
 * 如果监控未开启 → 直接执行原有逻辑
 */
const handleStartExam = () => {
  console.log('[ContestDetail] handleStartExam called, enableMonitor:', contest.value.enableMonitor)
  
  if (needsToEnter.value) {
    pendingAction = 'enter'
  } else {
    pendingAction = 'start'
  }

  if (contest.value.enableMonitor) {
    console.log('[ContestDetail] Opening monitor dialog, pendingAction:', pendingAction)
    showMonitorDialog.value = true
    // 不再自动测试摄像头，让用户主动点击测试，避免权限弹窗阻塞流程
  } else {
    // 无监控，直接执行
    console.log('[ContestDetail] No monitor, direct action:', pendingAction)
    if (pendingAction === 'enter') {
      enterContest()
    } else {
      startAnswer()
    }
  }
}

/**
 * 测试摄像头
 */
const testCamera = async () => {
  cameraTestLoading.value = true
  cameraTestError.value = ''
  cameraTestReady.value = false

  try {
    cameraTestStream = await navigator.mediaDevices.getUserMedia({
      video: { width: 320, height: 240 },
      audio: false,
    })
    if (cameraTestRef.value) {
      cameraTestRef.value.srcObject = cameraTestStream
    }
    cameraTestReady.value = true
  } catch (err: any) {
    console.error('[MonitorTest] Camera error:', err)
    if (err.name === 'NotAllowedError') {
      cameraTestError.value = '摄像头权限被拒绝，请在浏览器设置中允许摄像头访问'
    } else if (err.name === 'NotFoundError') {
      cameraTestError.value = '未检测到摄像头设备'
    } else {
      cameraTestError.value = '摄像头启动失败：' + (err.message || '未知错误')
    }
  } finally {
    cameraTestLoading.value = false
  }
}

/**
 * 释放摄像头测试资源
 */
const stopCameraTest = () => {
  if (cameraTestStream) {
    cameraTestStream.getTracks().forEach(t => t.stop())
    cameraTestStream = null
  }
  cameraTestReady.value = false
}

/**
 * 取消监控确认
 */
const cancelMonitorConfirm = () => {
  showMonitorDialog.value = false
  stopCameraTest()
}

/**
 * 确认监控并进入考试
 */
const confirmMonitorAndEnter = async () => {
  console.log('[ContestDetail] User confirmed monitor, pendingAction:', pendingAction)
  if (!canConfirmMonitor.value) {
    ElMessage.error('请先完成摄像头检测并授权摄像头访问')
    return
  }

  stopCameraTest()
  showMonitorDialog.value = false

  if (pendingAction === 'enter') {
    console.log('[ContestDetail] Calling enterContest...')
    await enterContest()
  } else {
    console.log('[ContestDetail] Calling startAnswer...')
    startAnswer()
  }
}

const enterContest = async () => {
  entering.value = true
  console.log('[ContestDetail] enterContest: calling API...')
  try {
    const response = await fetch(`/api/contests/${contestId}/enter`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${userStore.token}`,
      },
    })
    const data = await response.json()
    console.log('[ContestDetail] enterContest: API response:', data)
    
    if (response.ok) {
      ElMessage.success('开始考试！计时已开始')
      // 直接跳转到第一题
      console.log('[ContestDetail] Navigating to problem page...')
      router.push(`/contest/${contestId}/problem/1`)
    } else {
      console.error('[ContestDetail] enterContest failed:', data.message)
      ElMessage.error(data.message || '进入失败')
    }
  } catch (error) {
    console.error('[ContestDetail] enterContest error:', error)
    ElMessage.error('网络错误')
  } finally {
    entering.value = false
  }
}

const startAnswer = () => {
  console.log('[ContestDetail] startAnswer: navigating to problem 1')
  router.push(`/contest/${contestId}/problem/1`)
}

const getProblemStatus = (status: string) => {
  switch (status) {
    case 'accepted':
      return '🟢' // 已通过
    case 'attempted':
      return '🔵' // 已尝试但未通过
    default:
      return '⚪' // 未尝试
  }
}

onMounted(() => {
  if (!userStore.token) {
    router.push('/sign-in')
    return
  }
  fetchContestDetail()
})

onUnmounted(() => {
  if (timer.value) clearInterval(timer.value)
  stopCameraTest()
})
</script>

<style scoped>
.contest-detail {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  margin-top: 64px;
}

.content-wrapper {
  display: block; /* 改为块级，方便居中 */
  max-width: 1000px; /* 稍微缩小一点，更聚焦 */
  margin: 0 auto;
}

.left-section {
  width: 100%;
  /* [TiGER Style] 居中的大卡片容器 */
  background: #ffffff;
  border: 1px solid #E2E8F0; /* slate-200 */
  border-radius: 12px;
  padding: 2.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.contest-description-box {
  margin: 2rem 0;
  padding: 1.5rem;
  background: #f8fafc; /* slate-50 */
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.contest-description-box h2 {
    color: #0284c7;
    font-size: 1.4rem;
    margin-bottom: 1rem;
    border-left: 4px solid #0284c7;
    padding-left: 1rem;
}

.problems-section h2 {
    color: #0284c7;
    font-size: 1.4rem;
    margin-bottom: 1.5rem;
    border-left: 4px solid #0284c7;
    padding-left: 1rem;
}

.contest-header {
  /* [原样式] 玻璃拟态 */
  /* background: rgba(255, 255, 255, 0.05); */
  /* border: 1px solid rgba(255, 255, 255, 0.1); */

  /* [TiGER Style] 头部区域背景 -> 极浅蓝(tiger-50) */
  background: #f0f7ff;
  border: 1px solid #bae2fd; /* tiger-200 作为边框 */
  
  padding: 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;
}

.header-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin: 1rem 0;
}

.admin-score-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--c600);
  color: #ffffff;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 500;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.admin-score-btn:hover {
  background: var(--c700);
  transform: translateY(-1px);
}

.admin-score-btn i {
  font-size: 0.9rem;
}

.contest-status {
  position: static;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-weight: 500;
}

.rank-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #ffd700, #ffa500);
  color: #000;
  border-radius: 20px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
}

.problems-table {
  width: 100%;
  border-collapse: separate; /* 用于圆角 */
  border-spacing: 0;
  margin-top: 1rem;
  /* [TiGER Style] 表格整体样式 */
}

.problems-table th {
  padding: 1rem;
  text-align: left;
  border-bottom: 2px solid #e2e8f0; /* slate-200 強調表头 */
  
  font-weight: 600;
  /* color: #006996; */
  /* [TiGER Style] 表头文字使用 tiger-600 */
  color: #0284c7;
  background: #f8fafc; /* slate-50 表头背景 */
}

.problems-table td {
  padding: 1rem;
  text-align: left;
  
  /* [原样式] 分割线 */
  /* border-bottom: 1px solid rgba(255, 255, 255, 0.1); */
  /* [TiGER Style] 分割线 slate-200 */
  border-bottom: 1px solid #f1f5f9; /* slate-100 */
  
  color: #334155; /* slate-700 内容文字 */
}

.problems-table tr:hover td {
  background-color: #f0f9ff; /* tiger-50 悬停高亮 */
}

.problem-link {
  /* color: var(--primary-color); */
  /* [TiGER Style] 链接颜色 tiger-600 */
  color: #0284c7;
  text-decoration: none;
  padding: 0.3rem 0.6rem;
  border-radius: 4px;
  transition: all 0.3s ease;
  font-weight: 500;
}

.problem-link:hover:not(.disabled) {
  background: rgba(0, 105, 150, 0.1);
  transform: translateY(-1px);
}

.problem-link.disabled {
  color: #666;
  cursor: not-allowed;
  pointer-events: none;
  opacity: 0.7;
}

.participant-info {
  color: var(--text-light);
  font-size: 0.9rem;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--bg-color);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  border-top-color: var(--primary-color);
  animation: spin 1s linear infinite;
}

.loading-text {
  margin-top: 1rem;
  color: var(--text-light);
  font-size: 1rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.fade-in {
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.header-main {
  margin-bottom: 1rem;
}

.header-main h1 {
    color: #082f49; /* tiger-950 */
    font-size: 1.8rem;
    font-weight: 700;
}

.participant-info {
  /* color: var(--text-light); */
  color: #64748b; /* slate-500 */
  font-size: 0.9rem;
}

.time-item {
  color: #334155; /* slate-700 */
}

.time-label {
    color: #64748b; /* slate-500 */
    font-weight: 500;
}

.header-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1rem;
}

.rank-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #ffd700, #ffa500);
  color: #000;
  border-radius: 20px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
}

.rank-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 215, 0, 0.3);
}

.rank-button i {
  font-size: 1.1em;
}

/* 开始答题区域样式 */
.start-exam-section {
  margin: 2rem 0;
}

.enter-exam-box,
.start-answer-box,
.submitted-box {
  text-align: center;
  padding: 3rem 2rem;
  background: linear-gradient(135deg, #f0f7ff 0%, #e0f2fe 100%);
  border: 2px solid #bae2fd;
  border-radius: 12px;
  margin-top: 1rem;
}

.enter-exam-box h3,
.start-answer-box h3 {
  color: #0284c7;
  font-size: 1.5rem;
  margin-bottom: 1rem;
  font-weight: 600;
}

.enter-exam-box p,
.start-answer-box p {
  color: #64748b;
  font-size: 1rem;
  margin-bottom: 2rem;
  line-height: 1.6;
}

.submitted-box {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-color: #bbf7d0;
}

.submitted-box i {
  font-size: 4rem;
  color: #22c55e;
  margin-bottom: 1rem;
}

.submitted-box h3 {
  color: #16a34a;
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.submitted-box p {
  color: #64748b;
}

/* 确保在小屏幕上正确换行 */
@media (max-width: 1200px) {
  .content-wrapper {
    flex-direction: column;
  }

  .right-section {
    width: 100%;
  }

  .contest-description {
    position: static;
  }
}

/* =============== 监控提示横幅 =============== */
.monitor-notice-banner {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border: 1px solid #f59e0b;
  border-radius: 10px;
  margin: 1.5rem 0;
}

.monitor-notice-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f59e0b;
  color: #fff;
  border-radius: 8px;
  font-size: 1.1rem;
}

.monitor-notice-content h4 {
  color: #92400e;
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.monitor-notice-content p {
  color: #78350f;
  font-size: 0.875rem;
  line-height: 1.5;
  margin: 0;
}

/* =============== 监控确认对话框 =============== */
.monitor-confirm-dialog .el-dialog__header {
  padding-bottom: 0.5rem;
}

.monitor-dialog-body {
  padding: 0 0.5rem;
}

.monitor-dialog-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.monitor-dialog-info .info-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  border-radius: 8px;
}

.monitor-dialog-info .info-item.warning {
  background: #fef3c7;
  border-color: #fcd34d;
}

.monitor-dialog-info .info-item i {
  flex-shrink: 0;
  font-size: 1.2rem;
  color: #0284c7;
  margin-top: 2px;
}

.monitor-dialog-info .info-item.warning i {
  color: #d97706;
}

.monitor-dialog-info .info-item strong {
  display: block;
  font-size: 0.95rem;
  color: #1e293b;
  margin-bottom: 0.15rem;
}

.monitor-dialog-info .info-item p {
  font-size: 0.8rem;
  color: #64748b;
  margin: 0;
}

/* =============== 摄像头自查区域 =============== */
.camera-test-section {
  margin-top: 0.5rem;
  text-align: center;
}

.camera-test-section h4 {
  color: #334155;
  font-size: 0.95rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.camera-test-section h4 i {
  margin-right: 0.4rem;
  color: #0284c7;
}

.camera-hint {
  font-size: 0.8rem;
  color: #64748b;
  margin-bottom: 0.75rem;
  line-height: 1.4;
}

.camera-preview-box {
  position: relative;
  width: 280px;
  height: 210px;
  margin: 0 auto;
  background: #1e293b;
  border-radius: 10px;
  overflow: hidden;
  border: 2px solid #e2e8f0;
  transition: border-color 0.3s;
}

.camera-preview-box.camera-active {
  border-color: #22c55e;
}

.camera-test-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1);
}

.camera-loading,
.camera-error,
.camera-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: #94a3b8;
  font-size: 0.85rem;
  background: rgba(15, 23, 42, 0.85);
}

.camera-loading i,
.camera-placeholder i {
  font-size: 1.5rem;
}

.camera-error {
  color: #f87171;
}

.camera-error i {
  font-size: 1.5rem;
}

.camera-ok-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  margin-top: 0.5rem;
  padding: 0.3rem 0.8rem;
  background: #dcfce7;
  color: #16a34a;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.monitor-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
</style>
