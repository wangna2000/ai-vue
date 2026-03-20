<template>
  <div class="knowledge-container">
    <div class="header-section">
      <div class="header-content">
        <el-image :src="bookImgUrl" style="width: 60px; height: 60px;"></el-image>
        <h1>知识库</h1>
      </div>
    </div>
    <div class="content">
      <!-- 左侧菜单 -->
      <div class="recommend-section">
        <div class="section-title">推荐阅读</div>
        <div class="recommend-list">
          <div v-for="item in knowledgeList" :key="item.id" class="recommend-item" @click="handleClickDetail(item.id)">
            <h4>{{ item.title }}</h4>
            <p class="read-count">
              <el-icon>
                <Histogram />
              </el-icon>
              阅读量{{ item.readCount }}
            </p>
          </div>
        </div>
      </div>
      <!-- 右侧列表 -->
      <div class="article-list">
          <div class="article-item" v-for="item in articleList" :key="item.id">
          <el-image :src="getImgUrl(item.coverImage)" style="width: 240px; height: 150px;"></el-image>
          <div class="info">
            <div class="title">
              <h3>{{ item.title }}</h3>
              <el-tag type="primary" plain>{{ item.categoryName }}</el-tag>
            </div>
            <div style="margin-top: 10px;">
              <div class="flex-box">
                <el-icon>
                  <Avatar />
                </el-icon>
                <span>{{ item.authorName }}</span>
              </div>
              <div class="flex-box">
                <el-icon>
                  <List />
                </el-icon>
                <span>{{ dayjs(item.updatedAt).format('YYYY-MM-DD') }}</span>
              </div>
            </div>
            <div style="margin-top: 10px;">
              <div class="flex-box">
                <el-icon>
                  <Platform />
                </el-icon>
                <span>观看人数{{ item.readCount }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="pagination-wrapper">
      <el-pagination style="margin-top: 20px;" :page-size="pagination.size" layout="prev, pager, next"
        :total="pagination.total" @change="handleChange" />
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { getKnowledgeList } from '@/api/frontend'
import dayjs from 'dayjs'
import { Avatar, Histogram } from '@element-plus/icons-vue'
import { baseURL } from '@/config'
const bookImgUrl = new URL('@/assets/images/book.png', import.meta.url).href
const knowledgeList = ref([])
const articleList = ref([])
const router = useRouter()
const pagination = reactive({
  currentPage: 1,
  size: 5,
  total: 0,
})
onMounted(() => {
  const params = {
    sortField: "readCount",
    sortDirection: "desc",
    currentPage: 1,
    size: 5,
  }
  getArticleList()
  getKnowledgeList(params).then(res => {
    knowledgeList.value = res.records || []
  })
})
//右侧列表
const getArticleList = () => {
  const params = {
    sortField: "publishedAt",
    sortDirection: "desc",
    ...pagination,
  }
  getKnowledgeList(params).then(res => {
    articleList.value = res.records || []
    pagination.total = res.total || 0
  })
}
const getImgUrl = (imgPath) => {
  return imgPath ? baseURL + imgPath : 'https://file.itndedu.com/psychology_ai.png'
}
// 分页
const handleChange = (val) => {
  pagination.currentPage = val
  getArticleList()
}
// 点击详情
const handleClickDetail = (id) => {
  router.push(`/knowledgeBase/articleDetail/${id}`)
}
</script>
<style lang="scss" scoped>
.knowledge-container {
  background: linear-gradient(135deg, #fafbfc 0%, #f7f9fc 50%, #f2f6fa 100%);

  .flex-box {
    display: flex;
    align-items: center;

    span {
      margin-left: 10px;
    }
  }

  .header-section {
    background: linear-gradient(135deg, #f59e0b 0%, #8b5cf6 100%);
    color: white;
    padding: 48px;

    .header-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  }

  .content {
    display: flex;
    gap: 20px;
    margin: 0 auto;
    width: 1200px;
    padding: 20px;

    .recommend-section {
      width: 280px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
      padding: 15px;
      height: 400px;

      .section-title {
        font-size: 12;
        font-weight: 600;
        color: #374151;
        margin-bottom: 10px;
        display: flex;
        align-items: center;
        gap: 5px;
      }

      .recommend-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;

        .recommend-item {
          border-left: 4px solid #f59e0b;
          padding-left: 10px;
          cursor: pointer;

          .read-count {
            margin-top: 15px;
            font-size: 12px;
            color: #6b7280;
            display: flex;
            align-items: center;
            gap: 10px;
          }
        }
      }
    }

    .article-list {
      flex: 1;

        .article-item {
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
          padding: 15px;
          margin-bottom: 20px;
          display: flex;
          cursor: pointer; /* 增加鼠标手型，提示可点击 */
          transition: transform 0.2s, box-shadow 0.2s;
          
          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
          }

        .info {
          margin-left: 20px;

          .title {
            display: flex;
            align-items: center;
            gap: 10px;
          }
        }
      }
    }
  }

  .pagination-wrapper {
    display: flex;
    justify-content: center;
    padding-bottom: 30px;
  }
}
</style>