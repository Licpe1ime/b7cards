const express = require('express');
const router = express.Router();

// 用户统计信息
const userStats = new Map();

// 获取用户信息
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // 模拟用户数据
    const userStatsData = userStats.get(userId) || {
      userId,
      totalGames: 0,
      winGames: 0,
      winRate: 0,
      lastLogin: new Date()
    };
    
    res.json({
      success: true,
      user: userStatsData
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ error: '获取用户信息失败' });
  }
});

// 更新用户游戏统计
router.post('/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;
    const { win, totalGames } = req.body;
    
    let userStatsData = userStats.get(userId) || {
      userId,
      totalGames: 0,
      winGames: 0,
      winRate: 0
    };
    
    if (win !== undefined) {
      userStatsData.winGames += win ? 1 : 0;
    }
    
    if (totalGames !== undefined) {
      userStatsData.totalGames = totalGames;
    } else {
      userStatsData.totalGames += 1;
    }
    
    userStatsData.winRate = userStatsData.totalGames > 0 
      ? (userStatsData.winGames / userStatsData.totalGames * 100).toFixed(2)
      : 0;
    
    userStats.set(userId, userStatsData);
    
    res.json({
      success: true,
      stats: userStatsData
    });
  } catch (error) {
    console.error('更新用户统计错误:', error);
    res.status(500).json({ error: '更新用户统计失败' });
  }
});

// 获取排行榜
router.get('/leaderboard/top', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const leaderboard = Array.from(userStats.values())
      .filter(user => user.totalGames > 0)
      .sort((a, b) => b.winRate - a.winRate)
      .slice(0, parseInt(limit))
      .map((user, index) => ({
        rank: index + 1,
        userId: user.userId,
        winRate: user.winRate,
        totalGames: user.totalGames,
        winGames: user.winGames
      }));
    
    res.json({
      success: true,
      leaderboard: leaderboard
    });
  } catch (error) {
    console.error('获取排行榜错误:', error);
    res.status(500).json({ error: '获取排行榜失败' });
  }
});

module.exports = router;