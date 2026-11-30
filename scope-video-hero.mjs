import fs from 'node:fs';
import postcss from 'postcss';
const source=fs.readFileSync('showcase.html','utf8').match(/<style>([\s\S]*?)<\/style>/)[1];
const root=postcss.parse(source);
root.walkAtRules('font-face',rule=>rule.remove());
root.walkRules(rule=>{
 let parent=rule.parent;while(parent){if(parent.type==='atrule'&&parent.name.includes('keyframes'))return;parent=parent.parent;}
 rule.selectors=rule.selectors.map(selector=>{
  if(selector===':root'||selector==='html'||selector==='body')return '.video-hero';
  if(selector.startsWith('body::'))return selector.replace('body','.video-hero');
  return '.video-hero '+selector;
 });
});
let css=root.toString().replace('position:fixed;inset:0;pointer-events:none;opacity:.1','position:absolute;inset:0;pointer-events:none;opacity:.1');
css+='\n.video-hero{position:relative;isolation:isolate;width:100%;font-family:Arial,Helvetica,sans-serif}.video-hero .main-nav{font-family:Inter,Arial,sans-serif}.video-hero .selection .quote{font-family:Manrope,Arial,sans-serif;overflow-wrap:normal;text-wrap:balance;font-size:clamp(17px,1.8vw,28px);line-height:1.2}.video-hero .hero-title{font-family:Manrope,Arial,sans-serif;font-weight:600}.video-hero .showcase-footer .tagline{font-family:Arial,Helvetica,sans-serif}.video-hero .copy .description{white-space:pre-wrap;font-size:10px;line-height:1.8}.video-hero .selection .text-link{color:#fff;font-size:10px;margin-top:20px;padding-block:8px;gap:20px}.video-hero .product-stage{cursor:default}.video-hero .product-stage:focus-visible{outline:1px solid #fff}.video-hero .playback>a{font-size:8px;letter-spacing:0}.video-hero .site-header .brand{padding:3px 6px}.video-hero .site-header .brand img{width:118px;height:44px}.video-hero .tagline{font-size:11px;letter-spacing:.12em}.video-hero .tagline span{font-size:8px;letter-spacing:.05em}.video-hero .main-nav a{font-size:10px}.video-hero .current-name{min-height:16px}.video-hero .quote{color:inherit}.video-hero .header-actions{margin-left:auto}@media(max-width:650px){.video-hero .hero-title{font-size:clamp(23px,6.8vw,32px)}.video-hero .selection .quote{font-size:17px}.video-hero .selection{top:170px}.video-hero .selection .text-link{gap:9px;font-size:9px}.video-hero .product-stage{width:67%}.video-hero .main-nav a{font-size:9px}.video-hero .playback>a{display:none}.video-hero .tagline{font-size:9px}}\n';
fs.writeFileSync('src/components/video-hero.css',css);
