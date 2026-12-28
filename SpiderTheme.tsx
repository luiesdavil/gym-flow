import React,{useEffect,useId,useRef} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,StyleSheet,Text,View} from 'react-native';
import Svg,{Defs,LinearGradient,Path,Stop} from 'react-native-svg';
import {LOGO_PATH,LOGO_VIEWBOX,LOGO_RINGS} from './LogoGeometry';
export const SPIDER={bg:'#08090C',side:'#0D0E12',card:'#121419',raised:'#1A1D24',line:'#2D3039',white:'#FAFAFC',text:'#F4F5F7',muted:'#BEC2CA',dim:'#9299A5',red:'#EF2347',redLight:'#FF6D87',redDark:'#35121C',accent:'#DF2043',accentLight:'#FF8CA0',ink:'#050609'};
const h=React.createElement;
const aspect=595/832;
export function SpiderMark({size=30,color=SPIDER.white}:{size?:number;color?:string}){
 return <Svg width={size*aspect} height={size} viewBox={LOGO_VIEWBOX}><Path d={LOGO_PATH} fill={color} fillRule="evenodd"/></Svg>;
}
export function NavGlyph({type,color,size=22}:{type:'dashboard'|'calendar'|'shop'|'profile';color:string;size?:number}){
 const paths={dashboard:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',calendar:'M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2Zm3-3v6m8-6v6M3 11h18M7 15h3m4 0h3',shop:'M3 10h18l-2-6H5l-2 6Zm2 0v11h14V10M9 21v-7h6v7',profile:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2c0-4 3-6 8-6s8 2 8 6v2Z'};
 return <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={paths[type]} fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"/></Svg>;
}
// Fine HUD grid, circuit traces, restrained black/crimson lighting.
export function ComicBackdrop({variant='panel'}:{variant?:'hero'|'panel'|'product'|'sidebar'}){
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
}
export function glass(kind:'panel'|'hero'|'sidebar'|'control'|'modal'='panel'):any{
 return Platform.OS==='web'?{dataSet:{gfGlass:kind}}:{};
}
export function GlassAtmosphere(){
 if(Platform.OS==='web')return h('div',{'aria-hidden':true,style:{pointerEvents:'none',position:'absolute',inset:0,backgroundColor:'#090A10',backgroundImage:'radial-gradient(ellipse at 84% 8%,rgba(188,35,68,.26),transparent 47%),radial-gradient(ellipse at 22% 72%,rgba(105,24,61,.27),transparent 49%),radial-gradient(ellipse at 98% 91%,rgba(218,35,64,.17),transparent 40%),linear-gradient(125deg,#07080C 0%,#11121A 55%,#0A0B10 100%)'}},h('div',{style:{position:'absolute',inset:0,opacity:.18,backgroundImage:'linear-gradient(rgba(201,206,222,.14) 1px,transparent 1px),linear-gradient(90deg,rgba(201,206,222,.14) 1px,transparent 1px)',backgroundSize:'58px 58px',maskImage:'linear-gradient(to bottom,#000,transparent 93%)'}}));
 return <View pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:'#0B0C12'}]}><View style={{position:'absolute',width:420,height:420,borderRadius:210,backgroundColor:'#321422',opacity:.55,top:-145,right:-210}}/><View style={{position:'absolute',width:380,height:380,borderRadius:190,backgroundColor:'#26131F',opacity:.55,bottom:-100,left:-180}}/></View>;
}
export function TechStyles(){
 if(Platform.OS!=='web')return null;
 return h('style',null,`
 html{color-scheme:dark;} [data-gf-auth-scrim=wide]{background:linear-gradient(90deg,rgba(0,0,0,.40) 0%,rgba(0,0,0,.48) 48%,rgba(0,0,0,.67) 100%)!important;}
 [data-gf-auth-scrim=mobile]{background:linear-gradient(180deg,rgba(0,0,0,.40),rgba(0,0,0,.58) 46%,rgba(0,0,0,.72))!important;}
 [data-gf-auth-scrim=landing]{background:rgba(0,0,0,.46)!important;}
 [data-gf-auth-card]{background-color:rgba(16,17,22,.92)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.10),0 22px 80px rgba(0,0,0,.48),0 0 34px rgba(197,24,54,.12)!important;}
 [data-gf-auth-primary]{background-image:linear-gradient(110deg,#D42142 0%,#A91333 100%)!important;box-shadow:0 10px 24px rgba(209,26,63,.25);}
 [data-gf-auth-input]:focus-within{border-color:#FF6D87!important;box-shadow:0 0 0 3px rgba(239,35,71,.13);}[data-gf-auth-input] input:focus-visible{outline:none!important;}
  [data-gf-glass]{-webkit-backdrop-filter:blur(14px) saturate(125%);backdrop-filter:blur(14px) saturate(125%);background-image:linear-gradient(132deg,rgba(255,255,255,.074) 0%,rgba(255,255,255,.025) 39%,rgba(13,15,22,.05) 72%);box-shadow:inset 0 1px 0 rgba(255,255,255,.085),0 12px 30px rgba(0,0,0,.19);}
 [data-gf-glass=hero]{background-image:linear-gradient(126deg,rgba(255,255,255,.095),rgba(255,255,255,.01));box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 16px 42px rgba(0,0,0,.25);}
 [data-gf-glass=sidebar]{-webkit-backdrop-filter:blur(18px) saturate(120%);backdrop-filter:blur(18px) saturate(120%);background-image:linear-gradient(160deg,rgba(255,255,255,.055),rgba(255,255,255,.005));box-shadow:inset -1px 0 0 rgba(255,255,255,.04);}
 [data-gf-glass=control]{-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:inset 0 1px 0 rgba(255,255,255,.08);background-image:linear-gradient(140deg,rgba(255,255,255,.075),transparent);}
 [data-gf-glass=modal]{-webkit-backdrop-filter:blur(28px) saturate(135%);backdrop-filter:blur(28px) saturate(135%);background-image:linear-gradient(135deg,rgba(255,255,255,.055),rgba(12,12,17,.2));box-shadow:inset 0 1px 0 rgba(255,255,255,.13),0 25px 75px rgba(0,0,0,.65);}
 [role=button],button,[role=tab]{transition:filter 160ms ease,opacity 160ms ease,background-color 160ms ease,border-color 160ms ease;}
 [data-gf-nav-tab=active]{box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 0 18px rgba(239,35,71,.08);background-image:linear-gradient(135deg,rgba(239,35,71,.14),rgba(255,255,255,.025));}
 @media(hover:hover){[data-gf-nav-tab=idle]:hover{background-color:rgba(255,255,255,.055)}}
 @keyframes gfCartDrawer{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:translateX(0)}}
 @keyframes gfCartSheet{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
 [data-gf-cart-panel=drawer]{animation:gfCartDrawer 220ms cubic-bezier(.22,.61,.36,1)}
 [data-gf-cart-panel=sheet]{animation:gfCartSheet 220ms cubic-bezier(.22,.61,.36,1)}
 
 @media(hover:hover){[role=button]:not([aria-disabled=true]):hover,button:not(:disabled):hover{filter:brightness(1.13)}}
 [role=button]:focus-visible,[role=checkbox]:focus-visible,[role=tab]:focus-visible,button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid #ff5975!important;outline-offset:3px}
 @supports not (backdrop-filter:blur(1px)){[data-gf-glass=panel],[data-gf-glass=modal],[data-gf-glass=sidebar]{background-color:rgba(22,24,32,.97)!important;}}
 @media(prefers-reduced-motion:reduce){[role=button],button,[role=tab]{transition:none!important}[data-gf-cart-panel]{animation:none!important}[data-reveal]{opacity:1!important;transform:none!important;transition:none!important}}
 `);
}
function NativeLogo({size,color,gradientId}:{size:number;color:string;gradientId?:string}){
 return <Svg width={size*aspect} height={size} viewBox={LOGO_VIEWBOX}>
 {gradientId&&<Defs><LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%"><Stop offset="0" stopColor="#FF98A8"/><Stop offset=".24" stopColor="#F72A4A"/><Stop offset=".54" stopColor="#B9172F"/><Stop offset=".74" stopColor="#F43651"/><Stop offset="1" stopColor="#8E1129"/></LinearGradient></Defs>}
 <Path d={LOGO_PATH} fill={gradientId?`url(#${gradientId})`:color} fillRule="evenodd" stroke={gradientId?'#E34D63':color} strokeWidth={gradientId?2.1:0.5} strokeLinejoin="round"/>
 </Svg>;
}
function WebLogo({size,color,front,id}:{size:number;color:string;front:boolean;id:string}){
 const filt=id+'bevel',paint=front?`url(#${id})`:color;
 return h('svg',{width:size*aspect,height:size,viewBox:LOGO_VIEWBOX,fill:'none','aria-hidden':true,style:{display:'block',overflow:'visible'}},
 front&&h('defs',null,
 h('linearGradient',{id,x1:'0%',y1:'0%',x2:'100%',y2:'100%'},h('stop',{offset:'0%',stopColor:'#FF9BAA'}),h('stop',{offset:'16%',stopColor:'#FF435C'}),h('stop',{offset:'38%',stopColor:'#D71936'}),h('stop',{offset:'61%',stopColor:'#B41931'}),h('stop',{offset:'77%',stopColor:'#F23E55'}),h('stop',{offset:'100%',stopColor:'#94132B'})),
 h('filter',{id:filt,x:'-10%',y:'-10%',width:'120%',height:'120%',colorInterpolationFilters:'sRGB'},
  h('feGaussianBlur',{in:'SourceAlpha',stdDeviation:2.4,result:'soft'}),h('feOffset',{in:'soft',dx:2.6,dy:3,result:'offset'}),
  h('feComposite',{in:'SourceAlpha',in2:'offset',operator:'out',result:'rim'}),h('feFlood',{floodColor:'#FFADB8',floodOpacity:.95,result:'lit'}),h('feComposite',{in:'lit',in2:'rim',operator:'in',result:'bevel'}),h('feMerge',null,h('feMergeNode',{in:'SourceGraphic'}),h('feMergeNode',{in:'bevel'})))),
 h('path',{d:LOGO_PATH,fill:paint,fillRule:'evenodd',stroke:front?'#ED4C65':color,strokeWidth:front?1.9:.6,strokeLinejoin:'round',filter:front?`url(#${filt})`:undefined}));
}
function WebSpinSpider({size}:{size:number}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const scale=size/832,depth=17*size/260;
 const faces=LOGO_RINGS.flatMap((ring,ri)=>ring.map((p,i)=>{
  const q=ring[(i+1)%ring.length],dx=(q[0]-p[0])*scale,dy=(q[1]-p[1])*scale;
  const length=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI;
  const light=Math.max(0,Math.cos((angle-35)*Math.PI/180));
  const red=Math.round(93+64*light),green=Math.round(10+19*light),blue=Math.round(27+19*light);
  return h('div',{key:ri+'-'+i,style:{position:'absolute',width:length+.3,height:depth+.15,left:((p[0]+q[0])/2-115)*scale,top:((p[1]+q[1])/2+3)*scale,transform:`translate(-50%,-50%) rotateZ(${angle}deg) rotateX(90deg)`,transformStyle:'preserve-3d',background:`linear-gradient(180deg, #C2334D 0%,rgb(${red},${green},${blue}) 32%,#4C0A19 100%)`,backfaceVisibility:'visible'}});
 }));
 const cap=(z:number,suffix:string)=>h('div',{key:suffix,style:{position:'absolute',inset:0,transform:`translateZ(${z}px)`,transformStyle:'preserve-3d',backfaceVisibility:'visible'}},h(WebLogo,{size,color:'#A61732',front:true,id:id+suffix}));
 return h('div',{role:'img','aria-label':'Logo nhện theo ảnh tham chiếu, xoay 3D',style:{width:size*aspect,height:size,perspective:850,position:'relative',display:'grid',placeItems:'center',filter:'drop-shadow(0 4px 13px rgba(225,21,56,.36))'}},
 h('style',null,'@keyframes gymflowSpinSpider{from{transform:rotateX(-6deg) rotateY(0deg)}to{transform:rotateX(-6deg) rotateY(360deg)}} @media(prefers-reduced-motion:reduce){.gymflow-spin-spider{animation:none!important;transform:rotateX(-6deg) rotateY(16deg)!important}}'),
 h('div',{className:'gymflow-spin-spider',style:{width:size*aspect,height:size,position:'relative',transformStyle:'preserve-3d',animation:'gymflowSpinSpider 7.2s linear infinite',willChange:'transform'}},cap(-depth/2,'back'),...faces,cap(depth/2,'front')));
}
function NativeSpinSpider({size}:{size:number}){
 const angle=useRef(new Animated.Value(0)).current;
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
 useEffect(()=>{let live=true;let animation:Animated.CompositeAnimation|undefined;AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{if(!live)return;if(reduced){angle.setValue(.05);return}animation=Animated.loop(Animated.timing(angle,{toValue:1,duration:7200,easing:Easing.linear,useNativeDriver:true}));animation.start()}).catch(()=>{});return()=>{live=false;animation?.stop()}},[angle]);
 return <View accessible accessibilityLabel="Logo nhện theo ảnh tham chiếu, xoay 3D" style={{width:size*aspect+10,height:size+10,alignItems:'center',justifyContent:'center'}}><Animated.View style={{width:size*aspect,height:size,alignItems:'center',justifyContent:'center',transform:[{perspective:850},{rotateX:'-6deg'},{rotateY:angle.interpolate({inputRange:[0,1],outputRange:['0deg','360deg']})}]}}>{[0,1,2,3,4,5].map(i=><View key={i} style={{position:'absolute',left:i*1.4,top:i*1.4}}><NativeLogo size={size} color="#841129" gradientId={i===5?id+'gradient':undefined}/></View>)}</Animated.View></View>;
}
export function SpinSpider({size=230}:{size?:number}){return Platform.OS==='web'?<WebSpinSpider size={size}/>:<NativeSpinSpider size={size}/>}
