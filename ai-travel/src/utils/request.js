import axios from 'axios'

const request = axios.create({
  baseURL: 'http://127.0.0.1:3200/api/travel',
  timeout: 50000,
  headers: {
    'Content-Type': 'application/json'
  }
})
// 请求拦截器
request.interceptors.request.use(
  config => {
    return config
  },
  error => {
    return Promise.reject(error)
  }
)
// 响应拦截器
request.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    return Promise.reject(error)
  }
)

export function post(url, data) {
  return request.post(url, data)
}

export function get(url, params) {
  return request.get(url, { params })
}

//处理流式接口
export async function fetchstream(url, data, onChunk, onComplete, onError) {
  const controller = new AbortController()
  try {
    const response = await fetch(`http://127.0.0.1:3200/api/travel/${url}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data),
      signal: controller.signal
    })
    //获取响应体的可读流的读取器
    const reader = await response.body.getReader()
    //将二进制数据解码为字符串
    const decoder = new TextDecoder()
    while (true) {
      const { done, value } = await reader.read()
      if (done) {
        break
      }
      const chunk = decoder.decode(value, { stream: true })
      console.log('收到原始数据:', chunk)  // 调试：查看原始chunk
      const lines = chunk.split('\n').filter(line => line.trim())
      lines.forEach(line => {
        console.log('解析行:', line)  // 调试：查看每一行
        try {
          if (line.startsWith('data:')) {
            const JsonData = JSON.parse(line.substring(6))
            console.log('解析结果:', JsonData)  // 调试：查看解析后的JSON
            if (JsonData.type === 'message') {
              onChunk(JsonData.content)
            }
            else if (JsonData.done) {
              onComplete(JsonData.data)
            }
            else if (JsonData.error) {
              onError(JsonData.error)
            }
            else {
              // 如果后端直接返回内容而不是type:chunk格式
              if (JsonData.content) {
                onChunk(JsonData.content)
              } else if (typeof JsonData === 'string') {
                onChunk(JsonData)
              }
            }
          }
        }
        catch (error) {
          console.error('解析错误:', error)  // 调试：查看解析错误
          onError('解析流数据失败')
        }
      })
    }
    return controller.abort()
  }
  catch (error) {
    onError(error.message)
  }
}