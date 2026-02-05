<template>
  <div class="container">
    <!-- 进度条区域 -->
    <div class="progress-section">
      <div class="progress-header">
        <h2 class="progress-title">今日喝水进度</h2>
        <span class="progress-value">{{ todayProgress }}/{{ dailyGoal }}ml</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
      </div>
      <div class="progress-info">
        <span>已喝{{ drinkCount }}次</span>
        <span>剩余{{ remainingAmount }}ml</span>
      </div>
    </div>

    <!-- 快速记录区域 -->
    <div class="quick-record">
      <h3 class="section-title">快速记录</h3>
      <div class="quick-buttons">
        <button @click="recordDrink(200)" class="quick-btn">200ml</button>
        <button @click="recordDrink(300)" class="quick-btn">300ml</button>
        <button @click="recordDrink(500)" class="quick-btn">500ml</button>
        <button @click="showCustomInput = true" class="quick-btn custom">自定义</button>
      </div>
    </div>

    <!-- 今日记录列表 -->
    <div class="today-records">
      <h3 class="section-title">今日记录</h3>
      <div v-if="todayRecords.length > 0" class="record-list">
        <div v-for="(record, index) in todayRecords" :key="index" class="record-item">
          <span class="record-time">{{ formatTime(record.time) }}</span>
          <span class="record-amount">{{ record.amount }}ml</span>
          <button @click="undoRecord(index)" class="undo-btn">撤销</button>
        </div>
      </div>
      <div v-else class="empty-record">
        <span>今日暂无记录</span>
      </div>
    </div>

    <!-- 底部导航 -->
    <nav class="bottom-nav">
      <router-link to="/index" class="nav-item active">
        <span>首页</span>
      </router-link>
      <router-link to="/setting" class="nav-item">
        <span>设置</span>
      </router-link>
      <router-link to="/record" class="nav-item">
        <span>记录</span>
      </router-link>
    </nav>

    <!-- 自定义输入弹窗 -->
    <div v-if="showCustomInput" class="custom-input-modal">
      <div class="modal-content">
        <h3 class="modal-title">自定义饮水量</h3>
        <input v-model="customAmount" type="number" placeholder="请输入饮水量（ml）" class="amount-input" />
        <div class="modal-buttons">
          <button @click="showCustomInput = false" class="modal-btn cancel">取消</button>
          <button @click="confirmCustomAmount" class="modal-btn confirm">确认</button>
        </div>
      </div>
    </div>

    <!-- 提醒弹窗 -->
    <div v-if="showReminder" class="reminder-modal">
      <div class="modal-content">
        <h3 class="modal-title">该喝水了！</h3>
        <p class="modal-desc">保持水分对身体健康很重要哦~</p>
        <div class="modal-buttons">
          <button @click="handleReminder('later')" class="modal-btn later">稍后提醒</button>
          <button @click="handleReminder('drink')" class="modal-btn drink">已喝水</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

// 响应式数据
const dailyGoal = ref(2000)
const singleAmount = ref(200)
const todayProgress = ref(0)
const drinkCount = ref(0)
const todayRecords = ref([])
const showCustomInput = ref(false)
const customAmount = ref('')
const showReminder = ref(false)
const reminderInterval = ref(null)
const checkInterval = ref(null)

// 计算属性
const progressPercentage = computed(() => {
  const percentage = (todayProgress.value / dailyGoal.value) * 100
  return Math.min(percentage, 100)
})

const remainingAmount = computed(() => {
  return Math.max(0, dailyGoal.value - todayProgress.value)
})

// 方法
const loadSettings = () => {
  // 加载用户设置
  const savedGoal = localStorage.getItem('dailyGoal')
  const savedSingleAmount = localStorage.getItem('singleAmount')
  if (savedGoal) dailyGoal.value = parseInt(savedGoal)
  if (savedSingleAmount) singleAmount.value = parseInt(savedSingleAmount)
}

const loadTodayRecords = () => {
  // 加载今日记录
  const todayKey = getTodayKey()
  const records = JSON.parse(localStorage.getItem(todayKey)) || []
  todayRecords.value = records
  // 计算今日进度和喝水次数
  todayProgress.value = records.reduce((sum, record) => sum + record.amount, 0)
  drinkCount.value = records.length
}

const getTodayKey = () => {
  const today = new Date()
  return `drink_${today.getFullYear()}_${today.getMonth() + 1}_${today.getDate()}`
}

const recordDrink = (amount) => {
  // 记录喝水
  const record = {
    amount,
    time: new Date().toISOString()
  }
  todayRecords.value.push(record)
  todayProgress.value += amount
  drinkCount.value += 1
  // 保存到本地存储
  const todayKey = getTodayKey()
  localStorage.setItem(todayKey, JSON.stringify(todayRecords.value))
  // 显示提示
  alert(`已记录${amount}ml`)
}

const confirmCustomAmount = () => {
  const amount = parseInt(customAmount.value)
  if (amount > 0) {
    recordDrink(amount)
    showCustomInput.value = false
    customAmount.value = ''
  } else {
    alert('请输入有效的饮水量')
  }
}

