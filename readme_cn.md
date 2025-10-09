# Vibe Learning（中文）

[English Version](./README.md)

Vibe Learning 是一个完全在本地浏览器运行的 AI 解题助手，帮助学生把手写或拍摄的解题过程快速转换成适合大模型理解的文本。应用内置调好的提示词，配置好 OpenAI 兼容接口后即可在移动端浏览器上实时查看模型的推理过程。

## 核心特点
- ✅ **OpenAI 兼容接口**：遵循 OpenAI API 调用方式，支持流式输出。
- 📸 **多格式图像识别**：支持 HEIC、JPEG、PNG、WEBP 等常见格式，自动执行 OCR。
- 🤖 **思维过程可视化**：实时流式展示推理过程，并可一键渲染 Markdown + LaTeX（MathJax v3，渲染效果对标 Jupyter）。
- 💾 **数据全本地化**：题目、思路与历史记录全部存储在 IndexedDB，无需服务器。
- 🌓 **移动优先 + 深色模式**：Tailwind CSS 打造触控友好的 UI，支持 OLED 纯黑主题。
- 🌍 **多语言界面**：内建中英文翻译。
- 📱 **PWA 应用**：可添加到主屏幕，核心功能可离线使用。
- 🔒 **隐私安全**：API Key 仅保存在本地，不会上传。
- ✅ **轻量渲染控制**：手动点击 `Render` 以降低内存占用（当前 LaTeX 渲染修复中，功能暂不可用）。

## 技术栈速览
- **框架**：Vite + React 18 + TypeScript  
- **样式**：Tailwind CSS（移动优先 + 深色模式）  
- **状态管理**：Zustand（持久化）  
- **数据存储**：Dexie 封装 IndexedDB  
- **国际化**：i18next  
- **数学渲染**：MathJax v3（按需加载）  
- **PWA**：vite-plugin-pwa  

## 待办（vibe-coding）
- [ ] 修复 MathJax LaTeX 渲染（临时建议使用 https://jupyter.org/try-jupyter/lab/ ）。  
- [ ] 增加多模态开关。  

## 安装与运行
> 需要 Node.js 18+ 与 npm。

```bash
# 安装依赖
npm install --legacy-peer-deps

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

如遇 npm 缓存权限问题：

```bash
sudo chown -R $(id -u):$(id -g) "$HOME/.npm"
npm install --legacy-peer-deps
```

## 使用步骤
1. **设置**：在 Settings 页面填写 API 基础地址、token 与模型名称。  
2. **准备题目**：上传或拍摄题目图片后点击 `Recognize` 识别文本，可附加解题步骤或官方解答。  
3. **信息补充**：根据需要补充背景说明、步骤等，让模型更好理解。  
4. **开始求解**：点击 `Start Solving`，实时查看模型的思考与回答。  
5. **渲染输出**：点击 `Render` 将流式内容转成 Markdown + LaTeX（目前功能暂未启用）。  
6. **历史记录**：在 `History` 中回顾、复制、使用 `Ask Again` 或继续追问。  

## 项目结构
```
/src
  /app        - App.tsx 与路由
  /pages      - Home、Settings、Prepare、Verify、Solve、History
  /components - 可复用 UI 组件
  /state      - Zustand 状态仓库
  /lib        - 核心工具：OCR、LLM、存储等
  /types      - TypeScript 类型定义
  /styles     - 全局样式与 Tailwind 配置
```

## 部署提示
适用于 GitHub Pages、Netlify 等静态托管服务：

```bash
npm run build
```

将 `dist/` 目录部署到目标平台。CI/CD 示例可参考 `.github/workflows/deploy.yml`。

## 安全与隐私
- API Key 只存于浏览器 localStorage。  
- 请求由浏览器直连 LLM 服务，无中间服务器。  
- 不包含任何统计或追踪脚本。  
- 导出历史时会自动过滤敏感信息。  

## 参与贡献
欢迎提交 Issue / PR。  
开发指南参见 `CLAUDE.md`。  
项目以 MIT 协议发布。
