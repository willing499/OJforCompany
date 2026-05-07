<template>
  <!-- 添加 loading 遮罩 -->
  <div v-if="loading" class="loading-overlay">
    <div class="loading-spinner"></div>
    <div class="loading-text">加载中...</div>
  </div>

  <div class="problem-detail-container" v-show="!loading" :class="{ 'fade-in': !loading }">
    <!-- 左侧题目导航侧边栏 -->
    <div class="sidebar" :class="{ 'collapsed': sidebarCollapsed }">
      <div class="sidebar-header">
        <h3>题目列表</h3>
        <button class="toggle-btn" @click="toggleSidebar">
          <i :class="sidebarCollapsed ? 'fas fa-chevron-right' : 'fas fa-chevron-left'"></i>
        </button>
      </div>
      
      <div v-if="!sidebarCollapsed" class="sidebar-content">
        <!-- 题目列表（按后端返回顺序显示） -->
        <div v-if="problemsByType.choice.length" class="problem-group">
          <div class="group-title">选择题</div>
          <div class="problem-items">
            <div
              v-for="p in problemsByType.choice"
              :key="p.id"
              class="problem-item"
              :class="{
                'active': currentProblemIndex === p.index,
                'answered': examAnswers[p.id],
                'saving': savingStatus[p.id] === 'saving'
              }"
              @click="navigateToProblem(p.index)"
            >
              <span class="problem-number">{{ p.index + 1 }}</span>
            </div>
          </div>
        </div>

        <div v-if="problemsByType.blank.length" class="problem-group">
          <div class="group-title">填空题</div>
          <div class="problem-items">
            <div
              v-for="p in problemsByType.blank"
              :key="p.id"
              class="problem-item"
              :class="{
                'active': currentProblemIndex === p.index,
                'answered': examAnswers[p.id],
                'saving': savingStatus[p.id] === 'saving'
              }"
              @click="navigateToProblem(p.index)"
            >
              <span class="problem-number">{{ p.index + 1 }}</span>
            </div>
          </div>
        </div>

        <div v-if="problemsByType.program.length" class="problem-group">
          <div class="group-title">编程题</div>
          <div class="problem-items">
            <div
              v-for="p in problemsByType.program"
              :key="p.id"
              class="problem-item"
              :class="{
                'active': currentProblemIndex === p.index,
                'accepted': p.status === 'accepted',
                'attempted': p.status === 'attempted',
                'saving': savingStatus[p.id] === 'saving'
              }"
              @click="navigateToProblem(p.index)"
            >
              <span class="problem-number">{{ p.index + 1 }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧答题区域 -->
    <div class="answer-area" :style="{ marginLeft: sidebarCollapsed ? '60px' : '280px' }">
      <div class="answer-header">
        <div class="title-row">
          <div class="title-left">
            <div class="problem-title">
              <span class="problem-id">{{ currentProblemIndex + 1 }}.</span>
              <h1>{{ problem.title }}<span v-if="problem.score" class="problem-score">({{ problem.score }}分)</span></h1>
            </div>
          </div>
          <div class="title-actions">
            <div v-if="remainingTime > 0 && contestInfo?.userStatus !== 'submitted'" class="timer-box header-timer">
              <span>{{ formatTime(remainingTime) }}</span>
            </div>
            <div class="nav-controls" v-if="allProblems.length">
              <button class="action-btn ghost" @click="previousProblem" :disabled="currentProblemIndex === 0">上一题</button>
              <span class="nav-info">{{ currentProblemIndex + 1 }} / {{ allProblems.length }}</span>
              <button class="action-btn ghost" @click="nextProblem" :disabled="currentProblemIndex === allProblems.length - 1">下一题</button>
            </div>
            <button
              v-if="contestInfo && contestInfo.userStatus !== 'submitted'"
              class="action-btn danger"
              @click="handleFinishContest"
            >
              交卷
            </button>
          </div>
        </div>
      </div>

      <!-- 摄像头监控小窗（可拖动） -->
      <div 
        v-if="isMonitorEnabled && monitorInitialized" 
        class="camera-preview"
        :style="{ left: cameraPosition.x + 'px', top: cameraPosition.y + 'px' }"
        @mousedown="startDragCamera"
      >
        <video ref="cameraPreviewRef" autoplay muted playsinline class="camera-video"></video>
        <div class="camera-label">
          <span class="camera-dot"></span>
          监控中
          <span v-if="violationCount > 0" class="violation-badge">{{ violationCount }}</span>
        </div>
      </div>

      <!-- 监控权限拒绝遮罩 -->
      <div v-if="monitorPermissionDenied" class="monitor-block-overlay">
        <div class="monitor-block-content">
          <div class="monitor-block-icon">⚠️</div>
          <h2>需要监控权限</h2>
          <p>本场考试需要开启屏幕录制和摄像头监控，请刷新页面后授予权限。</p>
          <button class="action-btn" @click="() => window.location.reload()">刷新页面</button>
        </div>
      </div>

      <!-- 题目内容区域 -->
      <div class="answer-content">
        <!-- 选择题界面 -->
        <div v-if="problem.questionType === 'CHOICE'" class="exam-question-area">
          <div class="problem-description-box">
            <div class="problem-meta">
              <span class="meta-tag">{{ problem.choiceType === 'SINGLE' ? '单选题' : '多选题' }}</span>
              <span class="meta-tag">{{ problem.score }}分</span>
            </div>
            <div class="markdown-body" v-html="renderedContent"></div>
          </div>
          
          <div class="choice-options">
            <div
              v-for="(text, key) in problem.options"
              :key="key"
              class="option-item"
              :class="{ 'selected': isOptionSelected(key) }"
              @click="toggleOption(key)"
            >
              <div class="option-checkbox">
                <i v-if="isOptionSelected(key)" class="fas fa-check"></i>
              </div>
              <div class="option-label">{{ key }}</div>
              <div class="option-text">{{ text }}</div>
            </div>
          </div>

        </div>

        <!-- 填空题界面 -->
        <div v-else-if="problem.questionType === 'BLANK'" class="exam-question-area">
          <div class="problem-description-box">
            <div class="problem-meta">
              <span class="meta-tag">填空题</span>
              <span class="meta-tag">{{ problem.score }}分</span>
            </div>
            <div class="markdown-body" v-html="renderedContent"></div>
          </div>
          
          <div class="blank-answer-input">
            <label>答案：</label>
            <el-input
              v-model="blankAnswer"
              placeholder="请输入答案..."
              clearable
              size="large"
            />
          </div>

        </div>

        <!-- 编程题界面 -->
        <div v-else class="programming-area">
          <div class="problem-description" :style="{ width: leftWidth + 'px' }">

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

            <!-- 样例数据展示 -->
            <div v-if="problem.samples && problem.samples.length > 0" class="samples-section">
              <h3>样例数据</h3>
              <div v-for="(sample, index) in problem.samples" :key="index" class="sample-item">
                <div class="sample-header">样例 {{ index + 1 }}</div>
                <div class="sample-content">
                  <div class="sample-input">
                    <div class="sample-label">输入</div>
                    <pre class="sample-code">{{ sample.input }}</pre>
                  </div>
                  <div class="sample-output">
                    <div class="sample-label">输出</div>
                    <pre class="sample-code">{{ sample.output }}</pre>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 可拖动分隔条 -->
          <div class="resizer" @mousedown="startResize"></div>

          <!-- 右侧代码编辑区域 -->
          <div class="code-editor" :style="{ width: `calc(100% - ${leftWidth}px)` }">
            <div class="editor-header">
              <div class="editor-settings">
                <div class="setting-item">
                  <label>语言:</label>
                  <select v-model="selectedLanguage" class="language-select">
                    <option v-for="lang in availableLanguages" :key="lang.value" :value="lang.value">
                      {{ lang.label }}
                    </option>
                  </select>
                </div>
                <div class="setting-item">
                  <label>字体大小:</label>
                  <select v-model="editorFontSize" class="font-size-select">
                    <option :value="12">12px</option>
                    <option :value="14">14px</option>
                    <option :value="16">16px</option>
                    <option :value="18">18px</option>
                    <option :value="20">20px</option>
                    <option :value="22">22px</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="editor-body" :style="{ height: resultPanelExpanded ? 'calc(68% - 44px)' : 'calc(100% - 44px)' }">
              <div ref="editorContainer" class="monaco-editor"></div>
            </div>

            <!-- 折叠栏：提交和测试（牛客风格） -->
            <div class="result-panel" :class="{ 'expanded': resultPanelExpanded }">
              <div class="panel-header">
                <button class="toggle-panel-btn" @click="toggleResultPanel">
                  <i :class="resultPanelExpanded ? 'fas fa-chevron-down' : 'fas fa-chevron-up'"></i>
                </button>
                <div class="panel-actions">
                  <button 
                    :class="['action-icon-btn', { 'active': activeTab === 'result' }]"
                    @click="switchToResultTab"
                    title="运行结果"
                  >
                    <i class="fas fa-list-alt"></i>
                    <span>运行结果</span>
                  </button>
                  <button 
                    :class="['action-icon-btn', { 'active': activeTab === 'input' }]"
                    @click="switchToInputTab"
                    title="自测输入"
                  >
                    <i class="fas fa-keyboard"></i>
                    <span>自测输入</span>
                  </button>
                  <button 
                    class="action-icon-btn"
                    @click="handleRunTest"
                    :disabled="isRunningTest"
                    title="自测运行"
                  >
                    <i class="fas fa-play"></i>
                    <span>{{ isRunningTest ? '运行中' : '自测运行' }}</span>
                  </button>
                  <button 
                    class="action-icon-btn primary"
                    @click="handleSubmit"
                    :disabled="isSubmitting"
                    title="保存并提交"
                  >
                    <i class="fas fa-paper-plane"></i>
                    <span>{{ isSubmitting ? '提交中' : '保存并提交' }}</span>
                  </button>
                </div>
              </div>

              <div class="panel-content" v-show="resultPanelExpanded">
                <!-- 运行结果标签页 -->
                <div v-if="activeTab === 'result'" class="result-tab">
                  <!-- 运行中提示 -->
                  <div v-if="(resultType === 'test' && isRunningTest) || (resultType === 'submit' && isSubmitting)" class="running-status">
                    <div class="loading-spinner-small"></div>
                    <p>运行中...</p>
                  </div>

                  <!-- 自测运行结果显示 -->
                  <div v-else-if="resultType === 'test' && testResult" class="test-result">
                    <div class="result-header">
                      <span class="result-label">自测运行结果</span>
                    </div>
                    <div v-if="isCompileError(testResult)" class="compile-error">
                      <div class="error-title"><i class="fas fa-exclamation-circle"></i> 编译错误</div>
                      <pre>{{ extractErrorMessage(testResult) }}</pre>
                    </div>
                    <div v-else-if="isTimeoutError(testResult)" class="timeout-error">
                      <div class="error-title"><i class="fas fa-hourglass-end"></i> 运行超时</div>
                      <pre>{{ extractErrorMessage(testResult) }}</pre>
                    </div>
                    <div v-else-if="isMemoryError(testResult)" class="memory-error">
                      <div class="error-title"><i class="fas fa-database"></i> 内存超限</div>
                      <pre>{{ extractErrorMessage(testResult) }}</pre>
                    </div>
                    <div v-else-if="testResult.error" class="runtime-error">
                      <div class="error-title"><i class="fas fa-exclamation-triangle"></i> 运行错误</div>
                      <pre>{{ extractErrorMessage(testResult) }}</pre>
                    </div>
                    <div v-else class="test-output">
                      <div class="output-section">
                        <label>输出结果：</label>
                        <pre>{{ testResult.output || '(无输出)' }}</pre>
                      </div>
                      <div class="test-stats" v-if="testResult">
                        <span v-if="testResult.time !== undefined">运行时间: {{ testResult.time }}ms</span>
                        <span v-if="testResult.memory !== undefined">内存: {{ testResult.memory }}KB</span>
                      </div>
                    </div>
                  </div>
                  
                  <!-- 提交结果显示（不包含测试点详情） -->
                  <div v-else-if="resultType === 'submit' && submissionResult" class="submission-result">
                    <div class="result-header">
                      <span class="result-label">提交结果</span>
                    </div>
                    <div class="submit-summary">
                      <div class="summary-item">
                        <span class="summary-label">状态：</span>
                        <span class="result-status" :class="getStatusClass(submissionResult.status)">
                          {{ getStatusText(submissionResult.status) }}
                        </span>
                      </div>
                      <div class="summary-item" v-if="submissionResult.score !== undefined">
                        <span class="summary-label">得分：</span>
                        <span class="result-score">{{ submissionResult.score }}</span>
                      </div>
                    </div>

                    <div v-if="isCompileError(submissionResult)" class="compile-error">
                      <div class="error-title"><i class="fas fa-exclamation-circle"></i> 编译错误</div>
                      <pre>{{ extractErrorMessage(submissionResult) }}</pre>
                    </div>

                    <div v-else-if="isTimeoutError(submissionResult)" class="timeout-error">
                      <div class="error-title"><i class="fas fa-hourglass-end"></i> 运行超时</div>
                      <pre>{{ extractErrorMessage(submissionResult) }}</pre>
                    </div>

                    <div v-else-if="isMemoryError(submissionResult)" class="memory-error">
                      <div class="error-title"><i class="fas fa-database"></i> 内存超限</div>
                      <pre>{{ extractErrorMessage(submissionResult) }}</pre>
                    </div>

                    <div v-else-if="submissionResult.error" class="runtime-error">
                      <div class="error-title"><i class="fas fa-exclamation-triangle"></i> 运行错误</div>
                      <pre>{{ extractErrorMessage(submissionResult) }}</pre>
                    </div>
                  </div>

                  <!-- 无结果提示 -->
                  <div v-else class="no-result">
                    <p>暂无运行结果</p>
                  </div>
                </div>

                <!-- 自测输入标签页 -->
                <div v-if="activeTab === 'input'" class="input-tab">
                  <div class="test-layout">
                    <div class="input-pane">
                      <label>自测输入</label>
                      <el-input
                        v-model="testInput"
                        type="textarea"
                        :rows="6"
                        placeholder="请输入测试数据..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, onUnmounted, watch, inject, nextTick, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { marked } from 'marked'
import { useUserStore } from '@/stores/modules/user'
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus'
import * as monaco from 'monaco-editor'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import markedKatex from 'marked-katex-extension'
import { useProctoring } from '@/utils/useProctoring'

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
const router = useRouter()
const userStore = useUserStore()
const contestId = route.params.contestId as string
const problemIndex = route.params.problemIndex as string

// 监控系统
const {
  isMonitorEnabled,
  isInitialized: monitorInitialized,
  permissionDenied: monitorPermissionDenied,
  violationCount,
  initProctoring,
  stopProctoring,
  getCameraStream,
} = useProctoring(contestId)

// 摄像头预览
const cameraPreviewRef = ref<HTMLVideoElement | null>(null)

// 摄像头拖动相关状态
const cameraPosition = ref({ x: window.innerWidth - 176, y: window.innerHeight - 200 }) // 初始位置：右下角
const isDraggingCamera = ref(false)
const dragStartPos = ref({ x: 0, y: 0 })

// 侧边栏状态
const sidebarCollapsed = ref(false)
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

// 全局状态
const loading = ref(true)
const allProblems = ref<any[]>([])
const currentProblemIndex = ref(0)

// 考试答案存储（选择题和填空题）
const examAnswers = ref<Record<string, string>>({})
// 保存状态
const savingStatus = ref<Record<string, 'saving' | 'saved' | 'error'>>({})

// 题目详情缓存（避免切换题目时重复请求）
const problemDetailsCache = ref<Record<string, any>>({})

// 当前题目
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
  questionType: '',
  choiceType: '',
  options: {} as Record<string, string>,
  score: 0,
})

