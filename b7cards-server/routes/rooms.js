const express = require('express');
const router = express.Router();

// 房间列表
const rooms = new Map();

// 创建房间
router.post('/', async (req, res) => {
  try {
    const { creatorId, maxPlayers = 4 } = req.body;
    
    if (!creatorId) {
      return res.status(400).json({ error: '缺少创建者ID' });
    }
    
    // 生成6位房间号
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const room = {
      roomCode,
      creatorId,
      players: [{
        userId: creatorId,
        nickname: '创建者',
        ready: true,
        position: 0
      }],
      status: 'waiting',
      maxPlayers,
      createdAt: new Date()
    };
    
    rooms.set(roomCode, room);
    
    res.json({
      success: true,
      room: room,
      message: '房间创建成功'
    });
  } catch (error) {
    console.error('创建房间错误:', error);
    res.status(500).json({ error: '创建房间失败' });
  }
});

// 加入房间
router.get('/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const { userId, nickname } = req.query;
    
    if (!rooms.has(code)) {
      return res.status(404).json({ error: '房间不存在' });
    }
    
    const room = rooms.get(code);
    
    if (room.players.length >= room.maxPlayers) {
      return res.status(400).json({ error: '房间已满' });
    }
    
    // 检查用户是否已在房间中
    const existingPlayer = room.players.find(p => p.userId === userId);
    if (existingPlayer) {
      return res.json({
        success: true,
        room: room,
        message: '用户已在房间中'
      });
    }
    
    // 添加新玩家
    const newPlayer = {
      userId,
      nickname: nickname || '玩家' + (room.players.length + 1),
      ready: false,
      position: room.players.length
    };
    
    room.players.push(newPlayer);
    
    res.json({
      success: true,
      room: room,
      message: '加入房间成功'
    });
  } catch (error) {
    console.error('加入房间错误:', error);
    res.status(500).json({ error: '加入房间失败' });
  }
});

// 获取房间列表
router.get('/', async (req, res) => {
  try {
    const roomList = Array.from(rooms.values())
      .filter(room => room.status === 'waiting')
      .map(room => ({
        roomCode: room.roomCode,
        creatorId: room.creatorId,
        playerCount: room.players.length,
        maxPlayers: room.maxPlayers,
        status: room.status,
        createdAt: room.createdAt
      }));
    
    res.json({
      success: true,
      rooms: roomList,
      total: roomList.length
    });
  } catch (error) {
    console.error('获取房间列表错误:', error);
    res.status(500).json({ error: '获取房间列表失败' });
  }
});

module.exports = router;