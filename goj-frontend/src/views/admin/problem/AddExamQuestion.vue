<template>
  <div class="problem-edit">
    <div class="edit-container">
      <div class="edit-header">
        <h1>添加考试题目（选择题/填空题）</h1>
        <div class="header-actions">
          <el-button @click="importFromFile">
            <el-icon><Upload /></el-icon>
            导入JSON
          </el-button>
          <el-button type="primary" @click="save" :loading="isSaving">
            {{ isSaving ? '添加中...' : '添加题目' }}
          </el-button>
        </div>
      </div>

      <div class="edit-form">
        <!-- 题型选择 -->
        <div class="form-row">
          <div class="form-group">
            <label>题目类型</label>
            <el-radio-group v-model="formData.questionType" @change="handleQuestionTypeChange">
              <el-radio-button value="CHOICE">选择题</el-radio-button>
              <el-radio-button value="BLANK">填空题</el-radio-button>
            </el-radio-group>
          </div>
          <div class="form-group">
            <label>分值</label>
            <el-input-number v-model="formData.score" :min="1" :max="100" />
          </div>
        </div>

        <!-- 标题 -->
        <div class="form-row full-width">
          <div class="form-group">
            <label>题目标题</label>
            <el-input v-model="formData.title" placeholder="输入题目标题..." />
          </div>
        </div>

        <!-- 题目描述（支持Markdown） -->
        <div class="form-row full-width">
          <div class="form-group">
            <label>题目描述（支持Markdown）</label>
            <div class="editor-container">
              <div class="editor-toolbar">
                <el-radio-group v-model="currentTab" size="small">
                  <el-radio-button value="编辑">编辑</el-radio-button>
                  <el-radio-button value="预览">预览</el-radio-button>
                </el-radio-group>
              </div>
              <div class="editor-content">
                <el-input
                  v-if="currentTab === '编辑'"
                  v-model="formData.content"
                  type="textarea"
                  :rows="8"
                  placeholder="使用 Markdown 编写题目描述..."
                />
                <div v-else class="markdown-preview markdown-body" v-html="renderedContent"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 选择题特有字段 -->
        <div v-if="formData.questionType === 'CHOICE'" class="choice-section">
          <div class="form-row">
            <div class="form-group">
              <label>选择题类型</label>
              <el-radio-group v-model="formData.choiceType">
                <el-radio-button value="SINGLE">单选题</el-radio-button>
                <el-radio-button value="MULTIPLE">多选题</el-radio-button>
              </el-radio-group>
            </div>
          </div>

          <div class="options-section">
            <label>选项设置</label>
            <div v-for="(option, key) in formData.options" :key="key" class="option-item">
              <div class="option-header">
                <span class="option-label">选项 {{ key }}</span>
                <el-button
                  v-if="key !== 'A' && key !== 'B'"
                  type="danger"
                  size="small"
                  text
                  @click="removeOption(key)"
                >
                  删除
                </el-button>
              </div>
              <el-input
                v-model="formData.options[key]"
                type="textarea"
                :rows="2"
                :placeholder="`输入选项${key}的内容（支持Markdown）`"
              />
            </div>
            <el-button
              v-if="Object.keys(formData.options).length < 6"
              type="primary"
              plain
              @click="addOption"
            >
              添加选项
            </el-button>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>正确答案</label>
              <el-input
                v-model="formData.correctAnswer"
                :placeholder="formData.choiceType === 'SINGLE' ? '如: A' : '如: A,B,C'"
              >
                <template #prepend>
                  <el-tooltip content="单选填写一个字母，多选用逗号分隔" placement="top">
                    <el-icon><QuestionFilled /></el-icon>
                  </el-tooltip>
                </template>
              </el-input>
            </div>
          </div>
        </div>

        <!-- 填空题特有字段 -->
        <div v-if="formData.questionType === 'BLANK'" class="blank-section">
          <div class="form-row">
            <div class="form-group">
              <label>空格数量</label>
              <el-input-number v-model="formData.blankCount" :min="1" :max="10" />
            </div>
            <div class="form-group">
              <label>大小写敏感</label>
              <el-switch v-model="formData.caseSensitive" />
            </div>
          </div>

          <div class="answers-section">
            <label>正确答案（支持多个答案）</label>
            <div v-for="(answer, index) in formData.correctAnswers" :key="index" class="answer-item">
              <el-input
                v-model="formData.correctAnswers[index]"
                placeholder="输入正确答案"
              >
                <template #append>
                  <el-button
                    v-if="formData.correctAnswers.length > 1"
                    type="danger"
                    @click="removeAnswer(index)"
                  >
                    删除
                  </el-button>
                </template>
              </el-input>
            </div>
            <el-button type="primary" plain @click="addAnswer">添加答案</el-button>
          </div>
        </div>
      </div>

      <!-- 批量导入对话框 -->
      <el-dialog v-model="showImportDialog" title="导入题目" width="600px">
        <el-alert type="info" :closable="false" style="margin-bottom: 20px">
          <p>支持导入JSON格式的题目文件</p>
          <p>请确保JSON格式正确，包含所有必需字段</p>
        </el-alert>
        <el-input
          v-model="importJson"
          type="textarea"
          :rows="15"
          placeholder="粘贴JSON内容..."
        />
        <template #footer>
          <el-button @click="showImportDialog = false">取消</el-button>
          <el-button type="primary" @click="handleImport">导入</el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'
