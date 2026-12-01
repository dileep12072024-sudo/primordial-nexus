import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const [base,writerFile,readerFile,foreignFile,pngFile,videoFile]=process.argv.slice(2);
if(!videoFile || new URL(base).hostname!=='127.0.0.1') throw Error('Usage: node check.mjs http://127.0.0.1:PORT/v1/projects/PROJECT/media WRITE_KEY_FILE READ_KEY_FILE OTHER_OWNER_KEY_FILE PNG MP4');
const [writer,reader,other]=await Promise.all([writerFile,readerFile,foreignFile].map(async p=>(await readFile(p,'utf8')).trim()));
function call(path='',token=writer,method='GET',body,headers={}){
  if(token) headers.Authorization='Bearer '+token;
  return fetch(base+path,{method,body,headers});
}
assert.equal((await call('',null)).status,401);
assert.equal((await call('',writer,'GET',undefined,{Origin:'https://example.org'})).status,403);
const wrongProject=base.replace(/\/projects\/[^/]+\//,'/projects/unassigned/');
assert.equal((await fetch(wrongProject,{headers:{Authorization:'Bearer '+writer}})).status,403);
const png=await readFile(pngFile),mp4=await readFile(videoFile);
assert.equal((await call('',reader,'POST',png,{'Content-Type':'image/png'})).status,403);
assert.equal((await call('',writer,'POST',mp4,{'Content-Type':'image/png'})).status,415);
const stale=[];
try {
  for(const [mime,bytes] of [['image/png',png],['video/mp4',mp4]]){
    const added=await call('',writer,'POST',bytes,{'Content-Type':mime});assert.equal(added.status,201,await added.clone().text());
    const {id}=await added.json();stale.push(id);
    const meta={caption:'QA original',approval:'Exploratory'};
    assert.equal((await call('/'+id,writer,'PATCH',JSON.stringify(meta),{'Content-Type':'application/json'})).status,204);
    const list=await (await call('',reader)).json();assert.equal(list.find(i=>i.id===id).caption,meta.caption);
    assert.equal((await call('/'+id+'/file',other)).status,404);
    assert.equal((await call('/'+id,other,'DELETE')).status,404);
    const all=await call('/'+id+'/file',reader);assert.equal(all.status,200);
    assert.deepEqual(Buffer.from(await all.arrayBuffer()),bytes);
    const range=await call('/'+id+'/file',reader,'GET',undefined,{Range:'bytes=2-19'});
    assert.equal(range.status,206);assert.equal(range.headers.get('Content-Range'),'bytes 2-19/'+bytes.length);assert.deepEqual(Buffer.from(await range.arrayBuffer()),bytes.subarray(2,20));
    assert.equal((await call('/'+id,reader,'DELETE')).status,403);
    assert.equal((await call('/'+id,writer,'DELETE')).status,204);stale.pop();
    assert.equal((await call('/'+id+'/file',writer)).status,404);
  }
  console.log('Passed upload, edit, persisted list, byte-identical retrieval, ranges, ownership, scopes, CORS, MIME, deletion and anonymous rejection.');
} finally {
  for(const id of stale) await call('/'+id,writer,'DELETE');
}
