<template>
  <div class="admin-user-detail">
    <div class="detail-header">
      <div>
        <el-button text class="back-btn" @click="router.push('/admin/users')">返回用户管理</el-button>
        <h1>用户详情</h1>
      </div>
      <el-tag v-if="user.role" :type="user.role === 'admin' ? 'danger' : 'info'">
        {{ user.role === 'admin' ? '管理员' : '普通用户' }}
      </el-tag>
    </div>

    <div class="detail-card" v-loading="loading">
      <el-empty v-if="!loading && !user.id" description="用户不存在" />

      <template v-else>
        <section class="profile-card">
          <img
            :src="user.avatar || '/images/avatars/default-avatar.png'"
            :alt="user.username"
            class="avatar"
          />
          <div class="profile-main">
            <h2>{{ user.username }}</h2>
            <p>{{ user.bio || '暂无简介' }}</p>
          </div>
        </section>

        <section class="info-grid">
          <div class="info-item">
            <span>用户名</span>
            <strong>{{ user.username || '-' }}</strong>
          </div>
          <div class="info-item">
            <span>邮箱</span>
            <strong>{{ user.email || '-' }}</strong>
          </div>
          <div class="info-item">
            <span>提交数</span>
            <strong>{{ user.submissions ?? 0 }}</strong>
          </div>
          <div class="info-item">
            <span>AC题数</span>
            <strong>{{ user.acceptedProblems ?? 0 }}</strong>
          </div>
          <div class="info-item">
            <span>积分</span>
            <strong>{{ user.rating ?? 1500 }}</strong>
          </div>
        </section>

        <section class="submissions-section">
          <div class="section-header">
            <h2>提交记录</h2>
            <span>共 {{ submissions.length }} 条</span>
          </div>

          <el-table
            :data="submissions"
            v-loading="submissionsLoading"
            empty-text="暂无提交记录"
            class="submissions-table"
          >
            <el-table-column label="提交时间" min-width="170">
              <template #default="{ row }">
                {{ formatDate(row.submittedAt) }}
              </template>
            </el-table-column>
            <el-table-column prop="problemTitle" label="题目名称" min-width="180" />
            <el-table-column label="题目类型" width="110">
              <template #default="{ row }">
                <el-tag :type="getQuestionTypeTag(row.questionType)" size="small">
                  {{ getQuestionTypeText(row.questionType) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="提交状态/判题结果" width="150">
              <template #default="{ row }">
                <el-tag :type="getStatusTag(row)" size="small">
                  {{ row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="得分/是否通过" width="130">
              <template #default="{ row }">
                <span class="score-text">{{ formatScore(row) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="110" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="openSubmissionDetail(row)">
                  查看详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </section>
      </template>
    </div>

    <el-dialog
      v-model="detailDialogVisible"
      title="答题详情"
      width="760px"
      class="answer-detail-dialog"
    >
      <div v-loading="detailLoading" class="answer-detail">
        <el-empty v-if="!detailLoading && !submissionDetail" description="暂无详情" />

        <template v-if="submissionDetail">
          <div class="detail-meta-grid">
            <div>
              <span>题目标题</span>
              <strong>{{ submissionDetail.problemTitle }}</strong>
            </div>
            <div>
              <span>题目类型</span>
              <strong>{{ getQuestionTypeText(submissionDetail.questionType) }}</strong>
            </div>
            <div>
              <span>判题结果/得分</span>
              <strong>{{ submissionDetail.status }} / {{ submissionDetail.score ?? 0 }}</strong>
            </div>
            <div>
              <span>提交时间</span>
              <strong>{{ formatDate(submissionDetail.submittedAt) }}</strong>
            </div>
          </div>

          <template v-if="submissionDetail.kind === 'program'">
            <div class="program-stats">
              <span>语言：{{ getLanguageText(submissionDetail.language) }}</span>
              <span>耗时：{{ submissionDetail.timeUsed ?? 0 }}ms</span>
              <span>内存：{{ submissionDetail.memoryUsed ?? 0 }}KB</span>
            </div>
            <div v-if="submissionDetail.errorInfo" class="error-box">
              {{ submissionDetail.errorInfo }}
            </div>
            <div class="answer-block">
              <h3>代码</h3>
              <pre>{{ submissionDetail.code || submissionDetail.userAnswer || '' }}</pre>
            </div>
            <div v-if="submissionDetail.testcases?.length" class="answer-block">
              <h3>运行结果</h3>
              <pre>{{ JSON.stringify(submissionDetail.testcases, null, 2) }}</pre>
            </div>
          </template>

          <template v-else>
            <div class="answer-block">
              <h3>用户答案</h3>
              <pre>{{ submissionDetail.userAnswer || '未作答' }}</pre>
            </div>
            <div class="answer-block">
              <h3>正确答案</h3>
              <pre>{{ formatCorrectAnswer(submissionDetail.correctAnswer) }}</pre>
            </div>
          </template>
        </template>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/modules/user'

interface AdminUserDetail {
  id: number
  username: string
  email: string
  avatar: string
  bio: string
  role: string
  submissions: number
  acceptedProblems: number
  rating: number
}

interface AdminUserSubmission {
  id: string
  kind: 'program' | 'exam'
  rawId: number
  problemId: string
  problemTitle: string
  questionType: 'PROGRAM' | 'CHOICE' | 'BLANK'
  status: string
  score: number
  passed: boolean | null
  submittedAt: string
}

interface AdminSubmissionDetail extends AdminUserSubmission {
  userAnswer: string
  correctAnswer: string
  language?: string
  code?: string
  timeUsed?: number
  memoryUsed?: number
  errorInfo?: string
  testcases?: unknown[]
}

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const submissionsLoading = ref(false)
const detailLoading = ref(false)
const detailDialogVisible = ref(false)
const user = ref<AdminUserDetail>({
  id: 0,
  username: '',
  email: '',
  avatar: '',
  bio: '',
  role: '',
  submissions: 0,
  acceptedProblems: 0,
  rating: 1500,
})
const submissions = ref<AdminUserSubmission[]>([])
const submissionDetail = ref<AdminSubmissionDetail | null>(null)

const fetchUser = async () => {
  loading.value = true
  try {
    const response = await fetch(`/api/admin/users/${route.params.id}`, {
      headers: {
        Authorization: `Bearer ${userStore.token}`,
      },
    })

    if (!response.ok) {
      throw new Error('获取用户详情失败')
    }

    const result = await response.json()
    if (result.code !== 200) {
      throw new Error(result.message || '获取用户详情失败')
    }

    user.value = result.data
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '获取用户详情失败')
  } finally {
    loading.value = false
  }
}

const fetchSubmissions = async () => {
  submissionsLoading.value = true
  try {
    const response = await fetch(`/api/admin/users/${route.params.id}/submissions`, {
      headers: {
        Authorization: `Bearer ${userStore.token}`,
      },
    })

    if (!response.ok) {
      throw new Error('获取提交记录失败')
    }

    const result = await response.json()
    if (result.code !== 200) {
      throw new Error(result.message || '获取提交记录失败')
    }

    submissions.value = result.data.submissions || []
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '获取提交记录失败')
  } finally {
    submissionsLoading.value = false
  }
}

const openSubmissionDetail = async (row: AdminUserSubmission) => {
  detailDialogVisible.value = true
  detailLoading.value = true
  submissionDetail.value = null
  try {
    const response = await fetch(
      `/api/admin/users/${route.params.id}/submissions/${row.kind}/${row.rawId}`,
      {
        headers: {
          Authorization: `Bearer ${userStore.token}`,
        },
      },
    )

    if (!response.ok) {
      throw new Error('获取答题详情失败')
    }

    const result = await response.json()
    if (result.code !== 200) {
      throw new Error(result.message || '获取答题详情失败')
    }

    submissionDetail.value = result.data
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '获取答题详情失败')
  } finally {
    detailLoading.value = false
  }
}

const formatDate = (value?: string) => {
  if (!value) return '-'
  return new Date(value).toLocaleString()
}

const getQuestionTypeText = (type: string) => {
  if (type === 'CHOICE') return '选择题'
  if (type === 'BLANK') return '填空题'
  return '编程题'
}

const getQuestionTypeTag = (type: string) => {
  if (type === 'CHOICE') return 'warning'
  if (type === 'BLANK') return 'success'
  return 'info'
}

const getStatusTag = (row: AdminUserSubmission) => {
  if (row.passed === true || row.status === 'Accepted' || row.status === '正确') return 'success'
  if (row.passed === false || row.status === 'Wrong Answer' || row.status === '错误') return 'danger'
  return 'info'
}

const formatScore = (row: AdminUserSubmission) => {
  if (row.kind === 'program') return row.passed ? '通过' : '未通过'
  return `${row.score ?? 0} 分 / ${row.passed === null ? '未判题' : row.passed ? '通过' : '未通过'}`
}

const getLanguageText = (language?: string) => {
  const map: Record<string, string> = {
    cpp: 'C++',
    c: 'C',
    java: 'Java',
    python: 'Python',
    go: 'Go',
  }
  return language ? map[language] || language : '-'
}

const formatCorrectAnswer = (answer: string) => {
  if (!answer) return '未设置'
  try {
    const parsed = JSON.parse(answer)
    return Array.isArray(parsed) ? parsed.join(' / ') : answer
  } catch {
    return answer
  }
}

onMounted(() => {
  fetchUser()
  fetchSubmissions()
})
</script>

<style scoped>
.admin-user-detail {
  min-height: 100%;
  padding: 24px;
  background: var(--slate-50);
  color: var(--c950);
}

.detail-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.back-btn {
  padding-left: 0;
  margin-bottom: 8px;
  color: var(--text-secondary);
}

.detail-header h1 {
  margin: 0;
  font-size: 24px;
  color: var(--c950);
}

.detail-card {
  background: #ffffff;
  border: 1px solid var(--slate-200);
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.profile-card {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--slate-200);
}

.avatar {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--slate-100);
}

.profile-main h2 {
  margin: 0 0 8px;
  color: var(--c950);
  font-size: 22px;
}

.profile-main p {
  margin: 0;
  color: var(--text-secondary);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 14px;
  margin-top: 24px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  background: var(--slate-50);
  border: 1px solid var(--slate-200);
  border-radius: 8px;
}

.info-item span {
  color: var(--text-secondary);
  font-size: 13px;
}

.info-item strong {
  color: var(--c950);
  font-size: 18px;
  word-break: break-word;
}

.submissions-section {
  margin-top: 28px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.section-header h2 {
  margin: 0;
  color: var(--c950);
  font-size: 20px;
}

.section-header span {
  color: var(--text-secondary);
}

.submissions-table {
  --el-table-text-color: #334155;
  --el-table-header-text-color: var(--c950);
  --el-table-header-bg-color: var(--slate-50);
  --el-table-row-hover-bg-color: var(--c50);
}

.score-text {
  color: var(--c950);
  font-weight: 600;
}

:deep(.answer-detail-dialog .el-dialog) {
  background: #ffffff;
}

:deep(.answer-detail-dialog .el-dialog__title) {
  color: var(--c950);
}

.answer-detail {
  min-height: 180px;
  color: var(--c950);
}

.detail-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.detail-meta-grid div {
  padding: 12px;
  background: var(--slate-50);
  border: 1px solid var(--slate-200);
  border-radius: 8px;
}

.detail-meta-grid span {
  display: block;
  margin-bottom: 6px;
  color: var(--text-secondary);
  font-size: 13px;
}

.detail-meta-grid strong {
  color: var(--c950);
  word-break: break-word;
}

.program-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.program-stats span {
  padding: 6px 10px;
  background: var(--c50);
  color: var(--c700);
  border: 1px solid var(--c100);
  border-radius: 6px;
  font-weight: 600;
}

.error-box {
  padding: 12px;
  margin-bottom: 14px;
  color: #b91c1c;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  white-space: pre-wrap;
}

.answer-block {
  margin-top: 14px;
}

.answer-block h3 {
  margin: 0 0 8px;
  color: var(--c950);
  font-size: 16px;
}

.answer-block pre {
  margin: 0;
  padding: 14px;
  color: var(--text-dark);
  background: var(--slate-50);
  border: 1px solid var(--slate-200);
  border-radius: 8px;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 360px;
  overflow: auto;
}

@media (max-width: 768px) {
  .admin-user-detail {
    padding: 16px;
  }

  .profile-card {
    align-items: flex-start;
  }

  .detail-meta-grid {
    grid-template-columns: 1fr;
  }
}
</style>
