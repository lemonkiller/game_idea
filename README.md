# game_idea

游戏创意生成器，单文件网页应用，通过 GitHub Pages 发布。

访问地址：https://lemonkiller.github.io/game_idea/

## 文件

- `index.html`：整个应用，包含界面、样式配置、创意词库与生成逻辑，无构建步骤，依赖浏览器直接运行
- `LICENSE`：仓库许可

## 本地修改与预览

改 `index.html` 后直接用浏览器打开该文件即可预览。本地 `file://` 打开与线上站点只是各自的浏览器本地环境，页面不保存任何生成历史。

## 发布

推送到 `main` 分支即生效，Pages 会自动重建，通常几十秒后可见。

```
git add -A
git commit -m "说明本次改动"
git push
```

## 外部依赖

页面通过 `https://cdn.tailwindcss.com` 加载 Tailwind CSS，运行时需要联网。若需要断网可用，把 Tailwind 生成的样式内联进 `index.html` 即可去掉该依赖。
