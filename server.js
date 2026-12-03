import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const distPath = path.join(__dirname, 'dist');

// Check if dist folder exists
if (!fs.existsSync(distPath)) {
  console.warn('⚠️ 提示: dist 静态目录不存在，请先执行 npm run build 构建打包！');
}

// Serve static files
app.use(express.static(distPath));

// SPA fallback for all GET requests
app.get('*', (req, res) => {
  const indexPath = path.join(distPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(503).send('正在准备中... 请先在终端执行 npm run build 生成静态文件。');
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ LunaSync 服务已启动在 http://0.0.0.0:${PORT}`);
});