// 选择题答案
const selectedChoices = ref<string[]>([])
// 填空题答案
const blankAnswer = ref('')

// 编程题相关
const code = ref('')
const selectedLanguage = ref('cpp')
const editorFontSize = ref(16)
const isSubmitting = ref(false)
const leftWidth = ref(window.innerWidth * 0.4)
const minWidth = 400
const maxWidth = window.innerWidth * 0.7

// 结果面板相关
const resultPanelExpanded = ref(false)
const activeTab = ref<'result' | 'input'>('result')
const submissionResult = ref<any>(null)
const testInput = ref('')
const testResult = ref<any>(null)
const isRunningTest = ref(false)
const resultType = ref<'test' | 'submit' | null>(null) // 标识当前显示的结果类型

// 倒计时相关
const remainingTime = ref(0)
const timer = ref<any>(null)
const contestInfo = ref<any>(null)

// 计算属性：按题型分类的题目
const problemsByType = computed(() => {
  const choice = allProblems.value.filter(p => p.questionType === 'CHOICE')
  const blank = allProblems.value.filter(p => p.questionType === 'BLANK')
  const program = allProblems.value.filter(
    p => p.questionType !== 'CHOICE' && p.questionType !== 'BLANK'
  )
  return { choice, blank, program }
})

// 可用语言列表
const availableLanguages = computed(() => {
  const languageMap: Record<string, { value: string; label: string }> = {
    cpp: { value: 'cpp', label: 'C++' },
    c: { value: 'c', label: 'C' },
    java: { value: 'java', label: 'Java' },
    python: { value: 'python', label: 'Python' },
    go: { value: 'go', label: 'Go' },
  }

  return problem.value.languages
    .map((lang: string) => languageMap[lang as keyof typeof languageMap])
    .filter(Boolean)
})

