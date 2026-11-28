# 快速启动指南

## 🚀 5分钟快速开始

### 1. 安装依赖（首次）

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

然后在浏览器打开：**http://localhost:43210**

### 3. 生产构建（演讲前）

```bash
npm run build
npm run preview
```

就这么简单！🎉

---

## 📂 重要文件

- **index.html** - 主页面（5个section）
- **style.css** - 全局样式（景观×AI科幻主题）
- **main.js** - 交互逻辑（Three.js + GSAP）
- **public/assets/** - 资源文件夹
  - **qr/** - 二维码（必须替换！）
  - **photos/** - 活动照片
  - **video/** - 活动视频

---

## ⚠️ 演讲前必做

1. **替换二维码**
   ```
   public/assets/qr/qr-wechat.png
   public/assets/qr/qr-group.png
   ```

2. **替换活动照片**（至少6张）
   ```
   public/assets/photos/event-1.jpg
   public/assets/photos/event-2.jpg
   ...
   ```

3. **替换活动视频**
   ```
   public/assets/video/event.mp4
   ```

详细说明：[public/assets/README.md](./public/assets/README.md)

---

## 🎮 键盘操作

演讲时使用这些键：

- `↓` 或 `PageDown` 或 `Space` → 下一屏
- `↑` 或 `PageUp` → 上一屏
- `Home` → 回到首屏
- `End` → 跳到最后
- `F11` → 全屏/退出全屏
- `ESC` → 关闭照片弹窗

---

## 🐛 遇到问题？

### 网站打不开
```bash
# 重启服务器
npm run dev
```

### 端口被占用
```bash
# 修改端口：编辑 package.json
"dev": "vite --host --port 8080"
```

### 照片不显示
- 检查文件路径：`public/assets/photos/`
- 文件名必须是 `event-1.jpg` 等
- 刷新浏览器（Ctrl+R 或 Cmd+R）

---

## 📋 完整检查清单

演讲前请阅读：[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)

---

## 💡 技术栈

- Vite - 构建工具
- Three.js - 3D图形
- GSAP - 动画引擎
- 原生 JavaScript - 无框架
- Google Fonts - 字体（Anton + Noto Sans SC）

---

## 📞 技术支持

如有问题，联系：tan490050@gmail.com

祝演讲顺利！🎤✨
