<template>
  <div class="emotionDiary-container">
    <div class="header-section">
      <div class="header-content">
        <el-image :src="likeImgUrl" style="width: 60px; height: 60px;">
        </el-image>
        <h1>情绪日志</h1>
      </div>
    </div>
    <div class="content">
      <!-- 情绪评分 -->
      <div class="diary-card">
        <div class="title">今日情绪评分</div>
        <div class="section">
          <p>您今天的整体情绪状态如何?(1-10分)</p>
          <div class="rate">
            <el-rate v-model="formData.moodScore" :texts="emotionStatus" :max="10" show-text></el-rate>
          </div>
        </div>
      </div>
      <!-- 主要情绪 -->
      <div class="diary-card">
        <div class="title">主要情绪</div>
        <div class="emotion-grid">
          <div class="emotion-card" v-for="item in emotionImgList" :key="item.name"
            :class="{ 'selected': item.name === formData.dominantEmotion }" @click="selectEmotion(item.name)">
            <el-image :src="item.imgUrl" style="width: 50px; height: 50px;"></el-image>
            <p class="emotion-name">{{ item.name }}</p>
          </div>
        </div>
      </div>
      <!-- 详细记录 -->
      <div class="diary-card">
        <div class="title">详细记录</div>
        <div class="detail-form">
          <div class="form-group">
            <div class="form-label">情绪触发因素</div>
            <el-input v-model="formData.emotionTriggers" type="textarea" :rows="3" placeholder="今天什么事情影响到了您的情绪吗？"
              maxlength="1000" show-word-limit></el-input>
          </div>
          <div class="form-group">
            <div class="form-label">今日感想</div>
            <el-input v-model="formData.diaryContent" type="textarea" :rows="5" placeholder="写下您今天的想法，感受或发生的有趣的事情..."
              maxlength="2000" show-word-limit></el-input>
          </div>
          <!-- 生活指标 -->
          <div class="life-indicators">
            <div class="indicator-group">
              <div class="form-label">睡眠质量</div>
              <el-select v-model="formData.sleepQuality" placeholder="请选择您的睡眠质量">
                <el-option label="很差" value="1"></el-option>
                <el-option label="较差" value="2"></el-option>
                <el-option label="一般" value="3"></el-option>
                <el-option label="良好" value="4"></el-option>
                <el-option label="优秀" value="5"></el-option>
              </el-select>
            </div>
            <div class="indicator-group">
              <div class="form-label">压力水平</div>
              <el-select v-model="formData.stressLevel" placeholder="请选择您的压力水平">
                <el-option label="很低" value="1"></el-option>
                <el-option label="较低" value="2"></el-option>
                <el-option label="中等" value="3"></el-option>
                <el-option label="较高" value="4"></el-option>
                <el-option label="很高" value="5"></el-option>
              </el-select>
            </div>
          </div>
          <div class="action-buttons">
            <el-button @click="resetForm">重置</el-button>
            <el-button type="primary" @click="submitForm">提交</el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { addEmotionDiary } from '@/api/frontend'
import { reactive } from 'vue'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
const likeImgUrl = new URL('@/assets/images/like.png', import.meta.url).href
// 情绪评分
const emotionStatus = ['绝望崩溃', '消沉抑郁', '焦虑烦躁', '低落不悦', '平静淡然', '轻松惬意', '愉悦舒心', '欢欣满足', '兴奋欣喜', '极致幸福']
//主要情绪
const emotionImgList = [
  {
    name: '开心',
    imgUrl: new URL('@/assets/images/开心.png', import.meta.url).href
  },
  {
    name: '平静',
    imgUrl: new URL('@/assets/images/平静.png', import.meta.url).href
  },
  {
    name: '焦虑',
    imgUrl: new URL('@/assets/images/焦虑.png', import.meta.url).href
  },
  {
    name: '悲伤',
    imgUrl: new URL('@/assets/images/悲伤.png', import.meta.url).href
  },
  {
    name: '幸福',
    imgUrl: new URL('@/assets/images/兴奋.png', import.meta.url).href
  },
  {
    name: '疲惫',
    imgUrl: new URL('@/assets/images/疲惫.png', import.meta.url).href
  },
  {
    name: '惊讶',
    imgUrl: new URL('@/assets/images/惊讶.png', import.meta.url).href
  },
  {
    name: '困惑',
    imgUrl: new URL('@/assets/images/困惑.png', import.meta.url).href
  },
]

const formData = reactive({
  diaryDate: dayjs().format('YYYY-MM-DD'),// 记录日期
  moodScore: null,// 情绪评分（1-10）
  dominantEmotion: '',// 重要情绪
  emotionTriggers: '',// 情绪触发因素
  diaryContent: '',// 今日感想
  sleepQuality: null,// 睡眠质量
  stressLevel: null,// 压力水平
})

const selectEmotion = (emotion) => {
  formData.dominantEmotion = emotion
}
const resetForm = () => {
  formData.diaryDate = dayjs().format('YYYY-MM-DD')
  formData.moodScore = null
  formData.dominantEmotion = ''
  formData.emotionTriggers = ''
  formData.diaryContent = ''
  formData.sleepQuality = null
  formData.stressLevel = null
}
const submitForm = () => {
  if (!formData.moodScore) {
    ElMessage.error('请选择情绪评分')
    return
  }
  addEmotionDiary(formData).then(res => {
    ElMessage.success('提交成功')
    resetForm()
  })
}
</script>
<style lang="scss" scoped>
.emotionDiary-container {
  background: linear-gradient(135deg, #fafbfc 0%, #f7f9fc 50%, #f2f6fa 100%);

  .header-section {
    background: linear-gradient(135deg, #7ED321 0%, #F5A623 100%);
    color: white;
    padding: 48px;

    .header-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  }

  .content {
    margin: 0 auto;
    width: 980px;
    padding: 20px;

    .diary-card {
      margin-bottom: 20px;
      background: white;
      border-radius: 10px;
      padding: 20px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);

      .title {
        margin-bottom: 20px;
        font-size: 25px;
        font-weight: 600;
        color: #374151;
      }

      .section {
        margin-bottom: 20px;

        p {
          font-size: 15px;
          color: #6B7280;
          margin-bottom: 15px;
        }
      }

      .emotion-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;

        .emotion-card {
          padding: 15px;
          border: 2px solid #E5E7EB;
          border-radius: 15px;
          text-align: center;
          cursor: pointer;
          background: #F9FAFB;

          .emotion-name {
            margin-top: 10px;
            padding: 0 75px;
            color: #374151;
          }

          &.selected {
            border-color: #7ED321;
            background: #F0FDF4;
            transform: translateY(-3px);
          }
        }
      }

      .detail-form {
        .form-label {
          margin: 10px 0;
          color: #374151;
        }

        .life-indicators {
          display: flex;
          gap: 20px;

          .indicator-group {
            flex: 1;
          }
        }

        .action-buttons {
          margin-top: 40px
        }
      }
    }
  }
}
</style>
