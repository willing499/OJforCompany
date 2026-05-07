<template>
  <!-- 添加 loading 遮罩 -->
  <div v-if="!problem.id" class="loading-overlay">
    <div class="loading-spinner"></div>
    <div class="loading-text">加载中...</div>
  </div>

  <div class="problem-detail-container" v-show="problem.id" :class="{ 'fade-in': problem.id }">
    <!-- 左侧题目描述区域 -->
    <div class="problem-description" :style="{ width: leftWidth + 'px' }">
      <div class="problem-header">
        <div class="title-row">
          <div class="title-left">
            <span class="problem-status">{{ getProblemStatus(problem.status) }}</span>
            <div class="problem-title">
              <span class="problem-id">{{ problem.id }}.</span>
              <h1>{{ problem.title }}</h1>
            </div>
          </div>
          <div class="title-right" v-if="contestInfo" style="display: flex; align-items: center; gap: 20px;">
            <div class="contest-timer" style="background: #fdf6ec; color: #e6a23c; padding: 5px 15px; border-radius: 4px; font-weight: bold; border: 1px solid #faecd8;">
              <i class="el-icon-timer" style="margin-right: 5px;"></i>
              剩余时间: {{ formatTime(remainingTime) }}
            </div>
            <div class="title-actions">
              <router-link :to="`/submissions?problemId=${problem.id}&contestId=${contestInfo.id}`" class="action-btn">
                提交记录
              </router-link>
            </div>
          </div>
          <div class="title-actions" v-else>
            <router-link :to="`/submissions?problemId=${problem.id}`" class="action-btn">
              提交记录
            </router-link>
            <router-link :to="`/solutions?problemId=${problem.id}`" class="action-btn">
              题解
            </router-link>
          </div>
        </div>

        <div class="problem-tags" v-if="problem.tags?.length">
          <span v-for="tag in problem.tags" :key="tag" class="tag">
            {{ tag }}
          </span>
        </div>

        <div class="problem-meta">
          <div class="meta-left">
            <div class="difficulty-display">
                    <div class="difficulty-progress">
                      <div
                        class="difficulty-bar"
                        :style="{
                          width: `${problem.difficulty * 20}%`,
                          background: getDifficultyGradient(problem.difficulty)
                        }"
                      ></div>
                    </div>
                    <span class="difficulty-text">{{ getDifficultyLabel(problem.difficulty) }}</span>
                  </div>
          </div>
          <div class="meta-right">
            <span class="stats"> 提交：{{ problem.submissionCount }} </span>
            <span class="stats"> 通过：{{ problem.acceptedCount }} </span>
            <span class="stats">
              通过率：{{
                ((problem.acceptedCount / problem.submissionCount) * 100 || 0).toFixed(1)
              }}%
            </span>
          </div>
        </div>
      </div>

      <div class="problem-info">
        <div class="info-item">
          <span class="label">时间限制:</span>
          <span class="value">{{ problem.timeLimit }}ms</span>
        </div>
        <div class="info-item">
          <span class="label">内存限制:</span>
          <span class="value">{{ problem.memoryLimit }}MB</span>
        </div>
      </div>
      <div class="problem-content markdown-body" v-html="renderedContent"></div>
    </div>

    <!-- 可拖动分隔条 -->
    <div class="resizer" @mousedown="startResize"></div>

    <!-- 右侧代码编辑区域 -->
    <div class="code-editor" :style="{ width: `calc(100% - ${leftWidth}px)` }">
      <div class="editor-header">
        <select v-model="selectedLanguage" class="language-select">
          <option v-for="lang in availableLanguages" :key="lang.value" :value="lang.value">
            {{ lang.label }}
          </option>
        </select>
        <button @click="handleSubmit" class="submit-btn" :disabled="isSubmitting">
          {{ isSubmitting ? '提交中...' : '提交' }}
        </button>
      </div>

      <div class="editor-body">
        <div ref="editorContainer" class="monaco-editor"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, onUnmounted, watch, inject, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { marked } from 'marked'
import { ElMessage } from 'element-plus'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import markedKatex from 'marked-katex-extension'
import { useUserStore } from '@/stores/modules/user'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import * as monaco from 'monaco-editor'

// 配置 marked 支持 KaTeX
marked.use(
  markedKatex({
    throwOnError: false,
    output: 'html',
    displayMode: false,
    strict: false,
    trust: true,
    macros: {
      '\\bm': '\\boldsymbol',
    },
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
      { left: '\\(', right: '\\)', display: false },
      { left: '\\[', right: '\\]', display: true },
    ],
    katex: {
      ...katex,
      strict: false,
    },
  }),
)

const route = useRoute()

