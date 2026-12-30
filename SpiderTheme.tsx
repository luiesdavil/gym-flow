import React,{useEffect,useId,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,StyleSheet,Text,View} from 'react-native';
import Svg,{Defs,LinearGradient,Path,Stop} from 'react-native-svg';
import {LOGO_PATH,LOGO_VIEWBOX} from './LogoGeometry';
export const SPIDER={bg:'#08090C',side:'#0D0E12',card:'#121419',raised:'#1A1D24',line:'#2D3039',white:'#FAFAFC',text:'#F4F5F7',muted:'#BEC2CA',dim:'#9299A5',red:'#EF2347',redLight:'#FF6D87',redDark:'#35121C',accent:'#DF2043',accentLight:'#FF8CA0',ink:'#050609'};
const h=React.createElement;
const aspect=595/832;
export function SpiderMark({size=30,color=SPIDER.white}:{size?:number;color?:string}){
 return <Svg width={size*aspect} height={size} viewBox={LOGO_VIEWBOX}><Path d={LOGO_PATH} fill={color} fillRule="evenodd"/></Svg>;
}
export function NavGlyph({type,color,size=22}:{type:'dashboard'|'calendar'|'shop'|'about'|'profile';color:string;size?:number}){
 const paths={dashboard:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',calendar:'M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2Zm3-3v6m8-6v6M3 11h18M7 15h3m4 0h3',shop:'M3 10h18l-2-6H5l-2 6Zm2 0v11h14V10M9 21v-7h6v7',about:'M12 2 21 7v10l-9 5-9-5V7l9-5ZM12 7v6m0 4h.01',profile:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2c0-4 3-6 8-6s8 2 8 6v2Z'};
 return <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={paths[type]} fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"/></Svg>;
}
// Fine HUD grid, circuit traces, restrained black/crimson lighting.
export const ComicBackdrop=React.memo(function ComicBackdrop({variant='panel'}:{variant?:'hero'|'panel'|'product'|'sidebar'}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,''); const hero=variant==='hero',product=variant==='product';
 if(Platform.OS!=='web')return <View pointerEvents="none" style={StyleSheet.absoluteFill}><View style={{position:'absolute',backgroundColor:'#36121D',width:'65%',height:'170%',top:-120,right:0,transform:[{rotate:'-31deg'}],opacity:hero ? .65 : .25}}/>{[0,1,2,3].map(i=><View key={i} style={{position:'absolute',right:-30,top:i*44-8,width:240,height:1,backgroundColor:'#F54A65',opacity:.15,transform:[{rotate:(i*20-35)+'deg'}]}}/>)}</View>;
 const W=hero?1150:530,H=hero?390:240;
 const ox=hero?690:270,oy=hero?36:18,ex=hero?1100:510,ey=hero?350:216;
 return h('svg',{viewBox:`0 0 ${W} ${H}`,preserveAspectRatio:'xMidYMid slice','aria-hidden':true,style:{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}},
 h('defs',null,
  h('pattern',{id:id+'grid',width:26,height:26,patternUnits:'userSpaceOnUse'},h('path',{d:'M26 0H0V26',stroke:'#616572',strokeWidth:.65,opacity:.22,fill:'none'})),
  h('radialGradient',{id:id+'glow',cx:hero?'80%':'86%',cy:'48%',r:'60%'},h('stop',{offset:0,stopColor:hero?'#631429':'#32121C',stopOpacity:hero ? .95 : .72}),h('stop',{offset:.5,stopColor:'#1D1017',stopOpacity:.9}),h('stop',{offset:1,stopColor:'#101217',stopOpacity:0})),
  h('linearGradient',{id:id+'fade',x1:'0%',x2:'100%',y1:'0%',y2:'0%'},h('stop',{offset:'0%',stopColor:'#0C0D11',stopOpacity:.99}),h('stop',{offset:'43%',stopColor:'#0C0D11',stopOpacity:.93}),h('stop',{offset:'78%',stopColor:'#0C0D11',stopOpacity:.04}),h('stop',{offset:'100%',stopColor:'#0C0D11',stopOpacity:0}))
 ),
 h('rect',{width:W,height:H,fill:'#101217',opacity:hero ? .78 : .37}),h('rect',{width:W,height:H,fill:`url(#${id}glow)`}),h('rect',{width:W,height:H,fill:`url(#${id}grid)`}),
 h('g',{fill:'none',stroke:'#E52348',strokeWidth:1.3,opacity:product ? .5 : .35},
 h('path',{d:`M${ox-45},0V${oy}H${ox-5}L${ox+25},${oy+30}H${ex-60}L${ex-28},${oy+62}H${W}`}),
 h('path',{d:`M${ex+22},0V${oy+20}L${ex-10},${oy+52}V${ey-35}L${ex-42},${ey-3}H${ox+35}L${ox+4},${ey-34}H${ox-45}V${H}`}),
 h('path',{d:`M${ox-20},${H}V${ey-12}L${ox+12},${ey-44}H${ox+85}L${ox+108},${ey-67}`}),
 h('path',{d:`M${ex-5},${H}V${ey-5}L${ex-25},${ey-25}V${oy+100}`})
 ),
 h('g',{fill:'none',stroke:'#B8C0CF',strokeWidth:1.5,opacity:.50},
 h('path',{d:`M${ox},${oy+45}v-20h24 M${ex-25},${oy+25}h25v20 M${ox},${ey-30}v24h24 M${ex-25},${ey-6}h25v-24`}),
 h('path',{d:`M${ox+40},${oy+4}h32m6 0h9m5 0h10m${ex-ox-155} 0h22m6 0h9`,opacity:.4})
 ),
 h('g',{fill:'#F24363',opacity:.8},h('circle',{cx:ox-45,cy:oy,r:2.5}),h('circle',{cx:ex-10,cy:oy+52,r:2.5}),h('circle',{cx:ox+108,cy:ey-67,r:2}),h('circle',{cx:ex-25,cy:oy+100,r:2})),
 hero?h('rect',{width:W,height:H,fill:`url(#${id}fade)`}):h('rect',{width:W,height:H,fill:'#0B0C10',opacity:.19}));
});
export function glass(kind:'panel'|'hero'|'sidebar'|'control'|'modal'='panel'):any{
 return Platform.OS==='web'?{dataSet:{gfGlass:kind}}:{};
}
export const GlassAtmosphere=React.memo(function GlassAtmosphere(){
 if(Platform.OS==='web')return h('div',{'aria-hidden':true,style:{pointerEvents:'none',position:'absolute',inset:0,backgroundColor:'#090A10',backgroundImage:'radial-gradient(ellipse at 84% 8%,rgba(188,35,68,.26),transparent 47%),radial-gradient(ellipse at 22% 72%,rgba(105,24,61,.27),transparent 49%),radial-gradient(ellipse at 98% 91%,rgba(218,35,64,.17),transparent 40%),linear-gradient(125deg,#07080C 0%,#11121A 55%,#0A0B10 100%)'}},h('div',{style:{position:'absolute',inset:0,opacity:.18,backgroundImage:'linear-gradient(rgba(201,206,222,.14) 1px,transparent 1px),linear-gradient(90deg,rgba(201,206,222,.14) 1px,transparent 1px)',backgroundSize:'58px 58px',maskImage:'linear-gradient(to bottom,#000,transparent 93%)'}}));
 return <View pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:'#0B0C12'}]}><View style={{position:'absolute',width:420,height:420,borderRadius:210,backgroundColor:'#321422',opacity:.55,top:-145,right:-210}}/><View style={{position:'absolute',width:380,height:380,borderRadius:190,backgroundColor:'#26131F',opacity:.55,bottom:-100,left:-180}}/></View>;
});
export const TechStyles=React.memo(function TechStyles(){
 if(Platform.OS!=='web')return null;
 return h('style',null,`
 html{color-scheme:dark;scrollbar-color:#EF2347 #241720;}
 /* Native browser scrollbars: Crimson thumb, dark track, unchanged scrolling behavior. */
 @supports not (scrollbar-color: red black){
  *::-webkit-scrollbar{width:12px;height:12px;}
  *::-webkit-scrollbar-track{background:#241720;}
  *::-webkit-scrollbar-thumb{background:#EF2347;border:2px solid #241720;border-radius:10px;}
  *::-webkit-scrollbar-thumb:hover{background:#FF6D87;}
  *::-webkit-scrollbar-corner{background:#241720;}
 }
 @media(forced-colors:active){html{scrollbar-color:auto;}}
 [data-gf-auth-scrim=wide]{background:linear-gradient(90deg,rgba(0,0,0,.40) 0%,rgba(0,0,0,.48) 48%,rgba(0,0,0,.67) 100%)!important;}
 [data-gf-auth-scrim=mobile]{background:linear-gradient(180deg,rgba(0,0,0,.40),rgba(0,0,0,.58) 46%,rgba(0,0,0,.72))!important;}
 [data-gf-auth-scrim=landing]{background:rgba(0,0,0,.46)!important;}
 [data-gf-auth-form-scroll]{overscroll-behavior:contain;scrollbar-width:thin;}
 [data-gf-auth-card]{background-color:rgba(16,17,22,.92)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.10),0 12px 34px rgba(0,0,0,.48)!important;}
 [data-gf-auth-primary]{background-image:linear-gradient(110deg,#D42142 0%,#A91333 100%)!important;box-shadow:0 10px 24px rgba(209,26,63,.25);}
 [data-gf-auth-input]:focus-within{border-color:#FF6D87!important;box-shadow:0 0 0 3px rgba(239,35,71,.13);}[data-gf-auth-input] input:focus-visible{outline:none!important;}
  [data-gf-glass]{background-image:linear-gradient(132deg,rgba(255,255,255,.074) 0%,rgba(255,255,255,.025) 39%,rgba(13,15,22,.05) 72%);box-shadow:inset 0 1px 0 rgba(255,255,255,.085),0 6px 18px rgba(0,0,0,.19);}
 [data-gf-glass=hero]{background-image:linear-gradient(126deg,rgba(255,255,255,.095),rgba(255,255,255,.01));box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 16px 42px rgba(0,0,0,.25);}
 [data-gf-glass=sidebar]{-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);background-image:linear-gradient(160deg,rgba(255,255,255,.055),rgba(255,255,255,.005));box-shadow:inset -1px 0 0 rgba(255,255,255,.04);}
 [data-gf-glass=control]{box-shadow:inset 0 1px 0 rgba(255,255,255,.08);background-image:linear-gradient(140deg,rgba(255,255,255,.075),transparent);}
 [data-gf-glass=modal]{background-color:rgba(17,18,25,.97)!important;background-image:linear-gradient(135deg,rgba(255,255,255,.055),rgba(12,12,17,.2));box-shadow:inset 0 1px 0 rgba(255,255,255,.13),0 25px 75px rgba(0,0,0,.65);}
 [role=button],button,[role=tab]{transition:opacity 120ms ease;}
 /* Floating Dock: static gradient surfaces and a single moving selection. */
 [data-gf-dock],[data-gf-dock-island]{background-image:linear-gradient(155deg,rgba(255,255,255,.065),transparent 52%);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 5px 16px rgba(0,0,0,.24);}
 [data-gf-dock-fill]{background-image:linear-gradient(145deg,#951F3D,#5A162B 60%,#351320);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 3px 10px rgba(222,32,67,.13);}
 [data-gf-dock-selection]{transition:transform 220ms cubic-bezier(.22,.61,.36,1);}
 [data-gf-dock-selection="0"]{transform:translateX(0);}
 [data-gf-dock-selection="1"]{transform:translateX(100%);}
 [data-gf-dock-selection="2"]{transform:translateX(200%);}
 [data-gf-dock-selection="3"]{transform:translateX(300%);}
 [data-gf-dock-selection="4"]{transform:translateX(400%);}
 @media(hover:hover){[data-gf-dock-tab=idle]:hover{background-color:rgba(255,255,255,.045)}}
 @media(prefers-reduced-motion:reduce){[data-gf-dock-selection]{transition:none!important}}
 @keyframes gfCartDrawer{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:translateX(0)}}
 @keyframes gfCartSheet{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
 [data-gf-cart-panel=drawer]{animation:gfCartDrawer 220ms cubic-bezier(.22,.61,.36,1)}
 [data-gf-cart-panel=sheet]{animation:gfCartSheet 220ms cubic-bezier(.22,.61,.36,1)}
 
 @media(hover:hover){[role=button]:not([aria-disabled=true]):hover,button:not(:disabled):hover{opacity:.90}}
 [role=button]:focus-visible,[role=checkbox]:focus-visible,[role=tab]:focus-visible,button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid #ff5975!important;outline-offset:3px}
 @media(max-width:939px){[data-gf-glass=sidebar]{-webkit-backdrop-filter:none;backdrop-filter:none;background-color:rgba(17,18,25,.98)!important;}}
 @supports not (backdrop-filter:blur(1px)){[data-gf-glass=panel],[data-gf-glass=modal],[data-gf-glass=sidebar]{background-color:rgba(22,24,32,.97)!important;}}
 /* Crimson Motion: one static glow layer per interactive card, only shown on demand. */
 [data-gf-motion-card]::after{content:"";position:absolute;inset:0;border:1px solid #FF6D87;border-radius:inherit;box-shadow:inset 0 0 16px rgba(239,35,71,.17),0 0 12px rgba(239,35,71,.16);pointer-events:none;opacity:0;z-index:3;transition:opacity 150ms ease-out}
 [data-gf-motion-card]:focus-within::after{opacity:.72}
 @media(hover:hover) and (pointer:fine){
  [data-gf-motion-card]{transition:transform 180ms cubic-bezier(.22,.61,.36,1),opacity 120ms ease}
  [data-gf-motion-card]:hover{transform:translateY(-2px)}
  [data-gf-motion-card]:hover::after{opacity:.85}
  [data-gf-product-visual]{transition:transform 220ms cubic-bezier(.22,.61,.36,1)}
  [data-gf-motion-card=product]:hover [data-gf-product-visual],[data-gf-motion-card=suggest]:hover [data-gf-product-visual]{transform:scale(1.045) translateY(-2px)}
 }
 [data-gf-meter]{transition:transform 220ms cubic-bezier(.22,.61,.36,1)}
 [data-gf-meter=x]{transform-origin:left center}
 [data-gf-meter=y]{transform-origin:center bottom}
 @keyframes gfEnergyPulse{0%{opacity:.8;transform:scale(.985)}60%{opacity:.38}100%{opacity:0;transform:scale(1.025)}}
 [data-gf-energy-pulse]{position:absolute;inset:0;display:block;border-radius:inherit;border:2px solid #FF6D87;box-sizing:border-box;background:linear-gradient(120deg,rgba(239,35,71,.17),transparent 67%);box-shadow:inset 0 0 12px rgba(239,35,71,.26);opacity:0;pointer-events:none;z-index:4;animation:gfEnergyPulse 330ms ease-out 1 both}
 [data-gf-energy-pulse=sense]::after,[data-gf-energy-pulse=pr]::after{content:"";position:absolute;inset:0;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 64'%3E%3Cpath d='M5 4L17 20L4 19L13 31L3 36L17 47L6 60M155 4L143 20L156 19L147 31L157 36L143 47L154 60' fill='none' stroke='%23FF96AB' stroke-width='1.6' stroke-linejoin='round'/%3E%3C/svg%3E");background-size:100% 100%;pointer-events:none;opacity:.78}
 [data-gf-energy-pulse=pr]{border-color:#FFA4B6;background:radial-gradient(ellipse at 18% 40%,rgba(239,35,71,.28),transparent 70%);animation-duration:460ms}
 @media(pointer:coarse){[data-gf-energy-pulse]{animation-duration:250ms}[data-gf-energy-pulse=pr]{animation-duration:330ms}[data-gf-meter]{transition-duration:160ms}}
 @media(prefers-reduced-motion:reduce){
  [data-gf-motion-card],[data-gf-motion-card]::after,[data-gf-product-visual],[data-gf-meter]{transition:none!important}
  [data-gf-motion-card],[data-gf-product-visual]{transform:none!important}
  [data-gf-energy-pulse]{animation:none!important;display:none!important}
 }
 /* Browser-side transitions animate only opacity/transform and release layers on completion. */
 @keyframes gfSceneIn{0%{opacity:0}100%{opacity:1}}
 @keyframes gfSceneOut{0%{opacity:1}100%{opacity:0}}
 @keyframes gfSlideXIn{from{transform:translateX(24px)}to{transform:translateX(0)}}
 @keyframes gfSlideXOut{from{transform:translateX(0)}to{transform:translateX(24px)}}
 @keyframes gfSlideYIn{from{transform:translateY(24px)}to{transform:translateY(0)}}
 @keyframes gfSlideYOut{from{transform:translateY(0)}to{transform:translateY(24px)}}
 @keyframes gfBasePop{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
 [data-gf-base-pop]{animation:gfBasePop 240ms cubic-bezier(.22,.61,.36,1) both}
 @media(prefers-reduced-motion:reduce){[data-gf-base-pop]{animation:none!important}}
 @keyframes gfZoomIn{from{transform:scale(.97)}to{transform:scale(1)}}
 @keyframes gfZoomOut{from{transform:scale(1)}to{transform:scale(.97)}}
 [data-gf-auth-motion]{animation-duration:260ms;animation-timing-function:cubic-bezier(.22,.61,.36,1);animation-fill-mode:both;}
 [data-gf-auth-motion=form-opening],[data-gf-auth-motion=landing-closing]{animation-name:gfSceneIn;}
 [data-gf-auth-motion=form-closing],[data-gf-auth-motion=landing-opening]{animation-name:gfSceneOut;}
 [data-gf-auth-motion=zoom-closing]{animation-name:gfZoomIn;}
 [data-gf-auth-motion=zoom-opening]{animation-name:gfZoomOut;}
 [data-gf-auth-motion=slide-x-opening]{animation-name:gfSlideXIn;}
 [data-gf-auth-motion=slide-x-closing]{animation-name:gfSlideXOut;}
 [data-gf-auth-motion=slide-y-opening]{animation-name:gfSlideYIn;}
 [data-gf-auth-motion=slide-y-closing]{animation-name:gfSlideYOut;}
 [data-gf-auth-indicator]{width:calc(50% - 5px)!important;transition:transform 180ms cubic-bezier(.22,.61,.36,1)}
 [data-gf-auth-indicator=register]{transform:translateX(100%)}
 @keyframes gfAuthBodyLogin{from{opacity:.35;transform:translateX(-8px)}to{opacity:1;transform:translateX(0)}}
 @keyframes gfAuthBodyRegister{from{opacity:.35;transform:translateX(8px)}to{opacity:1;transform:translateX(0)}}
 @keyframes gfAuthBodyReset{from{opacity:.35;transform:translateX(8px)}to{opacity:1;transform:translateX(0)}}
 [data-gf-auth-body]{animation-duration:180ms;animation-timing-function:ease-out;}
 [data-gf-auth-body=login]{animation-name:gfAuthBodyLogin}
 [data-gf-auth-body=register]{animation-name:gfAuthBodyRegister}
 [data-gf-auth-body=reset]{animation-name:gfAuthBodyReset}
 @media(prefers-reduced-motion:reduce){[data-gf-auth-motion],[data-gf-auth-body]{animation:none!important}[data-gf-auth-indicator]{transition:none!important}}
 @keyframes gymflowSpinSpider{from{transform:rotateX(-6deg) rotateY(0deg)}to{transform:rotateX(-6deg) rotateY(360deg)}}
 .gymflow-spin-spider{animation:gymflowSpinSpider 7.2s linear infinite;transform-style:preserve-3d;}
 @media(prefers-reduced-motion:reduce){.gymflow-spin-spider{animation:none!important;transform:rotateX(-6deg) rotateY(16deg)!important;will-change:auto!important}}
 @media(prefers-reduced-motion:reduce){[role=button],button,[role=tab]{transition:none!important}[data-gf-cart-panel]{animation:none!important}[data-reveal]{opacity:1!important;transform:none!important;transition:none!important}}
 `);
});
function NativeLogo({size,color,gradientId}:{size:number;color:string;gradientId?:string}){
 return <Svg width={size*aspect} height={size} viewBox={LOGO_VIEWBOX}>
 {gradientId&&<Defs><LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%"><Stop offset="0" stopColor="#FF98A8"/><Stop offset=".24" stopColor="#F72A4A"/><Stop offset=".54" stopColor="#B9172F"/><Stop offset=".74" stopColor="#F43651"/><Stop offset="1" stopColor="#8E1129"/></LinearGradient></Defs>}
 <Path d={LOGO_PATH} fill={gradientId?`url(#${gradientId})`:color} fillRule="evenodd" stroke={gradientId?'#E34D63':color} strokeWidth={gradientId?2.1:0.5} strokeLinejoin="round"/>
 </Svg>;
}
// Shared SVG textures retain the exact silhouette, gradient rim and depth.
// Unlike a DOM mesh of 205 individual edge faces, the two caps and a short
// stack of cached vector slices only need one animated transform.
const svgTexture=(face:boolean)=>'data:image/svg+xml,'+encodeURIComponent(
 `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO_VIEWBOX}">
 ${face?'<defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop stop-color="#FF9BAA"/><stop offset=".16" stop-color="#FF435C"/><stop offset=".38" stop-color="#D71936"/><stop offset=".61" stop-color="#B41931"/><stop offset=".77" stop-color="#F23E55"/><stop offset="1" stop-color="#94132B"/></linearGradient></defs>':''}
 <path d="${LOGO_PATH}" fill="${face?'url(#g)':'#8F1930'}" fill-rule="evenodd" stroke="${face?'#FF899B':'#A42640'}" stroke-width="${face?2.3:1.4}" stroke-linejoin="round"/></svg>`);
const FRONT_TEXTURE=svgTexture(true),SIDE_TEXTURE=svgTexture(false);
const WebSpinSpider=React.memo(function WebSpinSpider({size,paused=false}:{size:number;paused?:boolean}){
 const root=useRef<HTMLDivElement>(null);
 const [visible,setVisible]=useState(true),[foreground,setForeground]=useState(()=>typeof document==='undefined'||!document.hidden);
 useEffect(()=>{
  const el=root.current;if(!el)return;
  const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:0});
  observer?.observe(el);
  const change=()=>setForeground(!document.hidden);
  document.addEventListener('visibilitychange',change);
  return()=>{observer?.disconnect();document.removeEventListener('visibilitychange',change)};
 },[]);
 const depth=Math.max(5,17*size/260),count=size<=100?7:17;
 const spinning=visible&&foreground&&!paused;
 return h('div',{ref:root,role:'img','aria-label':'Logo nhện theo ảnh tham chiếu, xoay 3D',style:{width:size*aspect,height:size,perspective:850,position:'relative',display:'grid',placeItems:'center'}},
 h('div',{'aria-hidden':true,style:{position:'absolute',inset:'6%',background:'radial-gradient(ellipse,rgba(231,26,63,.14),transparent 70%)',pointerEvents:'none'} }),
 h('div',{className:'gymflow-spin-spider',style:{width:size*aspect,height:size,position:'relative',animationPlayState:spinning?'running':'paused',willChange:spinning?'transform':'auto'}},
 ...Array.from({length:count},(_,i)=>h('img',{key:i,src:i===0||i===count-1?FRONT_TEXTURE:SIDE_TEXTURE,alt:'',draggable:false,style:{position:'absolute',inset:0,width:'100%',height:'100%',display:'block',pointerEvents:'none',transform:`translateZ(${depth*(i/(count-1)-.5)}px)`,backfaceVisibility:'visible'}}))));
});
function NativeSpinSpider({size,paused=false}:{size:number;paused?:boolean}){
 const angle=useRef(new Animated.Value(0)).current;
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
 useEffect(()=>{let live=true;let animation:Animated.CompositeAnimation|undefined;AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{if(!live)return;if(reduced||paused){angle.setValue(.05);return}animation=Animated.loop(Animated.timing(angle,{toValue:1,duration:7200,easing:Easing.linear,useNativeDriver:true,isInteraction:false}));animation.start()}).catch(()=>{});return()=>{live=false;animation?.stop()}},[angle,paused]);
 return <View accessible accessibilityLabel="Logo nhện theo ảnh tham chiếu, xoay 3D" style={{width:size*aspect+10,height:size+10,alignItems:'center',justifyContent:'center'}}><Animated.View style={{width:size*aspect,height:size,alignItems:'center',justifyContent:'center',transform:[{perspective:850},{rotateX:'-6deg'},{rotateY:angle.interpolate({inputRange:[0,1],outputRange:['0deg','360deg']})}]}}>{[0,1,2,3,4,5].map(i=><View key={i} style={{position:'absolute',left:i*1.4,top:i*1.4}}><NativeLogo size={size} color="#841129" gradientId={i===5?id+'gradient':undefined}/></View>)}</Animated.View></View>;
}
export const SpinSpider=React.memo(function SpinSpider({size=230,paused=false}:{size?:number;paused?:boolean}){return Platform.OS==='web'?<WebSpinSpider size={size} paused={paused}/>:<NativeSpinSpider size={size} paused={paused}/>});
