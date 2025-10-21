// 服务器测试脚本
const http = require('http');

const PORT = process.env.PORT || 3000;

function testServer() {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: PORT,
      path: '/health',
      method: 'GET',
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const result = JSON.parse(data);
            resolve({ success: true, status: result });
          } catch (error) {
            resolve({ success: true, rawData: data });
          }
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('请求超时'));
    });

    req.end();
  });
}

// 等待服务器启动（给服务器一些时间）
setTimeout(async () => {
  try {
    console.log('🧪 开始测试服务器连接...');
    const result = await testServer();
    console.log('✅ 服务器测试成功:', result.status);
    console.log('🎉 Node.js后端框架搭建完成！');
    console.log('\n📋 下一步操作:');
    console.log('1. 确保MongoDB和Redis服务已启动');
    console.log('2. 运行: npm run dev');
    console.log('3. 访问: http://localhost:3000/health');
    console.log('4. 开始前端UniApp开发');
  } catch (error) {
    console.error('❌ 服务器测试失败:', error.message);
    console.log('💡 提示: 请先启动服务器 (npm run dev)');
  }
}, 2000);