# 单文件产物与照片交付说明

本项目有两个可以直接**双击用 `file://` 打开**的入口：

1. `dist/index.html` —— 构建产物，CSS/JS 已全部内联，无外部脚本/样式请求。
2. `standalone/maldives-blog.html` —— 由 `npm run build` 结束时的内联脚本同步写出，内容与上面完全一致，便于单独拷贝分享。

**分享给他人时，必须把 HTML 与 `images/` 文件夹一起复制。**
只拷 HTML 会退化成同色系渐变兜底底图（版式、文案、交互仍在），因为照片是按相对路径引用的独立文件，不是 base64。

## 照片方案（不使用 base64）

- 唯一资产注册表：`src/data/photos.ts` 的 `ASSETS`（key → `{ file, note }`）。
- 地址统一由 `photoSrc(key)` 生成，返回 `./images/<file>`，相对 HTML 解析。
- 源文件位于 `public/images/`，构建时原样复制到 `dist/images/`。
- 因此 `dist/index.html` 与 `dist/images/` 放在同一层即可离线显示。
- 任何一张图缺失，只影响该位置（`ImageFrame` 的 `onError` 降级为同色渐变），不会白屏。

## 「一页一图」规则

同一张照片在全页只渲染一次。需要第二次出现的地方改为**无图排版**（色调渐变 + 编号 + 标题 + 说明）：

- My Story 6 张：seaplaneDocked / hammock / beads / courtyard / bicyclePath / beachVilla（`atolls`、`water-villa`、`shenzhen` 三段纯文字）。
- 3D 海岸轮播：01 seaplane、03 lagoon、04 shoreDhoni 有图；02 hammock、05 sandbar 为纹理文字卡。
- Reflection：reefFish + seaTurtle 两张，背景为纯 CSS 水纹渐变。
- Travel Guide：仅住宿标签页 `food` 有图（breakfast）；`beach` / `water` / `dhoni` 为 `StayCover` 文字封面；Photo spots 为纯文字清单。
- Photo Gallery：仅 `boardwalk` 格有图；其余 8 格为 `TextPlate` 文字卡（弹层同为文字卡）。
- Tide Pool：1 张退潮海岸背景 + 9 张生物图鉴，独立于其它板块。
- Hero / Closing：`sunset` / `closingDusk` 两张夜景大背景，各用一次。

## 单文件内联是怎么做的

- `vite.config.ts` 注册 `inlineSingleFile` 插件，在 `closeBundle` 阶段调用 `scripts/inline-build.mjs`；
  内联失败会让构建以非零码退出（不再只是警告），因为内联失败等于 `file://` 打不开。
- 脚本把本地 `<link rel="stylesheet">` 换成内联 `<style>`、本地 `<script src>` 换成内联 `<script type="module">`，
  并把 Google Fonts 改成 `media="print"` + `onload` 的非阻塞加载。
- `ensureImages()` 校验 `public/images/` 与 `IMAGE_FILES` 完全一致（缺图直接报错），并把照片复制到 `dist/images/`。
- `selfCheck()` 在写出后自检：不允许残留本地外链脚本/样式、不允许 base64 图片、必须有 `#root` 与 `#boot-fallback`、必须有 `./images/` 路径。

## 白屏兜底

`#boot-fallback` 静态卡片 + 1.8 秒启动守卫（`index.html` 中的 `data-boot-guard="src"`）：
`#root` 在 1.8 秒后仍为空、脚本抛错或 Promise 未处理时，显示说明卡片而不是白屏，
捕获到的错误写入 `#boot-error` 便于定位。

## 本地重建

```
npm run build        # tsc && vite build，结束后自动内联并输出 standalone
node scripts/inline-build.mjs   # 若有新的 dist/assets，可单独重跑内联
```
