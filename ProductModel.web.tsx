import React,{useEffect,useRef,useState} from 'react';
import type {ModelProps} from './ProductModel';

const INITIAL_ORBIT='0deg 78deg 115%';
const INITIAL_FOV='30deg';
type Viewer=HTMLElement&{cameraOrbit:string;fieldOfView:string;cameraTarget:string;jumpCameraToGoal:()=>void};
let loader:Promise<void>|undefined;
// The viewer runtime is not part of Metro's main bundle. Fetch only after activation.
function loadViewer(){
 if(customElements.get('model-viewer'))return Promise.resolve();
 if(!loader)loader=new Promise<void>((resolve,reject)=>{
  const script=document.createElement('script');script.type='module';script.src='/showcase/model-viewer.min.js';
  const timeout=window.setTimeout(()=>finish(new Error('Viewer timed out')),20000);
  function finish(error?:Error){window.clearTimeout(timeout);script.onerror=null;if(error){script.remove();reject(error)}else resolve()}
  script.onerror=()=>finish(new Error('Viewer unavailable'));
  customElements.whenDefined('model-viewer').then(()=>finish());
  document.head.appendChild(script);
 }).catch(error=>{loader=undefined;throw error});
 return loader;
}
export function ProductModel({src,resetKey,onReady,onError}:ModelProps){
 const [defined,setDefined]=useState(false);
 const viewer=useRef<Viewer|null>(null);
 const callbacks=useRef({onReady,onError});callbacks.current={onReady,onError};
 useEffect(()=>{
  let active=true;
  loadViewer().then(()=>{if(active)setDefined(true)}).catch(()=>{if(active)callbacks.current.onError()});
  return()=>{active=false};
 },[]);
 useEffect(()=>{
  const el=viewer.current;if(!defined||!el)return;
  const timer=window.setTimeout(()=>callbacks.current.onError(),25000);
  const ready=()=>{window.clearTimeout(timer);callbacks.current.onReady()};
  const fail=()=>{window.clearTimeout(timer);callbacks.current.onError()};
  el.addEventListener('load',ready);el.addEventListener('error',fail);
  // Setting src after listeners avoids missing a cached load event.
  el.setAttribute('src',src);
  return()=>{window.clearTimeout(timer);el.removeEventListener('load',ready);el.removeEventListener('error',fail)};
 },[defined,src]);
 useEffect(()=>{
  const el=viewer.current;if(!defined||!el||!resetKey)return;
  el.cameraOrbit=INITIAL_ORBIT;el.fieldOfView=INITIAL_FOV;el.cameraTarget='auto auto auto';el.jumpCameraToGoal();
 },[defined,resetKey]);
 if(!defined)return null;
 return React.createElement('model-viewer',{
  ref:viewer,alt:'Mô hình minh họa hộp NutraBio Whey Protein Isolate, chỉ mặt trước có ảnh thật.',
  'camera-controls':'','disable-pan':'','touch-action':'pan-y','camera-orbit':INITIAL_ORBIT,
  'field-of-view':INITIAL_FOV,'min-field-of-view':'18deg','max-field-of-view':'50deg',
  'min-camera-orbit':'auto 20deg 75%','max-camera-orbit':'auto 145deg 180%',
  'interaction-prompt':'none','shadow-intensity':'0.65','shadow-softness':'0.85',exposure:'1.12',
  style:{position:'absolute',inset:0,width:'100%',height:'100%',background:'transparent',zIndex:2},
  'data-testid':'product-model',
 });
}
