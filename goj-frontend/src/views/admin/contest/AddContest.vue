<template>
  <div class="contest-edit">
    <div class="edit-container">
      <div class="edit-header">
        <h1>添加比赛</h1>
        <div class="header-actions">
          <el-button type="primary" @click="save" :loading="isSaving">
            {{ isSaving ? '添加中...' : '添加比赛' }}
          </el-button>
        </div>
      </div>

      <div class="edit-form">
        <div class="form-row">
          <div class="form-group title-input">
            <el-input v-model="formData.title" placeholder="输入比赛标题..." />
          </div>
          <div class="form-group">
            <el-select v-model="formData.role" placeholder="选择权限">
              <el-option value="public" label="公开" />
              <el-option value="private" label="私有" />
            </el-select>
          </div>
          <div class="form-group" style="width: 200px">
            <el-input v-model.number="formData.duration" placeholder="作答时长(分钟)">
              <template #append>分钟</template>
            </el-input>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <el-date-picker
              v-model="startDate"
              type="date"
              placeholder="选择开始日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            />
          </div>
          <div class="form-group">
            <el-time-picker
              v-model="startTime"
              placeholder="选择开始时间"
              format="HH:mm"
              value-format="HH:mm"
            />
          </div>
          <div class="form-group">
            <el-date-picker
              v-model="endDate"
              type="date"
              placeholder="选择结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            />
          </div>
          <div class="form-group">
            <el-time-picker
              v-model="endTime"
              placeholder="选择结束时间"
              format="HH:mm"
              value-format="HH:mm"
            />
          </div>
        </div>

        <div class="form-row full-width">
          <div class="problems-input">
            <div class="input-row">
              <el-input
                v-model="newProblem"
                placeholder="输入题目ID (支持单个ID如10001或范围如10001-10005)"
                @keyup.enter="handleAddProblem"
              >
                <template #append>
                  <el-button @click="handleAddProblem">添加</el-button>
                </template>
              </el-input>
              <el-button type="success" @click="showProblemSelector">
                <el-icon><Plus /></el-icon>
                图形化选择题目
              </el-button>
              <el-button type="danger" @click="clearProblems" :disabled="!formData.problems.length">
                清空全部
              </el-button>
            </div>
            <div class="problems-container">
              <el-tag
                v-for="problem in formData.problems"
                :key="problem"
                closable
                @close="handleRemoveProblem(problem)"
                class="problem-item"
              >
                {{ problem }}
              </el-tag>
            </div>
          </div>
        </div>

        <div class="editor-container">
          <div class="editor-toolbar">
            <el-radio-group v-model="currentTab" size="large">
              <el-radio-button label="编辑">编辑</el-radio-button>
              <el-radio-button label="预览">预览</el-radio-button>
            </el-radio-group>
          </div>

          <div class="editor-content">
            <el-input
              v-if="currentTab === '编辑'"
              v-model="formData.description"
              type="textarea"
              :rows="15"
              placeholder="使用 Markdown 编写比赛说明..."
            />
            <div v-else class="markdown-preview markdown-body" v-html="renderedContent"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 题目选择对话框 -->
    <el-dialog
      v-model="problemSelectorVisible"
      title="选择题目"
      width="80%"
      :close-on-click-modal="false"
    >
      <div class="problem-selector">
        <div class="selector-toolbar">
          <el-input
            v-model="problemSearch"
            placeholder="搜索题目标题或ID..."
            style="width: 300px"
            clearable
            @input="searchProblems"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-select
            v-model="questionTypeFilter"
            placeholder="题型筛选"
            style="width: 150px"
            clearable
            @change="filterProblems"
          >
            <el-option label="全部题型" value="" />
            <el-option label="编程题" value="PROGRAM" />
            <el-option label="选择题" value="CHOICE" />
            <el-option label="填空题" value="BLANK" />
          </el-select>
          <div class="selected-count">
            已选择 {{ selectedProblems.length }} 题
          </div>
        </div>

        <el-table
          :data="availableProblemsList"
          v-loading="problemsLoading"
          height="400"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="id" label="题目ID" width="100" />
          <el-table-column prop="title" label="题目标题" min-width="200" />
          <el-table-column label="题型" width="100">
            <template #default="{ row }">
              <el-tag
                :type="row.questionType === 'CHOICE' ? 'warning' : row.questionType === 'BLANK' ? 'success' : 'info'"
                size="small"
              >
                {{ row.questionType === 'CHOICE' ? '选择题' : row.questionType === 'BLANK' ? '填空题' : '编程题' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="difficulty" label="难度" width="120">
            <template #default="{ row }">
              <span class="difficulty-stars">{{ '★'.repeat(row.difficulty || 1) }}</span>
            </template>
          </el-table-column>
        </el-table>

        <div class="selector-pagination">
          <el-pagination
            v-model:current-page="problemCurrentPage"
            v-model:page-size="problemPageSize"
            :total="problemTotal"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next"
            @current-change="fetchAvailableProblems"
            @size-change="fetchAvailableProblems"
          />
        </div>
      </div>

      <template #footer>
        <el-button @click="problemSelectorVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAddProblems">
          确认添加 ({{ selectedProblems.length }})
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'
import { ElMessage } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { marked } from 'marked'

const router = useRouter()
const userStore = useUserStore()

const currentTab = ref('编辑')
const isSaving = ref(false)

// 表单数据
const formData = ref({
  title: '',
  description: '',
  startTime: '',
  endTime: '',
  role: 'public',
  problems: [] as string[],
  duration: 0,
})

// 题目选择器状态
const problemSelectorVisible = ref(false)
const problemsLoading = ref(false)
const availableProblemsList = ref<any[]>([])
const selectedProblems = ref<any[]>([])
const problemSearch = ref('')
const questionTypeFilter = ref('')
const problemCurrentPage = ref(1)
const problemPageSize = ref(20)
const problemTotal = ref(0)

// Markdown预览
const renderedContent = computed(() => {
  try {
    return marked(formData.value.description || '')
  } catch (error) {
    console.error('Markdown渲染错误:', error)
    return '渲染错误'
  }
})

const newProblem = ref('')

// 添加时间相关的 ref
const startDate = ref('')
const startTime = ref('')
const endDate = ref('')
const endTime = ref('')

// 设置默认时间
const setDefaultTimes = () => {
  const now = new Date()
  // 向上取整到最近的整点
  const nextHour = new Date(Math.ceil(now.getTime() / 3600000) * 3600000)

  startDate.value = nextHour.toISOString().split('T')[0]
  startTime.value = `${nextHour.getHours().toString().padStart(2, '0')}:00`

  // 默认结束时间为开始时间后2小时
  const endDateTime = new Date(nextHour.getTime() + 2 * 60 * 60 * 1000)
  endDate.value = endDateTime.toISOString().split('T')[0]
  endTime.value = `${endDateTime.getHours().toString().padStart(2, '0')}:00`
}

// 计算完整的开始和结束时间
const computeDateTime = () => {
  // 创建带时区的ISO字符串
  const startDateTime = new Date(`${startDate.value}T${startTime.value}:00`)
  const endDateTime = new Date(`${endDate.value}T${endTime.value}:00`)

  formData.value.startTime = startDateTime.toISOString()
  formData.value.endTime = endDateTime.toISOString()
}

// 处理添加题目
const handleAddProblem = () => {
  const input = newProblem.value.trim()
  if (!input) return

  // 处理范围输入 (如 "10001-10005")
  if (input.includes('-')) {
    const [start, end] = input.split('-').map((num) => parseInt(num))
    if (!isNaN(start) && !isNaN(end) && start <= end) {
      for (let i = start; i <= end; i++) {
        const problemId = i.toString().padStart(5, '0')
        if (!formData.value.problems.includes(problemId)) {
          formData.value.problems.push(problemId)
        }
      }
    } else {
      ElMessage.error('无效的题目范围')
    }
  } else {
    // 处理单个题目ID
    const problemId = input.padStart(5, '0')
    if (!formData.value.problems.includes(problemId)) {
      formData.value.problems.push(problemId)
    }
  }
  newProblem.value = '' // 清空输入
}

// 删除题目
const handleRemoveProblem = (problem: string) => {
  formData.value.problems = formData.value.problems.filter((p) => p !== problem)
}

// 清空所有题目
const clearProblems = () => {
  formData.value.problems = []
}

// 显示题目选择器
const showProblemSelector = () => {
  problemSelectorVisible.value = true
  fetchAvailableProblems()
}

// 获取可用题目列表
const fetchAvailableProblems = async () => {
  problemsLoading.value = true
  try {
    const params = new URLSearchParams({
      page: problemCurrentPage.value.toString(),
      pageSize: problemPageSize.value.toString(),
      search: problemSearch.value,
    })
    
    if (questionTypeFilter.value) {
      params.append('questionType', questionTypeFilter.value)
    }
    
    const response = await fetch(
      `/api/admin/problems?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${userStore.token}`,
        },
      },
    )

    if (!response.ok) {
      throw new Error('获取题目列表失败')
    }

    const data = await response.json()
    if (data.code === 200 && data.data) {
      availableProblemsList.value = data.data.problems
      problemTotal.value = data.data.total
    } else {
      throw new Error(data.message || '获取题目列表失败')
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '获取题目列表失败')
  } finally {
    problemsLoading.value = false
  }
}

