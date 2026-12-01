const MiB = 1024 * 1024;
const caps = new Map([
  ['image/png', 12 * MiB], ['image/jpeg', 12 * MiB], ['image/webp', 12 * MiB],
  ['video/mp4', 32 * MiB], ['video/webm', 32 * MiB],
]);
const reviews = ['Review required', 'Approved reference', 'Exploratory', 'Superseded'];
const columns = 'id, mime, bytes, caption, approval, created';
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function requireValue(ok, status, reason) { if (!ok) throw new HttpError(status, reason); }
function isType(data, mime) {
  const prefix = new Uint8Array(data, 0, Math.min(data.byteLength, 1024));
  const raw = new TextDecoder('latin1').decode(prefix);
  const starts = (...signature) => signature.every((n, i) => prefix[i] === n);
  switch (mime) {
    case 'image/png': return starts(137,80,78,71,13,10,26,10) && raw.slice(12,16)==='IHDR';
    case 'image/jpeg': return starts(255,216,255);
    case 'image/webp': return raw.startsWith('RIFF') && /^WEBPVP8[ LX]/.test(raw.slice(8));
    case 'video/mp4': return raw.slice(4,8)==='ftyp' && /isom|iso[2-9]|mp4[12]|avc1|M4V /.test(raw.slice(8,64));
    case 'video/webm': return starts(26,69,223,163) && raw.includes('webm');
  }
}
async function boundedBody(request, max) {
  const size = Number(request.headers.get('Content-Length'));
  requireValue(size > 0 && Number.isSafeInteger(size), 411, 'A file length is required');
  requireValue(size <= max, 413, 'File exceeds the size limit');
  const reader = request.body?.getReader();
  requireValue(reader,400,'Missing body');
  const data = new Uint8Array(size);
  let used = 0;
  for (;;) {
    const {done,value}=await reader.read();
    if (done) break;
    if (used + value.length > size) { await reader.cancel(); throw new HttpError(413,'Incorrect length'); }
    data.set(value,used); used += value.length;
  }
  requireValue(used===size,400,'Incomplete body');
  return data.buffer;
}
async function authenticate(request, db, project) {
  const token = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(request.headers.get('Authorization') || '')?.[1];
  requireValue(token,401,'Project access key required');
  const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
  const digest = Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
  const actor=await db.prepare('SELECT owner,role FROM access_keys WHERE project=? AND digest=?').bind(project,digest).first();
  requireValue(actor,403,'Project access denied');
  return actor;
}
function byteRange(value, size) {
  if (!value) return null;
  const match=/^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || (!match[1]&&!match[2])) return false;
  const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
  const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
  return Number.isSafeInteger(start)&&start>=0&&start<=end?{offset:start,length:end-start+1}:false;
}
async function route(request, env) {
  const match=/^\/v1\/projects\/([a-z0-9][a-z0-9-]{0,63})\/media(?:\/([a-f0-9-]{36})(\/file)?)?$/.exec(new URL(request.url).pathname);
  requireValue(match,404,'Unknown route');
  const [,project,id,binary]=match, method=request.method, db=env.DB;
  const actor=await authenticate(request,db,project);
  const owner=actor.owner;
  if (!['GET','HEAD'].includes(method)) requireValue(actor.role==='write',403,'Write access required');
  if (!id && method==='GET') {
    const rows=await db.prepare('SELECT '+columns+" FROM media WHERE project=? AND owner=? AND state='ready' ORDER BY created DESC,id").bind(project,owner).all();
    return Response.json(rows.results);
  }
  if (!id && method==='POST') {
    const mime=request.headers.get('Content-Type');
    requireValue(caps.has(mime),415,'Unsupported media type');
    let caption;
    try { caption=decodeURIComponent(request.headers.get('X-Nexus-Caption') || 'Untitled').trim(); }
    catch { throw new HttpError(400,'Invalid caption'); }
    const approval=request.headers.get('X-Nexus-Approval') || 'Review required';
    requireValue(caption.length>0 && caption.length<=300 && reviews.includes(approval),400,'Invalid caption or approval');
    const body=await boundedBody(request,caps.get(mime));
    requireValue(isType(body,mime),415,'File signature disagrees with type');
    const key=crypto.randomUUID(), bytes=body.byteLength;
    const result=await db.prepare(`INSERT INTO media(id,project,owner,mime,bytes,caption,approval,state)
      SELECT ?,?,?,?,?,?,?,'uploading' WHERE
      (SELECT COALESCE(SUM(bytes),0) FROM media WHERE project=? AND owner=?) + ? <= ?
      AND (SELECT COUNT(*) FROM media WHERE project=? AND owner=?) < 250`)
      .bind(key,project,owner,mime,bytes,caption,approval,project,owner,bytes,128*MiB,project,owner).run();
    requireValue(result.meta.changes===1,409,'Project media quota reached');
    try {
      await env.FILES.put(key,body);
      await db.prepare("UPDATE media SET state='ready' WHERE id=?").bind(key).run();
    } catch(error) {
      await env.FILES.delete(key); await db.prepare('DELETE FROM media WHERE id=?').bind(key).run();
      throw error;
    }
    return Response.json({id:key},{status:201});
  }
  requireValue(id,405,'Unsupported method');
  const item=await db.prepare('SELECT * FROM media WHERE id=? AND project=? AND owner=?').bind(id,project,owner).first();
  requireValue(item,404,'Media unavailable');
  if (!binary && method==='DELETE') {
    await db.prepare("UPDATE media SET state='deleting' WHERE id=?").bind(id).run();
    await env.FILES.delete(id); await db.prepare('DELETE FROM media WHERE id=?').bind(id).run();
    return new Response(null,{status:204});
  }
  requireValue(item.state==='ready',404,'Media unavailable');
  if (!binary && method==='PATCH') {
    let metadata;
    try {metadata=JSON.parse(new TextDecoder().decode(await boundedBody(request,4096)));}
    catch(error){if(error instanceof HttpError)throw error;throw new HttpError(400,'Invalid metadata');}
    requireValue(typeof metadata?.caption==='string' && metadata.caption.trim().length>0 && metadata.caption.length<=300 && reviews.includes(metadata.approval),400,'Invalid caption or approval');
    const changed=await db.prepare("UPDATE media SET caption=?,approval=? WHERE id=? AND state='ready'").bind(metadata.caption.trim(),metadata.approval,id).run();
    requireValue(changed.meta.changes===1,404,'Media unavailable');
    return new Response(null,{status:204});
  }
  requireValue(binary && ['GET','HEAD'].includes(method),405,'Unsupported method');
  const range=byteRange(request.headers.get('Range'),item.bytes);
  if (range===false) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+item.bytes}});
  const headers={'Content-Type':item.mime,'Accept-Ranges':'bytes','Content-Length':String(range?.length??item.bytes)};
  if(range) headers['Content-Range']=`bytes ${range.offset}-${range.offset+range.length-1}/${item.bytes}`;
  let body=null;
  if(method==='GET'){
    const object=await env.FILES.get(id,range?{range}:undefined);requireValue(object,404,'File unavailable');body=object.body;
  }
  return new Response(body,{status:range?206:200,headers});
}
export default {
  async fetch(request, env) {
    const origin=request.headers.get('Origin');
    const allowed=!origin || origin===env.ALLOWED_ORIGIN;
    let response;
    try {
      requireValue(allowed,403,'Origin denied');
      const rate=await env.LIMITER.limit({key:request.headers.get('CF-Connecting-IP')||'local'});
      requireValue(rate.success,429,'Please retry later');
      response=request.method==='OPTIONS'?new Response(null,{status:204}):await route(request,env);
    } catch(error) {
      response=Response.json({error:error instanceof HttpError?error.message:'Media service unavailable'},{status:error instanceof HttpError?error.status:503});
    }
    response.headers.set('Cache-Control','private, no-store');
    response.headers.set('X-Content-Type-Options','nosniff');
    response.headers.set('Vary','Origin');
    if(origin && allowed){
      response.headers.set('Access-Control-Allow-Origin',origin);
      response.headers.set('Access-Control-Allow-Methods','GET,HEAD,POST,PATCH,DELETE,OPTIONS');
      response.headers.set('Access-Control-Allow-Headers','Authorization,Content-Type,Range,X-Nexus-Caption,X-Nexus-Approval');
      response.headers.set('Access-Control-Expose-Headers','Content-Range,Accept-Ranges');
    }
    return response;
  }
}
