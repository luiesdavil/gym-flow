import React from 'react';
import {Text} from 'react-native';
export type ModelProps={src:string;resetKey:number;onReady:()=>void;onError:()=>void};
// Native builds retain the photo. WebGL is opt-in on the web.
export function ProductModel(_props:ModelProps){return <Text>Trình xem 3D dành cho bản web.</Text>}
