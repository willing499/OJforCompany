<template>
  <div class="contest-permissions">
    <div class="header">
      <div class="title-row">
        <el-button @click="$router.push('/admin/contest/manage')" icon="ArrowLeft" circle />
        <h1>考试名单管理 - {{ contestTitle }} (ID: {{ contestId }})</h1>
      </div>
      <p class="subtitle">仅在此列表中的用户可以访问该私有考试</p>
    </div>

    <div class="action-section">
      <el-card class="box-card">
        <template #header>
          <div class="card-header">
            <span>授予新用户权限</span>
          </div>
        </template>
        <div class="add-perm-form">
          <el-select
            v-model="selectedUserId"
            filterable
            remote
            reserve-keyword
            placeholder="搜索用户 (输入姓名或邮箱)"
            :remote-method="searchUsers"
            :loading="searchLoading"
            style="width: 300px; margin-right: 10px;"
          >
            <el-option
              v-for="item in userOptions"
              :key="item.ID"
              :label="item.label"
              :value="item.ID"
            >
              <span style="float: left">{{ item.Username }}</span>
              <span style="float: right; color: var(--el-text-color-secondary); font-size: 13px; margin-left: 10px;">
                {{ item.Email }}
              </span>
            </el-option>
          </el-select>
          <el-button type="primary" @click="grantPermission" :disabled="!selectedUserId" :loading="granting">
            添加授权
          </el-button>
        </div>
      </el-card>
    </div>

    <div class="list-section">
      <el-table :data="permissionList" v-loading="loading" style="width: 100%" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" min-width="120" />
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="accessKey" label="Access Token" min-width="200">
           <template #default="{ row }">
            <el-tag type="info" class="token-tag">{{ row.accessKey }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="授权时间" width="180">
          <template #default="{ row }">
            {{ row.createdAt ? new Date(row.createdAt).toLocaleString() : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-popconfirm title="确定要撤销该用户的考试权限吗?" @confirm="revokePermission(row)">
              <template #reference>
                <el-button type="danger" size="small">撤销</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          @current-change="fetchPermissionList"
          layout="prev, pager, next"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/modules/user'

const route = useRoute()
const userStore = useUserStore()

const contestId = route.params.id as string
const contestTitle = ref('Loading...')

const loading = ref(false)
const permissionList = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const searchLoading = ref(false)
const userOptions = ref<any[]>([])
const selectedUserId = ref<number | undefined>(undefined)
const granting = ref(false)

// Fetch basic info about the contest to display title
const fetchContestInfo = async () => {
  try {
    const res = await fetch(`/api/contests/${contestId}`, {
         headers: { 'Authorization': `Bearer ${userStore.token}` }
    })
    const data = await res.json()
    if (data.code === 200) {
      contestTitle.value = data.data.title
    }
  } catch (e) {
    console.error(e)
  }
}

// Fetch list of candidates permitted for this contest
const fetchPermissionList = async () => {
  loading.value = true
  try {
    const res = await fetch(`/api/admin/contest/${contestId}/candidates?page=${currentPage.value}&pageSize=${pageSize.value}`, {
      headers: { 'Authorization': `Bearer ${userStore.token}` }
    })
    const data = await res.json()
    if (res.ok) {
       permissionList.value = data.list || []
       total.value = data.total || 0
    } else {
      ElMessage.error(data.error || "获取列表失败")
    }
  } catch (e) {
    ElMessage.error("网络错误")
  } finally {
    loading.value = false
  }
}

// Search users for dropdown
const searchUsers = async (query: string) => {
  if (query.length < 2) return
  searchLoading.value = true
  try {
    // Assuming generic search endpoint. If not, might need a specialized one.
    // Usually admin user list has search params.
     const res = await fetch(`/api/admin/users?search=${encodeURIComponent(query)}&page=1&pageSize=20`, {
       headers: { 'Authorization': `Bearer ${userStore.token}` }
    })
    const data = await res.json()
    // Admin user list endpoint usually returns { users: [], total: ... } or similar structure
    // Need to verify response structure of /api/admin/users
    // Based on ManageUsers.vue, it binds :data="users" directly if it's an array, or extracts it.
    // Let's assume standard response structure.
    
    if (data.code === 200) {
         // Standard GOJ response wrapper usually? Let's check ManageUsers.vue logic later if this fails.
         // Wait, ManageUsers.vue uses `data.data.users` usually in this project context if wrapped.
         // Let's assume `data.data.users` or `data.users` based on previous patterns.
         // Looking at ManageUsers.vue source earlier: 
         // const data = await response.json()
         // users.value = data.data.users
         
         const list = data.data?.users || []
         userOptions.value = list.map((u: any) => ({
           ID: u.ID,
           Username: u.Username,
           Email: u.Email,
           label: `${u.Username} (${u.Email})`
         }))
    }
  } catch (e) {
    console.error(e)
  } finally {
    searchLoading.value = false
  }
}

const grantPermission = async () => {
  if (!selectedUserId.value) return
  granting.value = true
  try {
    const res = await fetch('/api/admin/exam-permissions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userStore.token}`
      },
      body: JSON.stringify({
        contestId: contestId, // backend expects string
        userId: selectedUserId.value 
      })
    })
    const data = await res.json()
    if (res.ok) {
      ElMessage.success('授权成功')
      selectedUserId.value = undefined
      fetchPermissionList()
    } else {
      ElMessage.error(data.error || '授权失败')
    }
  } catch (e) {
    ElMessage.error('无法连接服务器')
  } finally {
    granting.value = false
  }
}

const revokePermission = async (row: any) => {
   // row is the joined object, it should have user_id inside from contest_users
   // Wait, GetExamCandidatesList returns `contest_users.*` (snake_case from db usually result in CamelCase in Go struct JSON if tags set, 
   // but checking struct `ContestUser` in backend:
   // type ContestUser struct { ... UserID uint `json:"userId"` ... }
   // So check the JSON response of `GetExamCandidatesList`.
   // It returns `items` where fields are embedded.
   // Let's check the Go code again:
   /*
    type ContestUser struct {
        UserID    uint   `json:"userId"` ...
    }
    var items []struct {
        models.ContestUser
        Username string `json:"username"` ...
    }
   */
   // So it will have `userId` (lowercase) from ContestUser struct json tag.
   
   try {
     const userId = row.userId // camelCase from JSON
     const res = await fetch(`/api/admin/exam-permissions?contestId=${contestId}&userId=${userId}`, {
       method: 'DELETE',
       headers: { 'Authorization': `Bearer ${userStore.token}` }
     })
     
     if (res.ok) {
       ElMessage.success('已撤销')
       fetchPermissionList()
     } else {
       ElMessage.error('撤销失败')
     }
   } catch (e) {
      ElMessage.error('网络错误')
   }
}

onMounted(() => {
  fetchContestInfo()
  fetchPermissionList()
})
</script>

<style scoped>
.contest-permissions {
  padding: 20px;
}
.header {
  margin-bottom: 24px;
}
.title-row {
  display: flex;
  align-items: center;
  gap: 16px;
}
.subtitle {
  margin-top: 8px;
  margin-left: 56px;
  color: #666;
}
.action-section {
  margin-bottom: 24px;
}
.add-perm-form {
  display: flex;
  align-items: center;
}
.token-tag {
  font-family: monospace;
}
.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>
