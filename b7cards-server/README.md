# 憋7游戏后端服务器

基于Node.js + Express + Socket.io的实时卡牌游戏后端服务器。

## 功能特性

- ✅ 微信小程序登录授权
- ✅ 实时房间管理（创建/加入/离开）
- ✅ 憋7游戏核心逻辑
- ✅ WebSocket实时通信
- ✅ MongoDB数据存储
- ✅ Redis缓存和状态管理
- ✅ JWT身份认证

## 技术栈

- **运行时**: Node.js
- **Web框架**: Express.js
- **实时通信**: Socket.io
- **数据库**: MongoDB
- **缓存**: Redis
- **认证**: JWT

## 项目结构

```
b7cards-server/
├── app.js                 # 应用入口
├── config/               # 配置文件
│   └── database.js       # 数据库连接配置
├── routes/               # HTTP路由
│   ├── auth.js          # 认证路由
│   ├── rooms.js         # 房间管理路由
│   └── users.js         # 用户管理路由
├── models/               # 数据模型
│   ├── User.js          # 用户模型
│   └── Room.js          # 房间模型
├── middleware/           # 中间件
│   └── auth.js          # 认证中间件
├── utils/               # 工具类
│   ├── cards.js         # 卡牌游戏逻辑
│   ├── gameEngine.js    # 游戏引擎
│   └── logger.js        # 日志工具
└── .env                 # 环境变量
```

## 快速开始

### 环境要求

- Node.js 16+
- MongoDB 4.4+
- Redis 6+

### 安装依赖

```bash
npm install
```

### 环境配置

复制 `.env.example` 为 `.env` 并配置：

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/b7cards
REDIS_URL=redis://localhost:6379
WECHAT_APPID=your_wechat_appid
WECHAT_SECRET=your_wechat_secret
JWT_SECRET=your_jwt_secret
```

### 启动服务

```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

## API接口文档

### 认证接口

**POST /api/auth/login**
- 微信登录
- 请求体: `{ code: "微信授权码" }`
- 响应: `{ user: {...}, token: "jwt_token" }`

**GET /api/auth/profile**
- 获取用户信息
- Header: `Authorization: Bearer {token}`
- 响应: `{ user: {...} }`

### 房间接口

**POST /api/rooms**
- 创建房间
- 请求体: `{ creatorId: "用户ID", maxPlayers: 4 }`
- 响应: `{ room: {...} }`

**GET /api/rooms/:code**
- 加入房间
- 参数: `userId, nickname`
- 响应: `{ room: {...} }`

**GET /api/rooms**
- 获取房间列表
- 响应: `{ rooms: [...] }`

### 用户接口

**GET /api/users/:userId**
- 获取用户信息
- 响应: `{ user: {...} }`

**POST /api/users/:userId/stats**
- 更新游戏统计
- 请求体: `{ win: true, totalGames: 1 }`
- 响应: `{ stats: {...} }`

**GET /api/users/leaderboard/top**
- 获取排行榜
- 参数: `limit=10`
- 响应: `{ leaderboard: [...] }`

## WebSocket事件

### 客户端事件

- `join_room` - 加入房间
- `leave_room` - 离开房间
- `ready` - 准备状态
- `play_cards` - 出牌
- `skip_turn` - 跳过回合

### 服务端事件

- `user_joined` - 用户加入房间
- `user_left` - 用户离开房间
- `game_started` - 游戏开始
- `game_state_update` - 游戏状态更新
- `game_finished` - 游戏结束

## 游戏规则

### 基本规则
1. 4人游戏，使用一副扑克牌
2. 首轮必须出黑桃7
3. 必须跟同花色或出7
4. 无牌可出时跳过回合
5. 最先出完所有牌者获胜

### 计分规则
- 获胜者：获得其他玩家剩余牌的点数总和
- 失败者：扣除自己剩余牌的点数

## 部署说明

### 开发环境
```bash
npm run dev
```

### 生产环境
```bash
npm start
```

### Docker部署
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 性能监控

- 健康检查: `GET /health`
- 日志级别: 根据 `NODE_ENV` 自动调整
- 错误处理: 统一的错误响应格式

## 开发指南

### 代码规范
- 使用ESLint + Prettier
- 遵循JavaScript Standard Style
- 提交前运行测试

### 测试
```bash
npm test
```

### 数据库迁移
```bash
# 创建索引
npm run db:migrate
```

## 许可证

MIT License

## 联系方式

- 项目主页: [GitHub Repository]
- 问题反馈: [Issues]
- 开发团队: b7cards-team