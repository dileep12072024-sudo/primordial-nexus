// Review-only scale model, Y up, character facing +Z. No animation clock.
import * as T from './vendor/three.module.min.js';
const canvas=document.querySelector('canvas'),slider=document.querySelector('input'),label=document.querySelector('output');
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.015,20);
scene.background=new T.Color(0);
const v=(x,y,z)=>new T.Vector3(x,y,z);
const satin=(color,roughness=.65)=>new T.MeshStandardMaterial({color,roughness});
const ink=satin(0x141417),mask=satin(0x080809,.92),button=satin(0xd1d1d1),seam=satin(0x48484b);
function mesh(geometry,material){const o=new T.Mesh(geometry,material);scene.add(o);return o}
function oval(center,size,material){const o=mesh(new T.SphereGeometry(1,48,32),material);o.position.copy(center);o.scale.set(...size);return o}
function limb(a,b,rx,rz,material){
 const o=oval(a.clone().lerp(b,.5),[rx,a.distanceTo(b)*.5+rx*.32,rz],material);
 o.quaternion.setFromUnitVectors(v(0,1,0),b.clone().sub(a).normalize());return o;
}
function cord(points,radius,material){
 const curve=new T.CatmullRomCurve3(points);
 return mesh(new T.TubeGeometry(curve,32,radius,10,false),material)
}
// Fabric texture follows surface UVs, so checks and ink-weight variations rotate with the cloth.
const paper=document.createElement('canvas');paper.width=paper.height=256;
const ctx=paper.getContext('2d');ctx.fillStyle='#dededc';ctx.fillRect(0,0,256,256);
for(let i=0;i<256;i+=3){ctx.fillStyle=i%2?'#d9d9d7':'#e5e5e3';ctx.fillRect(0,i,256,1)}
for(let i=0;i<256;i+=64){ctx.fillStyle='#28282a';ctx.fillRect(i,0,3,256);ctx.fillRect(0,i,256,3)}
function cloth(rx,ry){const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(rx,ry);map.anisotropy=4;return new T.MeshStandardMaterial({map,roughness:.93,side:T.DoubleSide})}
// Elliptical, slightly rippled shirt sections and a continuous front placket.
const rings=[[-.82,.34,.203],[-.57,.35,.21],[-.28,.36,.22],[0,.38,.23],[.29,.42,.24],[.46,.445,.208],[.55,.40,.17],[.62,.21,.125],[.64,.14,.12]];
const pos=[],uv=[],ix=[],N=80;
for(let j=0;j<rings.length;j++){
 const [y,w,d]=rings[j];
 for(let i=0;i<=N;i++){
 const t=Math.PI*2*i/N,fold=.008*Math.sin(11*t+2*y)*Math.sin(3*t);
 pos.push((w+fold)*Math.sin(t),y,(d+fold)*-Math.cos(t));uv.push(i/N,(y+.82)/1.46);
 if(i&&j){const a=j*(N+1)+i;ix.push(a-N-2,a-1,a,a-N-2,a,a-N-1)}
 }}
