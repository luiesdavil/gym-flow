import {readFile,writeFile} from 'node:fs/promises';
// Render the exact project emblem immediately, before Metro's deferred script mounts React.
// React's first paint replaces this node inside root with StartupSplash.
const logoSource=await readFile('LogoGeometry.ts','utf8');
const logoPath=logoSource.match(/export const LOGO_PATH = "([^"]+)"/)?.[1];
const logoViewBox=logoSource.match(/export const LOGO_VIEWBOX = "([^"]+)"/)?.[1];
if(!logoPath||!logoViewBox||!/^[-+0-9. MLZ]+$/.test(logoPath)||!/^[-+0-9. ]+$/.test(logoViewBox))throw Error('GymFlow launch vector invalid');
const splashStyle='<style id="gf-launch-style">html,body{margin:0;background:#000}#gf-boot-splash{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#000;color:#FAFAFC;font:900 28px/1.2 system-ui,sans-serif;letter-spacing:-1.2px}#gf-boot-splash span{color:#EF2347}</style>';
const splashMarkup=`<div id="gf-boot-splash" role="status" aria-label="Đang mở GymFlow"><svg aria-hidden="true" width="79" height="110" viewBox="${logoViewBox}"><path fill="#EF2347" fill-rule="evenodd" d="${logoPath}"/></svg><div>GYM<span>FLOW</span></div></div>`;
const indexPath='dist/index.html';
let indexHtml=await readFile(indexPath,'utf8');
if(!indexHtml.includes('id="gf-boot-splash"')){
 if(!indexHtml.includes('<div id="root"></div>'))throw Error('Expo root markup unavailable');
 indexHtml=indexHtml.replace('</head>','<meta name="description" content="GymFlow: nền tảng tập luyện và cửa hàng dành cho người từ 18 tuổi trở lên.">'+splashStyle+'</head>').replace('<div id="root"></div>','<div id="root">'+splashMarkup+'</div>');
 await writeFile(indexPath,indexHtml);
}
