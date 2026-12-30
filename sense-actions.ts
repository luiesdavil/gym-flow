import type {SenseAction} from './spider-sense.ts';
const screens=new Set(['dashboard','calendar','shop','about','profile']);
const categories=new Set(['all','whey','protein','creatine','electrolyte','accessories']);
/** Local tool allowlist: only navigation, no arbitrary URLs, edits or checkout.
 * Calling code still requires an explicit click. */
export function isSafeSenseAction(value:unknown):value is SenseAction{
 if(!value||typeof value!=='object')return false;
 const a=value as Record<string,unknown>;
 if(typeof a.screen!=='string'||!screens.has(a.screen)||typeof a.label!=='string'||!a.label.trim()||a.label.length>60)return false;
 if(a.category!==undefined&&(a.screen!=='shop'||typeof a.category!=='string'||!categories.has(a.category)))return false;
 return Object.keys(a).every(k=>['screen','label','category'].includes(k));
}
