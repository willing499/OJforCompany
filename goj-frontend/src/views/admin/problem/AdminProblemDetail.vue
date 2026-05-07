<template>
  <ProblemDetailView v-if="isProgramProblem" />

  <div v-else class="admin-problem-detail">
    <div class="detail-header">
      <div>
        <el-button text class="back-btn" @click="router.push('/admin/problem/manage')">
          返回题目管理
        </el-button>
        <div class="title-row">
          <el-tag :type="problem.questionType === 'CHOICE' ? 'warning' : 'success'">
            {{ questionTypeText }}
          </el-tag>
          <h1>{{ problem.id }}. {{ problem.title }}</h1>
        </div>
      </div>
      <div class="header-actions">
        <el-button @click="router.push(`/admin/problem/edit/${problem.id}`)">编辑</el-button>
        <el-button
          v-if="problem.questionType === 'PROGRAM'"
          type="primary"
          @click="router.push(`/admin/problem/data/${problem.id}`)"
        >
          管理数据
        </el-button>
      </div>
    </div>

    <div class="detail-body" v-loading="loading">
      <el-empty v-if="!loading && !problem.id" description="题目不存在" />

      <template v-else>
        <section class="info-grid">
          <div class="info-card">
            <span class="info-label">题型</span>
            <strong>{{ questionTypeText }}</strong>
          </div>
          <div class="info-card">
            <span class="info-label">分值</span>
            <strong>{{ problem.score || '-' }}</strong>
          </div>
          <div v-if="problem.questionType === 'CHOICE'" class="info-card">
            <span class="info-label">选择类型</span>
            <strong>{{ problem.choiceType === 'MULTIPLE' ? '多选题' : '单选题' }}</strong>
          </div>
          <div v-if="problem.questionType === 'BLANK'" class="info-card">
            <span class="info-label">空格数量</span>
            <strong>{{ problem.blankCount || 1 }}</strong>
          </div>
          <div v-if="problem.questionType === 'BLANK'" class="info-card">
            <span class="info-label">大小写敏感</span>
            <strong>{{ problem.caseSensitive ? '是' : '否' }}</strong>
          </div>
          <div class="info-card">
            <span class="info-label">权限</span>
            <strong>{{ problem.role || '-' }}</strong>
          </div>
        </section>

        <section class="detail-section">
          <h2>题干</h2>
          <div class="markdown-body content-box" v-html="renderedContent"></div>
        </section>

        <section v-if="problem.questionType === 'CHOICE'" class="detail-section">
          <h2>选项</h2>
          <div class="options-list">
            <div
              v-for="[key, value] in sortedOptions"
              :key="key"
              class="option-row"
              :class="{ correct: correctChoiceKeys.includes(key) }"
            >
              <span class="option-key">{{ key }}</span>
              <span class="option-text">{{ value }}</span>
              <el-tag v-if="correctChoiceKeys.includes(key)" type="success" size="small">
                正确答案
              </el-tag>
            </div>
          </div>
        </section>

        <section v-if="problem.questionType === 'CHOICE'" class="detail-section">
          <h2>正确答案</h2>
          <div class="answer-box">
            {{ problem.correctAnswer || '未设置' }}
          </div>
        </section>

        <section v-if="problem.questionType === 'BLANK'" class="detail-section">
          <h2>标准答案</h2>
          <div class="answer-list">
            <el-tag
              v-for="answer in problem.correctAnswers"
              :key="answer"
              type="success"
              size="large"
            >
              {{ answer }}
            </el-tag>
            <span v-if="!problem.correctAnswers?.length" class="empty-text">未设置</span>
          </div>
        </section>

        <section v-if="problem.questionType === 'CHOICE'" class="detail-section">
          <h2>解析</h2>
          <div v-if="problem.analysis" class="markdown-body content-box" v-html="renderedAnalysis"></div>
          <div v-else class="empty-text">暂无解析</div>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { marked } from 'marked'
import { useUserStore } from '@/stores/modules/user'
import ProblemDetailView from '@/views/problem/ProblemDetailView.vue'

