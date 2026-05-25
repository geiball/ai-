import express from 'express'
import travelRouter from './routes/travel.js'
import cors from 'cors'
import 'dotenv/config'
const app = express()
// 允许跨域
app.use(cors())
// 解析json请求体
app.use(express.json())
// 解析urlencoded请求体
app.use(express.urlencoded({ extended: true }))
// 路由
app.use('/api/travel', travelRouter)

const port = process.env.PORT || 3200
//让express解析json请求体
app.use(express.json())
//让express解析urlencoded请求体
app.use(express.urlencoded({ extended: true }))
app.post('/api/heartbeat', (req, res) => {
  res.json({ message: 'ok' })
  console.log(req.body)
})
// 路由
app.use('/api/travel', travelRouter)

app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`)
})