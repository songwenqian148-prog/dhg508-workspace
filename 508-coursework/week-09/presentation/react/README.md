# React 版幻灯片

课程要求用 Reslides（React 幻灯片工具）。Reslides 的访问方式**课程尚未提供**；工作区里也没有它的脚手架（npm 上的 `reslides@0.1.0` 是一个 Svelte 组件库，只有 `add-skill` 之类的 CLI，没有 init/build 命令）。

所以这里放一份 **React 实现**：内容与 `../deck.html` 完全一致（同一套 12 页），可以直接放映，也可以在拿到 Reslides 后把 `src/slides.jsx` 的内容逐页搬进 Reslides 的 slide 组件。

## 运行

```bash
cd week-09/presentation/react
npm install
npm run dev      # 开发服务器，默认 http://localhost:5173
npm run build    # 产物在 dist/；用静态服务器打开（file:// 会因 ES module 限制打不开）
```

操作：`← →` 翻页，`N` 显示备注，`F` 全屏，`Home/End` 跳首尾；点击画面也可翻页。

## 结构

```
src/slides.jsx   12 页内容（每页 = { kicker, title, sub?, body, notes }）
src/Deck.jsx     翻页、备注、全屏、进度条
src/style.css    与 deck.html 同一套视觉
public/          era1.png / era6.png（游戏截图）
```

## 搬到 Reslides 的步骤（拿到访问方式后）

1. 建一个 Reslides 项目，把主题色换成 `src/style.css` 里的变量（`--ink/--gold/--text/--dim`）。
2. 对 `slides` 数组逐项：`kicker` → 页眉，`title` → 标题，`body` → 内容区（`<div className="cols c2">` 可换成 Reslides 的两栏布局），`notes` → 演讲者备注。
3. 两个 `<img>` 换成项目资源；页码与进度条用 Reslides 自带的。
4. 内容不要改写——页码、引文与定位都在这份文件里核对过。
