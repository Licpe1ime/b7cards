const { MongoClient } = require('mongodb');
const redis = require('redis');

class Database {
  constructor() {
    this.mongoClient = null;
    this.redisClient = null;
    this.db = null;
  }

  async connectMongoDB() {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/b7cards';
    this.mongoClient = new MongoClient(uri);
    
    try {
      await this.mongoClient.connect();
      this.db = this.mongoClient.db('b7cards');
      console.log('✅ MongoDB连接成功');
      return this.db;
    } catch (error) {
      console.error('❌ MongoDB连接失败:', error);
      throw error;
    }
  }

  async connectRedis() {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    this.redisClient = redis.createClient({ url: redisUrl });
    
    this.redisClient.on('error', (err) => {
      console.error('❌ Redis错误:', err);
    });
    
    await this.redisClient.connect();
    console.log('✅ Redis连接成功');
    return this.redisClient;
  }

  getMongoDB() {
    if (!this.db) {
      throw new Error('MongoDB未连接');
    }
    return this.db;
  }

  getRedis() {
    if (!this.redisClient) {
      throw new Error('Redis未连接');
    }
    return this.redisClient;
  }

  async disconnect() {
    if (this.mongoClient) {
      await this.mongoClient.close();
      console.log('🔌 MongoDB连接已关闭');
    }
    if (this.redisClient) {
      await this.redisClient.quit();
      console.log('🔌 Redis连接已关闭');
    }
  }
}

module.exports = new Database();