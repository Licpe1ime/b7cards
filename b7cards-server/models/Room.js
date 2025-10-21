const database = require('../config/database');

class Room {
  constructor(roomData) {
    this.roomCode = roomData.roomCode;
    this.creatorId = roomData.creatorId;
    this.players = roomData.players || [];
    this.status = roomData.status || 'waiting';
    this.maxPlayers = roomData.maxPlayers || 4;
    this.createdAt = roomData.createdAt || new Date();
    this.startedAt = roomData.startedAt;
    this.finishedAt = roomData.finishedAt;
  }

  // 创建房间
  static async create(roomData) {
    try {
      const db = database.getMongoDB();
      const roomsCollection = db.collection('rooms');
      
      const room = new Room(roomData);
      await roomsCollection.insertOne(room);
      
      return room;
    } catch (error) {
      console.error('创建房间错误:', error);
      throw error;
    }
  }

  // 根据房间号查找房间
  static async findByCode(roomCode) {
    try {
      const db = database.getMongoDB();
      const roomsCollection = db.collection('rooms');
      
      const roomData = await roomsCollection.findOne({ roomCode });
      return roomData ? new Room(roomData) : null;
    } catch (error) {
      console.error('查找房间错误:', error);
      throw error;
    }
  }

  // 更新房间状态
  async updateStatus(newStatus) {
    try {
      const db = database.getMongoDB();
      const roomsCollection = db.collection('rooms');
      
      this.status = newStatus;
      
      if (newStatus === 'playing') {
        this.startedAt = new Date();
      } else if (newStatus === 'finished') {
        this.finishedAt = new Date();
      }
      
      await roomsCollection.updateOne(
        { roomCode: this.roomCode },
        {
          $set: {
            status: this.status,
            startedAt: this.startedAt,
            finishedAt: this.finishedAt
          }
        }
      );
      
      return this;
    } catch (error) {
      console.error('更新房间状态错误:', error);
      throw error;
    }
  }

  // 添加玩家到房间
  async addPlayer(playerData) {
    try {
      const db = database.getMongoDB();
      const roomsCollection = db.collection('rooms');
      
      // 检查玩家是否已在房间中
      const existingPlayer = this.players.find(p => p.userId === playerData.userId);
      if (existingPlayer) {
        return this;
      }
      
      // 检查房间是否已满
      if (this.players.length >= this.maxPlayers) {
        throw new Error('房间已满');
      }
      
      this.players.push({
        ...playerData,
        position: this.players.length,
        ready: false
      });
      
      await roomsCollection.updateOne(
        { roomCode: this.roomCode },
        { $set: { players: this.players } }
      );
      
      return this;
    } catch (error) {
      console.error('添加玩家错误:', error);
      throw error;
    }
  }

  // 移除玩家
  async removePlayer(userId) {
    try {
      const db = database.getMongoDB();
      const roomsCollection = db.collection('rooms');
      
      this.players = this.players.filter(p => p.userId !== userId);
      
      // 重新分配位置
      this.players.forEach((player, index) => {
        player.position = index;
      });
      
      await roomsCollection.updateOne(
        { roomCode: this.roomCode },
        { $set: { players: this.players } }
      );
      
      return this;
    } catch (error) {
      console.error('移除玩家错误:', error);
      throw error;
    }
  }

  // 获取等待中的房间列表
  static async getWaitingRooms() {
    try {
      const db = database.getMongoDB();
      const roomsCollection = db.collection('rooms');
      
      const rooms = await roomsCollection
        .find({ status: 'waiting' })
        .sort({ createdAt: -1 })
        .toArray();
      
      return rooms.map(roomData => new Room(roomData));
    } catch (error) {
      console.error('获取等待房间错误:', error);
      throw error;
    }
  }
}

module.exports = Room;