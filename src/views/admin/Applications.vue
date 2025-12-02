<template>
  <div class="applications-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>物资申请审核</span>
        </div>
      </template>
      
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="待审核" name="pending">
          <el-table :data="pendingData" stripe border v-loading="loading">
            <el-table-column type="index" label="序号" width="60" />
            <el-table-column prop="applyNo" label="申请单号" width="150" />
            <el-table-column prop="applicant" label="申请人" width="100" />
            <el-table-column prop="material" label="物资名称" />
            <el-table-column prop="quantity" label="申请数量" width="100" />
            <el-table-column prop="unit" label="单位" width="80" />
            <el-table-column prop="purpose" label="用途" min-width="150" />
            <el-table-column prop="applyTime" label="申请时间" width="180" />
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button link type="success" @click="handleApprove(row, '通过')">通过</el-button>
                <el-button link type="danger" @click="handleApprove(row, '拒绝')">拒绝</el-button>
                <el-button link type="primary" @click="handleView(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="已通过" name="approved">
          <el-table :data="approvedData" stripe border>
            <el-table-column type="index" label="序号" width="60" />
            <el-table-column prop="applyNo" label="申请单号" width="150" />
            <el-table-column prop="applicant" label="申请人" width="100" />
            <el-table-column prop="material" label="物资名称" />
            <el-table-column prop="quantity" label="申请数量" width="100" />
            <el-table-column prop="approver" label="审核人" width="100" />
            <el-table-column prop="approveTime" label="审核时间" width="180" />
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleView(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="已拒绝" name="rejected">
          <el-table :data="rejectedData" stripe border>
            <el-table-column type="index" label="序号" width="60" />
            <el-table-column prop="applyNo" label="申请单号" width="150" />
            <el-table-column prop="applicant" label="申请人" width="100" />
            <el-table-column prop="material" label="物资名称" />
            <el-table-column prop="quantity" label="申请数量" width="100" />
            <el-table-column prop="approver" label="审核人" width="100" />
            <el-table-column prop="rejectReason" label="拒绝原因" min-width="150" />
            <el-table-column prop="approveTime" label="审核时间" width="180" />
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleView(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <!-- 审核对话框 -->
    <el-dialog v-model="approveVisible" :title="approveTitle" width="600px">
      <el-form label-width="100px">
        <el-form-item label="申请单号">{{ currentRow.applyNo }}</el-form-item>
        <el-form-item label="申请人">{{ currentRow.applicant }}</el-form-item>
        <el-form-item label="物资名称">{{ currentRow.material }}</el-form-item>
        <el-form-item label="申请数量">{{ currentRow.quantity }} {{ currentRow.unit }}</el-form-item>
        <el-form-item label="用途">{{ currentRow.purpose }}</el-form-item>
        <el-form-item label="审核意见">
          <el-input v-model="approveRemark" type="textarea" :rows="3" :placeholder="approveAction === '通过' ? '请输入审核意见（可选）' : '请输入拒绝原因'" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="approveVisible = false">取消</el-button>
        <el-button :type="approveAction === '通过' ? 'success' : 'danger'" @click="handleApproveSubmit">
          确认{{ approveAction }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { applicationAPI } from '@/api'

const userStore = useUserStore()
const activeTab = ref('pending')
const loading = ref(false)

const pendingData = ref([])
const approvedData = ref([])
const rejectedData = ref([])

// 获取申请列表
const fetchApplications = async () => {
  loading.value = true
  try {
    const res = await applicationAPI.getList({})
    const list = res.data.list || []
    pendingData.value = list.filter(item => item.status === 'pending')
    approvedData.value = list.filter(item => item.status === 'approved')
    rejectedData.value = list.filter(item => item.status === 'rejected')
  } catch (error) {
    console.error('获取申请列表失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchApplications()
})

const approveVisible = ref(false)
const approveTitle = ref('')
const approveAction = ref('')
const approveRemark = ref('')
const currentRow = ref({})

const handleTabChange = () => {
  // 切换标签页时的处理
}

const handleApprove = (row, action) => {
  currentRow.value = row
  approveAction.value = action
  approveTitle.value = action === '通过' ? '审核通过' : '审核拒绝'
  approveRemark.value = ''
  approveVisible.value = true
}

const handleApproveSubmit = async () => {
  if (approveAction.value === '拒绝' && !approveRemark.value) {
    ElMessage.warning('请输入拒绝原因')
    return
  }

  try {
    await applicationAPI.approve(currentRow.value.id, {
      result: approveAction.value === '通过' ? 'approved' : 'rejected',
      remark: approveRemark.value
    })
    ElMessage.success(`审核${approveAction.value}成功`)
    approveVisible.value = false
    fetchApplications()
  } catch (error) {
    ElMessage.error('审核操作失败')
  }
}

const handleView = (row) => {
  ElMessage.info('查看申请详情：' + row.applyNo)
}
</script>

<style scoped>
.applications-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-header {
  font-weight: bold;
  font-size: 16px;
}
</style>

