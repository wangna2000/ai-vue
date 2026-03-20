<template>
  <div class="frontend-layout">
    <div class="navbar-container">
      <div class="brand-section">
        <el-image :src="iconUrl" style="width: 50px; height: 50px;" alt="logo" class="brand-logo" />
        <h1 class="brand-name">QianTu AI助手</h1>
      </div>
      <div class="nav-section">
        <router-link class="nav-link" to="/">首页</router-link>
        <router-link class="nav-link" to="/consultation" v-if="isLogin">AI咨询</router-link>
        <router-link class="nav-link" to="/emotionLog" v-if="isLogin">情绪日志</router-link>
        <router-link class="nav-link" to="/knowledgeBase">知识库</router-link>
        <el-button v-if="isLogin" class="logout-btn" @click="handleLogout">退出登录</el-button>
        <template v-else>
          <router-link class="nav-link" to="/auth/login">登录</router-link>
          <router-link class="nav-link" to="/auth/register">
            <el-button type="primary" class="login-btn" @click="handleLogin">注册</el-button>
          </router-link>
        </template>
      </div>
    </div>
    <div class="main-content">
      <router-view></router-view>
    </div>
    <div class="footer-container">
      <div class="footer-bottom">
        <p>
          &copy; 2023 QianTu AI助手. All rights reserved.
        </p>
      </div>
    </div>
  </div>
</template>
<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const iconUrl = new URL('@/assets/images/logo.png', import.meta.url).href
const isLogin = computed(() => localStorage.getItem('token') !== null)
import { logout } from '@/api/admin';
// 退出登录
const handleLogout = () => {
  logout().then(data => {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    router.push('/auth/login')
  })
}
</script>

<style lang="scss" scoped>
.frontend-layout {
  background-color: #fff;
  display: flex;
  flex-direction: column;
  min-height: 100vh; /* 保证整个布局最少占满屏幕高度 */

  .navbar-container {
    max-width: 1200px;
    width: 100%; /* 确保在 flex 布局下占满 */
    height: 52px; /* 给导航栏一个固定高度，避免挤压 */
    margin: 0 auto;
    padding: 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0; /* 防止导航栏被压缩 */

    .brand-section {
      display: flex;
      align-items: center;

      .brand-name {
        margin-left: 10px;
        font-size: 24px;
        font-weight: 600;
        color: #333;
      }
    }

    .nav-section {
      display: flex;
      align-items: center;
      gap: 40px;

      .nav-link {
        color: #4b5563;
        font-size: 16px;
        font-weight: 500;

        &:hover {
          color: #4A90E2;
        }
      }
    }
  }

  .main-content {
    flex: 1; /* 让中间内容区域自动撑开，把 footer 往下挤 */
    display: flex;
    flex-direction: column;
  }

  .footer-container {
    background: #1f2937;
    color: white;
    padding: 15px 0;
    flex-shrink: 0; /* 防止被压缩 */

    .footer-bottom {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 10px;
      text-align: center;
    }
  }
}
</style>
