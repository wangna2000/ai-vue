<template>
  <div class="consultation-container">
    <div class="sidebar">
      <div class="ai-assistant-info">
        <div class="breathing-circle">
          <el-image :src="robotImgUrl" style="width: 25px; height: 25px;" alt="AI助手" />
        </div>
        <h3 class="assistant-name">QianTu AI助手</h3>
        <div class="online-status">
          <div class="status-dot"></div>
          在线服务中
        </div>
      </div>
      <!-- 会话列表 -->
      <div class="session-history">
        <div class="session-title">会话列表</div>
        <div class="session-list">
          <div class="session-item" v-for="item in chatSessionsList" :key="item.id" @click="handleSelectSession(item)">
            <div class="session-info">
              <div class="session-title">
                <span>{{ item.sessionTitle }}</span>
                <div class="session-meta">
                  <div class="session-time">{{ item.startedAt }}</div>
                </div>
                <div class="session-preview">
                  {{ item.lastMessageContent }}
                </div>
                <div class="session-status">
                  <span>
                    <el-icon>
                      <ChatRound />
                    </el-icon>
                    {{ item.messageCount || 0 }}
                  </span>
                  <span>
                    <el-icon>
                      <Clock />
                    </el-icon>
                    {{ item.durationMinutes || 0 }}分钟
                  </span>
                </div>
              </div>
              <div class="session-actions">
                <el-button text type="danger" @click="handleDeleteChat(item)">
                  <el-icon>
                    <Delete />
                  </el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 情绪花园 -->
      <div class="emotion-garden">
        <div class="emotion-header">
          <div class="emotion-title">
            情绪花园
          </div>
        </div>
        <div class="emotion-info">
          <div class="emotion-name">{{ currentEmotion.primaryEmotion }}</div>
          <div class="emotion-score">{{ currentEmotion.emotionScore }}</div>
        </div>
        <div class="warm-tips">
          <div class="emotion-status-text">
            <span class="status-label">今天感觉</span>
            <span class="status-emotion">{{ currentEmotion.isNegative ? '需要关注' : '很不错' }}</span>
          </div>
          <div class="emotion-intensity">
            <span class="intensity-dots">
              <span class="dot" :class="{ 'active': getEmotionClass(currentEmotion.emotionScore) >= dot }"
                v-for="dot in 3"></span>
            </span>
            <span class="intensity-text">
              {{ getRiskLevelText(currentEmotion.riskLevel) }}
            </span>
          </div>
          <!-- 温暖建议卡片 -->
          <div class="warm-suggestion" v-if="currentEmotion.suggestion.length > 0">
            <div class="suggestion-icon">💝</div>
            <div class="suggestion-content">
              <div class="suggestion-title">给你的小建议</div>
              <div class="suggestion-text">{{ currentEmotion.suggestion }}</div>
            </div>
          </div>
          <!-- 治愈小行动 -->
          <div class="healing-actions" v-if="currentEmotion.improvementSuggestions.length > 0">
            <div class="actions-title">治愈小行动</div>
            <div class="actions-list">
              <div class="action-item" v-for="action in currentEmotion.improvementSuggestions" :key="action">
                <div class="action-icon">✨</div>
                <div class="action-text">{{ action }}</div>
              </div>
            </div>
          </div>
          <!-- 风险提示 -->
          <div class="risk-notice" v-if="currentEmotion.isNegative && currentEmotion.riskLevel > 1">
            <div class="risk-icon">🤗</div>
            <div class="risk-content">
              <div class="risk-title">温馨提示</div>
              <div class="risk-text">{{ currentEmotion.riskDescription }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="chat-main">
      <div class="chat-header">
        <div class="header-left">
          <div class="chat-avatar">
            <el-image :src="likeImgUrl" style="width: 30px; height: 30px;" />
          </div>
          <div class="chat-info">
            <h2>千荼AI助手</h2>
            <p>您的贴心AI心理健康助手</p>
          </div>
        </div>
        <el-button circle @click="handleAddChat" title="新建会话">
          <el-icon>
            <Plus />
          </el-icon>
        </el-button>
      </div>
      <!-- 聊天消息区域 -->
      <div class="chat-messages">
        <!-- 默认欢迎语 -->
        <div class="message-item ai-message" v-if="currentChatMessages.length === 0">
          <div class="message-avatar">
            <el-image :src="robotImgUrl" style="width: 18px; height: 18px;" />
          </div>
          <div class="message-content">
            <div class="message-bubble">
              <p>您好！我是千荼，您的专属AI心理健康助手。很高兴陪伴您，为您提供温暖的心理支持。请告诉我，今天您感觉怎么样？有什么想要和小荼分享的吗？</p>
            </div>
            <div class="message-time">刚刚</div>
          </div>
        </div>
        <!-- 聊天列表 -->
        <div class="message-item" v-for="item in currentChatMessages" :key="item.id"
          :class="item.senderType === 1 ? 'user-message' : 'ai-message'">
          <div class="message-avatar">
            <el-image :src="item.senderType === 1 ? userImgUrl : robotImgUrl" style="width: 18px; height: 18px;" />
          </div>
          <div class="message-content">
            <div class="message-bubble">
              <!-- AI思考中效果 -->
              <div class="typing-indicator" v-if="item.senderType === 2 && isSending && !item.content">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
              </div>
              <!-- AI错误提醒 -->
              <div v-else-if="item.isError" class="error-message">
                <p>{{ item.content }}</p>
              </div>
              <!-- AI消息 -->
              <MarkdownRenderer v-else-if="item.senderType === 2 && !item.isError" :content="item.content"
                :isAiMessage="true" />
              <!-- 用户消息 -->
              <p v-else-if="item.senderType === 1 && item.content" v-html="filterMessage(item.content)"></p>
            </div>
            <div class="message-time">{{ item.senderType === 2 && isSending ? '正在输入中...' : item.createdAt }}</div>
          </div>
        </div>
      </div>
      <!-- 输入框区域 -->
      <div class="chat-input">
        <div class="input-container">
          <el-input v-model="userMessage" @keydown.enter="handleKeyDown" class="messages-input" type="textarea"
            placeholder="请输入您想要分享的内容..." :rows="3" :disabled="isSending" clearable />
          <div class="input-footer">
            <span>按Enter发送，Shift+Enter换行</span>
            <span>{{ userMessage.length }}/500</span>
          </div>
        </div>
        <el-button type="primary" :disabled="!userMessage.trim() || userMessage.length > 500" class="send-btn"
          @click="handleSendMessage">
          <el-icon>
            <Promotion />
          </el-icon>
        </el-button>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ChatRound, Clock, Promotion } from '@element-plus/icons-vue'