import { ElMessage } from 'element-plus'
import { marked } from 'marked'
import { QuestionFilled, Upload } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const formData = ref({
  title: '',
  content: '',
  questionType: 'CHOICE' as 'CHOICE' | 'BLANK',
  score: 10,
  
  // 选择题字段
  choiceType: 'SINGLE' as 'SINGLE' | 'MULTIPLE',
  options: {
    A: '',
    B: '',
  } as Record<string, string>,
  correctAnswer: '',
  
  // 填空题字段
  correctAnswers: [''] as string[],
  caseSensitive: false,
  blankCount: 1,
})

const currentTab = ref('编辑')
const isSaving = ref(false)
const showImportDialog = ref(false)
const importJson = ref('')

const renderedContent = computed(() => {
  try {
    return marked(formData.value.content || '')
  } catch (error) {
    console.error('Markdown渲染错误:', error)
    return '渲染错误'
  }
})

const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F']

const addOption = () => {
  const currentCount = Object.keys(formData.value.options).length
  if (currentCount < 6) {
    const newLabel = optionLabels[currentCount]
    formData.value.options[newLabel] = ''
  }
}

const removeOption = (key: string) => {
  delete formData.value.options[key]
}

const addAnswer = () => {
  formData.value.correctAnswers.push('')
}

const removeAnswer = (index: number) => {
  formData.value.correctAnswers.splice(index, 1)
}

const handleQuestionTypeChange = () => {
  // 切换题型时重置相关字段
  if (formData.value.questionType === 'CHOICE') {
    formData.value.correctAnswers = ['']
  } else {
    formData.value.options = { A: '', B: '' }
    formData.value.correctAnswer = ''
  }
}

const importFromFile = () => {
  showImportDialog.value = true
}

const handleImport = () => {
  try {
    const data = JSON.parse(importJson.value)
    
    // 验证并填充数据
    formData.value.title = data.title || ''
    formData.value.content = data.content || ''
    formData.value.questionType = data.questionType || 'CHOICE'
    formData.value.score = data.score || 10
    
    if (data.questionType === 'CHOICE') {
      formData.value.choiceType = data.choiceType || 'SINGLE'
      formData.value.options = data.options || { A: '', B: '' }
      formData.value.correctAnswer = data.correctAnswer || ''
    } else if (data.questionType === 'BLANK') {
      formData.value.correctAnswers = data.correctAnswers || ['']
      formData.value.caseSensitive = data.caseSensitive || false
      formData.value.blankCount = data.blankCount || 1
    }
    
    showImportDialog.value = false
    ElMessage.success('导入成功')
  } catch (error) {
    ElMessage.error('JSON格式错误，请检查后重试')
  }
}

const save = async () => {
  if (isSaving.value) return
  
  // 验证必填字段
  if (!formData.value.title || !formData.value.content) {
    ElMessage.error('标题和内容不能为空')
    return
  }
  
  if (formData.value.questionType === 'CHOICE') {
    if (Object.keys(formData.value.options).length < 2) {
      ElMessage.error('至少需要两个选项')
      return
    }
    if (!formData.value.correctAnswer) {
      ElMessage.error('请设置正确答案')
      return
    }
  } else if (formData.value.questionType === 'BLANK') {
    if (!formData.value.correctAnswers.length || !formData.value.correctAnswers[0]) {
      ElMessage.error('请至少设置一个正确答案')
      return
    }
  }
  
  isSaving.value = true
  try {
    const response = await fetch('/api/admin/problems/exam/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userStore.token}`,
      },
      body: JSON.stringify(formData.value),
    })
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || error.message || '添加失败')
    }
    
    ElMessage.success('添加成功')
    router.push('/admin/problem/manage')
  } catch (error) {
    console.error('添加失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '添加失败，请重试')
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped>
.problem-edit {
  padding: 20px;
  background: #ffffff;
}

.edit-container {
  max-width: 1200px;
  margin: 0 auto;
}

.edit-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #e0e0e0;
}

.edit-header h1 {
  font-size: 28px;
  color: #333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.edit-form {
  background: #fff;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.form-row.full-width {
  grid-template-columns: 1fr;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

.editor-container {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
}

.editor-toolbar {
  padding: 10px;
  background: #f5f7fa;
  border-bottom: 1px solid #dcdfe6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.editor-content {
  min-height: 200px;
}

.markdown-preview {
  padding: 20px;
  min-height: 200px;
  background: #fff;
  overflow-y: auto;
}

.choice-section,
.blank-section {
  margin-top: 30px;
  padding-top: 30px;
  border-top: 2px solid #e0e0e0;
}

.options-section,
.answers-section {
  margin-top: 20px;
}

.options-section label,
.answers-section label {
  display: block;
  font-weight: 600;
  color: #333;
  margin-bottom: 15px;
  font-size: 16px;
}

.option-item,
.answer-item {
  margin-bottom: 15px;
}

.option-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.option-label {
  font-weight: 600;
  color: #606266;
}

.markdown-body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
  font-size: 16px;
  line-height: 1.6;
  word-wrap: break-word;
}

.markdown-body h1,
.markdown-body h2,
.markdown-body h3 {
  margin-top: 24px;
  margin-bottom: 16px;
  font-weight: 600;
  line-height: 1.25;
}

.markdown-body code {
  padding: 0.2em 0.4em;
  margin: 0;
  font-size: 85%;
  background-color: rgba(27, 31, 35, 0.05);
  border-radius: 3px;
}

.markdown-body pre {
  padding: 16px;
  overflow: auto;
  font-size: 85%;
  line-height: 1.45;
  background-color: #f6f8fa;
  border-radius: 3px;
}
</style>