const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ix);geom.computeVertexNormals();mesh(geom,cloth(6,4));
const front=y=>{let j=rings.findIndex(r=>r[0]>=y);if(j<1)return .203;const [a,b]=[rings[j-1],rings[j]];return T.MathUtils.lerp(a[2],b[2],(y-a[0])/(b[0]-a[0]))};
for(const x of [-.014,.014])cord(rings.map(([y,,d])=>v(x,y,d+.004)),.0018,seam);
for(let y=-.64;y<=.58;y+=.145){const z=front(y)+.011;oval(v(0,y,z),[.012,.012,.005],button)}
oval(v(0,.688,0),[.119,.17,.107],mask);
const head=oval(v(0,.927,.049),[.202,.262,.183],mask);head.rotation.x=.29;
for(const s of [-1,1]){
 const p=(x,y,z)=>v(s*x,y,z);
 const collar=new T.BufferGeometry().setFromPoints([p(.018,.52,.209),p(.15,.66,.08),p(.226,.576,.129),p(.128,.451,.202)]);
 collar.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,.1,1,.8,0,1],2));collar.setIndex([0,1,2,0,2,3]);collar.computeVertexNormals();mesh(collar,cloth(1,1));
 const shoulder=p(.36,.455,.004),elbow=p(.501,-.018,.19),wrist=p(.235,.225,.617);
 limb(shoulder,elbow,.143,.133,cloth(2.3,1.4));
 for(const t of [.69,.76,.83]){const a=shoulder.clone().lerp(elbow,t),b=shoulder.clone().lerp(elbow,t+.14);limb(a,b,.13,.129,cloth(2,.45))}
 limb(elbow,wrist,.082,.078,ink);
 const palm=oval(p(.19,.305,.647),[.091,.126,.054],ink);palm.rotation.z=-s*.57;
 // Index tips meet; other digits bend individually. Separate thumb sits towards lens.
 const digits=[
 [[.162,.38,.637],[.116,.475,.635],[.064,.531,.634],[0,.57,.637]],
 [[.188,.387,.658],[.166,.477,.68],[.119,.506,.701],[.092,.487,.718]],
 [[.215,.37,.678],[.211,.439,.706],[.179,.46,.731],[.15,.439,.745]],
 [[.239,.347,.687],[.252,.394,.717],[.235,.416,.74],[.207,.399,.75]],
 [[.147,.295,.69],[.105,.336,.733],[.063,.354,.747],[0,.358,.75]]
 ];
 digits.forEach((joints,i)=>{const r=[.019,.02,.018,.014,.023][i];const pts=joints.map(q=>p(...q));
 const axis=new T.CatmullRomCurve3(pts),steps=32,sides=14;
 const frame=axis.computeFrenetFrames(steps,false),vertices=[],indices=[];
 for(let k=0;k<=steps;k++){
   const f=k/steps,base=axis.getPointAt(f);
   const tip=f>.88?Math.sqrt(Math.max(0,1-((f-.88)/.12)**2)):1;
   const width=r*(1-.30*f)*tip*(1+.065*Math.cos(4*Math.PI*f));
   for(let n=0;n<=sides;n++){
     const theta=2*Math.PI*n/sides;
     const point=base.clone().addScaledVector(frame.normals[k],width*Math.cos(theta)).addScaledVector(frame.binormals[k],width*.87*Math.sin(theta));
     vertices.push(...point.toArray());
     if(k&&n){const a=k*(sides+1)+n;indices.push(a-sides-2,a-1,a,a-sides-2,a,a-sides-1)}
   }
 }
 const finger=new T.BufferGeometry();finger.setAttribute('position',new T.Float32BufferAttribute(vertices,3));finger.setIndex(indices);finger.computeVertexNormals();
 const glove=ink.clone();glove.side=T.DoubleSide;mesh(finger,glove);
 });
}
const backdrop=mesh(new T.PlaneGeometry(20,20),new T.MeshBasicMaterial({color:0}));backdrop.position.z=-3;
scene.add(new T.HemisphereLight(0xffffff,0x49494b,1.45));
for(const [x,y,z,power] of [[-2,2.7,2,2],[2,1.4,-1,3],[.4,2,-2,2]]){const l=new T.DirectionalLight(0xffffff,power);l.position.set(x,y,z);scene.add(l)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const presets=[
 [0, 72, .00,.405,2.20, .00,.399,.67],
 [.45, 55,-.045,.495,2.43, .00,.467,.29],
 [.65, 55, .085,.495,2.43, .13,.467,.29],
 [1, 52, .17,.51,3.23, .00,.51,.1]
];
function pose(t){
 let i=0;while(i<presets.length-2&&t>presets[i+1][0])i++;
 const a=presets[i],b=presets[i+1],k=(t-a[0])/(b[0]-a[0]);return a.slice(1).map((n,j)=>T.MathUtils.lerp(n,b[j+1],k));
}
function draw(){
 const h=canvas.clientHeight,w=canvas.clientWidth;renderer.setSize(w,h,false);
 const range=document.documentElement.scrollHeight-innerHeight;
 const t=reduced.matches?0:Math.min(1,Math.max(0,range>0?scrollY/range:0));
 const [mm,x,y,z,tx,ty,tz]=pose(t);camera.aspect=w/h;
 // Treat the lens as 36 mm horizontal for portrait and 24 mm vertical for wide framing.
 camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(24,25/camera.aspect)/(2*mm)));
 camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.updateProjectionMatrix();
 renderer.render(scene,camera);slider.value=String(Math.round(t*100));slider.disabled=reduced.matches;
 label.textContent=reduced.matches?'Reduced motion · fixed hands':Math.round(mm)+' mm · '+Math.round(t*100)+'%';
}
slider.oninput=()=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*Number(slider.value)/100);
addEventListener('scroll',draw,{passive:true});addEventListener('resize',draw);reduced.addEventListener('change',draw);draw();