import { ref, onMounted } from 'vue'
import { fetchEventSource } from '@microsoft/fetch-event-source'
import { startChat, getChatSessions, deleteChatSession, getChatMessages, getChatEmotion } from '@/api/frontend'
import { ElMessage, ElMessageBox } from 'element-plus'
import MarkdownRenderer from '@/components/MarkdownRenderer.vue'
const robotImgUrl = new URL('@/assets/images/robot-fill.png', import.meta.url).href
const likeImgUrl = new URL('@/assets/images/like.png', import.meta.url).href
const userImgUrl = new URL('@/assets/images/users.png', import.meta.url).href
// 聊天消息记录
const currentChatMessages = ref([])
// 用户输入的消息
const userMessage = ref('')
// 是否正在输入
const isSending = ref(false)
// 当前对话 
const currentChat = ref(null)
// 会话列表
const chatSessionsList = ref([])
// 情绪花园数据
const currentEmotion = ref({
  isNegative: false,
  primaryEmotion: '中性',
  emotionScore: 50,
  riskLevel: 0,
  suggestion: '情绪状态稳定',
  improvementSuggestions: []
})
// 分页查询 会话
const getChatSessionsList = () => {
  getChatSessions({
    pageNum: 1,
    pageSize: 10
  }).then(res => {
    chatSessionsList.value = res?.records || []
  })
}
// 切换左侧消息列表
const handleSelectSession = (item) => {
  // 查询会话消息
  getChatMessages(item.id).then(res => {
    currentChatMessages.value = res || []
  })
  // 会话情绪
  getChatEmotionInfo(item.id)
  // 更新当前对话
  const sessionData = {
    sessionId: 'session_' + item.id,
    sessionTitle: item.sessionTitle,
    status: 'ACTIVE'
  }
  currentChat.value = sessionData
}
// 新建临时会话
const handleAddChat = () => {
  const newChat = {
    sessionId: 'temp_' + Date.now(),
    sessionTitle: '新对话',
    status: 'TEMP'
  }
  currentChat.value = newChat
}
// 发送消息
const handleSendMessage = () => {
  if (!userMessage.value.trim()) return
  if (isSending.value) {
    ElMessage.warning('AI助手正在输入中，请稍后')
    return
  }
  const message = userMessage.value.trim()
  userMessage.value = ''
  // 如果没有会话或者临时会话 创建新会话
  if (!currentChat.value || currentChat.value.status === 'TEMP') {
    startNewSession(message)
  } else {
    // 继续会话
    currentChatMessages.value.push({
      id: Date.now(),
      senderType: 1,
      content: message,
      createAt: new Date().toISOString(),
    })
    // 流式响应
    startStreamingResponse(currentChat.value.sessionId, message)
  }
}
// 创建新会话
const startNewSession = (message) => {
  //创建会话参数 
  const data = {
    initialMessage: message
  }
  // 新对话
  if (currentChat.value.sessionTitle === '新对话') {
    data.sessionTitle = `千荼AI助手 - ${new Date().toLocaleString()}`
  } else {
    // 历史对话
    data.sessionTitle = currentChat.value.sessionTitle
  }
  startChat(data).then(res => {
    const sessionData = {
      sessionId: res.sessionId,
      sessionTitle: data.sessionTitle,
      status: res.status
    }
    // 临时会话 更新为新会话
    if (currentChat?.value?.status === 'TEMP') {
      Object.assign(currentChat.value, sessionData)
    } else {
      currentChat.value = sessionData
    }
    // 更新会话列表
    getChatSessionsList()
    // 初始化用户消息
    currentChatMessages.value.push({
      id: Date.now(),
      senderType: 1,
      content: message,
      createAt: new Date().toISOString(),
    })
    // 开始流式响应
    startStreamingResponse(currentChat.value.sessionId, message)
  })
}
/**
 * 开始流式响应 (处理 AI 打字机效果)
 * @param {string} sessionId - 当前会话的唯一ID
 * @param {string} userMessage - 用户发送的消息内容
 */
