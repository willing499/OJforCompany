<template>
  <div class="contest-edit">
    <div class="edit-container">
      <div class="edit-header">
        <h1>添加试卷</h1>
        <div class="header-actions">
          <el-button type="primary" @click="save" :loading="isSaving">
            {{ isSaving ? '创建中...' : '创建比赛' }}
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

        <div class="info-tip">
          <el-icon><InfoFilled /></el-icon>
          <span>创建比赛后，您将跳转到编辑页面进行题目管理和配置</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'
import { ElMessage } from 'element-plus'
import { InfoFilled } from '@element-plus/icons-vue'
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
  duration: 0,
})

// Markdown预览
const renderedContent = computed(() => {
  try {
    return marked(formData.value.description || '')
  } catch (error) {
    console.error('Markdown渲染错误:', error)
    return '渲染错误'
  }
})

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

    const data = await response.json()

    if (response.ok && data.code === 200) {
      ElMessage.success('比赛创建成功，请继续配置题目')
      // 跳转到编辑页面
      router.push(`/admin/contest/edit/${data.data.id}`)
    } else {
      throw new Error(data.message || '创建失败')
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '创建失败')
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
  border-bottom: 1px solid var(--slate-200);
}

.edit-header h1 {
  margin: 0;
  color: var(--text-dark);
  font-size: 1.75rem;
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
  grid-column: 1 / 3;
}

.editor-container {
  border: 1px solid var(--slate-200);
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
  margin-bottom: 1.5rem;
}

.editor-toolbar {
  padding: 0.5rem;
  background: var(--slate-50);
  border-bottom: 1px solid var(--slate-200);
}

.editor-content {
  display: flex;
  flex-direction: column;
  height: 400px;
}

.markdown-preview {
  padding: 1rem;
  height: 100%;
  background: transparent;
  overflow-y: auto;
}

.info-tip {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  background: var(--el-color-primary-light-9);
  border: 1px solid var(--el-color-primary-light-7);
  border-radius: 8px;
  color: var(--el-color-primary);
  font-size: 14px;
}

.info-tip .el-icon {
  font-size: 18px;
}

:deep(.el-input__wrapper) {
  box-shadow: 0 0 0 1px var(--slate-200) inset;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px var(--primary-color) inset;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px var(--primary-color) inset !important;
}

:deep(.el-textarea__inner) {
  box-shadow: 0 0 0 1px var(--slate-200) inset;
}

:deep(.el-textarea__inner:hover) {
  box-shadow: 0 0 0 1px var(--primary-color) inset;
}

:deep(.el-textarea__inner:focus) {
  box-shadow: 0 0 0 1px var(--primary-color) inset !important;
}

:deep(.editor-content .el-input) {
  height: 100%;
}

:deep(.editor-content .el-textarea) {
  height: 100%;
}

:deep(.editor-content .el-textarea__inner) {
  height: 100% !important;
  resize: none;
}

:deep(.editor-content .el-input__wrapper) {
  height: 100%;
}

:deep(.el-date-picker),
:deep(.el-time-picker) {
  width: 100%;
}

:deep(.el-button--primary) {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
}

:deep(.el-button--primary:hover) {
  background-color: var(--c700);
  border-color: var(--c700);
}
</style>
