<template>
  <div v-if="loading" class="loading-overlay">
    <div class="loading-spinner"></div>
    <div class="loading-text">加载中...</div>
  </div>

  <div class="scores-view" v-show="!loading" :class="{ 'fade-in': !loading }">
    <div class="scores-header">
      <div class="header-main">
        <router-link :to="`/contest/${contestId}`" class="back-btn">
          <i class="fas fa-arrow-left"></i>
        </router-link>
        <h1>成绩统计 - {{ contestName }}</h1>
      </div>
      <div class="header-info">
        <span class="info-item">总分：{{ totalScore }}分</span>
        <span class="info-item">参与人数：{{ scores.length }}人</span>
      </div>
    </div>

    <div class="search-box">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="搜索用户名..."
        class="search-input"
      />
      <i class="fas fa-search search-icon"></i>
    </div>

    <div class="scores-table-wrapper">
      <table class="scores-table">
        <thead>
          <tr>
            <th>用户名</th>
            <th>最终得分</th>
            <th>排名</th>
            <th>总分</th>
            <th>提交时间</th>
            <th v-if="enableMonitor">考试监控</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="score in filteredScores" :key="score.userId">
            <td class="username-cell">{{ score.username }}</td>
            <td class="score-cell">
              <span class="score-value">{{ score.score }}</span>
            </td>
            <td class="rank-cell">
              <span class="rank-badge" :class="getRankClass(score.rank)">
                {{ score.rank }}
              </span>
            </td>
            <td class="total-cell">{{ score.totalScore }}</td>
            <td class="time-cell">{{ formatTime(score.submitTime) }}</td>
            <td v-if="enableMonitor" class="monitor-cell">
              <el-button
                type="primary"
                size="small"
                link
                @click="viewUserMonitor(score.userId)"
              >
                查看监控
              </el-button>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-if="filteredScores.length === 0" class="empty-state">
        <i class="fas fa-inbox"></i>
        <p>{{ searchQuery ? '未找到匹配的用户' : '暂无成绩数据' }}</p>
      </div>
    </div>

    <!-- 用户详情对话框 - 直接复用 MonitorReview 的逻辑 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="监控详细记录"
      width="80%"
      :close-on-click-modal="false"
    >
      <el-tabs v-model="activeTab">
        <!-- 会话记录 -->
        <el-tab-pane label="会话记录" name="sessions">
          <el-table :data="userDetail.sessions" border>
            <el-table-column prop="sessionId" label="会话ID" width="250" />
            <el-table-column label="开始时间" width="180">
              <template #default="{ row }">
                {{ formatTimestamp(row.startTime) }}
              </template>
            </el-table-column>
            <el-table-column label="结束时间" width="180">
              <template #default="{ row }">
                {{ formatTimestamp(row.endTime) }}
              </template>
            </el-table-column>
            <el-table-column label="持续时长">
              <template #default="{ row }">
                {{ formatDuration(row.duration) }}
              </template>
            </el-table-column>
            <el-table-column prop="endReason" label="结束原因" width="150">
              <template #default="{ row }">
                <el-tag v-if="row.endReason === 'normal_finish'" type="success">正常结束</el-tag>
                <el-tag v-else-if="row.endReason === 'page_unload'" type="warning">页面刷新</el-tag>
                <el-tag v-else type="info">{{ row.endReason }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="violationCount" label="违规次数" width="100" />
          </el-table>
        </el-tab-pane>

        <!-- 事件日志 -->
        <el-tab-pane label="事件日志" name="events">
          <el-timeline>
            <el-timeline-item
              v-for="event in userDetail.events"
              :key="event.id"
              :timestamp="formatTimestamp(event.timestamp)"
              placement="top"
              :type="getEventType(event.eventType)"
            >
              <el-card>
                <p><strong>事件类型:</strong> {{ translateEventType(event.eventType) }}</p>
                <p><strong>会话ID:</strong> {{ event.sessionId }}</p>
                <p v-if="event.metadata">
                  <strong>详情:</strong>
                  <pre>{{ formatMetadata(event.metadata) }}</pre>
                </p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </el-tab-pane>

        <!-- 录制文件 -->
        <el-tab-pane label="录制文件" name="records">
          <el-table :data="userDetail.records" border>
            <el-table-column label="类型" width="100">
              <template #default="{ row }">
                <span v-if="row.resourceType === 0">屏幕录制</span>
                <span v-else-if="row.resourceType === 1">摄像头</span>
                <span v-else>事件日志</span>
              </template>
            </el-table-column>
            <el-table-column prop="filePath" label="文件路径">
              <template #default="{ row }">
                <a v-if="row.filePath" href="javascript:void(0)" @click="downloadFile(row.filePath)" class="file-link">
                  {{ row.filePath }}
                </a>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag v-if="row.status === 0" type="warning">录制中</el-tag>
                <el-tag v-else-if="row.status === 1" type="success">已完成</el-tag>
                <el-tag v-else type="danger">异常</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="创建时间" width="180">
              <template #default="{ row }">
                {{ new Date(row.createdAt).toLocaleString('zh-CN') }}
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 统计信息 -->
        <el-tab-pane label="统计" name="stats">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="总监控时长">
              {{ formatDuration(userDetail.totalDuration) }}
            </el-descriptions-item>
            <el-descriptions-item label="总违规次数">
              <el-tag type="danger">{{ userDetail.totalViolations }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="中断次数">
              <el-tag type="warning">{{ userDetail.interruptCount }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="会话次数">
              {{ userDetail.sessionCount }}
            </el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'
import { contestsApi } from '@/api/contests'
import { monitorApi } from '@/api/monitor'
import type { UserMonitorDetail } from '@/api/monitor'
import { ElMessage } from 'element-plus'

interface ScoreItem {
  rank: number
  userId: number
  username: string
  score: number
  totalScore: number
  submitTime: string
}

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const contestId = route.params.id as string

const loading = ref(true)
const contestName = ref('')
const totalScore = ref(0)
const scores = ref<ScoreItem[]>([])
const searchQuery = ref('')
const enableMonitor = ref(false)

// 监控详情相关
const detailDialogVisible = ref(false)
const activeTab = ref('sessions')
const userDetail = ref<UserMonitorDetail>({
  sessions: [],
  events: [],
  records: [],
  snapshots: [],
  totalDuration: 0,
  totalViolations: 0,
  interruptCount: 0,
  sessionCount: 0,
})

const filteredScores = computed(() => {
  if (!searchQuery.value.trim()) {
    return scores.value
  }
  return scores.value.filter(item =>
    item.username.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const getRankClass = (rank: number) => {
  if (rank === 1) return 'rank-gold'
  if (rank === 2) return 'rank-silver'
  if (rank === 3) return 'rank-bronze'
  return ''
}

const formatTime = (time: string) => {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const fetchScores = async () => {
  loading.value = true
  try {
    const response = await contestsApi.getContestScores(contestId)
    if (response.code === 200) {
      contestName.value = response.data.contestName
      totalScore.value = response.data.totalScore
      scores.value = response.data.scores
      enableMonitor.value = response.data.enableMonitor
    } else {
      ElMessage.error(response.message || '获取成绩失败')
      router.push(`/contest/${contestId}`)
    }
  } catch (error: any) {
    console.error('获取成绩失败:', error)
    ElMessage.error(error.message || '获取成绩失败')
    router.push(`/contest/${contestId}`)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  // 检查管理员权限
  if (userStore.userInfo?.role !== 'admin') {
    ElMessage.error('无权限访问')
    router.push(`/contest/${contestId}`)
    return
  }
  fetchScores()
})

// 监控相关方法
const viewUserMonitor = async (userId: number) => {
  try {
    const response = await monitorApi.getUserDetail(contestId, userId)
    if (response.code === 200) {
      userDetail.value = response.data
      if (!userDetail.value.snapshots) {
        userDetail.value.snapshots = []
      }
      detailDialogVisible.value = true
    } else {
      ElMessage.warning(response.message || '获取用户详情失败')
    }
  } catch (err: any) {
    console.error('[ContestScores] Fetch detail error:', err)
    ElMessage.error('获取用户详情失败: ' + (err.message || err))
  }
}

const downloadFile = async (filePath: string) => {
  try {
    const response = await fetch(`/api/admin/monitor/file?path=${encodeURIComponent(filePath)}`, {
      headers: {
        Authorization: `Bearer ${userStore.token}`,
      },
    })
    
    if (!response.ok) {
      if (response.status === 401) throw new Error('未授权，请重新登录')
      if (response.status === 403) throw new Error('权限不足')
      if (response.status === 404) throw new Error('文件不存在')
      throw new Error('下载失败')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filePath.split('/').pop() || 'download'
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  } catch (err: any) {
    ElMessage.error(err.message || '下载失败')
  }
}

const formatDuration = (ms: number) => {
  if (!ms) return '0秒'
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  
  if (hours > 0) {
    return `${hours}小时${minutes % 60}分钟`
  } else if (minutes > 0) {
    return `${minutes}分钟${seconds % 60}秒`
  } else {
    return `${seconds}秒`
  }
}

const formatTimestamp = (ts: number | string) => {
  if (!ts) return '-'
  return new Date(ts).toLocaleString('zh-CN')
}

const translateEventType = (type: string) => {
  const map: Record<string, string> = {
    monitor_start: '监控启动',
    monitor_stop: '监控结束',
    monitor_interrupt: '监控中断',
    monitor_snapshot: '随机截图',
    screen_switch: '切屏',
    window_blur: '窗口失焦',
    permission_revoked: '权限撤销',
  }
  return map[type] || type
}

const getEventType = (type: string) => {
  if (type === 'monitor_start') return 'success'
  if (type === 'monitor_stop') return 'info'
  if (type.includes('interrupt') || type.includes('switch') || type.includes('blur')) return 'warning'
  if (type.includes('revoked')) return 'danger'
  return 'info'
}

const formatMetadata = (metadata: any) => {
  if (!metadata) return '无'
  try {
    if (typeof metadata === 'object') return JSON.stringify(metadata, null, 2)
    if (typeof metadata === 'string') return JSON.stringify(JSON.parse(metadata), null, 2)
    return String(metadata)
  } catch (err) {
    return String(metadata)
  }
}
</script>

<style scoped>
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top: 4px solid #fff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-text {
  color: #fff;
  margin-top: 1rem;
  font-size: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.fade-in {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.scores-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  padding-top: 6rem; /* 增加顶部内边距，防止被导航栏遮挡 */
  min-height: calc(100vh - 120px);
}

.scores-header {
  background: #f0f7ff;
  border: 1px solid #bae2fd;
  padding: 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;
}

.header-main {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.back-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: var(--c600);
  color: #fff;
  border-radius: 8px;
  text-decoration: none;
  transition: all 0.2s;
}

.back-btn:hover {
  background: var(--c700);
  transform: translateX(-2px);
}

.header-main h1 {
  margin: 0;
  font-size: 1.5rem;
  color: var(--text-dark);
}

.header-info {
  display: flex;
  gap: 2rem;
}

.info-item {
  font-size: 0.95rem;
  color: var(--text-gray);
  font-weight: 500;
}

.search-box {
  position: relative;
  margin-bottom: 1.5rem;
  max-width: 400px;
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.95rem;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: var(--c600);
  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.1);
}

.search-icon {
  position: absolute;
  left: 0.875rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-gray);
  font-size: 0.875rem;
}

.scores-table-wrapper {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
}

.scores-table {
  width: 100%;
  border-collapse: collapse;
}

.scores-table thead {
  background: #f8fafc;
}

.scores-table th {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: var(--c600);
  border-bottom: 2px solid #e2e8f0;
}

.scores-table tbody tr {
  transition: background 0.2s;
}

.scores-table tbody tr:hover {
  background: #f8fafc;
}

.scores-table td {
  padding: 1rem;
  border-bottom: 1px solid #f1f5f9;
  color: var(--text-dark);
}

.rank-cell {
  width: 80px;
}

.rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-weight: 700;
  font-size: 0.95rem;
  background: #e2e8f0;
  color: var(--text-gray);
}

.rank-gold {
  background: linear-gradient(135deg, #ffd700, #ffa500);
  color: #000;
}

.rank-silver {
  background: linear-gradient(135deg, #c0c0c0, #a8a8a8);
  color: #000;
}

.rank-bronze {
  background: linear-gradient(135deg, #cd7f32, #b8860b);
  color: #fff;
}

.username-cell {
  font-weight: 500;
  color: var(--text-dark);
}

.score-cell {
  width: 100px;
  font-weight: 700;
}

.score-value {
  color: var(--c600);
  font-size: 1.1rem;
}

.total-cell {
  width: 100px;
  color: var(--text-gray);
}

.time-cell {
  width: 180px;
  color: var(--text-gray);
  font-size: 0.9rem;
}

.monitor-cell {
  width: 100px;
}

.file-link {
  color: var(--c600);
  text-decoration: none;
}

.file-link:hover {
  text-decoration: underline;
}

pre {
  background: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  font-size: 12px;
  white-space: pre-wrap;
  word-break: break-all;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  color: var(--text-gray);
}

.empty-state i {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-state p {
  font-size: 1rem;
  margin: 0;
}

@media (max-width: 768px) {
  .scores-view {
    padding: 1rem;
  }

  .scores-header {
    padding: 1.5rem;
  }

  .header-main h1 {
    font-size: 1.25rem;
  }

  .header-info {
    flex-direction: column;
    gap: 0.5rem;
  }

  .scores-table th,
  .scores-table td {
    padding: 0.75rem 0.5rem;
    font-size: 0.875rem;
  }

  .time-cell {
    display: none;
  }
}
</style>
