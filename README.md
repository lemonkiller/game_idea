# game_idea

游戏创意生成器：静态网页，无构建步骤，直接输出一份给大模型用的游戏设计书。通过 GitHub Pages 发布。

访问地址：https://lemonkiller.github.io/game_idea/

## 文件

```
index.html          界面骨架、One Dark 样式、脚本引入顺序
data/axes.js        二十四条轴的定义、标记词表、标记互斥表、五个属性的允许取值；玩法类型六十五条，分十四组，词条共 786 条
data/<key>.js       每轴词条，一个文件一条轴，共二十四个
app/engine.js       亲和度加权抽取、多抽、三类冲突检查、锁感知修复
app/prompt.js       六章提示词模板编译
app/render.js       界面渲染与事件绑定，启动时按轴动态引入 data/<key>.js
tools/verify.js     词库与引擎自检，node 运行
docs/schema.md      轴定义、词条字段、标记词表、验收标准
```

提示词第一章先出主张：操控粒度、时代、时间结构、空间形态、核心与支撑机制、空间与关卡、镜头、目标，只放元素。随后是条目区，按故事钩子、时代与场景、题材、目标平台、体量定位排列。最后是固定风险声明：要求互斥时删去冲突方，不为保住任何一条而改动其余。

运行时不打包、不下载词库：`index.html` 只用普通 `<script>` 引入四个脚本，各轴词条由 `app/render.js` 在启动时逐个插入 `<script src="data/<key>.js">`。缺某个轴文件时界面给出提示并跳过该轴，不会白屏。

## 本地修改与预览

直接双击 `index.html` 即可预览，`file://` 下也能加载 `data/` 里的轴文件。页面不保存任何生成历史。

改完代码先跑自检：

```
node tools/verify.js --stub
```

`--stub` 用内置最小样例数据（每轴四到六条）跑通全流程，适合正式词库还没填满时验证代码。词库齐了之后跑 `node tools/verify.js`，它检查每轴文件是否存在且导出词条、条数是否达到目标值的九成五、标记与属性取值是否合法、标记族只出现在允许的轴、同轴是否重名，并跑十万次生成断言零残留冲突、打印每轴出现次数分布与退化、硬兼容放松的计数。

## 词库维护方式

词条只声明自己带哪些标记（`tags`），以及个别排斥（`bans`）与结构依赖（`requires`）。通用互斥集中在 `data/axes.js` 的 `tagExclusions` 里，新增互斥对要同时写进 `tagExclusionReasons` 给出理由。扩词条不需要改代码：冲突检查只认标记。

新增一条轴要动三处：`data/axes.js` 的轴清单、新建 `data/<key>.js`、`app/engine.js` 的参考组与抽取顺序。

## 发布

推送到 `main` 分支即生效，Pages 会自动重建，通常几十秒后可见。

```
git add -A
git commit -m "说明本次改动"
git push
```

## 外部依赖

页面通过 `https://cdn.tailwindcss.com` 加载 Tailwind CSS，运行时需要联网。若需要断网可用，把 Tailwind 生成的样式内联进 `index.html` 即可去掉这个依赖。除此之外没有第三方依赖，没有构建步骤。
