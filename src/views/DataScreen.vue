<template>
  <div class="data-screen">
    <div class="screen-header">
      <h1>工厂仓库管理系统 - 数据可视化大屏</h1>
      <div class="header-info">
        <span class="time">{{ currentTime }}</span>
        <el-button type="primary" size="small" @click="goBack">返回系统</el-button>
      </div>
    </div>

    <div class="screen-content">
      <div class="left-panel">
        <div class="panel-box">
          <div class="panel-title">库存概览</div>
          <div class="stats-grid">
            <div class="stat-item" v-for="(stat, index) in summaryStats" :key="index">
              <div class="stat-value" :style="{ color: stat.color }">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </div>
        </div>
        <div class="panel-box flex-1">
          <div class="panel-title">物资分类统计</div>
          <div ref="categoryChartRef" class="chart-container"></div>
        </div>
      </div>

      <div class="center-panel">
        <div class="panel-box" style="height: 50%">
          <div class="panel-title">出入库趋势</div>
          <div ref="trendChartRef" class="chart-container"></div>
        </div>
        <div class="panel-box" style="height: 50%">
          <div class="panel-title">库存价值分布</div>
          <div ref="valueChartRef" class="chart-container"></div>
        </div>
      </div>

      <div class="right-panel">
        <div class="panel-box">
          <div class="panel-title">库存预警</div>
          <div class="alert-list">
            <div class="alert-item" v-for="(item, index) in alertList" :key="index">
              <span class="alert-name">{{ item.name }}</span>
              <span class="alert-info">缺口: {{ item.shortage }}{{ item.unit || '' }}</span>
              <el-progress :percentage="(item.current / item.min) * 100" :color="'#F56C6C'" :stroke-width="6" />
            </div>
            <el-empty v-if="alertList.length === 0" description="暂无预警" :image-size="60" />
          </div>
        </div>
        <div class="panel-box flex-1">
          <div class="panel-title">最近操作记录</div>
          <div class="log-list">
            <div class="log-item" v-for="(log, index) in recentLogs" :key="index">
              <el-tag :type="getLogType(log.type)" size="small">{{ log.type }}</el-tag>
              <span class="log-content">{{ log.operator }} {{ log.description }}</span>
              <span class="log-time">{{ log.time }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import axios from 'axios'

const router = useRouter()
const currentTime = ref('')
const categoryChartRef = ref(null)
const trendChartRef = ref(null)
const valueChartRef = ref(null)

const summaryStats = ref([
  { label: '物资种类', value: '0', color: '#409EFF' },
  { label: '库存总量', value: '0', color: '#67C23A' },
  { label: '库存价值', value: '¥0', color: '#E6A23C' },
  { label: '库存预警', value: '0', color: '#F56C6C' }
])

const alertList = ref([])
const recentLogs = ref([])
const categoryData = ref([])
const trendData = ref({ days: [], inbound: [], outbound: [] })

let charts = []
let timer = null

const updateTime = () => {
  currentTime.value = new Date().toLocaleString('zh-CN')
}

const goBack = () => {
  router.back()
}

const getLogType = (type) => {
  const types = { '入库': 'success', '出库': 'warning', '盘点': 'info', '审核': 'primary' }
  return types[type] || 'info'
}

const fetchData = async () => {
  try {
    const res = await axios.get('/api/dashboard/data')
    if (res.data.code === 200) {
      const { summary, categoryStats, trend, alertList: alerts, recentLogs: logs } = res.data.data
      summaryStats.value = [
        { label: '物资种类', value: summary.totalMaterials.toString(), color: '#409EFF' },
        { label: '库存总量', value: summary.totalInventory.toLocaleString(), color: '#67C23A' },
        { label: '库存价值', value: '¥' + summary.totalValue.toLocaleString(), color: '#E6A23C' },
        { label: '库存预警', value: summary.lowStockCount.toString(), color: '#F56C6C' }
      ]
      alertList.value = alerts
      recentLogs.value = logs
      categoryData.value = categoryStats
      trendData.value = trend
      initCharts()
    }
  } catch (error) {
    console.error('获取大屏数据失败:', error)
  }
}

const initCharts = () => {
  initCategoryChart()
  initTrendChart()
  initValueChart()
}

const initCategoryChart = () => {
  if (!categoryChartRef.value) return
  const chart = echarts.init(categoryChartRef.value)
  charts.push(chart)
  
  chart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { orient: 'vertical', left: 'left', textStyle: { color: '#fff' } },
    series: [{
      type: 'pie', radius: ['40%', '70%'], center: ['60%', '50%'],
      itemStyle: { borderRadius: 10, borderColor: '#1a1a2e', borderWidth: 2 },
      label: { color: '#fff' },
      data: categoryData.value.map(c => ({ name: c.name, value: c.count }))
    }]
  })
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  const chart = echarts.init(trendChartRef.value)
  charts.push(chart)
  
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['入库', '出库'], textStyle: { color: '#fff' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: trendData.value.days, axisLine: { lineStyle: { color: '#fff' } } },
    yAxis: { type: 'value', axisLine: { lineStyle: { color: '#fff' } }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } } },
    series: [
      { name: '入库', type: 'line', smooth: true, data: trendData.value.inbound, itemStyle: { color: '#67C23A' }, areaStyle: { color: 'rgba(103,194,58,0.3)' } },
      { name: '出库', type: 'line', smooth: true, data: trendData.value.outbound, itemStyle: { color: '#E6A23C' }, areaStyle: { color: 'rgba(230,162,60,0.3)' } }
    ]
  })
}

