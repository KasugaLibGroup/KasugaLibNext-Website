import hljs from "highlight.js/lib/core";
import java from "highlight.js/lib/languages/java";
import groovy from "highlight.js/lib/languages/groovy";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";

hljs.registerLanguage("java", java);
hljs.registerLanguage("groovy", groovy);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("json", json);

export function highlightClientCode(code, lang = "java") {
  if (!hljs.getLanguage(lang)) return code;
  return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value;
}
