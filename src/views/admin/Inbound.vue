<template>
  <div class="inbound-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>入库管理</span>
          <div>
            <el-button type="success" :icon="Download" @click="handleExport">导出Excel</el-button>
            <el-button type="primary" :icon="Plus" @click="handleAdd">新增入库</el-button>
          </div>
        </div>
      </template>
      
      <el-form :inline="true" :model="queryForm">
        <el-form-item label="物资名称">
          <el-input v-model="queryForm.material" placeholder="请输入物资名称" clearable />
        </el-form-item>
        
        <el-form-item label="入库时间">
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
      <el-table :data="inboundData" stripe border v-loading="loading">
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="orderNo" label="入库单号" width="150" />
        <el-table-column prop="materialName" label="物资名称" />
        <el-table-column prop="specification" label="规格" width="120" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="supplier" label="供应商" width="150" />
        <el-table-column prop="operator" label="经办人" width="100" />
        <el-table-column prop="inboundTime" label="入库时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="handleView(row)">查看</el-button>
            <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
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
    
    <!-- 新增入库对话框 -->
    <el-dialog v-model="dialogVisible" title="新增入库" width="700px" @close="handleDialogClose">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="物资名称" prop="materialId">
          <el-select v-model="form.materialId" placeholder="请选择物资" style="width: 100%" filterable>
            <el-option
              v-for="item in materialOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="入库数量" prop="quantity">
          <el-input-number v-model="form.quantity" :min="1" style="width: 100%" />
        </el-form-item>
        
        <el-form-item label="供应商" prop="supplier">
          <el-input v-model="form.supplier" placeholder="请输入供应商" />
        </el-form-item>
        
        <el-form-item label="批次号">
          <el-input v-model="form.batchNo" placeholder="请输入批次号" />
        </el-form-item>
        
        <el-form-item label="入库时间" prop="inboundTime">
          <el-date-picker
            v-model="form.inboundTime"
            type="datetime"
            placeholder="选择入库时间"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Search, Refresh, View, Delete, Download } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { inboundAPI, materialAPI } from '@/api'
import { useUserStore } from '@/stores/user'
import { exportToExcel } from '@/utils/export'

const userStore = useUserStore()

const queryForm = ref({
  material: '',
  dateRange: []
})

const loading = ref(false)

const pagination = ref({
  page: 1,
  size: 10,
  total: 0
})

const inboundData = ref([])
const materialOptions = ref([])

// 获取入库列表
const fetchInboundList = async () => {
  loading.value = true
  try {
    const res = await inboundAPI.getList({
      material: queryForm.value.material
    })
    inboundData.value = res.data.list
    pagination.value.total = res.data.total
  } catch (error) {
    console.error('获取入库列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取物资列表
const fetchMaterialOptions = async () => {
  try {
    const res = await materialAPI.getList({ size: 100 })
    materialOptions.value = res.data.list
  } catch (error) {
    console.error('获取物资列表失败:', error)
  }
}

onMounted(() => {
  fetchInboundList()
  fetchMaterialOptions()
})

const dialogVisible = ref(false)
const formRef = ref(null)

const form = reactive({
  materialId: null,
  quantity: 1,
  supplier: '',
  batchNo: '',
  remark: ''
})

const rules = {
  materialId: [{ required: true, message: '请选择物资', trigger: 'change' }],
  quantity: [{ required: true, message: '请输入入库数量', trigger: 'blur' }],
  supplier: [{ required: true, message: '请输入供应商', trigger: 'blur' }]
}

const handleQuery = () => {
  pagination.value.page = 1
  fetchInboundList()
}

const handleReset = () => {
  queryForm.value = { material: '', dateRange: [] }
  handleQuery()
}

const handleAdd = () => {
  Object.assign(form, {
    materialId: null, quantity: 1, supplier: '', batchNo: '', remark: ''
  })
  dialogVisible.value = true
}

const handleView = (row) => {
  ElMessage.info('入库单号：' + row.orderNo)
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该入库记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await inboundAPI.delete(row.id)
      ElMessage.success('删除成功')
      fetchInboundList()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 导出Excel
const handleExport = () => {
  const headers = ['入库单号', '物资名称', '规格', '数量', '单位', '供应商', '经办人', '入库时间']
  const keys = ['orderNo', 'materialName', 'specification', 'quantity', 'unit', 'supplier', 'operator', 'inboundTime']
  exportToExcel(inboundData.value, headers, keys, '入库记录')
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await inboundAPI.add({
          ...form,
          operatorId: userStore.userId
        })
        ElMessage.success('入库成功')
        dialogVisible.value = false
        fetchInboundList()
      } catch (error) {
        ElMessage.error('入库失败')
      }
    }
  })
}

const handleDialogClose = () => {
  formRef.value?.resetFields()
}
</script>

<style scoped>
.inbound-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

