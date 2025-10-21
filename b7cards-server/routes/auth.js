const express = require('express');
const router = express.Router();

// 微信登录接口
router.post('/login', async (req, res) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: '缺少授权码' });
    }
    
    // 这里应该调用微信API获取用户信息
    // 暂时模拟登录成功
    const userInfo = {
      openid: 'mock_openid_' + Date.now(),
      nickname: '测试用户',
      avatar: 'https://example.com/avatar.jpg'
    };
    
    res.json({
      success: true,
      user: userInfo,
      token: 'mock_jwt_token_' + Date.now()
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ error: '登录失败' });
  }
});

// 用户信息接口
router.get('/profile', async (req, res) => {
  try {
    // 这里应该验证token并返回用户信息
    const userProfile = {
      openid: 'mock_openid',
      nickname: '测试用户',
      avatar: 'https://example.com/avatar.jpg',
      total_games: 0,
      win_games: 0,
      win_rate: 0
    };
    
    res.json({ success: true, user: userProfile });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ error: '获取用户信息失败' });
  }
});

module.exports = router;