// 搜索题目
const searchProblems = () => {
  problemCurrentPage.value = 1
  fetchAvailableProblems()
}

// 筛选题目
const filterProblems = () => {
  problemCurrentPage.value = 1
  fetchAvailableProblems()
}

// 处理选择变化
const handleSelectionChange = (selection: any[]) => {
  selectedProblems.value = selection
}

// 确认添加题目
const confirmAddProblems = () => {
  selectedProblems.value.forEach((problem) => {
    if (!formData.value.problems.includes(problem.id)) {
      formData.value.problems.push(problem.id)
    }
  })
  ElMessage.success(`成功添加 ${selectedProblems.value.length} 个题目`)
  problemSelectorVisible.value = false
  selectedProblems.value = []
}

// 保存比赛
const save = async () => {
  if (isSaving.value) return
  if (!formData.value.title || !formData.value.description) {
    ElMessage.error('标题和说明不能为空')
    return
  }

  if (!startDate.value || !startTime.value || !endDate.value || !endTime.value) {
    ElMessage.error('请设置比赛时间')
    return
  }

  // 计算完整时间
  computeDateTime()

  if (formData.value.problems.length === 0) {
    ElMessage.error('请选择比赛题目')
    return
  }

  isSaving.value = true
  try {
    const response = await fetch('/api/contests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userStore.token}`,
      },
      body: JSON.stringify(formData.value),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || '添加失败')
    }

    ElMessage.success('添加成功')
    router.push('/admin/contest/manage')
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '添加失败')
  } finally {
    isSaving.value = false
  }
}

