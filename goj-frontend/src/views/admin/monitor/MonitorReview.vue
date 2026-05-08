<template>
  <div class="monitor-review">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>监控审核 - 考试 {{ examId }}</h2>
        </div>
      </template>

      <!-- 用户列表汇总 -->
      <el-table :data="userSummaries" border style="width: 100%" v-loading="loading">
        <template #empty>
          <el-empty description="暂无监控数据" />
        </template>
        <el-table-column prop="userId" label="用户ID" width="100" />
        <el-table-column prop="username" label="用户名" width="150" />
        <el-table-column prop="sessionCount" label="会话次数" width="100" sortable />
        <el-table-column prop="totalDuration" label="监控时长" width="150" sortable>
          <template #default="{ row }">
            {{ formatDuration(row.totalDuration) }}
          </template>
        </el-table-column>
        <el-table-column prop="violationCount" label="违规次数" width="100" sortable>
          <template #default="{ row }">
            <el-tag v-if="row.violationCount > 0" type="danger">{{ row.violationCount }}</el-tag>
            <span v-else>0</span>
          </template>
        </el-table-column>
        <el-table-column prop="interruptCount" label="中断次数" width="100" sortable>
          <template #default="{ row }">
            <el-tag v-if="row.interruptCount > 0" type="warning">{{ row.interruptCount }}</el-tag>
            <span v-else>0</span>
          </template>
        </el-table-column>
        <el-table-column label="风险判断" width="180">
          <template #default="{ row }">
            <el-tag :type="getRiskTagType(row.violationCount, row.interruptCount)">
              {{ getRiskLevel(row.violationCount, row.interruptCount) }}
            </el-tag>
            <div class="risk-note">
              {{ getRiskAnalysis(row.violationCount, row.interruptCount) }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="录制状态" width="200">
          <template #default="{ row }">
            <el-tag v-if="row.hasScreenRecord" type="success" style="margin-right: 5px">屏幕</el-tag>
            <el-tag v-if="row.hasCameraRecord" type="success">摄像头</el-tag>
            <el-tag v-if="!row.hasScreenRecord && !row.hasCameraRecord" type="info">无录制</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="150">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewUserDetail(row.userId)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 用户详情对话框 -->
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

        <!-- 随机截图 -->
        <el-tab-pane label="随机截图" name="snapshots">
          <el-empty v-if="!userDetail.snapshots.length" description="暂无随机截图" />
          <div v-else class="snapshot-grid">
            <div
              v-for="snapshot in userDetail.snapshots"
              :key="snapshot.path"
              class="snapshot-card"
            >
              <button
                type="button"
                class="snapshot-thumb"
                @click="previewSnapshot(snapshot.path)"
              >
                <img
                  v-if="snapshotUrls[snapshot.path]"
                  :src="snapshotUrls[snapshot.path]"
                  :alt="getSnapshotTypeText(snapshot.type)"
                />
                <span v-else>加载中</span>
              </button>
              <div class="snapshot-meta">
                <el-tag :type="snapshot.type === 'camera' ? 'success' : 'primary'" size="small">
                  {{ getSnapshotTypeText(snapshot.type) }}
                </el-tag>
                <span>{{ formatTimestamp(snapshot.timestamp) }}</span>
              </div>
            </div>
          </div>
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
            <el-descriptions-item label="风险判断">
              <el-tag :type="getRiskTagType(userDetail.totalViolations, userDetail.interruptCount)">
                {{ getRiskLevel(userDetail.totalViolations, userDetail.interruptCount) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="判断分析">
              {{ getRiskAnalysis(userDetail.totalViolations, userDetail.interruptCount) }}
            </el-descriptions-item>
          </el-descriptions>

          <el-alert
            v-if="userDetail.totalViolations >= 3 || userDetail.interruptCount > 1"
            :type="getRiskAlertType(userDetail.totalViolations, userDetail.interruptCount)"
            title="异常警告"
            :description="getRiskAnalysis(userDetail.totalViolations, userDetail.interruptCount)"
            show-icon
            style="margin-top: 20px"
          />
        </el-tab-pane>
      </el-tabs>
    </el-dialog>

    <el-dialog v-model="snapshotPreviewVisible" title="监控截图" width="70%">
      <img v-if="previewImageUrl" :src="previewImageUrl" class="snapshot-preview-image" />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { monitorApi } from '@/api/monitor'
import type { UserMonitorSummary, UserMonitorDetail, MonitorSnapshot } from '@/api/monitor'
import { useUserStore } from '@/stores/modules/user'

const userStore = useUserStore()
const route = useRoute()
const examId = ref(route.params.examId as string)

// 用户汇总数据
const userSummaries = ref<UserMonitorSummary[]>([])
const loading = ref(false)

// 用户详情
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
const snapshotUrls = ref<Record<string, string>>({})
const snapshotPreviewVisible = ref(false)
const previewImageUrl = ref('')

const clearSnapshotUrls = () => {
  Object.values(snapshotUrls.value).forEach((url) => URL.revokeObjectURL(url))
  snapshotUrls.value = {}
  previewImageUrl.value = ''
}

// 获取监控汇总
const fetchSummary = async () => {
  try {
    loading.value = true
    const response = await monitorApi.getExamSummary(examId.value)
    if (response.code === 200) {
      userSummaries.value = response.data || []
    } else {
      ElMessage.warning(response.message || '获取监控汇总失败')
    }
  } catch (err: any) {
    console.error('[MonitorReview] Fetch error:', err)
    ElMessage.error('获取监控汇总失败: ' + (err.message || err))
  } finally {
    loading.value = false
  }
}

// 查看用户详情
const viewUserDetail = async (userId: number) => {
  try {
    const response = await monitorApi.getUserDetail(examId.value, userId)
    if (response.code === 200) {
      userDetail.value = response.data
      if (!userDetail.value.snapshots) {
        userDetail.value.snapshots = []
      }
      clearSnapshotUrls()
      await prepareSnapshotUrls(userDetail.value.snapshots)
      detailDialogVisible.value = true
    } else {
      ElMessage.warning(response.message || '获取用户详情失败')
    }
  } catch (err: any) {
    console.error('[MonitorReview] Fetch detail error:', err)
    ElMessage.error('获取用户详情失败: ' + (err.message || err))
  }
}

const prepareSnapshotUrls = async (snapshots: MonitorSnapshot[]) => {
  await Promise.all(
    snapshots.map(async (snapshot) => {
      try {
        const response = await fetch(
          `/api/admin/monitor/snapshot?path=${encodeURIComponent(snapshot.path)}`,
          {
            headers: {
              Authorization: `Bearer ${userStore.token}`,
            },
          },
        )

        if (!response.ok) return
        const blob = await response.blob()
        snapshotUrls.value[snapshot.path] = URL.createObjectURL(blob)
      } catch (err) {
        console.warn('[MonitorReview] Snapshot load failed:', err)
      }
    }),
  )
}

const previewSnapshot = (path: string) => {
  const url = snapshotUrls.value[path]
  if (!url) return
  previewImageUrl.value = url
  snapshotPreviewVisible.value = true
}

const getSnapshotTypeText = (type: string) => {
  return type === 'camera' ? '摄像头' : '屏幕'
}

const getRiskScore = (violationCount: number, interruptCount: number) => {
  return violationCount + interruptCount * 2
}

const getRiskLevel = (violationCount: number, interruptCount: number) => {
  const score = getRiskScore(violationCount, interruptCount)
  if (score >= 8) return '高风险'
  if (score >= 4) return '中风险'
  if (score > 0) return '低风险'
  return '正常'
}

const getRiskTagType = (violationCount: number, interruptCount: number) => {
  const score = getRiskScore(violationCount, interruptCount)
  if (score >= 8) return 'danger'
  if (score >= 4) return 'warning'
  if (score > 0) return 'info'
  return 'success'
}

const getRiskAlertType = (violationCount: number, interruptCount: number) => {
  return getRiskScore(violationCount, interruptCount) >= 8 ? 'error' : 'warning'
}

const getRiskAnalysis = (violationCount: number, interruptCount: number) => {
  if (violationCount === 0 && interruptCount === 0) {
    return '未发现切屏、失焦或中断异常。'
  }

  const parts = []
  if (violationCount > 0) parts.push(`异常动作 ${violationCount} 次`)
  if (interruptCount > 0) parts.push(`监控中断 ${interruptCount} 次`)

  const prefix = parts.join('，')
  const score = getRiskScore(violationCount, interruptCount)
  if (score >= 8) return `${prefix}，风险较高，建议结合录像和随机截图重点复查。`
  if (score >= 4) return `${prefix}，存在可疑行为，建议抽查截图和事件时间线。`
  return `${prefix}，建议留意但通常无需直接判定异常。`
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

// 格式化时长（毫秒 -> 可读格式）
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

// 格式化时间戳
const formatTimestamp = (ts: number) => {
  if (!ts) return '-'
  return new Date(ts).toLocaleString('zh-CN')
}

// 事件类型映射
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

// 格式化元数据
const formatMetadata = (metadata: any) => {
  if (!metadata) return '无'
  
  try {
    // 如果已经是对象，直接格式化
    if (typeof metadata === 'object') {
      return JSON.stringify(metadata, null, 2)
    }
    
    // 如果是字符串，尝试解析
    if (typeof metadata === 'string') {
      const parsed = JSON.parse(metadata)
      return JSON.stringify(parsed, null, 2)
    }
    
    return String(metadata)
  } catch (err) {
    // 如果解析失败，返回原始字符串
    return String(metadata)
  }
}

onMounted(() => {
  fetchSummary()
})

onUnmounted(() => {
  clearSnapshotUrls()
})
</script>

<style scoped>
.monitor-review {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.file-link {
  color: #409eff;
  text-decoration: none;
}

.file-link:hover {
  text-decoration: underline;
}

.risk-note {
  margin-top: 6px;
  color: #606266;
  font-size: 12px;
  line-height: 1.4;
}

pre {
  background: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  font-size: 12px;
}

.snapshot-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

.snapshot-card {
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  background: #fff;
  overflow: hidden;
}

.snapshot-thumb {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 16 / 10;
  border: 0;
  background: #f5f7fa;
  color: #606266;
  cursor: pointer;
  padding: 0;
}

.snapshot-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.snapshot-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px;
  color: #303133;
  font-size: 13px;
}

.snapshot-preview-image {
  display: block;
  max-width: 100%;
  max-height: 70vh;
  margin: 0 auto;
  object-fit: contain;
}
</style>