const initValueChart = () => {
  if (!valueChartRef.value) return
  const chart = echarts.init(valueChartRef.value)
  charts.push(chart)
  
  chart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: categoryData.value.map(c => c.name), axisLine: { lineStyle: { color: '#fff' } }, axisLabel: { color: '#fff' } },
    yAxis: { type: 'value', axisLine: { lineStyle: { color: '#fff' } }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } } },
    series: [{ type: 'bar', data: categoryData.value.map(c => c.value), itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#409EFF' }, { offset: 1, color: '#1a1a2e' }]) }, barWidth: '40%' }]
  })
}

onMounted(() => {
  updateTime()
  timer = setInterval(updateTime, 1000)
  fetchData()
  window.addEventListener('resize', () => charts.forEach(c => c.resize()))
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
  charts.forEach(c => c.dispose())
})
</script>

<style scoped>
.data-screen {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  color: #fff;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.screen-header {
  height: 60px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30px;
  background: rgba(0, 0, 0, 0.3);
  border-bottom: 1px solid rgba(64, 158, 255, 0.3);
}

.screen-header h1 {
  font-size: 24px;
  background: linear-gradient(90deg, #409EFF, #67C23A);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.header-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.time {
  font-size: 16px;
  color: #67C23A;
}

.screen-content {
  flex: 1;
  display: flex;
  gap: 15px;
  padding: 15px;
  overflow: hidden;
}

.left-panel, .right-panel {
  width: 25%;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.center-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.panel-box {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(64, 158, 255, 0.3);
  border-radius: 8px;
  padding: 15px;
  display: flex;
  flex-direction: column;
}

.panel-box.flex-1 {
  flex: 1;
}

.panel-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(64, 158, 255, 0.3);
  color: #409EFF;
}

.chart-container {
  flex: 1;
  min-height: 200px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.stat-item {
  text-align: center;
  padding: 15px;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
}

.stat-label {
  font-size: 12px;
  color: #999;
  margin-top: 5px;
}

.alert-list {
  max-height: 200px;
  overflow-y: auto;
}

.alert-item {
  padding: 10px;
  margin-bottom: 10px;
  background: rgba(245, 108, 108, 0.1);
  border-radius: 4px;
  border-left: 3px solid #F56C6C;
}

.alert-name {
  font-weight: bold;
  display: block;
  margin-bottom: 5px;
}

.alert-info {
  font-size: 12px;
  color: #F56C6C;
  display: block;
  margin-bottom: 8px;
}

.log-list {
  flex: 1;
  overflow-y: auto;
}

.log-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  margin-bottom: 8px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  font-size: 12px;
}

.log-content {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.log-time {
  color: #999;
  font-size: 11px;
}
</style>

