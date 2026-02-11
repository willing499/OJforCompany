<template>
  <div class="devtools-container">
    <el-page-header @back="goBack" title="返回">
      <template #content>
        <span class="page-title">开发工具</span>
      </template>
    </el-page-header>

    <div class="tools-section">
      <el-card class="tool-card">
        <template #header>
          <div class="card-header">
            <span>批量设置题目样例数量</span>
          </div>
        </template>
        <div class="tool-content">
          <el-alert type="warning" :closable="false" show-icon>
            <p>此操作会批量设置所有题目的样例数量配置</p>
            <p>样例数据从题目的测试数据文件（test1.in/out, test2.in/out...）中读取</p>
          </el-alert>

          <div class="form-section">
            <el-form :model="sampleForm" label-width="120px">
              <el-form-item label="样例数量:">
                <el-input-number
                  v-model="sampleForm.count"
                  :min="0"
                  :max="10"
                  :step="1"
                  style="width: 200px"
                />
                <span class="form-tip">（0-10个样例）</span>
              </el-form-item>

              <el-form-item>
                <el-button
                  type="primary"
                  @click="handleSetSamples"
                  :loading="loading"
                  :disabled="loading"
                >
                  {{ loading ? '执行中...' : '执行批量设置' }}
                </el-button>
              </el-form-item>
            </el-form>
          </div>

          <div v-if="lastResult" class="result-section">
            <el-alert :type="lastResult.success ? 'success' : 'error'" :closable="false">
              {{ lastResult.message }}
            </el-alert>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const sampleForm = ref({
  count: 1,
})
const lastResult = ref<{ success: boolean; message: string } | null>(null)

const goBack = () => {
  router.back()
}

const handleSetSamples = async () => {
  try {
    await ElMessageBox.confirm(
      `确定将所有题目的样例数量设置为 ${sampleForm.value.count} 吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    loading.value = true
    lastResult.value = null

    const response = await fetch('/api/admin/devtools/set-samples', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${userStore.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ count: sampleForm.value.count }),
    })

    if (!response.ok) {
      throw new Error('请求失败')
    }

    const data = await response.json()
    if (data.code === 200) {
      lastResult.value = {
        success: true,
        message: data.message,
      }
      ElMessage.success('操作成功')
    } else {
      throw new Error(data.message || '操作失败')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      lastResult.value = {
        success: false,
        message: error.message || '操作失败',
      }
      ElMessage.error(error.message || '操作失败')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.devtools-container {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
}

.tools-section {
  margin-top: 24px;
}

.tool-card {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  font-size: 16px;
}

.tool-content {
  padding: 16px 0;
}

.form-section {
  margin-top: 24px;
}

.form-tip {
  margin-left: 12px;
  color: #909399;
  font-size: 14px;
}

.result-section {
  margin-top: 24px;
}
</style>
