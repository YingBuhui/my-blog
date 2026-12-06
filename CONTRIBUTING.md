# 写作与维护

## 发文章

1. 在 `notes/` 创建 Markdown 文件，配图上传到 `images/`。
2. 在根目录的 `_sidebar.md` 加上文章链接。文章里的二至四级标题会进入侧栏。
3. 提交到 `main`，GitHub Pages 会发布更新。

手工维护英文版时，把译文放在 `translations/en/` 下的对应路径，并更新英文目录。译文目录内的 `_sidebar.md` 使用相对路径，根目录的 `_sidebar.en.md` 使用以 `/translations/en/` 开头的站内路径。使用翻译工作流时，它会生成这两份目录。

## 本地预览

在仓库根目录运行 `npm ci`，然后运行 `npm run serve`。首次安装也会配置 Husky 提交检查。直接在 GitHub 网页写文章无需安装 Node.js。

## 站点配置

在 `index.html` 的 Docsify 配置中维护站名、搜索、阅读主题、分页和公告。中英文公告分别用 `announcementBubble.text` 和 `englishText`，清空文案或将 `enabled` 设为 `false` 可关闭公告。部分阅读插件、字体和样式由 CDN 提供。

- **评论**使用仓库自己的 Discussions 和 Announcements 分类。给 `424252250/my-blog` [安装 giscus](https://github.com/apps/giscus) 后，读者可在文章下评论。运行 `npm run giscus:sync` 会按仓库现有讨论更新映射。
- **自动翻译**使用 GitHub Actions。将自己的 `DEEPSEEK_API_KEY` 存入仓库的 Actions secrets，可按需设置 `DEEPSEEK_BASE_URL` 和 `DEEPSEEK_MODEL`。在 Settings → Actions → General 允许 GitHub Actions 创建拉取请求。提交中文 Markdown 后，工作流通过模型 API 生成英文翻译并提交 PR，合并后上线。没有密钥时跳过翻译。模型调用按供应商规则计费。
- **访问统计**使用 GA4。把自己的衡量 ID（以 `G-` 开头）填入 `index.html` 的 `gtag` 即可启用；留空时不加载统计脚本。

## 来源

阅读配置、插件和维护工具改编自 [didilili/ai-agents-from-zero](https://github.com/didilili/ai-agents-from-zero/tree/fe3981812b959f4b0d17b04accff140ba39ed261)，遵循仓库中的 MIT 许可。
