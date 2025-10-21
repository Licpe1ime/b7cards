const database = require('../config/database');

class User {
  constructor(userData) {
    this.openid = userData.openid;
    this.nickname = userData.nickname;
    this.avatar = userData.avatar;
    this.createdAt = userData.createdAt || new Date();
    this.totalGames = userData.totalGames || 0;
    this.winGames = userData.winGames || 0;
    this.winRate = userData.winRate || 0;
    this.lastLogin = userData.lastLogin || new Date();
  }

  // 创建或更新用户
  static async createOrUpdate(userData) {
    try {
      const db = database.getMongoDB();
      const usersCollection = db.collection('users');
      
      const result = await usersCollection.findOneAndUpdate(
        { openid: userData.openid },
        {
          $set: {
            nickname: userData.nickname,
            avatar: userData.avatar,
            lastLogin: new Date()
          },
          $setOnInsert: {
            createdAt: new Date(),
            totalGames: 0,
            winGames: 0,
            winRate: 0
          }
        },
        {
          upsert: true,
          returnDocument: 'after'
        }
      );
      
      return new User(result.value);
    } catch (error) {
      console.error('创建/更新用户错误:', error);
      throw error;
    }
  }

  // 根据openid查找用户
  static async findByOpenid(openid) {
    try {
      const db = database.getMongoDB();
      const usersCollection = db.collection('users');
      
      const userData = await usersCollection.findOne({ openid });
      return userData ? new User(userData) : null;
    } catch (error) {
      console.error('查找用户错误:', error);
      throw error;
    }
  }

  // 更新游戏统计
  async updateGameStats(win) {
    try {
      const db = database.getMongoDB();
      const usersCollection = db.collection('users');
      
      this.totalGames += 1;
      if (win) {
        this.winGames += 1;
      }
      this.winRate = (this.winGames / this.totalGames * 100).toFixed(2);
      
      await usersCollection.updateOne(
        { openid: this.openid },
        {
          $set: {
            totalGames: this.totalGames,
            winGames: this.winGames,
            winRate: this.winRate
          }
        }
      );
      
      return this;
    } catch (error) {
      console.error('更新游戏统计错误:', error);
      throw error;
    }
  }

  // 获取排行榜
  static async getLeaderboard(limit = 10) {
    try {
      const db = database.getMongoDB();
      const usersCollection = db.collection('users');
      
      const leaderboard = await usersCollection
        .find({ totalGames: { $gt: 0 } })
        .sort({ winRate: -1, totalGames: -1 })
        .limit(parseInt(limit))
        .toArray();
      
      return leaderboard.map((user, index) => ({
        rank: index + 1,
        ...user
      }));
    } catch (error) {
      console.error('获取排行榜错误:', error);
      throw error;
    }
  }
}

module.exports = User;