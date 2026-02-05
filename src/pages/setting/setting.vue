<template>
  <div class="container">
    <!-- 基础设置 -->
    <div class="setting-section">
      <h3 class="section-title">基础设置</h3>
      <div class="setting-item">
        <label class="setting-label">每日喝水目标</label>
        <div class="setting-control">
          <input v-model.number="dailyGoal" type="number" placeholder="请输入目标量" class="setting-input" />
          <span class="setting-unit">ml</span>
        </div>
      </div>
      <div class="setting-item">
        <label class="setting-label">单次喝水量</label>
        <div class="setting-control">
          <input v-model.number="singleAmount" type="number" placeholder="请输入单次量" class="setting-input" />
          <span class="setting-unit">ml</span>
        </div>
      </div>
    </div>

    <!-- 提醒设置 -->
    <div class="setting-section">
      <h3 class="section-title">提醒设置</h3>
      <div class="setting-item">
        <label class="setting-label">提醒方式</label>
        <div class="setting-control">
          <div class="radio-group">
            <label class="radio-label">
              <input type="radio" value="interval" v-model="reminderType" />
              <span>时间间隔</span>
            </label>
            <label class="radio-label">
              <input type="radio" value="fixed" v-model="reminderType" />
              <span>固定时间</span>
            </label>
          </div>
        </div>
      </div>

      <!-- 时间间隔设置 -->
      <div v-if="reminderType === 'interval'" class="setting-item">
        <label class="setting-label">提醒间隔</label>
        <div class="setting-control">
          <input v-model.number="reminderInterval" type="number" placeholder="请输入间隔时间" class="setting-input" />
          <span class="setting-unit">分钟</span>
        </div>
      </div>

      <!-- 固定时间设置 -->
      <div v-else-if="reminderType === 'fixed'" class="setting-item">
        <label class="setting-label">固定提醒时间</label>
        <div class="time-list">
          <div v-for="(time, index) in fixedReminderTimes" :key="index" class="time-item">
            <input :value="time" @input="fixedReminderTimes[index] = $event.target.value" type="time" class="time-input" />
            <button @click="removeTime(index)" class="remove-btn">删除</button>
          </div>
          <button @click="addTime" class="add-time-btn">添加时间</button>
        </div>
      </div>
    </div>

    <!-- 保存按钮 -->
    <button @click="saveSettings" class="save-btn">保存设置</button>

    <!-- 底部导航 -->
    <nav class="bottom-nav">
      <router-link to="/index" class="nav-item">
        <span>首页</span>
      </router-link>
      <router-link to="/setting" class="nav-item active">
        <span>设置</span>
      </router-link>
      <router-link to="/record" class="nav-item">
        <span>记录</span>
      </router-link>
    </nav>

    <!-- 初始化引导弹窗 -->
    <div v-if="showInitGuide" class="guide-modal">
      <div class="modal-content">
        <h3 class="modal-title">欢迎使用喝水提醒</h3>
        <p class="modal-desc">请设置您的喝水目标和提醒方式，帮助您养成规律喝水的习惯。</p>
        <button @click="showInitGuide = false" class="modal-btn confirm">开始设置</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// 响应式数据
const dailyGoal = ref(2000)
const singleAmount = ref(200)
const reminderType = ref('interval')
const reminderInterval = ref(60)
const fixedReminderTimes = ref([])
const showInitGuide = ref(false)

// 方法
const loadSettings = () => {
  // 加载用户设置
  const savedGoal = localStorage.getItem('dailyGoal')
  const savedSingleAmount = localStorage.getItem('singleAmount')
  const savedReminderType = localStorage.getItem('reminderType')
  const savedInterval = localStorage.getItem('reminderInterval')
  const savedFixedTimes = localStorage.getItem('fixedReminderTimes')
  
  if (savedGoal) dailyGoal.value = parseInt(savedGoal)
  if (savedSingleAmount) singleAmount.value = parseInt(savedSingleAmount)
  if (savedReminderType) reminderType.value = savedReminderType
  if (savedInterval) reminderInterval.value = parseInt(savedInterval)
  if (savedFixedTimes) fixedReminderTimes.value = JSON.parse(savedFixedTimes)
  
  // 检查是否首次进入
  const hasInitialized = localStorage.getItem('hasInitialized')
  if (!hasInitialized) {
    showInitGuide.value = true
    localStorage.setItem('hasInitialized', 'true')
  }
}

const saveSettings = () => {
  // 验证输入
  if (!dailyGoal.value || dailyGoal.value <= 0) {
    alert('请输入有效的每日目标')
    return
  }
  
  if (!singleAmount.value || singleAmount.value <= 0) {
    alert('请输入有效的单次量')
    return
  }
  
  if (reminderType.value === 'interval' && (!reminderInterval.value || reminderInterval.value <= 0)) {
    alert('请输入有效的提醒间隔')
    return
  }
  
  if (reminderType.value === 'fixed' && fixedReminderTimes.value.length === 0) {
    alert('请至少添加一个提醒时间')
    return
  }
  
  // 保存设置
  localStorage.setItem('dailyGoal', dailyGoal.value.toString())
  localStorage.setItem('singleAmount', singleAmount.value.toString())
  localStorage.setItem('reminderType', reminderType.value)
  localStorage.setItem('reminderInterval', reminderInterval.value.toString())
  localStorage.setItem('fixedReminderTimes', JSON.stringify(fixedReminderTimes.value))
  
  // 显示保存成功提示
  alert('设置保存成功')
}

const addTime = () => {
  fixedReminderTimes.value.push('09:00')
}

const removeTime = (index) => {
  fixedReminderTimes.value.splice(index, 1)
}

// 生命周期
onMounted(() => {
  loadSettings()
})
</script>

<style scoped>
.container {
  padding: 20px;
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 80px;
}

.setting-section {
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

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label {
  font-size: 16px;
  color: #666;
  flex: 1;
}

.setting-control {
  flex: 2;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.setting-input {
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  width: 150px;
  text-align: right;
}

.setting-unit {
  margin-left: 10px;
  font-size: 16px;
  color: #999;
}

.radio-group {
  display: flex;
  gap: 40px;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  color: #333;
  cursor: pointer;
}

.time-list {
  width: 100%;
}

.time-item {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 15px;
}

.time-input {
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  flex: 1;
}

.remove-btn {
  padding: 10px 20px;
  font-size: 14px;
  background-color: #ffebee;
  color: #f44336;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.add-time-btn {
  padding: 15px;
  font-size: 14px;
  background-color: #e3f2fd;
  color: #2196F3;
  border: 1px solid #2196F3;
  border-radius: 8px;
  width: 100%;
  margin-top: 10px;
  cursor: pointer;
}

.save-btn {
  padding: 25px;
  background-color: #4CAF50;
  color: #fff;
  border: none;
  border-radius: 12px;
  font-size: 18px;
  font-weight: bold;
  width: 100%;
  margin-top: 30px;
  cursor: pointer;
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

/* 引导弹窗样式 */
.guide-modal {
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
  line-height: 1.5;
}

.modal-btn {
  padding: 20px;
  border-radius: 10px;
  font-size: 16px;
  border: none;
  width: 100%;
  cursor: pointer;
}

.modal-btn.confirm {
  background-color: #4CAF50;
  color: #fff;
}
</style>