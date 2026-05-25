<template>
  <div class="page-container">
    <div class="page-header">
      <van-nav-bar title="智能旅游助手" />
    </div>
    <div class="page-content">
      <van-notice-bar
        left-icon="info-o"
        text="基于AI的智能景点介绍与行程规划系统"
        style="margin-bottom: 12px;"
      />
      <!-- 规划行程表单 -->
      <div class="card serch-card">
        <div class="section-title">规划你的行程</div>
        <van-field
          @click="showCityPicker = true"
          style="background-color: #f7f8fa; border-radius: 8px;margin-bottom: 12px;"
          v-model="formData.city"
          label="目的地"
          placeholder="请选择城市"
          is-link
          readonly
        />
        <van-field
          :border="false"
          style="background-color: #f7f8fa; border-radius: 8px;margin-bottom: 12px;"
          v-model="formData.budget"
          type="digit"
          label="预算(元)"
          placeholder="请输入预算"
        />
        <van-field
          :border="false"
          style="background-color: #f7f8fa; border-radius: 8px;margin-bottom: 12px;"
          v-model="formData.days"
          type="digit"
          label="天数"
          placeholder="请输入天数"
        />
      </div>
      <van-button type="primary" round size="large" :loading="isloading" @click="handleSubmit">规划行程</van-button>
      <!-- 快捷入口 -->
      <div class="card quick-actions">
        <div class="section-title">快捷入口</div>
        <van-grid :column-num="2" :gutter="12">
          <van-grid-item icon="chat-o" text="AI对话" @click="goPage('chat')" />
          <van-grid-item icon="user-o" text="我的" @click="goPage('profile')" />
        </van-grid>
      </div>
      <!-- 热门目的地 -->
      <div class="card popular-destination">
        <div class="section-title">热门目的地</div>
        <van-grid :column-num="4" :gutter="8">
          <van-grid-item @click="selectCity(item)" v-for="(item, index) in popularCities" :key="index">
            <div class="city-tag" :class="{ active: item === formData.city }">{{ item }}</div>
          </van-grid-item>
        </van-grid>
      </div>
      <!-- 城市选择弹窗 -->
      <van-popup v-model:show="showCityPicker" round position="bottom">
        <van-picker
          title="请选择城市"
          :columns="cityColumns"
          @cancel="showCityPicker = false"
          @confirm="handleConfirm"
        />
      </van-popup>
      <!-- Toast 组件 -->
       <!--用showtoast不行，只能自己添加组件-->>
      <van-toast v-model:show="showToastVisible" :message="toastMessage" />
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
// 快捷入口点击事件
// 快捷跳转路由
import { useRouter } from 'vue-router'
const router = useRouter()

const goPage = (page) => {
  router.push({ name: page })
}

const formData = reactive({
  city: '',
  budget: '',
  days: null
})

// 城市数据
const allCities = [
  '北京', '上海', '广州', '深圳', '成都', '杭州', '西安', '重庆',
  '南京', '武汉', '苏州', '长沙', '天津', '郑州', '济南', '青岛',
  '大连', '沈阳', '哈尔滨', '长春', '福州', '厦门', '南昌', '合肥',
  '昆明', '贵阳', '南宁', '桂林', '海口', '三亚', '丽江', '大理',
  '西安', '兰州', '乌鲁木齐', '拉萨', '呼和浩特', '太原', '石家庄'
]

const popularCities = allCities.slice(0, 8)

const selectCity = (item) => {
  formData.city = item
}

// 加载状态
const isloading = ref(false)

// Toast 相关状态
//用showtoast不行，只能自己添加组件
const showToastVisible = ref(false)
const toastMessage = ref('')

// 自定义 showToast 函数\用showtoast不行，只能自己添加组件
const showToast = (message) => {
  toastMessage.value = message
  showToastVisible.value = true
  setTimeout(() => {
    showToastVisible.value = false
  }, 2000)
}

// 提交表单
const handleSubmit = async () => {
  if (!formData.city) {
    showToast('请选择目的地')
    return
  }
  if (!formData.budget || formData.budget <= 100) {
    showToast('请输入大于100元的预算(元)。')
    return
  }
  if (!formData.days || formData.days <= 1 || formData.days > 30) {
    showToast('请输入大于1天小于等于30天的天数。')
    return
  }

  router.push({
    path:'/detail',
    query: {
      city: formData.city,
      budget:formData.budget,
      days:formData.days
    }
  })
}

const cityColumns = allCities.map(item => ({ text: item, value: item.toLowerCase() }))
const showCityPicker = ref(false)

const handleConfirm = ({ selectedOptions }) => {
  formData.city = selectedOptions[0].text
  showCityPicker.value = false
}
</script>

<style scoped>
  .serch-card {
    margin-top: 12px;
  }
  .city-tag {
    padding: 8px 12px;
    border-radius: 16px;
    background: #f7f8fa;
    color: #333;
    font-size: 14px;
    transition: all 0.3s;
  }
  .active {
    background: #e7f5ff;
    color: #007aff;
  }
</style>