// Markdown 渲染
const renderedContent = computed(() => {
  try {
    return marked(problem.value.content || '')
  } catch (error) {
    console.error('Markdown渲染错误:', error)
    return '渲染错误'
  }
})

// 选择题相关方法
const isOptionSelected = (key: string) => {
  return selectedChoices.value.includes(key)
}

const toggleOption = (key: string) => {
  if (problem.value.choiceType === 'SINGLE') {
    // 单选题
    selectedChoices.value = [key]
  } else {
    // 多选题
    const index = selectedChoices.value.indexOf(key)
    if (index > -1) {
      selectedChoices.value.splice(index, 1)
    } else {
      selectedChoices.value.push(key)
    }
  }
  
  // 自动保存选择题答案
  if (selectedChoices.value.length > 0) {
    const answer = selectedChoices.value.sort().join(',')
    autoSaveAnswer(answer)
  }
}

// 自动保存答案（无需用户手动点击）
const autoSaveAnswer = async (answer: string) => {
  const problemId = problem.value.id
  
  // 保存答案到本地
  examAnswers.value[problemId] = answer
  
  // 标记为保存中
  savingStatus.value[problemId] = 'saving'
  
  // 实时保存到后端
  try {
    const response = await fetch('/api/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userStore.token}`,
      },
      body: JSON.stringify({
        problemId: problemId,
        contestId: contestId,
        userAnswer: answer,
      }),
    })

    if (response.ok) {
      savingStatus.value[problemId] = 'saved'
      // 3秒后清除保存状态提示
      setTimeout(() => {
        if (savingStatus.value[problemId] === 'saved') {
          delete savingStatus.value[problemId]
        }
      }, 3000)
    } else {
      savingStatus.value[problemId] = 'error'
      const data = await response.json()
      ElMessage.warning(data.message || '保存失败，答案暂存本地')
    }
  } catch (error) {
    console.error('保存答案失败:', error)
    savingStatus.value[problemId] = 'error'
    ElMessage.warning('保存失败，答案暂存本地')
  }
}

// Debounce工具函数
let saveTimer: ReturnType<typeof setTimeout> | null = null
const debouncedSave = (answer: string, delay = 1000) => {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    autoSaveAnswer(answer)
  }, delay)
}

// 题目导航
const navigateToProblem = (index: number) => {
  // 保存当前编程题的代码
  if (problem.value.questionType !== 'CHOICE' && problem.value.questionType !== 'BLANK' && code.value) {
    examAnswers.value[problem.value.id] = code.value
  }
  
  const problemIdx = (index + 1).toString()
  router.push(`/contest/${contestId}/problem/${problemIdx}`)
}

const previousProblem = () => {
  if (currentProblemIndex.value > 0) {
    navigateToProblem(currentProblemIndex.value - 1)
  }
}

const nextProblem = () => {
  if (currentProblemIndex.value < allProblems.value.length - 1) {
    navigateToProblem(currentProblemIndex.value + 1)
  }
}