const leftWidth = ref(window.innerWidth * 0.65) // 设置初始宽度为窗口宽度的65%
const minWidth = 400 // 最小宽度
const maxWidth = window.innerWidth * 0.8 // 最大宽度设为窗口宽度的80%

// 拖动相关状态
const isResizing = ref(false)
const startX = ref(0)
const startWidth = ref(0)

const userStore = useUserStore()
const router = useRouter()

const problem = ref({
  id: '',
  title: '',
  content: '',
  difficulty: 1,
  timeLimit: 1000,
  memoryLimit: 128,
  acceptedCount: 0,
  submissionCount: 0,
  languages: [] as string[],
  tags: [] as string[],
  Role: 'user',
  status: 'unattempted',
})

const code = ref('')
const selectedLanguage = ref('cpp')
const isSubmitting = ref(false)

const availableLanguages = computed(() => {
  const languageMap = {
    cpp: { value: 'cpp', label: 'C++' },
    c: { value: 'c', label: 'C' },
    java: { value: 'java', label: 'Java' },
    python: { value: 'python', label: 'Python' },
    go: { value: 'go', label: 'Go' },
  } as Record<string, { value: string; label: string }>

  return problem.value.languages.map((lang) => languageMap[lang]).filter(Boolean)
})

const renderedContent = computed(() => {
  try {
    return marked(problem.value.content || '')
  } catch (error) {
    console.error('Markdown渲染错误:', error)
    return '渲染错误'
  }
})

// 拖动处理函数
const startResize = (e: MouseEvent) => {
  isResizing.value = true
  startX.value = e.pageX
  startWidth.value = leftWidth.value
  document.addEventListener('mousemove', handleResize)
  document.addEventListener('mouseup', stopResize)
}

const handleResize = (e: MouseEvent) => {
  if (!isResizing.value) return

  const diff = e.pageX - startX.value
  const newWidth = Math.min(Math.max(startWidth.value + diff, minWidth), maxWidth)
  leftWidth.value = newWidth
}

const stopResize = () => {
  isResizing.value = false
  document.removeEventListener('mousemove', handleResize)
  document.removeEventListener('mouseup', stopResize)
}

const contestInfo = ref<{
  id: string;
  startTime: string;
  endTime: string;
  duration: number;
  firstLoginTime?: string;
} | null>(null)

const remainingTime = ref(0)
const timer = ref<any>(null)

const formatTime = (seconds: number) => {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

// 获取题目详情
const fetchProblemDetail = async () => {
  try {
    if (!userStore.token) {
      ElMessage.error('未登录或 token 已过期')
      router.push('/sign-in')
      return
    }

    const contestId = route.params.contestId
    const problemId = route.params.problemId || route.params.id
    
    let url = `/api/problems/${problemId}`
    if (contestId) {
      url = `/api/contests/problem/${contestId}/${problemId}`
    }

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${userStore.token}`,
        'Content-Type': 'application/json',
      },
    })

    if (response.status === 403) {
      ElMessage.error('没有访问权限')
      router.push('/problems')
      return
    }

    if (!response.ok) {
      throw new Error('获取题目失败')
    }

    const result = await response.json()
    if (result.code === 200) {
      problem.value = {
        id: result.data.id,
        title: result.data.title,
        content: result.data.content,
        difficulty: result.data.difficulty,
        timeLimit: result.data.timeLimit,
        memoryLimit: result.data.memoryLimit,
        acceptedCount: result.data.acceptedCount,
        submissionCount: result.data.submissionCount,
        languages: result.data.languages,
        tags: result.data.tags,
        Role: result.data.role,
        status: result.data.status,
      }

      // 设置默认语言
      if (problem.value.languages.length > 0) {
        selectedLanguage.value = 'cpp'
      }

      // 如果是比赛题目，获取比赛信息展示倒计时
      if (contestId) {
        fetchContestInfo(contestId as string)
      }
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    console.error('获取题目失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '获取题目失败')
    router.push('/problems')
  }
}

const fetchContestInfo = async (contestId: string) => {
  try {
    const response = await fetch(`/api/contests?id=${contestId}`, {
      headers: {
        Authorization: `Bearer ${userStore.token}`,
      },
    })
    const result = await response.json()
    if (result.code === 200 && result.data.contests.length > 0) {
      const contest = result.data.contests[0]
      // 还需要检查当前用户在该考试的状态
      const enterResp = await fetch(`/api/contests/${contestId}/enter`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${userStore.token}`,
        }
      })
      const enterResult = await enterResp.json()
      
      const firstLogin = enterResult.data?.first_login_time || contest.startTime
      
      contestInfo.value = {
        id: contest.id,
        startTime: contest.startTime,
        endTime: contest.endTime,
        duration: contest.duration,
        firstLoginTime: firstLogin
      }
      
      startCountdown()
    }
  } catch (err) {
    console.error('获取比赛信息失败', err)
  }
}

