<template>
  <div class="header-bar">
   <div class="title-box">
     <el-button :icon="Expand" @click="handleCollapse" />
     <div class="title">{{ route.meta.title }}</div>
   </div>
   <div class="logo-box">
    <el-dropdown class="dropdown-box" @command="handleCommand">
     <div class="flex-box">
       <el-avatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" class="logo" />
        <div class="el-dropdown-link">
          QianTu
          <el-icon class="el-icon--right">
            <arrow-down />
          </el-icon>
        </div>
     </div>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="logout">退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
   </div>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { Expand } from '@element-plus/icons-vue'
import { logout } from '@/api/admin';
import { ElMessageBox } from 'element-plus';

const route = useRoute()
const router = useRouter()
// 1. 在顶层声明事件，获取 emit 函数
const emit = defineEmits(['changeCollapse'])

// 2. 在函数内部使用 emit
const handleCollapse = () => {
  emit('changeCollapse')
}
// 退出登录
const handleCommand = (command) => {
  if (command === 'logout') {
    ElMessageBox.confirm('确定退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      // 调用退出登录接口
      logout().then(() => {
        // 清空本地存储
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        // 退出登录逻辑
        router.push('/auth/login')
      })
    })
  }
}
</script>

<style lang="scss" scoped>
.header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  padding: 0 20px;
  background-color: #fff;
  border-bottom: 1px solid #efefef;
  .title-box {
    display: flex;
    align-items: center;
    .title {
      font-size: 20px;
      font-weight: bold;
      margin-left: 10px;
      color: #333;
    }
  }
  .logo-box {
    display: flex;
    align-items: center;
    .flex-box {
      display: flex;
      align-items: center;
    }
    .logo {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      margin-right: 10px;
    }
    .dropdown-box {
      cursor: pointer;
    }
  }
}
</style>