// 倒计时
const formatTime = (seconds: number) => {
  if (seconds <= 0) return '00:00:00'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

const startCountdown = () => {
  if (timer.value) clearInterval(timer.value)
  
  const update = () => {
    if (!contestInfo.value) return
    const now = new Date().getTime()
    let end = new Date(contestInfo.value.endTime).getTime()
    
    if (contestInfo.value.userEndTime) {
      end = new Date(contestInfo.value.userEndTime).getTime()
    }
    
    const diff = Math.max(0, Math.floor((end - now) / 1000))
    remainingTime.value = diff
    
    if (diff <= 0) {
      clearInterval(timer.value)
      // 时间到了，停止倒计时，不强制退出
    }
  }
  
  update()
  timer.value = setInterval(update, 1000)
}

// 获取比赛信息
const fetchContestInfo = async () => {
  try {
    const response = await fetch(`/api/contests/${contestId}`, {
      headers: { Authorization: `Bearer ${userStore.token}` }
    })
    const data = await response.json()
    if (data.code === 200) {
      contestInfo.value = data.data
      if (data.data.status !== 'not_started') {
        startCountdown()
      }
    }
  } catch (e) {
    console.error(e)
  }
}

// 交卷
const handleFinishContest = async () => {
  try {
    await ElMessageBox.confirm('确定要交卷吗？交卷后将无法继续答题，系统将自动判题。', '提示', {
      type: 'warning',
      confirmButtonText: '确定交卷',
      cancelButtonText: '取消'
    })
    
    const loading = ElLoading.service({
      lock: true,
      text: '正在提交答案并判题...',
      background: 'rgba(0, 0, 0, 0.7)'
    })

    try {
      // 1. 批量提交所有本地答案（以防有些答案未保存）
      const answers = Object.keys(examAnswers.value).map(problemId => ({
        problemId,
        userAnswer: examAnswers.value[problemId]
      })).filter(a => a.userAnswer) // 过滤空答案

      if (answers.length > 0) {
        await fetch(`/api/contests/${contestId}/answers/batch`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userStore.token}`,
          },
          body: JSON.stringify({ answers })
        })
      }

      // 2. 停止监控录制
      if (monitorInitialized.value) {
        await stopProctoring()
      }

      // 3. 交卷（会自动触发判题）
      const response = await fetch(`/api/contests/${contestId}/finish`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${userStore.token}`,
        }
      })
      
      const data = await response.json()
      
      loading.close()

      if (data.code === 200) {
        const resultInfo = data.data.judgedCount 
          ? `已判题 ${data.data.judgedCount} 道题目，总分：${data.data.totalScore}`
          : ''
        
        ElMessage.success({
          message: `交卷成功！${resultInfo}`,
          duration: 3000
        })
        
        // 更新本地考试状态为已交卷，防止返回题目页
        if (contestInfo.value) {
          contestInfo.value.userStatus = 'submitted'
        }
        
        // 清空本地答案
        examAnswers.value = {}
        
        // 跳转到考试详情页
        setTimeout(() => {
          router.push(`/contest/${contestId}`)
        }, 1000)
      } else {
        ElMessage.error(data.message || '交卷失败')
      }
    } catch (err) {
      loading.close()
      console.error('交卷失败:', err)
      ElMessage.error('交卷失败，请重试')
    }
  } catch (err) {
    // 用户取消
  }
}

// 预加载所有题目详情（后台静默缓存）
const preloadAllProblemDetails = async () => {
  if (allProblems.value.length === 0) return
  
  console.log(`[Preload] Starting to preload ${allProblems.value.length} problems...`)
  
  // 并发请求所有题目详情
  const fetchPromises = allProblems.value.map(async (p: any) => {
    try {
      const problemIndex = p.index + 1 // 使用后端返回的index字段（0-based转1-based）
      const response = await fetch(`/api/contests/problem/${contestId}/${problemIndex}`, {
        headers: {
          Authorization: `Bearer ${userStore.token}`,
          'Content-Type': 'application/json',
        },
      })
      
      if (response.ok) {
        const result = await response.json()
        if (result.code === 200) {
          // 缓存题目详情（仍然用题目ID作为key）
          problemDetailsCache.value[p.id] = {
            ...result.data,
            status: result.data.status || 'unattempted',
          }
        }
      }
    } catch (error) {
      console.error(`[Preload] Failed to preload problem ${p.id}:`, error)
    }
  })
  
  await Promise.all(fetchPromises)
  console.log('[Preload] All problems preloaded successfully')
}

// 获取所有题目列表
const fetchProblems = async (shouldFetchDetail = true) => {
  try {
    const response = await fetch(`/api/contests/problems/${contestId}`, {
      headers: {
        Authorization: `Bearer ${userStore.token}`,
      },
    })

    if (!response.ok) {
      throw new Error('获取题目列表失败')
    }

    const data = await response.json()
    if (data.code === 200) {
      allProblems.value = data.data.problems || []
      
      // 只在需要时获取当前题目详情（初次加载时）
      if (shouldFetchDetail) {
        // 找到当前题目索引
        const index = parseInt(problemIndex) - 1
        currentProblemIndex.value = index
        
        if (index >= 0 && index < allProblems.value.length) {
          // 使用索引号而不是题目ID
          await fetchProblemDetail(problemIndex) // problemIndex是1-based索引字符串
        } else {
          throw new Error('题目不存在')
        }
      }
    } else {
      throw new Error(data.message)
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '获取题目失败')
    router.push(`/contest/${contestId}`)
  }
}

// 获取用户已保存的答案（用于页面刷新后恢复）
const fetchUserAnswers = async () => {
  try {
    const response = await fetch(`/api/contests/${contestId}/answers`, {
      headers: {
        Authorization: `Bearer ${userStore.token}`,
        'Content-Type': 'application/json',
      },
    })

    if (response.ok) {
      const result = await response.json()
      if (result.code === 200) {
        // 将后端返回的答案恢复到本地状态
        examAnswers.value = result.data || {}
        console.log('[FetchUserAnswers] Restored answers:', examAnswers.value)
      }
    }
  } catch (error) {
    console.error('获取用户答案失败:', error)
    // 静默失败，不影响用户体验
  }
}

