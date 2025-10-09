# Vibe Learning（中文版）

Vibe Learning 是一个旨在简化学生使用大模型协助解决题目的网站。<br>
简化内容：使用多模态模型进行手写文字识别，和题目文字识别。学生可以直接把自己的解题过程转成便于思维链大模型理解的文本<br>
内置调好的提示词，配置好 api 后开箱即用


## 核心特点
- ✅ **Openai兼容接口**：基于 openai 调用方式，并且支持流式输出。
- 📸 **多格式图像识别**：支持 HEIC、JPEG、PNG、WEBP 等格式的题目截图或拍照，自动执行 OCR。
- 🤖 **思维过程可视化**：实时流式展示模型的思考步骤，并可一键渲染 Markdown + LaTeX（MathJax v3），效果与 Jupyter 一致。
- 💾 **本地数据存储**：所有题目、过程与历史记录都保存在浏览器 IndexedDB，无需服务器。
- 🌓 **深色模式与移动优化**：Tailwind CSS 打造的移动优先 UI，支持 OLED 纯黑主题。
- 🌍 **多语言**：内建中英文国际化。
- 📱 **PWA 应用**：可添加到主屏幕，离线访问核心功能。
- 🔒 **隐私安全**：API Key 仅存于本地，不会上传到任何后台。
- ✅ **尝试小内存友好** 手动点击渲染（虽然现阶段渲染不可用）

## 技术栈速览
- **框架**：Vite + React 18 + TypeScript  
- **样式**：Tailwind CSS（移动优先 + 暗色模式）  
- **状态管理**：Zustand（带持久化）  
- **数据存储**：Dexie 封装的 IndexedDB  
- **国际化**：i18next  
- **数学渲染**：MathJax v3（按需加载）  
- **PWA**：vite-plugin-pwa

## 等待 vibe-coding 部分
- [ ] 修复渲染 LaTeX 的问题（建议使用 https://jupyter.org/try-jupyter/lab/ ）
- [ ] 多模态开关

## 安装与运行
> 需要 Node.js 18+ 与 npm。

```bash
# 安装依赖
npm install --legacy-peer-deps

# 启动开发服务器
npm run dev

# 构建生产环境
npm run build

# 预览打包结果
npm run preview
```

如遇到 npm 缓存权限问题，可执行：
```bash
sudo chown -R $(id -u):$(id -g) "$HOME/.npm"
npm install --legacy-peer-deps
```

## 如何使用
1. **设置**：在设置页填写接口网址，token，模型名称。  
2. **准备题目**：上传或拍摄题目图片（可选附加步骤、官方解答等），并执行“识别”  
3. **信息补充**：根据需要添加步骤、背景信息。  
4. **开始求解**：点击“开始解题”后，实时查看模型的思考过程与输出。  
5. **渲染思考**：完成后点击“渲染”获得 Markdown + LaTeX 排版的最终内容。（仍不可用）
6. **历史记录**：在 历史 中回顾、复制或再次询问上一轮的内容。

## 项目结构（概览）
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
适用于 GitHub Pages 等静态托管场景：
```bash
npm run build
```
将 `dist/` 内容部署到目标服务。CI/CD 示例可参考 `.github/workflows/deploy.yml`。

## 安全与隐私
- API Key 永远只保存在浏览器 localStorage。  
- 所有请求由浏览器直连模型服务，无中间服务器。  
- 不包含任何第三方分析或追踪脚本。  
- 导出历史记录时会自动排除敏感凭证。

## 参与贡献
欢迎提交 Issue / PR，开发指南见 `CLAUDE.md`。  
项目使用 MIT 许可。