// 在组件挂载时设置默认时间
onMounted(() => {
  setDefaultTimes()
})
</script>

<style scoped>
.contest-edit {
  min-height: calc(100vh - 64px);
  padding: 20px;
}

.edit-container {
  max-width: 1000px;
  margin: 0 auto;
  background: #ffffff;
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 2rem;
  border: 1px solid var(--slate-200);
}

.edit-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
  align-items: center;
}

.form-row.full-width {
  grid-template-columns: 1fr;
}

.title-input {
  grid-column: 1;
}

.editor-container {
  border: 1px solid var(--slate-200);
  border-radius: 8px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.2);
}

.editor-toolbar {
  padding: 0.5rem;
  background: rgba(0, 0, 0, 0.2);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.editor-content {
  min-height: 400px;
}

.markdown-preview {
  padding: 1rem;
  min-height: 400px;
  background: transparent;
  overflow-y: auto;
}

.problems-input {
  width: 100%;
}

.problems-container {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.problem-item {
  margin-right: 4px;
  margin-bottom: 4px;
}

.input-row {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.input-row .el-input {
  flex: 1;
}

:deep(.el-tag) {
  background: rgba(0, 105, 150, 0.1) !important;
  border: 1px solid rgba(0, 105, 150, 0.2) !important;
  color: #006996 !important;
  border-radius: 12px !important;
  padding: 2px 10px !important;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  transition: all 0.3s ease;
}

:deep(.el-tag:hover) {
  background: rgba(0, 105, 150, 0.2) !important;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 105, 150, 0.2);
}

:deep(.el-date-picker),
:deep(.el-time-picker) {
  width: 100%;
}

/* 题目选择器样式 */
.problem-selector {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.selector-toolbar {
  display: flex;
  gap: 1rem;
  align-items: center;
  padding: 1rem;
  background: var(--slate-50);
  border-radius: 8px;
}

.selected-count {
  margin-left: auto;
  color: var(--el-color-primary);
  font-weight: 600;
}

.selector-pagination {
  display: flex;
  justify-content: center;
  padding: 1rem 0;
}

.difficulty-stars {
  color: #f39c12;
  font-size: 14px;
}
</style>