// 获取题目详情（带缓存优化）
const fetchProblemDetail = async (problemIndexStr: string, forceRefresh = false) => {
  try {
    if (!userStore.token) {
      ElMessage.error('未登录或 token 已过期')
      router.push('/sign-in')
      return
    }

    // 获取题目ID用于缓存key
    const index = parseInt(problemIndexStr) - 1
    const problemId = allProblems.value[index]?.id
    if (!problemId) {
      throw new Error('题目不存在')
    }

    // 检查缓存（如果不是强制刷新）
    if (!forceRefresh && problemDetailsCache.value[problemId]) {
      console.log('[Cache] Using cached problem details for', problemId)
      problem.value = problemDetailsCache.value[problemId]
      
      // 确保缓存数据也有最新的分数信息
      const problemInList = allProblems.value[index]
      if (problemInList?.score !== undefined) {
        problem.value.score = problemInList.score
      }
      
      // 直接使用缓存数据，恢复对应题型的状态
      loadProblemUI()
      loading.value = false
      return
    }

    // 从服务器获取（使用索引号）
    const response = await fetch(`/api/contests/problem/${contestId}/${problemIndexStr}`, {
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
      // 从allProblems中获取该题目的分数信息
      const problemInList = allProblems.value[index]
      const score = problemInList?.score || 0
      
      problem.value = {
        ...result.data,
        status: result.data.status || 'unattempted',
        score: score, // 确保包含分数信息
      }
      
      // 缓存题目详情
      problemDetailsCache.value[problemId] = problem.value
      console.log('[Cache] Cached problem details for', problemId, 'score:', score)

      // 加载UI
      loadProblemUI()
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    console.error('获取题目失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '获取题目失败')
  } finally {
    loading.value = false
  }
}

// 根据题型加载UI（抽取公共逻辑）
const loadProblemUI = () => {
  if (problem.value.questionType === 'CHOICE') {
    // 选择题：恢复答案
    if (examAnswers.value[problem.value.id]) {
      selectedChoices.value = examAnswers.value[problem.value.id].split(',')
    } else {
      selectedChoices.value = []
    }
  } else if (problem.value.questionType === 'BLANK') {
    // 填空题：恢复答案
    blankAnswer.value = examAnswers.value[problem.value.id] || ''
  } else {
    // 编程题：初始化语言和编辑器
    if (problem.value.languages.length > 0) {
      selectedLanguage.value = problem.value.languages[0]
    }
    
    // 从缓存恢复用户的代码
    code.value = examAnswers.value[problem.value.id] || ''
    
    // 销毁旧编辑器实例
    if (editor) {
      try {
        editor.dispose()
        editor = null
      } catch (e) {
        console.warn('[Editor] Failed to dispose:', e)
      }
    }
    
    // 使用双重nextTick确保DOM完全渲染
    nextTick(() => {
      nextTick(() => {
        if (editorContainer.value) {
          initEditor()
        } else {
          console.warn('[Editor] Container not ready after double nextTick')
        }
      })
    })
  }
}

// 编程题提交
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

  const confirmed = await ElMessageBox.confirm('确认提交代码？', '提交确认', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'info',
  }).catch(() => false)

  if (!confirmed) return

  isSubmitting.value = true
  // 清空所有结果，设置结果类型为提交
  submissionResult.value = null
  testResult.value = null
  resultType.value = 'submit'
  // 展开结果面板并切换到运行结果标签
  resultPanelExpanded.value = true
  activeTab.value = 'result'

  try {
    const response = await fetch('/api/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userStore.token}`,
      },
      body: JSON.stringify({
        problemId: problem.value.id,
        contestId: contestId,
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
      // 后端已经等待评测完成，直接使用返回的结果
      const submission = result.data
      
      // 显示结果
      submissionResult.value = submission
      
      // 更新题目列表中对应题目的状态
      const problemIndex = allProblems.value.findIndex(p => p.id === problem.value.id)
      if (problemIndex !== -1) {
        const newStatus = submission.status === 'Accepted' ? 'accepted' : 'attempted'
        allProblems.value[problemIndex].status = newStatus
        
        // 同时更新缓存中的状态
        if (problemDetailsCache.value[problem.value.id]) {
          problemDetailsCache.value[problem.value.id].status = newStatus
        }
        
        if (submission.status === 'Accepted') {
          ElMessage.success('评测完成：通过！')
        } else if (submission.status === 'Judging' || submission.status === 'Pending') {
          ElMessage.info('提交成功，评测中...')
        } else {
          ElMessage.warning(`评测完成：${getStatusText(submission.status)}`)
        }
      }
      
      // 刷新题目状态（只更新列表，不重新获取当前题目详情）
      await fetchProblems(false)
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '提交失败')
  } finally {
    isSubmitting.value = false
  }
}

// 运行测试样例
const handleRunTest = async () => {
  if (!code.value.trim()) {
    ElMessage.warning('请输入代码')
    return
  }

  if (!userStore.token) {
    ElMessage.warning('请先登录')
    router.push('/sign-in')
    return
  }

  isRunningTest.value = true
  // 清空所有结果，设置结果类型为自测
  testResult.value = null
  submissionResult.value = null
  resultType.value = 'test'
  // 自动切换到运行结果标签页
  resultPanelExpanded.value = true
  activeTab.value = 'result'

  try {
    const response = await fetch('/api/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userStore.token}`,
      },
      body: JSON.stringify({
        problemId: problem.value.id,
        language: selectedLanguage.value,
        code: code.value,
        input: testInput.value,
        contestId: contestId,
      }),
    })

    if (!response.ok) {
      throw new Error('运行失败')
    }

    const result = await response.json()
    if (result.code === 200) {
      testResult.value = result.data
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    testResult.value = {
      error: error instanceof Error ? error.message : '运行失败',
    }
  } finally {
    isRunningTest.value = false
  }
}

// 切换结果面板
const toggleResultPanel = () => {
  resultPanelExpanded.value = !resultPanelExpanded.value
}

const switchToResultTab = () => {
  activeTab.value = 'result'
  resultPanelExpanded.value = true
}

const switchToInputTab = () => {
  activeTab.value = 'input'
  resultPanelExpanded.value = true
}

// 获取状态显示文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'Accepted': '通过',
    'Wrong Answer': '答案错误',
    'Time Limit Exceeded': '超时',
    'Memory Limit Exceeded': '内存超限',
    'Runtime Error': '运行错误',
    'Compile Error': '编译错误',
    'System Error': '系统错误',
    'Pending': '等待评测',
    'Judging': '评测中',
  }
  return statusMap[status] || status
}

// 检查是否为编译错误
const isCompileError = (result: any) => {
  return result.error && result.error.includes('编译错误')
}

// 检查是否为超时错误
const isTimeoutError = (result: any) => {
  return result.error && result.error.includes('运行超时')
}

// 检查是否为内存超限错误
const isMemoryError = (result: any) => {
  return result.error && result.error.includes('内存超限')
}

// 提取错误信息（仅保留冒号后面的部分）
const extractErrorMessage = (result: any) => {
  if (!result.error) return ''
  
  // 如果错误信息包含冒号，提取冒号后面的部分
  const parts = result.error.split(': ')
  if (parts.length > 1) {
    return parts.slice(1).join(': ')
  }
  return result.error
}

// 获取状态样式类名
const getStatusClass = (status: string) => {
  const classMap: Record<string, string> = {
    'Accepted': 'status-accepted',
    'Wrong Answer': 'status-wrong',
    'Time Limit Exceeded': 'status-tle',
    'Memory Limit Exceeded': 'status-mle',
    'Runtime Error': 'status-re',
    'Compile Error': 'status-ce',
    'System Error': 'status-se',
    'Pending': 'status-pending',
    'Judging': 'status-judging',
  }
  return classMap[status] || ''
}

// 拖动相关
const isResizing = ref(false)
const startX = ref(0)
const startWidth = ref(0)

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

// Monaco编辑器
const editorContainer = ref<HTMLElement>()
let editor: monaco.editor.IStandaloneCodeEditor | null = null

const isLightTheme = inject('isLightTheme') as Ref<boolean>

