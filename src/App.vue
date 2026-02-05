<template>
  <div class="app">
    <router-view />
  </div>
</template>

<script setup>
// App根组件
</script>

<style>
/* 全局样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.app {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 深色模式支持 */
@media (prefers-color-scheme: dark) {
  .app {
    background-color: #1a1a1a;
  }
  
  /* 其他深色模式样式可以在这里添加 */
}
</style>