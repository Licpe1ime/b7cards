const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const database = require('./config/database');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// 中间件配置
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 数据库连接初始化
async function initializeDatabase() {
  try {
    await database.connectMongoDB();
    await database.connectRedis();
    console.log('✅ 数据库连接初始化完成');
  } catch (error) {
    console.error('❌ 数据库连接失败:', error);
    process.exit(1);
  }
}

// 路由配置
app.use('/api/auth', require('./routes/auth'));
app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/users', require('./routes/users'));

// 健康检查接口
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'b7cards-server',
    version: '1.0.0'
  });
});

// Socket.io连接处理
io.on('connection', (socket) => {
  console.log('用户连接:', socket.id);
  
  // 房间相关事件
  socket.on('join_room', (data) => {
    socket.join(data.roomId);
    socket.to(data.roomId).emit('user_joined', { 
      userId: socket.id, 
      nickname: data.nickname 
    });
  });
  
  socket.on('leave_room', (data) => {
    socket.leave(data.roomId);
    socket.to(data.roomId).emit('user_left', { userId: socket.id });
  });
  
  socket.on('disconnect', () => {
    console.log('用户断开连接:', socket.id);
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '服务器内部错误' });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

// 优雅关闭
process.on('SIGINT', async () => {
  console.log('
🛑 收到关闭信号，正在优雅关闭服务器...');
  await database.disconnect();
  server.close(() => {
    console.log('✅ 服务器已关闭');
    process.exit(0);
  });
});

const PORT = process.env.PORT || 3000;

// 启动服务器
async function startServer() {
  try {
    await initializeDatabase();
    
    server.listen(PORT, () => {
      console.log(`🚀 憋7游戏服务器运行在端口 ${PORT}`);
      console.log(`📊 环境: ${process.env.NODE_ENV}`);
      console.log(`🌐 健康检查: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('❌ 服务器启动失败:', error);
    process.exit(1);
  }
}

startServer();