const initEditor = () => {
  if (!editorContainer.value) {
    console.warn('[Editor] Container not ready')
    return
  }

  try {
    editor = monaco.editor.create(editorContainer.value, {
      value: code.value || '',
      language: selectedLanguage.value,
      theme: 'vs-dark',
      automaticLayout: true,
      minimap: { enabled: false },
      fontSize: editorFontSize.value,
      tabSize: 4,
      scrollBeyondLastLine: false,
      suggestOnTriggerCharacters: true,
      formatOnType: true,
      formatOnPaste: true,
    })

    editor.onDidChangeModelContent(() => {
      if (editor) {
        code.value = editor.getValue()
      }
    })

    watch(selectedLanguage, (newLang: string) => {
      if (editor && editor.getModel()) {
        monaco.editor.setModelLanguage(editor.getModel()!, newLang)
      }
    })

    watch(editorFontSize, (newSize: number) => {
      if (editor) {
        editor.updateOptions({ fontSize: newSize })
      }
    })

    watch(isLightTheme, () => {
      monaco.editor.setTheme('vs-dark')
    })
    
    console.log('[Editor] Initialized successfully')
  } catch (error) {
    console.error('[Editor] Initialization failed:', error)
  }
}

// 监听填空题答案变化，自动保存
watch(blankAnswer, (newAnswer) => {
  if (problem.value.questionType === 'BLANK' && newAnswer.trim()) {
    debouncedSave(newAnswer.trim())
  }
})

// 工具函数
const getDifficultyLabel = (level: number) => {
  switch (level) {
    case 1: return '入门'
    case 2: return '简单'
    case 3: return '中等'
    case 4: return '困难'
    case 5: return '专家'
    default: return '未知'
  }
}

const getDifficultyGradient = (level: number) => {
  switch (level) {
    case 1: return 'linear-gradient(90deg, #00b09b, #96c93d)'
    case 2: return 'linear-gradient(90deg, #96c93d, #4facfe)'
    case 3: return 'linear-gradient(90deg, #4facfe, #ffd700)'
    case 4: return 'linear-gradient(90deg, #ffd700, #ff5858)'
    case 5: return 'linear-gradient(90deg, #ff5858, #ff0000)'
    default: return 'linear-gradient(90deg, #ccc, #ccc)'
  }
}

// 摄像头拖动相关函数
const startDragCamera = (e: MouseEvent) => {
  isDraggingCamera.value = true
  dragStartPos.value = {
    x: e.clientX - cameraPosition.value.x,
    y: e.clientY - cameraPosition.value.y
  }
  document.addEventListener('mousemove', dragCamera)
  document.addEventListener('mouseup', stopDragCamera)
  e.preventDefault()
}

const dragCamera = (e: MouseEvent) => {
  if (!isDraggingCamera.value) return
  
  const newX = e.clientX - dragStartPos.value.x
  const newY = e.clientY - dragStartPos.value.y
  
  // 限制在窗口范围内（考虑小窗尺寸160px宽）
  const maxX = window.innerWidth - 160
  const maxY = window.innerHeight - 120
  
  cameraPosition.value = {
    x: Math.max(0, Math.min(newX, maxX)),
    y: Math.max(0, Math.min(newY, maxY))
  }
}

const stopDragCamera = () => {
  isDraggingCamera.value = false
  document.removeEventListener('mousemove', dragCamera)
  document.removeEventListener('mouseup', stopDragCamera)
}

// 生命周期
onMounted(async () => {
  if (!userStore.token) {
    router.push('/sign-in')
    return
  }
  
  // 并行获取考试信息和题目列表
  await Promise.all([fetchContestInfo(), fetchProblems()])
  
  // 检查用户是否已交卷，如果已交卷则禁止进入题目页
  if (contestInfo.value?.userStatus === 'submitted') {
    console.log('[ContestProblem] User already submitted, redirecting to detail page')
    ElMessage.warning('您已交卷，无法继续答题')
    router.replace(`/contest/${contestId}`)
    return
  }
  
  // 获取用户已保存的答案
  await fetchUserAnswers()

  // 初始化监控（在考试数据加载完成后）
  console.log('[ContestProblem] Starting monitor initialization...')
  const monitorOk = await initProctoring()
  console.log('[ContestProblem] Monitor init result:', monitorOk, 'isMonitorEnabled:', isMonitorEnabled.value)
  if (monitorOk && isMonitorEnabled.value) {
    // 挂载摄像头预览
    await nextTick()
    const stream = getCameraStream()
    console.log('[ContestProblem] Got camera stream:', !!stream)
    if (cameraPreviewRef.value && stream) {
      cameraPreviewRef.value.srcObject = stream
    }
  }
  
  // 后台预加载所有题目详情（不阻塞当前页面显示）
  preloadAllProblemDetails()
})

onUnmounted(() => {
  if (timer.value) clearInterval(timer.value)
  document.removeEventListener('mousemove', handleResize)
  document.removeEventListener('mouseup', stopResize)
  document.removeEventListener('mousemove', dragCamera)
  document.removeEventListener('mouseup', stopDragCamera)
  if (editor) {
    editor.dispose()
  }
})

// 监听路由变化（优化：减少不必要的loading状态）
watch(() => route.params.problemIndex, async (newIndex: any) => {
  if (newIndex && typeof newIndex === 'string') {
    const index = parseInt(newIndex) - 1
    currentProblemIndex.value = index
    
    // 清理提交状态
    submissionResult.value = null
    resultPanelExpanded.value = false
    activeTab.value = 'submit'
    
    if (index >= 0 && index < allProblems.value.length) {
      const problemId = allProblems.value[index].id
      
      // 检查是否有缓存，只在无缓存时显示loading
      if (!problemDetailsCache.value[problemId]) {
        loading.value = true
      }
      
      // 使用索引号而不是题目ID
      await fetchProblemDetail(newIndex)
    }
  }
})

</script>

<style scoped>
/* 主容器 */
.problem-detail-container {
  display: flex;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  background: var(--slate-50);
  color: var(--text-dark);
}

/* 侧边栏样式 */
.sidebar {
  width: 280px;
  background: #ffffff;
  border-right: 1px solid var(--slate-200);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 100;
}

.sidebar.collapsed {
  width: 60px;
}

.sidebar-header {
  min-height: 56px;
  height: 56px;
  padding: 0 1rem;
  border-bottom: 1px solid var(--slate-200);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #ffffff;
}

.sidebar.collapsed .sidebar-header h3 {
  display: none;
}

.sidebar.collapsed .sidebar-header {
  justify-content: center;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-dark);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.toggle-btn {
  background: var(--c600);
  color: #ffffff;
  border: none;
  padding: 6px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
  flex-shrink: 0;
}

.toggle-btn:hover {
  background: var(--c700);
}

.sidebar-content {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
}

.timer-box {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: rgba(230, 162, 60, 0.1);
  border: 1px solid rgba(230, 162, 60, 0.3);
  border-radius: 8px;
  color: #e6a23c;
  font-weight: 600;
  font-family: monospace;
  font-size: 13px;
}

.header-timer {
  margin-right: 8px;
}

.problem-group {
  margin-bottom: 1rem;
}

.group-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-gray);
  margin-bottom: 6px;
  padding: 4px 8px;
  background: var(--slate-100);
  border-radius: 4px;
}

