# game_idea

游戏创意生成器，单文件网页应用，通过 GitHub Pages 发布。

访问地址：https://lemonkiller.github.io/game_idea/

## 文件

- `index.html`：整个应用，包含界面、样式配置、创意词库与生成逻辑，无构建步骤，依赖浏览器直接运行
- `LICENSE`：仓库许可

## 本地修改与预览

改 `index.html` 后直接用浏览器打开该文件即可预览。注意本地 `file://` 打开时浏览器给的是独立存储空间，页面里保存的历史记录与线上站点不共享。

## 发布

推送到 `main` 分支即生效，Pages 会自动重建，通常几十秒后可见。

```
git add -A
git commit -m "说明本次改动"
git push
```

## 外部依赖

页面通过 `https://cdn.tailwindcss.com` 加载 Tailwind CSS，运行时需要联网。若需要断网可用，把 Tailwind 生成的样式内联进 `index.html` 即可去掉该依赖。

## 数据存储

生成历史保存在浏览器 `localStorage`，键名 `game_idea_generator_v8`。数据只存在本机该浏览器中，换设备或清除浏览器数据后会丢失，不在仓库里。
