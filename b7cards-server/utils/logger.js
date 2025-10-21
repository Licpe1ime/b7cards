// 日志工具类
class Logger {
  static info(message, data = {}) {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, data);
  }

  static error(message, error = {}) {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, error);
  }

  static warn(message, data = {}) {
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, data);
  }

  static debug(message, data = {}) {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[DEBUG] ${new Date().toISOString()} - ${message}`, data);
    }
  }

  // 游戏相关日志
  static gameLog(roomCode, action, data = {}) {
    this.info(`[GAME] Room ${roomCode} - ${action}`, data);
  }

  // 用户相关日志
  static userLog(userId, action, data = {}) {
    this.info(`[USER] ${userId} - ${action}`, data);
  }

  // 房间相关日志
  static roomLog(roomCode, action, data = {}) {
    this.info(`[ROOM] ${roomCode} - ${action}`, data);
  }
}

module.exports = Logger;