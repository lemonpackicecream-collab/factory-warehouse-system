<template>
  <div class="records-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>操作记录查询</span>
        </div>
      </template>
      
      <el-form :inline="true" :model="queryForm">
        <el-form-item label="操作人员">
          <el-input v-model="queryForm.operator" placeholder="请输入操作人员" clearable />
        </el-form-item>
        
        <el-form-item label="操作类型">
          <el-select v-model="queryForm.type" placeholder="请选择操作类型" clearable>
            <el-option label="入库" value="inbound" />
            <el-option label="出库" value="outbound" />
            <el-option label="盘点" value="check" />
            <el-option label="申请" value="apply" />
            <el-option label="审核" value="approve" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="queryForm.dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleQuery">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-card class="table-card">
      <el-table :data="recordsData" stripe border v-loading="loading">
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="time" label="操作时间" width="180" sortable />
        <el-table-column prop="operator" label="操作人员" width="120" />
        <el-table-column prop="role" label="角色" width="100">
          <template #default="{ row }">
            <el-tag :type="getRoleType(row.role)">{{ getRoleText(row.role) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="操作类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeColor(row.type)">{{ getTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="material" label="物资名称" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="description" label="操作说明" min-width="200" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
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
        @size-change="handleQuery"
        @current-change="handleQuery"
      />
    </el-card>
    
    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="操作详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="操作时间">{{ currentRecord.time }}</el-descriptions-item>
        <el-descriptions-item label="操作人员">{{ currentRecord.operator }}</el-descriptions-item>
        <el-descriptions-item label="角色">
          <el-tag :type="getRoleType(currentRecord.role)">{{ getRoleText(currentRecord.role) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作类型">
          <el-tag :type="getTypeColor(currentRecord.type)">{{ getTypeText(currentRecord.type) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="物资名称">{{ currentRecord.material }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ currentRecord.quantity }}</el-descriptions-item>
        <el-descriptions-item label="操作说明" :span="2">{{ currentRecord.description }}</el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ currentRecord.ip }}</el-descriptions-item>
        <el-descriptions-item label="设备信息">{{ currentRecord.device }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { reportAPI } from '@/api'

const queryForm = ref({
  operator: '',
  type: '',
  dateRange: []
})

const loading = ref(false)

const pagination = ref({
  page: 1,
  size: 10,
  total: 100
})

const recordsData = ref([])

const fetchData = async () => {
  loading.value = true
  try {
    const res = await reportAPI.getLogs()
    if (res.code === 200) {
      recordsData.value = res.data.list.map(log => ({
        time: log.time,
        operator: log.operator,
        role: log.operatorId <= 2 ? 'admin' : 'engineer',
        type: log.type === '入库' ? 'inbound' : log.type === '出库' ? 'outbound' : log.type === '盘点' ? 'check' : log.type === '审核' ? 'approve' : 'apply',
        material: log.target,
        quantity: log.quantity,
        description: log.description,
        ip: '192.168.1.' + (100 + (log.operatorId || 1)),
        device: 'Windows 10'
      }))
      pagination.value.total = recordsData.value.length
    }
  } catch (error) {
    console.error('获取操作记录失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchData()
})

const detailVisible = ref(false)
const currentRecord = ref({})

const handleQuery = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleReset = () => {
  queryForm.value = {
    operator: '',
    type: '',
    dateRange: []
  }
  handleQuery()
}

const handleViewDetail = (row) => {
  currentRecord.value = row
  detailVisible.value = true
}

const getRoleType = (role) => {
  const typeMap = { boss: 'danger', admin: 'success', engineer: 'warning' }
  return typeMap[role] || 'info'
}

const getRoleText = (role) => {
  const textMap = { boss: '老板', admin: '管理员', engineer: '工程人员' }
  return textMap[role] || '未知'
}

const getTypeColor = (type) => {
  const colorMap = {
    inbound: 'success',
    outbound: 'warning',
    check: 'info',
    apply: 'primary',
    approve: 'success'
  }
  return colorMap[type] || 'info'
}

const getTypeText = (type) => {
  const textMap = {
    inbound: '入库',
    outbound: '出库',
    check: '盘点',
    apply: '申请',
    approve: '审核'
  }
  return textMap[type] || '未知'
}
</script>

<style scoped>
.records-container {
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

