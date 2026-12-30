import {copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';
// Keep the standalone viewer out of the startup bundle, serve it from the app origin.
const dir=process.argv[2]==='public'?'public/showcase':'dist/showcase';
await mkdir(dir,{recursive:true});
await copyFile('node_modules/@google/model-viewer/dist/model-viewer.min.js',dir+'/model-viewer.min.js');
const license=await readFile('node_modules/@google/model-viewer/LICENSE','utf8');
await writeFile(dir+'/model-viewer.LICENSE.txt',license);
if(dir.startsWith('dist'))await copyFile('public/showcase/nutrabio-whey.glb',dir+'/nutrabio-whey.glb');
