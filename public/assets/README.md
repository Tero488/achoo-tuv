# 资源文件说明 / Assets Guide

此目录存放所有多媒体资源。当前使用的是程序生成的占位符，请按照以下说明替换为真实文件。

## 目录结构 / Directory Structure

```
assets/
├── photos/           # 活动照片（18张）
├── video/           # 活动视频
├── portfolio/       # 作品集页面截图
└── qr/             # 二维码图片
```

## 1. 照片 / Photos

### 位置：`photos/`

需要放置 **18张活动照片**，已调整大小至 ≤1600px，检查EXIF方向。

**命名建议**（与网站事件名称对应）：
- `event-1.jpg` - 胆小鬼之夜
- `event-2.jpg` - 非正式客厅音乐会
- `event-3.jpg` - 紫定不凡
- `event-4.jpg` - 午后茶香时光（茶会活动）
- `event-5.jpg` - 拼图桌游之夜（拼图/桌游活动）
- `event-6.jpg` - 集体照留念（大合照）
- `event-7.jpg` 至 `event-18.jpg` - 其他活动照片

**格式要求**：
- 格式：WebP 优先，或 JPEG
- 最大尺寸：≤1600px（长边）
- 建议文件大小：< 500KB/张
- EXIF方向：已修正

**替换步骤**：
1. 将照片重命名为 `event-1.jpg` 到 `event-18.jpg`
2. 复制到 `public/assets/photos/` 目录
3. 修改 `index.html` 中对应的 `<img>` 标签的 `src` 属性

## 2. 视频 / Video

### 位置：`video/`

**文件名**：
- `event.mp4` - 活动精彩瞬间视频
- `event-poster.jpg` - 视频封面图（可选，从视频中截取一帧）

**格式要求**：
- 格式：MP4 (H.264编码)
- 建议分辨率：1920x1080 或 1280x720
- 建议码率：≤ 5 Mbps
- 建议时长：30秒 - 2分钟
- 文件大小：≤ 20MB（考虑现场Wi-Fi）

**替换步骤**：
1. 将视频文件重命名为 `event.mp4`
2. 复制到 `public/assets/video/` 目录
3. （可选）生成封面图 `event-poster.jpg` 并放在同一目录

## 3. 作品集页面 / Portfolio Pages

### 位置：`portfolio/`

从作品集PDF导出的页面截图（150dpi）：

**需要的页面**（从PDF page 3-4截取）：
- `avatar.jpg` - 头像/肖像照
- `tags.jpg` - 标签云/技能图
- `ai-work-1.jpg` - AI网页作品截图
- `ai-work-2.jpg` - AI网页作品截图（如有）
- `xiaohongshu-dashboard.jpg` - 影视飓风风格的小红书数据看板
- `feishu-table.jpg` - 飞书多维表格截图

**格式要求**：
- 格式：WebP 或 JPEG
- 分辨率：原PDF导出分辨率（150dpi）
- 建议裁剪：只保留需要展示的部分

**当前状态**：
- 目前网站暂未使用作品集截图
- 如需展示，可在"WHO AM I"或"VISION 2027"部分添加

## 4. 二维码 / QR Codes

### 位置：`qr/`

**文件名**：
- `qr-wechat.png` - 微信二维码
- `qr-group.png` - 社群二维码

**格式要求**：
- 格式：PNG（透明背景或白色背景）
- 尺寸：建议 500x500px 或更大
- 确保二维码清晰可扫描

**替换步骤**：
1. 生成或导出二维码图片
2. 重命名为 `qr-wechat.png` 和 `qr-group.png`
3. 复制到 `public/assets/qr/` 目录
4. 刷新页面，二维码会自动显示

**当前状态**：
- 已生成占位符二维码（黄绿色边框 + 随机图案）
- **必须在演讲前替换为真实二维码**

## 快速替换指南 / Quick Replacement Guide

### 最快速的替换流程（演讲前一天）：

1. **必须替换**：
   - ✅ `qr/qr-wechat.png` - 微信二维码
   - ✅ `qr/qr-group.png` - 社群二维码

2. **强烈建议替换**：
   - ⭐ `photos/event-*.jpg` - 至少替换前6张代表性活动照片
   - ⭐ `video/event.mp4` - 活动精彩视频

3. **可选替换**：
   - `portfolio/*` - 作品集页面（当前网站未使用）

### 检查清单 / Checklist

演讲前检查：
- [ ] 二维码可正常扫描
- [ ] 照片方向正确，无需旋转
- [ ] 视频可正常播放
- [ ] 所有图片加载速度快（文件不要太大）
- [ ] 在手机和电脑上都能正常显示

## 技术说明 / Technical Notes

### 图片优化建议

使用以下工具优化图片大小：

```bash
# 使用 ImageMagick 批量转换为 WebP
mogrify -format webp -quality 85 -resize 1600x1600\> *.jpg

# 使用 ffmpeg 压缩视频
ffmpeg -i input.mp4 -c:v libx264 -crf 28 -preset slow -c:a aac -b:a 128k event.mp4
```

### 文件大小建议

考虑到演讲现场可能Wi-Fi较差：
- 单张照片：< 500KB
- 视频文件：< 20MB
- 二维码：< 100KB
- 总资源大小目标：< 30MB

### 浏览器缓存

资源文件使用 `public/` 目录，会被 Vite 自动处理：
- 开发模式：实时更新
- 生产构建：自动优化和缓存

---

**注意**：当前所有占位符由程序自动生成，仅供开发测试使用。演讲前务必替换为真实资源文件！
