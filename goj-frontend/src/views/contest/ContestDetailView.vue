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
              <div class="time-item" v-if="contest.userStatus === 'submitted' && contest.userScore !== undefined">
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

        <!-- 开始答题按钮区域 -->
        <div class="start-exam-section">
          <div v-if="needsToEnter" class="enter-exam-box">
            <h3>需要开始考试</h3>
            <p>本场考试为限时考试 ({{ contest.duration }} 分钟)。<br>点击下方按钮开始答题，计时开始后无法暂停。</p>
            <el-button type="primary" size="large" @click="enterContest" :loading="entering">
              <i class="fas fa-play-circle"></i>
              立即开始考试
            </el-button>
          </div>
          <div v-else-if="contest.userStatus !== 'submitted'" class="start-answer-box">
            <h3>准备就绪</h3>
            <p>共 {{ problems.length }} 道题目，祝你顺利完成！</p>
            <el-button type="success" size="large" @click="startAnswer">
              <i class="fas fa-edit"></i>
              开始答题
            </el-button>
          </div>
          <div v-else class="submitted-box">
            <i class="fas fa-check-circle"></i>
            <h3>已交卷</h3>
            <p v-if="contest.userScore !== undefined">
              你的得分：<strong style="color: var(--c600); font-size: 1.5em;">{{ contest.userScore }}</strong> / {{ contest.totalScore }}
            </p>
            <p v-else>你已完成本次考试</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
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

const renderedDescription = computed(() => {
  try {
    return marked(contest.value.description || '')
  } catch (error) {
    console.error('Markdown渲染错误:', error)
    return '渲染错误'
  }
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
    if (data.code === 200) {
      contest.value = data.data
      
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

const enterContest = async () => {
  entering.value = true
  try {
    const response = await fetch(`/api/contests/${contestId}/enter`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${userStore.token}`,
      },
    })
    const data = await response.json()
    
    if (response.ok) {
      ElMessage.success('开始考试！计时已开始')
      // 直接跳转到第一题
      router.push(`/contest/${contestId}/problem/1`)
    } else {
      ElMessage.error(data.message || '进入失败')
    }
  } catch (error) {
    ElMessage.error('网络错误')
  } finally {
    entering.value = false
  }
}

const startAnswer = () => {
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
</style>