const startStreamingResponse = (sessionId, userMessage) => {
  // 1. 防御机制：防止用户在 AI 回复期间连续发送
  if (isSending.value) {
    ElMessage.warning('AI助手正在输入中，请稍后')
    return
  }
  // 锁定发送状态，UI 层面可以据此禁用发送按钮或显示 loading 动画
  isSending.value = true

  // 2. 构造一个空的 AI 消息占位符
  const aiMessage = {
    id: `ai_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    senderType: 2, // 2代表AI
    content: '',   // 初始内容为空，后续通过流式接口不断追加字符
    createAt: new Date().toISOString(),
  }
  // 3. 将空消息推入聊天列表，此时页面会渲染气泡并显示 AI 的思考动画
  currentChatMessages.value.push(aiMessage)

  // 4. 初始化取消控制器，允许中途主动中断 SSE 连接
  const abortController = new AbortController()

  // 5. 发起 SSE (Server-Sent Events) 流式请求
  fetchEventSource('/api/psychological-chat/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Token': localStorage.getItem('token'),
      'Accept': 'text/event-stream', // 告诉后端我要接收流式数据
    },
    body: JSON.stringify({
      sessionId,
      userMessage
    }),
    signal: abortController.signal,

    // 生命周期 1 - 建立连接时
    onopen: (response) => {
      // 校验后端返回的数据格式是否为 SSE 格式
      if (response.headers.get('Content-Type') !== 'text/event-stream') {
        ElMessage.error('服务器返回数据格式错误')
      }
    },

    // 生命周期 2 - 持续接收数据时 (随着后端吐出字，这里会被触发 N 次)
    onmessage: (event) => {
      const raw = event.data.trim()
      if (!raw) return

      const eventData = event.event
      // 获取当前正在追加内容的 AI 消息对象
      const aiMessage = currentChatMessages.value[currentChatMessages.value.length - 1]

      // 接收到后端约定的结束信号
      if (eventData === 'done') {
        isSending.value = false // 正常结束，解除锁定，允许用户发送下一条
        abortController.abort() // 主动断开连接，释放资源
        // 会话情绪
        getChatEmotionInfo(currentChat.value.sessionId)
        return
      }

      // 尝试解析数据块并追加内容
      try {
        const payload = JSON.parse(raw)
        const ok = String(payload.code) === '200'
        // 如果状态正常且有文本内容，执行字符串追加，触发视图响应式更新（打字机效果）
        if (ok && payload?.data?.content) {
          aiMessage.content += payload?.data?.content
        } else if (!ok) {
          handleError(new Error(payload?.message || 'AI回复失败'))
        }
      } catch (error) {
        ElMessage.error('解析服务器数据错误')
      }
    },

    // 生命周期 3 - 连接发生错误时
    onerror: (error) => {
      handleError(error || 'AI回复失败')
      throw error
    },

    // 生命周期 4 - 连接关闭时 (无论成功失败都会走到这里)
    onclose: () => {
      // 确保在连接意外关闭时，也能解除锁定
      if (isSending.value) {
        isSending.value = false
      }
      // 会话情绪
      getChatEmotionInfo(currentChat.value.sessionId)
    }
  })
}
const handleError = (error) => {
  //当前AI会话信息
  const aiMessage = currentChatMessages.value[currentChatMessages.value.length - 1]
  if (aiMessage) {
    aiMessage.content = 'AI回复失败，请重试'
  }
  isSending.value = false
  ElMessage.error(error)

}
// 处理键盘事件
const handleKeyDown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
  }
}
// 删除会话
const handleDeleteChat = (id) => {
  ElMessageBox.confirm('确定删除该会话吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 调用删除会话接口
    deleteChatSession(id).then(res => {
      ElMessage.success('删除成功')
      // 刷新会话列表
      getChatSessionsList()
    })
  })
}
onMounted(() => {
  // 初始化会话列表
  getChatSessionsList()
  // 初始化会话信息
  handleAddChat()
})
// 查询会话情绪
const getChatEmotionInfo = (sessionId) => {
  const id = sessionId.toString().startsWith('session_') ? sessionId : `session_${sessionId}`
  getChatEmotion(id).then(res => {
    currentEmotion.value = res
    console.log(currentEmotion)
  })
}
// 过滤消息中的换行符
const filterMessage = (content) => {
  return content.replace(/\n/g, '<br>')
}
// 根据情绪分数判断情绪状态
const getEmotionClass = (score) => {
  if (score > 61) {
    return 3
  } else if (score > 31) {
    return 2
  }
  return 1
}
const getRiskLevelText = (level) => {
  switch (level) {
    case 0:
      return '正常'
    case 1:
      return '关注'
    case 2:
      return '预警'
    case 3:
      return '危机'
    default:
      return '未知风险'
  }
}
</script>
<style lang="scss" scoped>
.consultation-container {
  margin: 0 auto;
  width: 1200px;
  display: flex;
  gap: 20px;
  padding: 20px;

  .sidebar {
    width: 320px;

    .ai-assistant-info {
      margin-bottom: 20px;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 252, 248, 0.95) 100%);
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 8px 32px rgba(251, 146, 60, 0.06), 0 2px 8px rgba(0, 0, 0, 0.04);
      border: 1px solid rgba(251, 146, 60, 0.08);
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;

      .breathing-circle {
        width: 60px;
        height: 60px;
        background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 12px;
        animation: breathing 4s ease-in-out infinite;
        box-shadow: 0 6px 24px rgba(251, 146, 60, 0.25);
        position: relative;
      }

      .assistant-name {
        font-size: 16px;
        font-weight: 700;
        background: linear-gradient(135deg, #fb923c, #f59e0b);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        text-align: center;
        background-clip: text;
        margin: 0 0 12px;
      }

      .online-status {
        display: flex;
        align-items: center;
        justify-content: center;
        color: #059669;
        font-size: 12px;
        font-weight: 600;

        .status-dot {
          width: 8px;
          height: 8px;
          background: #059669;
          border-radius: 50%;
          margin-right: 8px;
          animation: pulse 2s infinite;
          box-shadow: 0 0 8px rgba(5, 150, 105, 0.4);
        }
      }
    }

    .session-history {
      background: white;
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
      margin-bottom: 20px;
      min-height: 250px;
      display: flex;
      flex-direction: column;

      .section-title {
        font-size: 16px;
        font-weight: 600;
        color: #333;
        margin: 0 0 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;

      }

      .session-list {
        overflow-y: auto;
        max-height: 200px;
        scrollbar-width: thin;
        scrollbar-color: rgba(64, 150, 255, 0.3) transparent;

        .session-item {
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px;
          margin-bottom: 8px;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 2px solid transparent;

          &:hover {
            background: #f8f9ff;
            border-color: #e6f0ff;
          }

          &.active {
            background: #e6f0ff;
            border-color: #4096ff;
          }

          .session-info {
            flex: 1;

            .session-title {
              font-weight: 500;
              font-size: 14px;
              color: #333;
              margin-bottom: 4px;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;

              .session-meta {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 6px;

                .session-time {
                  font-size: 12px;
                  color: #999;
                }
              }

              .session-preview {
                width: 200px;
                font-size: 12px;
                color: #666;
                margin-bottom: 6px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }

              .session-status {
                display: flex;
                align-items: center;
                gap: 12px;

                span {
                  font-size: 12px;
                  color: #999;
                  display: flex;
                  align-items: center;
                  gap: 4px;
                }
              }
            }

            .session-actions {
              position: absolute;
              top: 10px;
              right: 12px;
            }
          }
        }

        .no-sessions-text {
          text-align: center;
          font-size: 14px;
          color: #999;
        }
      }
    }

    .emotion-garden {
      background: linear-gradient(135deg, #fef9e7 0%, #fcf4e6 50%, #f6f0e8 100%);
      border-radius: 20px;
      padding: 16px;
      margin-bottom: 20px;
      box-shadow: 0 8px 32px rgba(252, 244, 230, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.2);
      position: relative;
      overflow: hidden;
      min-height: 300px;

      .garden-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 20px;
        position: relative;
        z-index: 2;

        .garden-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 600;
          color: #8b4513;
        }
      }

      .emotion-info {
        margin: 0 auto;
        width: 80px;
        height: 80px;
        border-radius: 50%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 10;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
        border: 2px solid rgba(255, 255, 255, 0.8);
        background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%);
        color: #fff;

        .emotion-name {
          font-size: 15px;
          font-weight: 600;
          line-height: 1;
          margin-bottom: 2px;
        }

        .emotion-score {
          font-size: 14px;
          font-weight: 700;
          opacity: 0.9;
        }
      }

      .warm-tips {
        text-align: center;
        margin-bottom: 16px;

        .emotion-status-text {
          margin-bottom: 12px;

          .status-label {
            font-size: 14px;
            color: #8b7355;
            margin-right: 8px;
          }

          .status-emotion {
            font-size: 16px;
            font-weight: 600;
            padding: 4px 12px;
            border-radius: 16px;
            display: inline-block;
          }
        }

        .emotion-intensity {
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;

          .intensity-dots {
            display: flex;
            gap: 4px;

            .dot {
              width: 8px;
              height: 8px;
              border-radius: 50%;
              background: #e0e0e0;
              transition: all 0.3s ease;

              &.active {
                background: linear-gradient(135deg, #ff9a9e, #fecfef);
                transform: scale(1.2);
                box-shadow: 0 2px 8px rgba(255, 154, 158, 0.4);
              }
            }
          }

          .intensity-text {
            font-size: 12px;
            color: #8b7355;
            font-weight: 500;
          }
        }

        .warm-suggestion {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.8));
          border-radius: 16px;
          padding: 12px;
          margin-bottom: 16px;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          border: 1px solid rgba(255, 255, 255, 0.6);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);

          .suggestion-icon {
            font-size: 20px;
            flex-shrink: 0;
            margin-top: 2px;
          }

          .suggestion-content {
            text-align: left;
            flex: 1;

            .suggestion-title {
              font-size: 14px;
              font-weight: 600;
              color: #8b7355;
              margin-bottom: 6px;
            }

            .suggestion-text {
              font-size: 13px;
              color: #6b5b47;
              line-height: 1.5;
            }
          }
        }

        .healing-actions {
          margin-bottom: 16px;

          .actions-title {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            font-size: 14px;
            font-weight: 600;
            color: #8b7355;
            margin-bottom: 16px;
          }

          .actions-list {
            display: flex;
            flex-direction: column;
            gap: 10px;

            .action-item {
              background: linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.7));
              border-radius: 12px;
              padding: 12px;
              display: flex;
              align-items: center;
              gap: 10px;
              border: 1px solid rgba(255, 255, 255, 0.5);
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
              text-align: left;

              .action-icon {
                font-size: 14px;
                color: #ffd700;
                flex-shrink: 0;
              }

              .action-text {
                font-size: 12px;
                color: #6b5b47;
                line-height: 1.4;
                flex: 1;
              }
            }
          }
        }

        .risk-notice {
          background: linear-gradient(135deg, #fff9e6, #ffeaa7);
          border-radius: 16px;
          padding: 16px;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          border: 1px solid rgba(255, 234, 167, 0.6);
          box-shadow: 0 6px 20px rgba(255, 234, 167, 0.3);

          .notice-icon {
            font-size: 20px;
            flex-shrink: 0;
            margin-top: 2px;
          }

          .notice-content {
            flex: 1;

            .notice-title {
              font-size: 14px;
              font-weight: 600;
              color: #d4840f;
              margin-bottom: 6px;
            }

            .notice-text {
              font-size: 13px;
              color: #b8740c;
              line-height: 1.5;
            }
          }
        }
      }
    }
  }

  .chat-main {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 252, 250, 0.98) 100%);
    border-radius: 20px;
    box-shadow: 0 12px 40px rgba(251, 146, 60, 0.08), 0 4px 16px rgba(0, 0, 0, 0.04);
    border: 1px solid rgba(251, 146, 60, 0.1);
    backdrop-filter: blur(10px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    flex: 1;

    .chat-header {
      background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
      color: white;
      padding: 20px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
      flex-shrink: 0;

      .header-left {
        display: flex;
        align-items: center;

        .chat-avatar {
          width: 48px;
          height: 48px;
          background: rgba(255, 255, 255, 0.25);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          position: relative;
          z-index: 1;
        }

        .chat-info {
          h2 {
            font-size: 20px;
            font-weight: 700;
            margin-bottom: 4px;
          }

          p {
            font-size: 14px;
          }
        }
      }
    }

    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.02) 0%, rgba(255, 252, 248, 0.05) 100%);
      min-height: 0;
      max-height: calc(100vh - 436px);
      scrollbar-width: thin;
      scrollbar-color: rgba(251, 146, 60, 0.3) transparent;

      .message-item {
        display: flex;
        align-items: flex-start;
        gap: 12px;

        .message-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          color: white;
          flex-shrink: 0;
        }

        &.ai-message {
          .message-avatar {
            background: linear-gradient(135deg, #fb923c, #f59e0b);
            box-shadow: 0 4px 12px rgba(251, 146, 60, 0.3);
          }
        }

        &.user-message {
          .message-avatar {
            background: linear-gradient(135deg, #6b7280, #4b5563);
            box-shadow: 0 4px 12px rgba(107, 114, 128, 0.3);
          }
        }

        .message-content {
          max-width: 70%;

          .message-bubble {
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 252, 248, 0.95) 100%);
            border-radius: 16px;
            padding: 12px 16px;
            position: relative;
            animation: fadeInUp 0.4s ease-out;
            border: 1px solid rgba(251, 146, 60, 0.1);
            box-shadow: 0 4px 16px rgba(251, 146, 60, 0.05);

            .typing-indicator {
              display: flex;
              gap: 4px;
              padding: 8px 0;

              .typing-dot {
                width: 8px;
                height: 8px;
                background: #ccc;
                border-radius: 50%;
                animation: typing 1.5s ease-in-out infinite;

                &:nth-child(2) {
                  animation-delay: 0.2s;
                }

                &:nth-child(3) {
                  animation-delay: 0.4s;
                }
              }
            }

            /* 错误消息样式 */
            .error-message {
              background: linear-gradient(135deg, #FEF2F2 0%, #FECACA 100%);
              border: 1px solid #F87171;
              border-radius: 12px;
              padding: 12px 16px;
              color: #991B1B;
              font-weight: 500;
              display: flex;
              align-items: center;
              gap: 8px;
            }
          }

          .message-time {
            font-size: 12px;
            color: #999;
            margin-top: 4px;
          }
        }
      }
    }

    .chat-input {
      border-top: 1px solid rgba(251, 146, 60, 0.1);
      padding: 20px 24px;
      display: flex;
      gap: 12px;
      align-items: flex-end;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 252, 248, 0.7) 100%);
      backdrop-filter: blur(10px);
      flex-shrink: 0;

      .input-container {
        flex: 1;
      }

      .input-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
        color: #78716c;
        font-weight: 500;
      }

      .send-btn {
        height: 60px;
        width: 60px;
        border-radius: 16px;
        background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%) !important;
        border: none !important;
        box-shadow: 0 6px 20px rgba(251, 146, 60, 0.25);
        transition: all 0.3s ease;
      }

    }

  }
}
</style>
