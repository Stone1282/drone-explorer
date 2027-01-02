import {icon} from '../src/icons.js';

export const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const categories={topics:'技术专题',courses:'课程体系',research:'科研方向',applications:'行业应用'};

export function shell(content,article=null,section='topics',intro) {
 const home=article?'../../':'../';
 const description=article?.intro||article?.lead||intro||'从规划与决策、ARM 强化学习飞控到直接式定推力环控制，探索 25 个无人机技术专题。';
 const links=Object.entries(categories).map(([id,name])=>`<a href="${home}${id}/"${id===section?' aria-current="'+(article?'location':'page')+'"':''}>${name}</a>`).join('');
 return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#050506">
  <title>${esc(article?.title||categories[section])} · Drone Explorer</title>
  <meta name="description" content="${esc(description)}">
  <link rel="icon" href="${home}assets/mark.svg">
  <link rel="stylesheet" href="${home}library.css?v=6">
  <link rel="stylesheet" href="${home}navigation.css">
  <script defer blocking="render" src="${home}motion.js?v=1"></script>
  <script defer src="${home}navigation.js"></script>
  <script defer src="${home}library.js?v=5"></script>
  ${section==='topics'?'':`<link rel="stylesheet" href="${home}programs.css?v=2"><link rel="stylesheet" href="${home}missions.css"><link rel="stylesheet" href="${home}intelligence.css"><script type="module" src="${home}timing.js"></script><script defer src="${home}programs.js?v=5"></script><script defer src="${home}replay.js"></script>`}${section==='courses'?`<link rel="stylesheet" href="${home}curriculum.css?v=2">`:''}
  <link rel="stylesheet" href="${home}motion.css?v=1">
</head>
<body>
<header class="top"><div class="wrap">
  <a class="brand" href="${home}"><img src="${home}assets/mark.svg" alt="" width="35" height="35">Drone Explorer</a>
  <nav id="site-nav" aria-label="主要导航"><a href="${home}">产品概览</a><a href="${home}#exploded">3D 拆解</a><a href="${home}#catalog">部件图鉴</a>${links}</nav>
  <div class="mobile-choices"><a href="${home}${section}/">${categories[section]}</a><button type="button" aria-expanded="false" aria-controls="site-nav" aria-label="网站导航"><span></span></button></div>
  <a class="github" aria-label="GitHub 仓库" href="https://github.com/Stone1282/drone-explorer" target="_blank" rel="noopener">${icon('github')}</a>
</div></header>
${content}
<footer class="wrap"><a href="${home}">Drone Explorer</a><a href="#top">回到顶部 ${icon('arrow')}</a></footer>
</body></html>`;
}
