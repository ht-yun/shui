<template>
  <div class="container">
    <!-- 图表区域 -->
    <div class="chart-section">
      <h3 class="section-title">近7天喝水记录</h3>
      <div class="chart-container">
        <div class="simple-chart">
          <div v-for="(item, index) in sevenDaysData" :key="index" class="chart-bar">
            <div class="bar-container">
              <div class="bar" :style="{ height: (item.amount / 3000) * 100 + '%' }"></div>
            </div>
            <div class="bar-label">{{ item.date }}</div>
            <div class="bar-value">{{ item.amount }}ml</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 详细数据列表 -->
    <div class="data-section">
      <h3 class="section-title">详细数据</h3>
      <div class="data-list">
        <div v-for="(item, index) in sevenDaysData" :key="index" class="data-item">
          <span class="data-date">{{ item.date }}</span>
          <div class="data-info">
            <span class="data-amount">{{ item.amount }}ml</span>
            <span class="data-count">{{ item.count }}次</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部导航 -->
    <nav class="bottom-nav">
      <router-link to="/index" class="nav-item">
        <span>首页</span>
      </router-link>
      <router-link to="/setting" class="nav-item">
        <span>设置</span>
      </router-link>
      <router-link to="/record" class="nav-item active">
        <span>记录</span>
      </router-link>
    </nav>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// 响应式数据
const sevenDaysData = ref([])

// 方法
const getPast7Days = () => {
  const days = []
  const today = new Date()
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    days.push({
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      key: `drink_${date.getFullYear()}_${date.getMonth() + 1}_${date.getDate()}`
    })
  }
  
  return days
}

const loadSevenDaysData = () => {
  const past7Days = getPast7Days()
  const data = []
  
  past7Days.forEach(day => {
    const records = JSON.parse(localStorage.getItem(day.key)) || []
    const amount = records.reduce((sum, record) => sum + record.amount, 0)
    data.push({
      date: day.date,
      amount: amount,
      count: records.length
    })
  })
  
  sevenDaysData.value = data
}

// 生命周期
onMounted(() => {
  loadSevenDaysData()
})
</script>

<style scoped>
.container {
  padding: 20px;
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 80px;
}

.chart-section {
  background-color: #fff;
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
  margin-top: 0;
}

.chart-container {
  height: 300px;
  width: 100%;
}

.simple-chart {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 100%;
  padding-bottom: 30px;
}

.chart-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  margin: 0 5px;
}

.bar-container {
  width: 30px;
  height: 200px;
  background-color: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
}

.bar {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  background-color: #4CAF50;
  border-radius: 4px;
  transition: height 0.3s ease;
}

.bar-label {
  margin-top: 10px;
  font-size: 12px;
  color: #666;
}

.bar-value {
  margin-top: 5px;
  font-size: 12px;
  font-weight: bold;
  color: #333;
}

.data-section {
  background-color: #fff;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.data-list {
  margin-top: 20px;
}

.data-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
}

.data-item:last-child {
  border-bottom: none;
}

.data-date {
  font-size: 16px;
  color: #666;
}

.data-info {
  display: flex;
  gap: 40px;
}

.data-amount {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.data-count {
  font-size: 16px;
  color: #999;
}

/* 底部导航 */
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 15px 0;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}

.nav-item {
  text-decoration: none;
  color: #999;
  font-size: 14px;
  padding: 10px;
}

.nav-item.active {
  color: #4CAF50;
  font-weight: bold;
}
</style>