const undoRecord = (index) => {
  // 撤销记录
  const record = todayRecords.value[index]
  todayProgress.value -= record.amount
  drinkCount.value -= 1
  todayRecords.value.splice(index, 1)
  // 更新本地存储
  const todayKey = getTodayKey()
  localStorage.setItem(todayKey, JSON.stringify(todayRecords.value))
  alert('已撤销记录')
}

const formatTime = (timeStr) => {
  const date = new Date(timeStr)
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

const checkReminder = () => {
  // 检查是否需要提醒
  const reminderType = localStorage.getItem('reminderType') || 'interval'
  const interval = parseInt(localStorage.getItem('reminderInterval')) || 60 // 默认60分钟
  const fixedTimes = JSON.parse(localStorage.getItem('fixedReminderTimes')) || []
  
  const now = new Date()
  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()
  const currentTime = currentHour * 60 + currentMinute
  
  if (reminderType === 'interval') {
    // 基于时间间隔的提醒
    const lastReminder = localStorage.getItem('lastReminder')
    if (!lastReminder || (now - new Date(lastReminder)) >= interval * 60 * 1000) {
      showReminder.value = true
      localStorage.setItem('lastReminder', now.toISOString())
    }
  } else if (reminderType === 'fixed') {
    // 基于固定时间的提醒
    for (const time of fixedTimes) {
      const [hour, minute] = time.split(':').map(Number)
      const reminderTime = hour * 60 + minute
      // 允许5分钟的误差
      if (Math.abs(currentTime - reminderTime) <= 5) {
        const reminderKey = `reminder_${time}_${getTodayKey()}`
        if (!localStorage.getItem(reminderKey)) {
          showReminder.value = true
          localStorage.setItem(reminderKey, 'true')
        }
      }
    }
  }
}

const handleReminder = (action) => {
  if (action === 'drink') {
    // 记录喝水
    recordDrink(singleAmount.value)
  } else if (action === 'later') {
    // 10分钟后再次提醒
    setTimeout(() => {
      showReminder.value = true
    }, 10 * 60 * 1000)
  }
  showReminder.value = false
}

// 生命周期
onMounted(() => {
  // 加载设置和记录
  loadSettings()
  loadTodayRecords()
  
  // 启动提醒检查
  checkInterval.value = setInterval(checkReminder, 60 * 1000) // 每分钟检查一次
})

onUnmounted(() => {
  // 清除定时器
  if (checkInterval.value) {
    clearInterval(checkInterval.value)
  }
  if (reminderInterval.value) {
    clearInterval(reminderInterval.value)
  }
})
</script>

<style scoped>
.container {
  padding: 20px;
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 80px;
}

.progress-section {
  background-color: #fff;
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.progress-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.progress-value {
  font-size: 20px;
  color: #666;
}

.progress-bar {
  height: 20px;
  background-color: #f0f0f0;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 20px;
}

.progress-fill {
  height: 100%;
  background-color: #4CAF50;
  border-radius: 10px;
  transition: width 0.3s ease;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 16px;
  color: #999;
}

.quick-record {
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
}

.quick-buttons {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
}

.quick-btn {
  padding: 20px;
  border-radius: 10px;
  border: 1px solid #ddd;
  background-color: #f9f9f9;
  font-size: 16px;
  cursor: pointer;
}

.quick-btn.custom {
  background-color: #e3f2fd;
  border-color: #2196F3;
  color: #2196F3;
}

.today-records {
  background-color: #fff;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.record-list {
  margin-top: 20px;
}

.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
}

.record-item:last-child {
  border-bottom: none;
}

.record-time {
  font-size: 16px;
  color: #666;
}

.record-amount {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.undo-btn {
  padding: 10px 20px;
  font-size: 14px;
  background-color: #ffebee;
  color: #f44336;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.empty-record {
  padding: 40px 0;
  text-align: center;
  color: #999;
  font-size: 16px;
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

/* 弹窗样式 */
.custom-input-modal,
.reminder-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.modal-content {
  background-color: #fff;
  border-radius: 20px;
  padding: 40px;
  width: 80%;
  max-width: 500px;
}

.modal-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  text-align: center;
  margin-bottom: 20px;
}

.modal-desc {
  font-size: 16px;
  color: #666;
  text-align: center;
  margin-bottom: 40px;
}

.amount-input {
  width: 100%;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 10px;
  font-size: 16px;
  margin-bottom: 40px;
  box-sizing: border-box;
}

.modal-buttons {
  display: flex;
  gap: 20px;
}

.modal-btn {
  flex: 1;
  padding: 20px;
  border-radius: 10px;
  font-size: 16px;
  border: none;
  cursor: pointer;
}

.modal-btn.cancel {
  background-color: #f0f0f0;
  color: #333;
}

.modal-btn.confirm {
  background-color: #4CAF50;
  color: #fff;
}

.modal-btn.later {
  background-color: #f0f0f0;
  color: #333;
}

.modal-btn.drink {
  background-color: #4CAF50;
  color: #fff;
}
</style>