const startCountdown = () => {
  if (!contestInfo.value) return
  
  const update = () => {
    const now = new Date().getTime()
    let end: number
    
    if (contestInfo.value?.duration && contestInfo.value.duration > 0) {
      // 招聘模式：从第一次进入开始计算时长
      const start = new Date(contestInfo.value.firstLoginTime!).getTime()
      end = start + contestInfo.value.duration * 60 * 1000
    } else {
      // 普通模式：固定的结束时间
      end = new Date(contestInfo.value!.endTime).getTime()
    }
    
    const diff = Math.max(0, Math.floor((end - now) / 1000))
    remainingTime.value = diff
    
    if (diff <= 0) {
      clearInterval(timer.value)
      ElMessageBox.alert('考试时间已到，正在退出...', '提醒', {
        confirmButtonText: '确定',
        callback: () => {
          router.push(`/contest/${contestInfo.value!.id}`)
        }
      })
    }
  }
  
  update()
  timer.value = setInterval(update, 1000)
}

onUnmounted(() => {
  if (timer.value) clearInterval(timer.value)
})

// 添加 monaco 编辑器相关的变量和函数
const editorContainer = ref<HTMLElement>()
let editor: monaco.editor.IStandaloneCodeEditor

// const isLightTheme = inject('isLightTheme') as Ref<boolean>
const isLightTheme = ref<boolean>(false)



// 初始化编辑器
const initEditor = () => {
  if (!editorContainer.value) return


  editor = monaco.editor.create(editorContainer.value, {
    value: code.value,
    language: selectedLanguage.value,
    // theme: isLightTheme.value ? 'vs' : 'vs-dark',
    theme: 'vs-dark',
    automaticLayout: true,
    minimap: { enabled: false },
    fontSize: 14,
    tabSize: 4,
    scrollBeyondLastLine: false,
    suggestOnTriggerCharacters: true,
    formatOnType: true,
    formatOnPaste: true,
  })

  // 监听编辑器内容变化
  editor.onDidChangeModelContent(() => {
    code.value = editor.getValue()
  })

  // 监听语言变化
  watch(selectedLanguage, (newLang) => {
    monaco.editor.setModelLanguage(editor.getModel()!, newLang)
  })

  // 监听主题变化
  watch(isLightTheme, (isLight) => {
    // monaco.editor.setTheme(isLight ? 'vs' : 'vs-dark')
    monaco.editor.setTheme('vs-dark')
  })
}

// 提交代码
const handleSubmit = async () => {
  if (!code.value.trim()) {
    ElMessage.warning('请输入代码')
    return
  }

  if (!userStore.token) {
    ElMessage.warning('请先登录')
    router.push('/sign-in')
    return
  }

  // 添加确认对话框
  const confirmed = await ElMessageBox.confirm('确认提交代码？', '提交确认', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'info',
  }).catch(() => false)

  if (!confirmed) return

  isSubmitting.value = true
  try {
    const response = await fetch('/api/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userStore.token}`,
      },
      body: JSON.stringify({
        problemId: problem.value.id,
        language: selectedLanguage.value,
        code: code.value,
      }),
    })

    if (response.status === 403) {
      ElMessage.error('没有提交权限')
      return
    }

    if (!response.ok) {
      throw new Error('提交失败')
    }

    const result = await response.json()
    if (result.code === 200) {
      ElMessage.success('提交成功')
      // 在新标签页打开提交详情页面
      window.open(`/submission/${result.data.id}`, '_blank')
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '提交失败')
  } finally {
    isSubmitting.value = false
  }
}

// 添加获取题目状态的函数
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
const getDifficultyLabel = (level: number) => {
  switch (level) {
    case 1:
      return '入门'
    case 2:
      return '简单'
    case 3:
      return '中等'
    case 4:
      return '困难'
    case 5:
      return '专家'
    default:
      return '未知'
  }
}

const getDifficultyGradient = (level: number) => {
  switch (level) {
    case 1:
      return 'linear-gradient(90deg, #00b09b, #96c93d)'
    case 2:
      return 'linear-gradient(90deg, #96c93d, #4facfe)'
    case 3:
      return 'linear-gradient(90deg, #4facfe, #ffd700)'
    case 4:
      return 'linear-gradient(90deg, #ffd700, #ff5858)'
    case 5:
      return 'linear-gradient(90deg, #ff5858, #ff0000)'
    default:
      return 'linear-gradient(90deg, #ccc, #ccc)'
  }
}
onMounted(() => {
  fetchProblemDetail()
  initEditor()
})