.problem-items {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.problem-item {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--slate-50);
  border: 1px solid var(--slate-200);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.problem-item:hover {
  background: var(--c100);
  border-color: var(--c300);
  transform: translateY(-1px);
}

.problem-item.active {
  background: var(--c600);
  border-color: var(--c600);
  color: #ffffff;
}

.problem-item.answered {
  background: #e3f2fd;
  border-color: #2196f3;
}

.problem-item.saving {
  background: #fff3e0;
  border-color: #ff9800;
  position: relative;
}

.problem-item.saving::after {
  content: '';
}

.problem-item.accepted {
  background: #e8f5e9;
  border-color: #4caf50;
}

.problem-item.attempted {
  background: #ffebee;
  border-color: #f44336;
}

.problem-number {
  font-weight: 700;
  font-size: 12px;
  text-align: center;
}

/* 右侧答题区域 */
.answer-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  overflow-y: auto;
  transition: margin-left 0.3s ease;
}

.answer-header {
  min-height: 56px;
  height: 56px;
  padding: 0 2rem;
  border-bottom: 1px solid var(--slate-200);
  background: #ffffff;
  display: flex;
  align-items: center;
}

.title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.title-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.problem-title {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.problem-id {
  font-size: 1.125rem;
  color: var(--text-gray);
  font-weight: bold;
}

.problem-title h1 {
  margin: 0;
  font-size: 1.125rem;
  font-weight: bold;
  color: var(--text-dark);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.problem-score {
  margin-left: 0.5rem;
  color: var(--c600);
  font-size: 1rem;
  font-weight: 600;
}

.title-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.nav-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.action-btn {
  padding: 6px 14px;
  border-radius: 4px;
  background: var(--c600);
  color: #ffffff;
  text-decoration: none;
  transition: all 0.2s;
  border: 1px solid var(--c600);
  font-weight: 600;
  font-size: 13px;
}

.action-btn:hover {
  background: var(--c700);
  border-color: var(--c700);
}

.action-btn.ghost {
  background: #ffffff;
  color: var(--text-dark);
  border: 1px solid var(--slate-200);
}

.action-btn.ghost:hover {
  background: var(--slate-100);
  border-color: var(--slate-300);
}

.action-btn.ghost:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn.danger {
  background: #f56c6c;
  border-color: #f56c6c;
}

.action-btn.danger:hover {
  background: #f78989;
  border-color: #f78989;
}

/* 答题内容区域 */
.answer-content {
  flex: 1;
  padding: 0;
  overflow-y: auto;
}

/* 考试题目区域 */
.exam-question-area {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem;
}

.problem-description-box {
  background: #ffffff;
  padding: 2rem;
  border-radius: 8px;
  border: 1px solid var(--slate-200);
  margin-bottom: 2rem;
}

.problem-meta {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.meta-tag {
  padding: 4px 12px;
  background: var(--c100);
  color: var(--c700);
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
}

/* 选择题选项 */
.choice-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 2rem;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: #ffffff;
  border: 2px solid var(--slate-200);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.option-item:hover {
  border-color: var(--c400);
  background: var(--c50);
}

.option-item.selected {
  border-color: var(--c600);
  background: var(--c100);
}

.option-checkbox {
  width: 24px;
  height: 24px;
  border: 2px solid var(--slate-300);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.option-item.selected .option-checkbox {
  background: var(--c600);
  border-color: var(--c600);
  color: #ffffff;
}

.option-label {
  font-weight: bold;
  min-width: 24px;
  color: var(--c700);
}

.option-text {
  flex: 1;
  color: var(--text-dark);
}

/* 填空题输入 */
.blank-answer-input {
  margin-bottom: 2rem;
}

.blank-answer-input label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: var(--text-dark);
}

/* 答题操作按钮 */
.answer-actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

/* 编程题区域 */
.programming-area {
  display: flex;
  height: 100%;
  position: relative;
}

.problem-description {
  height: 100%;
  overflow-y: auto;
  padding: 1.5rem;
  background: #ffffff;
  border-right: 1px solid var(--slate-200);
}

.problem-header {
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--slate-200);
}

.meta-left,
.meta-right {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.problem-info {
  display: flex;
  gap: 2rem;
  padding: 1rem;
  background: var(--slate-50);
  border: 1px solid var(--slate-200);
  border-radius: 8px;
  margin-bottom: 1rem;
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

.problem-content {
  margin-bottom: 2rem;
}

.samples-section {
  margin-bottom: 2rem;
}

.sample-item {
  margin-bottom: 1.5rem;
}

.sample-header {
  font-weight: 600;
  font-size: 1rem;
  color: var(--text-primary);
  margin-bottom: 0.75rem;
}

.sample-input,
.sample-output {
  margin-bottom: 1rem;
}

.sample-label {
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--text-gray);
  margin-bottom: 0.5rem;
}

.sample-code {
  background: #f8fafc;
  border: 1px solid var(--slate-200);
  border-radius: 6px;
  padding: 1rem;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--text-primary);
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-all;
}

.resizer {
  width: 6px;
  height: 100%;
  background: var(--slate-200);
  cursor: col-resize;
  transition: background 0.2s;
}

.resizer:hover {
  background: var(--c600);
}

.code-editor {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  overflow: hidden;
}

.editor-header {
  height: 44px;
  padding: 0 1rem;
  display: flex;
  align-items: center;
  background: #f8fafc;
  border-bottom: 1px solid var(--slate-200);
}

.editor-settings {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.setting-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.setting-item label {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
  white-space: nowrap;
}

.language-select,
.font-size-select {
  padding: 4px 10px;
  border-radius: 4px;
  background: #ffffff;
  border: 1px solid var(--slate-200);
  color: var(--text-dark);
  font-size: 12px;
  outline: none;
  cursor: pointer;
  transition: border-color 0.2s;
}

.language-select:focus,
.font-size-select:focus {
  border-color: var(--c600);
}

.language-select:hover,
.font-size-select:hover {
  border-color: var(--slate-300);
}

.submit-btn {
  padding: 0.5rem 1.5rem;
  border: none;
  border-radius: 4px;
  background: var(--c600);
  color: white;
  cursor: pointer;
  transition: all 0.2s;
}

.submit-btn:hover:not(:disabled) {
  background: var(--c700);
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.editor-body {
  flex: 1;
  padding: 0;
}

.monaco-editor {
  width: 100%;
  height: 100%;
}

/* 结果面板 */
.result-panel {
  height: 40px;
  background: #f5f5f5;
  border-top: 1px solid var(--slate-200);
  transition: height 0.3s ease;
  overflow: hidden;
}

.result-panel.expanded {
  height: 32%;
}

.panel-header {
  height: 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 0.75rem;
  background: #ffffff;
  border-bottom: 1px solid var(--slate-200);
  user-select: none;
}

.panel-actions {
  display: flex;
  gap: 0.5rem;
  flex: 1;
  justify-content: flex-end;
}

.action-icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border: 1px solid var(--slate-200);
  background: #ffffff;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
  font-size: 13px;
}

.action-icon-btn:hover:not(:disabled) {
  background: var(--slate-100);
  border-color: var(--slate-300);
}

.action-icon-btn.active {
  background: var(--c100);
  color: var(--c700);
  border-color: var(--c300);
}

.action-icon-btn.primary {
  background: var(--c600);
  color: #ffffff;
  border-color: var(--c600);
}

.action-icon-btn.primary:hover:not(:disabled) {
  background: var(--c700);
  border-color: var(--c700);
}

.action-icon-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-icon-btn i {
  font-size: 12px;
}

.toggle-panel-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 6px;
  border-radius: 4px;
  transition: all 0.2s;
  margin-right: 8px;
}

.toggle-panel-btn:hover {
  background: var(--slate-100);
}

.panel-content {
  height: calc(100% - 40px);
  overflow-y: auto;
  padding: 1rem;
  background: #fafafa;
}

/* 运行结果标签页 */
.result-tab {
  height: 100%;
}

.running-status {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  background: #ffffff;
  border-radius: 8px;
  margin-top: 1rem;
}

.running-status p {
  margin-top: 1rem;
  color: var(--text-secondary);
  font-size: 14px;
}

.loading-spinner-small {
  width: 32px;
  height: 32px;
  border: 3px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top-color: var(--c600);
  animation: spin 1s linear infinite;
}

.no-result {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  background: #ffffff;
  border-radius: 8px;
  margin-top: 1rem;
}

.no-result p {
  color: var(--text-gray);
  font-size: 14px;
}

.test-result,
.submission-result {
  background: #ffffff;
  border-radius: 8px;
  padding: 1rem;
  margin-top: 1rem;
}

.test-output {
  margin-top: 1rem;
}

.output-section {
  margin-bottom: 1rem;
}

.output-section label {
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 0.5rem;
  display: block;
}

.output-section pre {
  background: #f8fafc;
  border: 1px solid var(--slate-200);
  border-radius: 4px;
  padding: 1rem;
  margin: 0;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  white-space: pre-wrap;
  word-wrap: break-word;
  color: var(--text-dark);
  max-height: 300px;
  overflow-y: auto;
}

.result-label {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-dark);
}

.test-stats {
  display: flex;
  gap: 1.5rem;
  padding: 0.75rem;
  background: var(--slate-50);
  border-radius: 4px;
  font-size: 13px;
  color: var(--text-secondary);
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--slate-200);
}

