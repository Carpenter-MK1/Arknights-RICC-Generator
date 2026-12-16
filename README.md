# 罗德岛朋友圈生成器

把一张配图、一个头像和一段文案合成为卡片图片。全部在浏览器本地完成，图片不上传服务器。

## 目录结构

```
index.html                      单文件版本，双击即可使用
avatars.webp                    干员头像拼图，471 张 144×144，22×22 网格
avatars-sprite.js               同一张拼图的 data URI 版，仅在 file:// 双击打开时加载
font-500.woff2                  思源黑体子集，正文字重
font-700.woff2                  思源黑体子集，昵称与点赞字重
dist/                           小红书小工具版本（构建产物）
  index.html                    所见即所得编辑器页面
  editor.css                    编辑器布局与控件样式
  app.js                        画布渲染、头像与导出
  editor.js                     预览区点击编辑、光标与插入工具
  emoji-sprite.js               25 枚预设表情图集（内嵌 data URI）
  emoji-text.js                 文案表情标记的排版与绘制
  avatars.webp                  同一张拼图，随包分发
  font-500.woff2
  font-700.woff2
LICENSE
README.md
.gitignore
```

`dist/` 是源码，根目录的 `index.html` 由它生成：把 `dist/editor.css` 与页面引用的脚本按原顺序内联进 `dist/index.html` 即可。修改功能请改 `dist/`，再重新生成根目录版本，两份不要各改一半。

## 两个版本的区别

| | 根目录 `index.html` | `dist/` |
|---|---|---|
| 运行环境 | 桌面或手机浏览器 | 小红书小工具容器 |
| 保存方式 | `canvas.toBlob` 后触发下载 | 调用 `saveImageToPhotosAlbum` 保存到系统相册 |
| 依赖 | 无，单文件 | 需要 `window.xhs.miniTool` |
| 在普通浏览器打开 | 完整可用 | 保存功能会提示环境不支持 |

## 本地使用

直接打开 `index.html`。上传配图和头像后各自进入裁切界面，确认后生成卡片，点击下载得到 PNG。

## 小工具构建与上传

`dist/` 下的文件打包成 zip 上传到小红书创服平台。打包要求顶层直接是 `index.html` 与其余资源文件，不能多一层目录。

```bash
python -c "
import zipfile, os
with zipfile.ZipFile('luodao-moments.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for n in sorted(os.listdir('dist')):
        p = os.path.join('dist', n)
        if os.path.isfile(p):
            z.write(p, arcname=n)
"
```

## 实现要点

画布宽度等于裁切后配图的像素宽度，上下白条与字号按 `宽度 / 1080` 等比缩放，高度由内容计算。界面图标为内联 SVG 路径；预设表情由随包的 5×5 无损 WebP 图集提供，不依赖在线资源或系统 emoji 字体。

### 干员头像库

自定义发帖人除了上传图片，还能从 471 名干员里检索。头像来自鹰角公开 CDN：

```
https://web.hycdn.cn/arknights/game/assets/char/avatar/<charId>.png
```

原始 180×180 PNG，本项目压成 144×144 WebP 存进 `avatars/`，按 id 命名。小工具容器不能联网，所以头像必须随包分发；列表用 `IntersectionObserver` 懒加载，只有滚动到可见区域才读文件，首屏不受影响。

干员名单（id / 中文名 / 英文代号 / 星级 / 职业）来自 [ArknightsGameData](https://github.com/Kengxxiao/ArknightsGameData) 的 `character_table.json`，只保留 `char_` 前缀的 471 条。

图片导出按体积逐级降级：优先 PNG 无损经 `writeTempFile` 落成临时文件再保存；失败则改 JPEG 并逐档降低质量；仍失败则直接传 data URI。小工具容器对单个接口参数存在体积上限，超出会返回 `reason=too_large`。

## 浏览器兼容

`dist/` 版本按 Chrome 61 基线编写，未使用 flex `gap`、`min()`、`inset` 等较新特性。

## 许可

源代码、文档与构建产物采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)（署名—非商业性使用—相同方式共享 4.0 协议国际版）授权：允许复制、发行、修改与演绎，要求署名、禁止商业使用、衍生作品须以相同协议分发。全文见 `LICENSE`。

仓库内涉及的《明日方舟》游戏图片、角色头像、字体等素材，其版权属于上海鹰角网络科技有限公司及其关联公司，不在上述协议授权范围内。

## 仓库

https://github.com/Carpenter-MK1/Arknights-RICC-Generator