onUnmounted(() => {
  document.removeEventListener('mousemove', handleResize)
  document.removeEventListener('mouseup', stopResize)
  if (editor) {
    editor.dispose()
  }
})
</script>

<style scoped>
.problem-detail-container {
  display: flex;
  position: fixed;
  top: 64px; /* 顶部导航栏的高度 */
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden; /* 防止整个页面滚动 */
  background: var(--slate-50);
  color: var(--text-dark);
}

.problem-description {
  height: 100%;
  overflow-y: auto; /* 只允许左侧内容滚动 */
  padding: 2rem;
  background: #ffffff;
}

.title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.title-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.problem-status {
  font-size: 1.5rem;
}

.problem-title {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.problem-id {
  font-size: 1.5rem;
  color: var(--text-gray);
  font-weight: bold;
}

.title-left h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--text-dark);
}

.title-actions {
  display: flex;
  gap: 1rem;
}

.action-btn {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  background: #ffffff;
  color: var(--text-dark);
  border: 1px solid var(--slate-200);
  text-decoration: none;
  transition: all 0.2s;
}

.action-btn:hover {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: white;
}

.problem-tags {
  display: flex;
  gap: 8px;
  margin: 1rem 0;
  flex-wrap: wrap;
}

.tag {
  padding: 4px 12px;
  border-radius: 6px;
  background: #006996;
  color: white;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  font-weight: 500;
  letter-spacing: 0.3px;
  border: none;
  box-shadow: 0 2px 4px rgba(0, 105, 150, 0.2);
}

.tag:hover {
  background: #007bb1;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 105, 150, 0.3);
}

.resizer {
  width: 4px;
  height: 100%;
  background: var(--slate-200);
  cursor: col-resize;
  transition: background 0.2s;
}

.resizer:hover {
  background: var(--primary-color);
}

.code-editor {
  height: 100%; /* 改为100%而不是100vh */
  display: flex;
  flex-direction: column;
  background: rgba(0, 0, 0, 0.2);
  overflow: hidden; /* 确保编辑器不会滚动 */
}

.problem-header {
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--slate-200);
}

.problem-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
  color: var(--text-secondary);
}

.meta-left,
.meta-right {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.meta-right .stats {
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  background: var(--slate-100);
  color: var(--text-dark);
  font-size: 0.9rem;
}

.difficulty-display {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
}

.difficulty-progress {
  width: 60px;
  height: 6px;
  background: var(--slate-200);
  border-radius: 3px;
  overflow: hidden;
  position: relative;
}

.difficulty-bar {
  height: 100%;
  border-radius: 3px;
  transition: all 0.3s ease;
}

.difficulty-text {
  font-size: 0.85rem;
  color: var(--text-secondary);
  white-space: nowrap;
  min-width: 32px;
}

.difficulty, .star {
  display: none;
}

.problem-content {
  margin-bottom: 2rem;
}

.problem-info {
  display: flex;
  gap: 2rem;
  padding: 1rem;
  background: var(--slate-50);
  border: 1px solid var(--slate-200);
  border-radius: 8px;
}

.info-item {
  display: flex;
  gap: 0.5rem;
}

.info-item .label {
  color: var(--text-secondary);
  font-weight: 600;
}

.info-item .value {
  color: var(--text-dark);
  font-weight: 500;
}

.editor-header {
  padding: 1rem;
  display: flex;
  gap: 1rem;
  background: #f8fafc;
  border-bottom: 1px solid var(--slate-200);
}

.language-select {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  background: #ffffff;
  border: 1px solid var(--slate-200);
  color: var(--text-dark);
}

.submit-btn {
  padding: 0.5rem 1.5rem;
  border: none;
  border-radius: 4px;
  background: var(--primary-color);
  color: white;
  cursor: pointer;
  transition: all 0.2s;
}

.submit-btn:hover:not(:disabled) {
  opacity: 0.9;
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.editor-body {
  flex: 1;
  padding: 1rem;
}

.code-textarea {
  width: 100%;
  height: 100%;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  color: var(--text-light);
  font-family: 'Fira Code', monospace;
  font-size: 14px;
  line-height: 1.5;
  resize: none;
}

.code-textarea:focus {
  outline: none;
  border-color: var(--primary-color);
}

@media (max-width: 768px) {
  .problem-detail-container {
    position: fixed;
    top: 64px;
    bottom: 0;
  }

  .problem-description,
  .code-editor {
    height: 50%;
  }
}

.monaco-editor {
  width: 100%;
  height: 100%;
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
</style>
