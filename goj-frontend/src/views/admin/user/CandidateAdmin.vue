<template>
  <div class="candidate-admin">
    <div class="header">
      <h1>候选人管理</h1>
      <p class="subtitle">添加候选人将自动创建账号并通过邮件发送登录凭证</p>
    </div>

    <div class="content-container">
      <div class="add-candidate-section">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>添加候选人</span>
            </div>
          </template>
          
          <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" placeholder="将作为用户名（建议填写真实姓名）" />
            </el-form-item>
            
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="form.email" placeholder="用于接收账号密码和考试通知" />
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="submitForm" :loading="loading">创建并发送邮件</el-button>
              <el-button @click="resetForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <div class="bulk-add-tip">
          <el-alert
            title="提示"
            type="info"
            description="创建成功后，系统会自动发送包含账号密码的邮件给候选人。您也可以在下方记录中查看生成的密码。"
            show-icon
            :closable="false"
          />
        </div>
      </div>

      <div class="history-section" v-if="history.length > 0">
        <h3>本次添加记录</h3>
        <el-table :data="history" style="width: 100%" border stripe>
          <el-table-column prop="username" label="用户名" />
          <el-table-column prop="email" label="邮箱" />
          <el-table-column prop="password" label="初始密码" width="180">
            <template #default="{ row }">
              <el-tag type="danger">{{ row.password }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default>
              <el-tag type="success">已创建</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="time" label="操作时间" width="180" />
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useUserStore } from '@/stores/modules/user'

const userStore = useUserStore()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  name: '',
  email: ''
})

const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] }
  ]
})

const history = ref<any[]>([])

const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        const response = await fetch('/api/admin/candidates', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${userStore.token}`
          },
          body: JSON.stringify(form)
        })

        const data = await response.json()
        
        if (response.ok) {
          ElMessage.success('候选人添加成功，邮件已发送')
          // Add to history
          history.value.unshift({
            username: data.data.username,
            email: data.data.email,
            password: data.data.password,
            time: new Date().toLocaleString()
          })
          resetForm()
        } else {
          ElMessage.error(data.error || '添加失败')
        }
      } catch (error) {
        ElMessage.error('网络错误，请稍后重试')
      } finally {
        loading.value = false
      }
    }
  })
}

const resetForm = () => {
  if (!formRef.value) return
  formRef.value.resetFields()
}
</script>

<style scoped>
.candidate-admin {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  margin-bottom: 20px;
}

.subtitle {
  color: #666;
  font-size: 14px;
}

.content-container {
  display: grid;
  gap: 20px;
}

.add-candidate-section {
  max-width: 600px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bulk-add-tip {
  margin-top: 20px;
}

.history-section {
  margin-top: 20px;
}
</style>
