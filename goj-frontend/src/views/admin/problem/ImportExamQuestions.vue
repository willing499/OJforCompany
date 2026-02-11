<template>
  <div class="import-exam-questions">
    <div class="import-header">
      <h2>批量导入选择题/填空题</h2>
      <p class="description">支持JSON格式批量导入，可一次性导入多道选择题或填空题</p>
    </div>

    <div class="import-body">
      <el-tabs v-model="activeTab" class="import-tabs">
        <el-tab-pane label="JSON导入" name="json">
          <div class="json-import">
            <el-alert type="info" :closable="false" style="margin-bottom: 20px">
              <p><strong>JSON格式示例：</strong></p>
              <pre style="margin-top: 10px; background: #f5f5f5; padding: 10px; border-radius: 4px; overflow-x: auto;">
[
  {
    "title": "Python的特点",
    "content": "以下哪个是Python的特点？",
    "questionType": "CHOICE",
    "score": 10,
    "choiceType": "MULTIPLE",
    "options": {
      "A": "简洁易读",
      "B": "静态类型",
      "C": "动态类型",
      "D": "强类型"
    },
    "correctAnswer": "A,C,D"
  },
  {
    "title": "Python之父",
    "content": "Python语言的创始人是___",
    "questionType": "BLANK",
    "score": 5,
    "correctAnswers": ["Guido van Rossum"],
    "caseSensitive": false,
    "blankCount": 1
  }
]</pre>
            </el-alert>

            <el-input
              v-model="jsonContent"
              type="textarea"
              :rows="20"
              placeholder="在此粘贴JSON内容..."
            />

            <div class="import-actions">
              <el-button @click="validateJson">验证JSON</el-button>
              <el-button type="primary" @click="importQuestions" :loading="importing">
                {{ importing ? '导入中...' : '开始导入' }}
              </el-button>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="Excel导入" name="excel">
          <div class="excel-import">
            <el-alert type="info" :closable="false" style="margin-bottom: 20px">
              <p>请先下载Excel模板，填写题目后上传</p>
            </el-alert>

            <div class="template-download">
              <el-button type="success" @click="downloadTemplate('choice')">
                下载选择题模板
              </el-button>
              <el-button type="success" @click="downloadTemplate('blank')">
                下载填空题模板
              </el-button>
            </div>

            <el-upload
              class="upload-demo"
              drag
              action="#"
              :auto-upload="false"
              :on-change="handleFileChange"
              accept=".xlsx,.xls"
              :limit="1"
            >
              <el-icon class="el-icon--upload"><upload-filled /></el-icon>
              <div class="el-upload__text">
                将文件拖到此处，或<em>点击上传</em>
              </div>
              <template #tip>
                <div class="el-upload__tip">
                  仅支持 .xlsx 或 .xls 格式的Excel文件
                </div>
              </template>
            </el-upload>

            <div class="import-actions" v-if="excelFile">
              <el-button type="primary" @click="importFromExcel" :loading="importing">
                {{ importing ? '导入中...' : '开始导入' }}
              </el-button>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>

      <!-- 导入结果 -->
      <div v-if="importResult.length > 0" class="import-result">
        <h3>导入结果</h3>
        <el-table :data="importResult" style="width: 100%">
          <el-table-column prop="index" label="序号" width="80" />
          <el-table-column prop="title" label="题目标题" min-width="200" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'success' ? 'success' : 'danger'">
                {{ row.status === 'success' ? '成功' : '失败' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="message" label="消息" min-width="200" />
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/modules/user'
import { useRouter } from 'vue-router'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('json')
const jsonContent = ref('')
const importing = ref(false)
const excelFile = ref<File | null>(null)
const importResult = ref<any[]>([])

const validateJson = () => {
  try {
    const data = JSON.parse(jsonContent.value)
    if (!Array.isArray(data)) {
      throw new Error('JSON必须是数组格式')
    }
    ElMessage.success(`JSON格式正确，共 ${data.length} 道题目`)
  } catch (error) {
    ElMessage.error('JSON格式错误: ' + (error instanceof Error ? error.message : '未知错误'))
  }
}

const importQuestions = async () => {
  try {
    const questions = JSON.parse(jsonContent.value)
    if (!Array.isArray(questions)) {
      throw new Error('JSON必须是数组格式')
    }

    importing.value = true
    importResult.value = []

    for (let i = 0; i < questions.length; i++) {
      const question = questions[i]
      try {
        const response = await fetch('/api/admin/problems/exam/add', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userStore.token}`,
          },
          body: JSON.stringify(question),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error || error.message || '导入失败')
        }

        importResult.value.push({
          index: i + 1,
          title: question.title,
          status: 'success',
          message: '导入成功',
        })
      } catch (error) {
        importResult.value.push({
          index: i + 1,
          title: question.title || '未知',
          status: 'error',
          message: error instanceof Error ? error.message : '导入失败',
        })
      }
    }

    const successCount = importResult.value.filter((r) => r.status === 'success').length
    ElMessage.success(`导入完成：成功 ${successCount} 道，失败 ${questions.length - successCount} 道`)
  } catch (error) {
    ElMessage.error('导入失败: ' + (error instanceof Error ? error.message : '未知错误'))
  } finally {
    importing.value = false
  }
}

const downloadTemplate = (type: 'choice' | 'blank') => {
  // 这里应该生成并下载Excel模板
  // 简化实现：下载示例JSON
  const template = type === 'choice' 
    ? [{
        title: '示例选择题',
        content: '题目描述',
        questionType: 'CHOICE',
        score: 10,
        choiceType: 'SINGLE',
        options: { A: '选项A', B: '选项B', C: '选项C', D: '选项D' },
        correctAnswer: 'A'
      }]
    : [{
        title: '示例填空题',
        content: '题目描述，填空处用___表示',
        questionType: 'BLANK',
        score: 5,
        correctAnswers: ['答案1', '答案2'],
        caseSensitive: false,
        blankCount: 1
      }]

  const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${type === 'choice' ? '选择题' : '填空题'}模板.json`
  a.click()
  URL.revokeObjectURL(url)
  
  ElMessage.info('暂时提供JSON模板下载，Excel功能开发中')
}

const handleFileChange = (file: any) => {
  excelFile.value = file.raw
}

const importFromExcel = () => {
  ElMessage.info('Excel导入功能开发中，请使用JSON导入')
}
</script>

<style scoped>
.import-exam-questions {
  padding: 20px;
  background: #ffffff;
}

.import-header {
  margin-bottom: 30px;
}

.import-header h2 {
  font-size: 24px;
  color: #333;
  margin-bottom: 10px;
}

.description {
  color: #666;
  font-size: 14px;
}

.import-body {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.import-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.template-download {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
}

.import-result {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 2px solid #e0e0e0;
}

.import-result h3 {
  font-size: 18px;
  color: #333;
  margin-bottom: 15px;
}

pre {
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.5;
}
</style>