interface AdminProblemDetail {
  id: string
  title: string
  content: string
  questionType: 'PROGRAM' | 'CHOICE' | 'BLANK'
  score?: number
  choiceType?: 'SINGLE' | 'MULTIPLE'
  options?: Record<string, string>
  correctAnswer?: string
  correctAnswers?: string[]
  analysis?: string
  blankCount?: number
  caseSensitive?: boolean
  role?: string
}

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const problem = ref<AdminProblemDetail>({
  id: '',
  title: '',
  content: '',
  questionType: 'PROGRAM',
  options: {},
  correctAnswers: [],
})

const isProgramProblem = computed(() => problem.value.id && problem.value.questionType === 'PROGRAM')

const questionTypeText = computed(() => {
  if (problem.value.questionType === 'CHOICE') {
    return problem.value.choiceType === 'MULTIPLE' ? '多选题' : '单选题'
  }
  if (problem.value.questionType === 'BLANK') return '填空题'
  return '编程题'
})

const renderedContent = computed(() => marked(problem.value.content || ''))
const renderedAnalysis = computed(() => marked(problem.value.analysis || ''))

const sortedOptions = computed(() => {
  return Object.entries(problem.value.options || {}).sort(([a], [b]) => a.localeCompare(b))
})

const correctChoiceKeys = computed(() => {
  return (problem.value.correctAnswer || '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)
})

const fetchProblem = async () => {
  const id = route.params.id as string
  if (!userStore.token) {
    ElMessage.error('未登录或 token 已过期')
    router.push('/sign-in')
    return
  }

  loading.value = true
  try {
    const response = await fetch(`/api/admin/problems/${id}`, {
      headers: {
        Authorization: `Bearer ${userStore.token}`,
      },
    })
    if (!response.ok) {
      throw new Error('获取题目详情失败')
    }

    const result = await response.json()
    if (result.code !== 200) {
      throw new Error(result.message || '获取题目详情失败')
    }

    problem.value = {
      id: result.data.id,
      title: result.data.title || '',
      content: result.data.content || '',
      questionType: result.data.questionType || 'PROGRAM',
      score: result.data.score,
      choiceType: result.data.choiceType || 'SINGLE',
      options: result.data.options || {},
      correctAnswer: result.data.correctAnswer || '',
      correctAnswers: result.data.correctAnswers || [],
      analysis: result.data.analysis || '',
      blankCount: result.data.blankCount || 1,
      caseSensitive: Boolean(result.data.caseSensitive),
      role: result.data.role || '',
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '获取题目详情失败')
    router.push('/admin/problem/manage')
  } finally {
    loading.value = false
  }
}

onMounted(fetchProblem)
</script>

<style scoped>
.admin-problem-detail {
  min-height: 100%;
  padding: 24px;
  color: var(--c950);
  background: var(--slate-50);
}

.detail-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 20px;
}

.back-btn {
  margin-bottom: 8px;
  padding-left: 0;
  color: var(--text-secondary);
}

.title-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title-row h1 {
  margin: 0;
  font-size: 24px;
  line-height: 1.35;
  color: var(--c950);
}

.header-actions {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}

.detail-body {
  background: #ffffff;
  border: 1px solid var(--slate-200);
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin-bottom: 24px;
}

.info-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px;
  background: var(--slate-50);
  border: 1px solid var(--slate-200);
  border-radius: 8px;
}

.info-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.info-card strong {
  color: var(--c950);
}

.detail-section {
  margin-top: 24px;
}

.detail-section h2 {
  margin: 0 0 12px;
  font-size: 18px;
  color: var(--c950);
}

.content-box {
  padding: 18px;
  background: #ffffff;
  border: 1px solid var(--slate-200);
  border-radius: 8px;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-row {
  display: grid;
  grid-template-columns: 40px 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #ffffff;
  border: 1px solid var(--slate-200);
  border-radius: 8px;
}

.option-row.correct {
  background: #f0fdf4;
  border-color: #86efac;
}

.option-key {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--c100);
  color: var(--c700);
  font-weight: 700;
}

.option-text {
  color: var(--text-dark);
  word-break: break-word;
}

.answer-box,
.answer-list {
  padding: 16px;
  background: var(--slate-50);
  border: 1px solid var(--slate-200);
  border-radius: 8px;
  color: var(--c950);
  font-weight: 600;
}

.answer-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.empty-text {
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .admin-problem-detail {
    padding: 16px;
  }

  .detail-header {
    flex-direction: column;
  }

  .option-row {
    grid-template-columns: 36px 1fr;
  }
}
</style>