.result-status {
  font-size: 15px;
  font-weight: bold;
  padding: 4px 10px;
  border-radius: 4px;
}

.result-score {
  font-size: 16px;
  font-weight: bold;
  color: var(--c700);
}

.submit-summary {
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 14px;
}

.summary-label {
  font-weight: 600;
  color: var(--text-dark);
}

.status-accepted {
  background: #f0f9ff;
  color: #67c23a;
}

.status-wrong,
.status-tle,
.status-mle,
.status-re {
  background: #fef0f0;
  color: #f56c6c;
}

.status-ce {
  background: #fdf6ec;
  color: #e6a23c;
}

.status-pending,
.status-judging {
  background: #f4f4f5;
  color: #909399;
}

.testcases {
  margin-top: 1rem;
}

.testcase-header {
  font-weight: bold;
  margin-bottom: 0.5rem;
  color: var(--text-dark);
}

.testcase-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.testcase-item {
  padding: 0.75rem;
  border-radius: 6px;
  border-left: 4px solid transparent;
  background: #fafafa;
}

.testcase-item.status-accepted {
  border-left-color: #67c23a;
  background: #f0f9ff;
}

.testcase-item.status-wrong,
.testcase-item.status-tle,
.testcase-item.status-mle,
.testcase-item.status-re {
  border-left-color: #f56c6c;
  background: #fef0f0;
}

.testcase-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.25rem;
}

.testcase-id {
  font-weight: 600;
  color: var(--text-dark);
}

.testcase-status {
  font-size: 14px;
  color: var(--text-secondary);
}

.testcase-details {
  display: flex;
  gap: 1rem;
  font-size: 13px;
  color: var(--text-secondary);
}

.testcase-error {
  margin-top: 0.5rem;
  padding: 0.5rem;
  background: rgba(245, 108, 108, 0.1);
  border-radius: 4px;
  font-size: 12px;
  color: #f56c6c;
  font-family: monospace;
}

.compile-error,
.runtime-error,
.timeout-error,
.memory-error {
  margin-top: 1rem;
  padding: 1rem;
  background: #fef0f0;
  border-radius: 8px;
  border-left: 4px solid #f56c6c;
}

.error-title {
  font-weight: bold;
  color: #f56c6c;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.compile-error pre,
.runtime-error pre,
.timeout-error pre,
.memory-error pre {
  margin: 0;
  padding: 0.5rem;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 4px;
  overflow-x: auto;
  font-size: 13px;
  font-family: 'Courier New', monospace;
  color: var(--text-dark);
}

/* 自测输入标签页 */
.input-tab {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.test-layout {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
}

.input-pane {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.input-pane label {
  font-weight: 600;
  color: var(--text-dark);
  font-size: 14px;
}

.output-box {
  background: #fafafa;
  border: 1px solid var(--slate-200);
  border-radius: 4px;
  padding: 1rem;
  min-height: 100px;
  max-height: 300px;
  overflow-y: auto;
}

.output-box.has-error {
  background: #fef0f0;
  border-color: #f56c6c;
}

.output-box pre {
  margin: 0;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  white-space: pre-wrap;
  word-wrap: break-word;
  color: var(--text-dark);
}

.output-box .error-text {
  color: #f56c6c;
}

.output-box .empty-text {
  color: var(--text-gray);
}

.nav-info {
  font-weight: 600;
  color: var(--text-dark);
  min-width: 64px;
  text-align: center;
  font-size: 13px;
}

/* Loading状态 */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--slate-50);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top-color: var(--c600);
  animation: spin 1s linear infinite;
}

.loading-text {
  margin-top: 1rem;
  color: var(--text-dark);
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

/* 摄像头监控预览小窗 */
.camera-preview {
  position: fixed;
  width: 160px;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  z-index: 999;
  background: #000;
  cursor: move;
  user-select: none;
  transition: box-shadow 0.2s;
}

.camera-preview:hover {
  box-shadow: 0 6px 30px rgba(0, 0, 0, 0.3);
}

.camera-preview:active {
  cursor: grabbing;
}

.camera-video {
  width: 100%;
  display: block;
  transform: scaleX(-1);
}

.camera-label {
  position: absolute;
  top: 6px;
  left: 8px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #fff;
  background: rgba(0, 0, 0, 0.5);
  padding: 2px 8px;
  border-radius: 12px;
}

.camera-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ef4444;
  animation: blink 1.5s infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.violation-badge {
  background: #ef4444;
  color: #fff;
  font-size: 10px;
  padding: 0 5px;
  border-radius: 10px;
  margin-left: 4px;
}

/* 监控权限拒绝遮罩 */
.monitor-block-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.monitor-block-content {
  text-align: center;
  color: #fff;
  max-width: 400px;
}

.monitor-block-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.monitor-block-content h2 {
  font-size: 24px;
  margin-bottom: 12px;
}

.monitor-block-content p {
  font-size: 14px;
  color: #ccc;
  margin-bottom: 24px;
  line-height: 1.6;
}
</style>

