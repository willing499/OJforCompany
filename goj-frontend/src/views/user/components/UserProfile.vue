<template>
  <div class="profile-container">
    <div class="profile-card">
      <h2>个人信息</h2>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" disabled />
        </el-form-item>
        <el-form-item label="角色">
          <el-input :value="getRoleText(form.role)" disabled />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" disabled />
        </el-form-item>
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="form.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="学校/公司" prop="school">
          <el-input v-model="form.school" placeholder="请输入学校或公司" />
        </el-form-item>
        <el-form-item label="个人简介" prop="bio">
          <el-input
            v-model="form.bio"
            type="textarea"
            :rows="4"
            placeholder="介绍一下自己"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="loading">
            保存修改
          </el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  username: '',
  email: '',
  realName: '',
  school: '',
  bio: '',
  role: '',
})

const rules: FormRules = {
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
  ],
}

const getRoleText = (role: string) => {
  const roleMap: Record<string, string> = {
    admin: '管理员',
    user: '普通用户',
  }
  return roleMap[role] || role
}

const loadProfile = async () => {
  try {
    const response = await fetch('/api/user/profile', {
      headers: {
        Authorization: `Bearer ${userStore.token}`,
      },
    })

    const data = await response.json()

    if (response.ok && data.code === 200) {
      form.username = data.data.username || ''
      form.email = data.data.email || ''
      form.realName = data.data.realName || ''
      form.school = data.data.school || ''
      form.bio = data.data.bio || ''
      form.role = data.data.role || ''
    } else {
      ElMessage.error('加载个人信息失败')
    }
  } catch (error) {
    ElMessage.error('网络错误，请稍后重试')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const response = await fetch('/api/user/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userStore.token}`,
          },
          body: JSON.stringify({
            email: form.email,
            realName: form.realName,
            school: form.school,
            bio: form.bio,
          }),
        })

        const data = await response.json()

        if (response.ok && data.code === 200) {
          ElMessage.success('个人信息更新成功')
          // 更新用户信息
          await userStore.fetchUserProfile()
        } else {
          ElMessage.error(data.message || '更新失败')
        }
      } catch (error) {
        ElMessage.error('网络错误，请稍后重试')
      } finally {
        loading.value = false
      }
    }
  })
}

const handleCancel = () => {
  router.back()
}

onMounted(() => {
  loadProfile()
})
</script>

<style scoped>
.profile-container {
  min-height: calc(100vh - 80px);
  padding: 2rem;
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--slate-50);
}

.profile-card {
  width: 100%;
  max-width: 700px;
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.profile-card h2 {
  margin: 0 0 2rem 0;
  color: var(--text-dark);
  font-size: 1.5rem;
}

:deep(.el-form-item__label) {
  color: var(--text-dark);
  font-weight: 500;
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

:deep(.el-input.is-disabled .el-input__wrapper) {
  background-color: var(--slate-100);
  box-shadow: 0 0 0 1px var(--slate-200) inset;
}

:deep(.el-button--primary) {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
}

:deep(.el-button--primary:hover) {
  background-color: var(--c700);
  border-color: var(--c700);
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
</style>
