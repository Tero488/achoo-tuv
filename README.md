# 啊湫 TuV — WaytoAGI AI 切磋大会 2026

啊湫（TuV）在 WaytoAGI AI 切磋大会 2026 的现场演讲页，用来代替 PPT。桌面投屏一屏一屏讲，手机打开也能看。

## 技术栈

- [Vite](https://vitejs.dev/)
- 原生 JavaScript（ES modules）
- [GSAP](https://gsap.com/)
- 开场标题使用可商用的站酷庆科黄油体子集，只包含「啊」「湫」两个字

## 本地运行

```bash
npm install
npm run dev
```

开发服务器默认在 `http://localhost:43210`。

构建并预览生产版本：

```bash
npm run build
npm run preview
```

## 跳过开场动画

每次打开都会先播开场动画。地址后加 `?nointro=1` 可以直接进入首页，例如 `http://localhost:43210/?nointro=1`。系统开启「减少动态效果」时也会跳过。

开场动画为原创。喷嚏声使用 CC0 素材：Freesound 463213（se2001）、156843（JGrayArt）。
