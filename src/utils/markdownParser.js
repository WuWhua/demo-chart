import { marked } from "marked";
import hljs from "highlight.js";

// 配置marked解析规则
marked.setOptions({
  highlight: (code, lang) => {
    const validLang = hljs.getLanguage(lang) ? lang : "plaintext";
    return hljs.highlight(validLang, code).value;
  },
  gfm: true, // 支持GitHub风格Markdown
  breaks: true, // 转换换行符为<br>
});

// 可选：自定义链接渲染（新标签页打开）
const renderer = new marked.Renderer();
renderer.link = (href, title, text) => {
  return `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
};

export const parseMarkdown = (mdText) => {
  return marked.parse(mdText, { renderer });
};
