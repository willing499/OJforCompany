<template>
  <div class="monitor-review">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>监控审核 - 考试 {{ examId }}</h2>
        </div>
      </template>

      <!-- 用户列表汇总 -->
      <el-table :data="userSummaries" border style="width: 100%">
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
                  <pre>{{ JSON.stringify(JSON.parse(event.metadata), null, 2) }}</pre>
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
            <el-table-column prop="filePath" label="文件路径" />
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

          <el-alert
            v-if="userDetail.interruptCount > 2"
            type="warning"
            title="异常警告"
            :description="`该用户多次刷新/关闭考试页面（${userDetail.interruptCount}次），建议人工复查`"
            show-icon
            style="margin-top: 20px"
          />
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

const route = useRoute()
const examId = ref(route.params.examId as string)

// 用户汇总数据
const userSummaries = ref<any[]>([])

// 用户详情
const detailDialogVisible = ref(false)
const activeTab = ref('sessions')
const userDetail = ref({
  sessions: [],
  events: [],
  records: [],
  totalDuration: 0,
  totalViolations: 0,
  interruptCount: 0,
  sessionCount: 0,
})

// 获取监控汇总
const fetchSummary = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`/api/monitor/summary/${examId.value}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    const result = await response.json()
    if (result.code === 200) {
      userSummaries.value = result.data
    }
  } catch (err) {
    ElMessage.error('获取监控汇总失败')
  }
}

// 查看用户详情
const viewUserDetail = async (userId: number) => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`/api/monitor/review/${examId.value}/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    const result = await response.json()
    if (result.code === 200) {
      userDetail.value = result.data
      detailDialogVisible.value = true
    }
  } catch (err) {
    ElMessage.error('获取用户详情失败')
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

onMounted(() => {
  fetchSummary()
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

pre {
  background: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  font-size: 12px;
}
</style>
