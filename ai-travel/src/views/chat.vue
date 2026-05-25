<template>
  <div class="page-container chat-page">
    <div class="page-header">
      <van-nav-bar fixed title="AI旅游  助手" left-text="返回" left-arrow @click-left="router.back()"  />
    </div>
    <div class="chat-container" ref="chatContainer">
      <div v-if="messages.length === 0" class="chat-empty">
        <van-empty description="开始跟ai助手对话吧" />
        <div class="quick-questions">
          <div class="quick-title">常见问题</div>
          <van-tag v-for="question in quickQuestions"
          :key="question" size="large" mark class="quick-tag">{{ question }}</van-tag>
        </div>
      </div>
      <div v-else class="messages-list">
        <ChatBubble v-for="message in messages" :key="message.id" :message="message" />
        <div class="streaming-indicator" v-if="isStreaming">
          <van-loading type="spinner" size="20px" color="#007AFF" />
          <span>正在处理中...</span>
        </div>
      </div>
    </div>
    <div class="chat-input-area" style="height: 40px;">
      <van-field v-model="inputMessage" placeholder="请输入您的问题"
      :disabled="isStreaming" @keyup.enter="sendMessage">
        <template #button>
          <van-button type="primary" round size="small"
          :disabled="isStreaming"
           @click="sendMessage">发送</van-button>
        </template>
      </van-field>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { fetchstream } from '../utils/request'
import { showToast } from 'vant'
import ChatBubble from '../components/ChatBubble.vue'
// 滚动到最底部
const chatContainer = ref(null)
// 滚动到最底部
const scrollToBottom = () => {
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}
const router = useRouter()
//会话数据
const messages = ref([])
//常见问题
const quickQuestions = ref([
    '北京有哪些必去的景点？',
  '上海美食推荐',
  '成都三日游攻略',
  '如何选择旅行保险？'
])
//输入框内容
const inputMessage = ref('')
//是否处理中
const isStreaming = ref(false)
//发送消息
const sendMessage = () => {
  if (inputMessage.value.trim() === '' || isStreaming.value) {
    return
  }
  addUserMessage(inputMessage.value)
  fetchAIResponse()
  inputMessage.value = ''
}
//封装请求函数
const fetchAIResponse = () => {
  isStreaming.value = true
  messages.value.push({
    id: Date.now()+1,
    role: 'ai',
    content: '',
    timestamp: new Date().toISOString()
  })
  //记录ai助手的回复
  let fullResponse = ''
  fetchstream('chat', {message: inputMessage.value}, (chunk) => {
    fullResponse += chunk
    messages.value[messages.value.length-1].content = fullResponse
    scrollToBottom()
  }, () => {
    isStreaming.value = false
    scrollToBottom()
  }, (errMsg) => {
    isStreaming.value = false
    messages.value[messages.value.length-1].content = `抱歉,ai发生错误: ${errMsg}`
    showToast(`抱歉,ai发生错误,请重试`)
    scrollToBottom()
  })
}
//用户发送消息
const addUserMessage = (content) => {
  messages.value.push({
    id: Date.now(),
    role: 'user',
    content,
    timestamp: new Date().toISOString()
  })
}
//用户发送消息
</script>
<style scoped>
.page-header {
  height: 46px;
}
.chat-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding-bottom: 50px;
}

.chat-container {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  padding-bottom: 60px;
}

.chat-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.quick-questions {
  margin-top: 32px;
  text-align: center;
}

.quick-title {
  font-size: 14px;
  color: #999;
  margin-bottom: 16px;
}

.quick-tag {
  margin: 8px;
  cursor: pointer;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.streaming-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  color: #999;
  font-size: 14px;
}

.chat-input-area {
  position: fixed;
  bottom: 50px;
  left: 0;
  right: 0;
  background: #fff;
  padding: 8px 16px;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
  max-width: 750px;
  margin: 0 auto;
}

.chat-input-area :deep(.van-field) {
  background: #f7f8fa;
  border-radius: 20px;
  padding: 8px 16px;
}
</style>
