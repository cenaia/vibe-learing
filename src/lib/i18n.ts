/**
 * i18next setup with lazy-loaded locale resources
 * English default, Chinese planned
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// English translations
const en = {
  translation: {
    home: {
      start: 'Start Solving',
      history: 'History',
      settings: 'Settings'
    },
    settings: {
      title: 'Settings',
      visionTitle: 'Vision Model — used to convert images to text',
      solvingTitle: 'Solving Model — processes OCR text to solve',
      baseURL: 'Base URL',
      baseURLPlaceholder: 'Default to OpenAI',
      token: 'Token',
      tokenPlaceholder: 'Enter your API key',
      model: 'Model name (one)',
      modelPlaceholder: 'e.g., gpt-4o-mini',
      systemPrompt: 'system prompt:',
      systemPromptPlaceholder: '(default)',
      defaultButton: 'Default',
      theme: 'Theme',
      light: 'Light',
      dark: 'Dark',
      system: 'System',
      language: 'Language',
      fastMathMode: 'Fast math rendering (KaTeX)',
      fastMathModeHelp: 'Use KaTeX for faster rendering (default: MathJax, Jupyter-like)',
      export: 'Export',
      import: 'Import',
      conversations: 'Conversations',
      settingsOnly: 'Settings',
      everything: 'Everything',
      includeKeys: 'Include API keys',
      includeKeysWarning: 'Warning: This will export your API keys in plain text!',
      legal: 'Tokens are stored locally on this device only.'
    },
    prepare: {
      title: 'Prepare Materials',
      problem: 'Problem',
      officialSolution: 'Official Solution (Optional)',
      paste: 'Paste',
      clear: 'Clear',
      recognize: 'Recognize',
      next: 'Next'
    },
    verify: {
      title: 'Verify & Start',
      yourSteps: 'Your Steps (Optional)',
      extraInfo: 'Extra Info/Requests (Optional)',
      startSolving: 'Start Solving',
      ocrRequired: 'Please recognize images first'
    },
    solve: {
      title: 'Start Solving',
      problemTitle: 'Title / ID (for history)',
      problem: 'Problem',
      officialSolution: 'Official Solution (Optional)',
      userSteps: 'Your Steps (Optional)',
      extraInfo: 'Additional Info / Requests (Optional)',
      startSolving: 'Start Solving',
      thinkingRaw: 'Thinking (raw)',
      thinking: 'Thinking',
      answer: 'Answer',
      answerRendered: 'Answer (rendered)',
      render: 'Render',
      interrupt: 'Interrupt',
      askAgain: 'Ask Again',
      copy: 'Copy',
      followUp: 'Follow-up question...'
    },
    history: {
      title: 'History',
      empty: 'No sessions yet',
      emptyAction: 'Start solving a problem',
      delete: 'Delete',
      createdAt: 'Created At',
      ocrText: 'OCR Text',
      model: 'Model'
    },
    status: {
      ocrRunning: 'Extracting text...',
      ocrDone: 'Text ready',
      needOCR: 'Please recognize images first'
    },
    common: {
      back: 'Back',
      cancel: 'Cancel',
      confirm: 'Confirm',
      error: 'Error',
      success: 'Success',
      loading: 'Loading...'
    }
  }
};

// Chinese translations
const zh = {
  translation: {
    home: {
      start: '开始解题',
      history: '历史',
      settings: '设置'
    },
    settings: {
      title: '设置',
      visionTitle: '视觉模型—用于图像转成文字',
      solvingTitle: '解题模型—将图片获得的文字交给ai处理（解题）',
      baseURL: '地址',
      baseURLPlaceholder: '默认为openai',
      token: 'token',
      tokenPlaceholder: '输入您的 API 密钥',
      model: '模型名称',
      modelPlaceholder: '（仅一个）',
      systemPrompt: 'system prompt:',
      systemPromptPlaceholder: '（默认）',
      defaultButton: '默认',
      theme: '主题',
      light: '浅色',
      dark: '深色',
      system: '系统',
      language: '语言',
      fastMathMode: '快速数学渲染（KaTeX）',
      fastMathModeHelp: '使用 KaTeX 加快渲染速度（默认：MathJax，类似 Jupyter）',
      export: '导出',
      import: '导入',
      conversations: '对话',
      settingsOnly: '设置',
      everything: '全部',
      includeKeys: '包含 API 密钥',
      includeKeysWarning: '警告：这将以明文形式导出您的 API 密钥！',
      legal: 'Token 仅存储在本设备上。'
    },
    prepare: {
      title: '资料准备',
      problem: '题目',
      officialSolution: '官方答案（可选）',
      paste: '粘贴',
      clear: '清除',
      recognize: '识别',
      next: '下一步'
    },
    verify: {
      title: '校验确认',
      yourSteps: '你的步骤（可选）',
      extraInfo: '额外信息/要求（可选）',
      startSolving: '开始解题',
      ocrRequired: '请先识别图片'
    },
    solve: {
      title: '开始解题',
      problemTitle: '题目/题号（用于历史）',
      problem: '题目',
      officialSolution: '官方答案（可选）',
      userSteps: '你的步骤（可选）',
      extraInfo: '额外信息/要求（可选）',
      startSolving: '开始解题',
      thinkingRaw: 'Thinking (raw)',
      thinking: '思考',
      answer: '回复',
      answerRendered: 'Answer (rendered)',
      render: '渲染',
      interrupt: '中断',
      askAgain: '重新提问',
      copy: '复制',
      followUp: '追加提问...'
    },
    history: {
      title: '历史',
      empty: '暂无记录',
      emptyAction: '开始解题',
      delete: '删除',
      createdAt: '创建时间',
      ocrText: 'OCR文本',
      model: '模型'
    },
    status: {
      ocrRunning: '识别中...',
      ocrDone: '文字已就绪',
      needOCR: '请先识别图片'
    },
    common: {
      back: '返回',
      cancel: '取消',
      confirm: '确认',
      error: '错误',
      success: '成功',
      loading: '加载中...'
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en,
      zh
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
