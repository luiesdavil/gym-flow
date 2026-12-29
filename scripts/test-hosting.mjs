import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const config=JSON.parse(readFileSync(new URL('../firebase.json',import.meta.url),'utf8'));
const headers=config.hosting.headers;
const cacheFor=source=>headers.find(h=>h.source===source)?.headers.find(h=>h.key.toLowerCase()==='cache-control')?.value;
for(const path of ['/','/index.html']){
 assert.match(cacheFor(path)??'',/no-cache/);
 assert.match(cacheFor(path)??'',/no-store/);
 assert.match(cacheFor(path)??'',/must-revalidate/);
}
assert.match(cacheFor('/_expo/**')??'',/max-age=31536000, immutable/);
assert.equal(config.hosting.public,'dist');
assert(config.hosting.rewrites.some(r=>r.source==='**'&&r.destination==='/index.html'));
assert(headers.find(h=>h.source==='**').headers.some(h=>h.key==='X-Content-Type-Options'&&h.value==='nosniff'));
console.log('PASS Hosting: root and index revalidate, hashed bundles remain cached, SPA rewrite and security header preserved.');
