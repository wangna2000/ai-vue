import service from '@/util/request';

// 注册
export function register(data) {
  return service({
    url: '/user/add',
    method: 'post',
    data
  });
}
// 新建会话
export function startChat(data) {
  return service({
    url: '/psychological-chat/session/start',
    method: 'post',
    data
  });
}
// 分页查询 会话
export function getChatSessions(data) {
  return service({
    url: '/psychological-chat/sessions',
    method: 'get',
    params: data
  });
}
// 删除会话
export function deleteChatSession(sessionId) {
  return service({
    url: `/psychological-chat/sessions/${sessionId}`,
    method: 'delete'
  });
}
// 查询会话消息
export function getChatMessages(sessionId) {
  return service({
    url: `/psychological-chat/sessions/${sessionId}/messages`,
    method: 'get',
  });
}
// 查询会话情绪
export function getChatEmotion(sessionId) {
  return service({
    url: `/psychological-chat/session/${sessionId}/emotion`,
    method: 'get',
  });
}

// 创建或更新情绪日记
export function addEmotionDiary(data) {
  return service({
    url: '/emotion-diary',
    method: 'post',
    data
  });
}

// 知识文章列表
export function getKnowledgeList(params) {
  return service({
    url: '/knowledge/article/page',
    method: 'get',
    params
  });
}

// 知识文章详情
export function getKnowledgeDetail(id) {
  return service({
    url: `/knowledge/article/${id}`,
    method: 'get',
  });
}
