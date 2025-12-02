<template>
  <div class="my-applications-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>我的申请</span>
        </div>
      </template>
      
      <el-form :inline="true" :model="queryForm">
        <el-form-item label="申请状态">
          <el-select v-model="queryForm.status" placeholder="请选择状态" clearable>
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="申请时间">
          <el-date-picker
            v-model="queryForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleQuery">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-card class="table-card">
      <el-table :data="applicationsData" stripe border v-loading="loading">
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="applyNo" label="申请单号" width="150" />
        <el-table-column prop="material" label="物资名称" />
        <el-table-column prop="specification" label="规格" width="120" />
        <el-table-column prop="quantity" label="申请数量" width="100" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="urgency" label="紧急程度" width="100">
          <template #default="{ row }">
            <el-tag :type="getUrgencyColor(row.urgency)">{{ row.urgency }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusColor(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applyTime" label="申请时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="handleView(row)">查看</el-button>
            <el-button
              v-if="row.status === 'pending'"
              link
              type="danger"
              :icon="Delete"
              @click="handleCancel(row)"
            >
              撤销
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      />
    </el-card>
    
    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="申请详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="申请单号" :span="2">{{ currentRow.applyNo }}</el-descriptions-item>
        <el-descriptions-item label="物资名称">{{ currentRow.material }}</el-descriptions-item>
        <el-descriptions-item label="规格">{{ currentRow.specification }}</el-descriptions-item>
        <el-descriptions-item label="申请数量">{{ currentRow.quantity }} {{ currentRow.unit }}</el-descriptions-item>
        <el-descriptions-item label="紧急程度">
          <el-tag :type="getUrgencyColor(currentRow.urgency)">{{ currentRow.urgency }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="申请状态" :span="2">
          <el-tag :type="getStatusColor(currentRow.status)">{{ getStatusText(currentRow.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="用途说明" :span="2">{{ currentRow.purpose }}</el-descriptions-item>
        <el-descriptions-item label="预计使用时间" :span="2">{{ currentRow.expectedTime }}</el-descriptions-item>
        <el-descriptions-item label="申请时间" :span="2">{{ currentRow.applyTime }}</el-descriptions-item>
        <el-descriptions-item v-if="currentRow.approver" label="审核人">{{ currentRow.approver }}</el-descriptions-item>
        <el-descriptions-item v-if="currentRow.approveTime" label="审核时间">{{ currentRow.approveTime }}</el-descriptions-item>
        <el-descriptions-item v-if="currentRow.approveRemark" label="审核意见" :span="2">
          {{ currentRow.approveRemark }}
        </el-descriptions-item>
        <el-descriptions-item v-if="currentRow.remark" label="备注" :span="2">{{ currentRow.remark }}</el-descriptions-item>
      </el-descriptions>
      
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Search, Refresh, View, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { applicationAPI } from '@/api'

const queryForm = ref({
  status: '',
  dateRange: []
})

const loading = ref(false)

const pagination = ref({
  page: 1,
  size: 10,
  total: 0
})

const applicationsData = ref([])

// 获取我的申请列表
const fetchMyApplications = async () => {
  loading.value = true
  try {
    const res = await applicationAPI.getMyApplications({
      status: queryForm.value.status,
      page: pagination.value.page,
      size: pagination.value.size
    })
    applicationsData.value = res.data.list
    pagination.value.total = res.data.total
  } catch (error) {
    console.error('获取申请列表失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchMyApplications()
})

const detailVisible = ref(false)
const currentRow = ref({})

const getUrgencyColor = (urgency) => {
  const colorMap = {
    '普通': 'info',
    '紧急': 'warning',
    '特急': 'danger'
  }
  return colorMap[urgency] || 'info'
}

const getStatusColor = (status) => {
  const colorMap = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return colorMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return textMap[status] || '未知'
}

const handleQuery = () => {
  pagination.value.page = 1
  fetchMyApplications()
}

const handleReset = () => {
  queryForm.value = {
    status: '',
    dateRange: []
  }
  handleQuery()
}

const handleView = (row) => {
  currentRow.value = row
  detailVisible.value = true
}

const handleCancel = (row) => {
  ElMessageBox.confirm('确定要撤销该申请吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      // 撤销申请（删除）
      await applicationAPI.approve(row.id, { result: 'cancelled' })
      ElMessage.success('撤销成功')
      fetchMyApplications()
    } catch (error) {
      ElMessage.error('撤销失败')
    }
  })
}
</script>

<style scoped>
.my-applications-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-header {
  font-weight: bold;
  font-size: 16px;
}

.table-card {
  margin-top: 0;
}

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}
</style>

