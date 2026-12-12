import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const palette={floor:'#e9d8bb',wall:'#d3def0',wood:'#b6875c',woodDark:'#815e43',glass:'#a9d5e1',navy:'#354665',plant:'#5b9b68'};
const roleColors=['#3f3a55','#4382bf','#c58c45','#a96470','#527fbd','#9a6caa','#58a18b','#347694','#70a252','#d4a548'];

export function mountOffice3D(root,labels,agents,onSelect,onPosition){
  const scene=new THREE.Scene();scene.background=new THREE.Color('#e5ebf5');
  const camera=new THREE.OrthographicCamera(-11,11,6.2,-6.2,.1,100);camera.position.set(12,17,19);camera.lookAt(0,0,0);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;renderer.domElement.className='office-webgl';renderer.setSize(root.clientWidth,root.clientHeight);root.prepend(renderer.domElement);
  scene.add(new THREE.HemisphereLight('#fff4dc','#61718a',2.05));const key=new THREE.DirectionalLight('#fff1cf',3.2);key.position.set(-8,16,10);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);const fill=new THREE.DirectionalLight('#a9c5ff',1.4);fill.position.set(9,8,-10);scene.add(fill);
  const floor=new THREE.Group();scene.add(floor);const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const floorMat=mat(palette.floor),tileLine=mat('#fff9ef'),wallMat=mat(palette.wall),edgeMat=mat('#7283a5'),glassMat=new THREE.MeshPhysicalMaterial({color:palette.glass,transparent:true,opacity:.34,roughness:.2,metalness:.1});
  function box(parent,x,y,z,w,h,d,color,opts={}){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),opts.material||mat(color,opts.roughness??.72,opts.metalness??0));o.position.set(x,y,z);o.castShadow=opts.cast!==false;o.receiveShadow=true;parent.add(o);return o}
  function sphere(parent,x,y,z,sx,sy,sz,color,rough=.75){const o=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),mat(color,rough));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
  function cylinder(parent,x,y,z,rt,rb,h,color,segments=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),mat(color));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
  // Room platform, patterned tiles and raised room dividers.
  box(floor,0,-.24,0,20,.5,12,'#bcae9b');box(floor,0,.02,0,19.65,.08,11.65,palette.floor,{cast:false});
  for(let x=-9.5;x<=9.5;x+=1.45)box(floor,x,.066,0,.018,.008,11.6,'#fff8ea',{cast:false});
  for(let z=-5.5;z<=5.5;z+=1.35)box(floor,0,.066,z,19.6,.008,.018,'#fff8ea',{cast:false});
  // Low glass partitions create an open-roof isometric office.
  const wall=(x,z,w,d,h=1.45,glass=true)=>{box(floor,x,h/2+.06,z,w,h,d,glass?'#b9c6dd':'#9baaca',{material:glass?glassMat:wallMat,cast:false});if(glass){box(floor,x,h+.1,z,w+.04,.12,d+.04,'#506384');for(let xx=x-w/2+.22;xx<x+w/2;xx+=1.65)box(floor,xx,h/2+.06,z,.045,h,.08,edgeMat)}};
  wall(0,-5.62,19.5,.22,1.7,false);wall(-9.73,0,.22,11,1.55,false);wall(9.73,0,.22,11,1.55,false);wall(0,5.62,19.5,.22,1.45,true);
  wall(-3.5,-2.1,.18,3.8,1.15);wall(-3.5,2.8,.18,4.2,1.15);wall(3.35,-2.1,.18,3.8,1.15);wall(3.35,2.9,.18,4,1.15);
  // Enclose the conference area with glass and leave a central doorway.
  wall(-2.72,0,.16,4.2,1.3);wall(2.72,0,.16,4.2,1.3);
  wall(-2.03,-2.12,1.38,.16,1.3);wall(2.03,-2.12,1.38,.16,1.3);
  wall(-1.77,2.12,1.9,.16,1.3);wall(1.77,2.12,1.9,.16,1.3);
  function labelTexture(text){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#f8fbff';ctx.strokeStyle='#344968';ctx.lineWidth=9;ctx.beginPath();ctx.roundRect(8,8,496,112,26);ctx.fill();ctx.stroke();ctx.fillStyle='#344968';ctx.font='bold 34px Segoe UI, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,68);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:tex,transparent:true})}
  function sign(text,x,z){const board=box(floor,x,1.45,z,2.65,.58,.16,'#3a4e70');const plaque=new THREE.Mesh(new THREE.PlaneGeometry(2.48,.43),labelTexture(text));plaque.position.set(x,1.46,z+.09);floor.add(plaque)}
  sign('EDITING ROOM',-6.4,-4.9);sign('MEETING ROOM',0,-2.12);sign('MOTION GRAPHICS',6.5,-4.9);sign('AUDIO ROOM',-6.4,4.9);sign('COLOR GRADING',6.45,4.9);
  // Workstations: wood desktop, legs, chair, monitor, keyboard and small lamp.
  const desks=[[-6.7,-3],[-6.7,-.1],[-6.7,3.2],[6.65,-3],[6.65,-.1],[6.65,3.2],[-1.3,3.2],[1.4,3.2],[-6.7,1.4],[6.65,1.4]];
  desks.forEach(([x,z],i)=>{box(floor,x,.78,z,2.45,.18,1.12,palette.wood);for(const dx of [-1,1])for(const dz of [-1,1])box(floor,x+dx*.96,.38,z+dz*.39,.12,.75,.12,palette.woodDark);box(floor,x,.94,z-.23,.72,.53,.11,'#252d3d');box(floor,x,.98,z-.15,.59,.39,.08,i%2?'#83b9c9':'#80a9d3',{material:mat(i%2?'#83b9c9':'#80a9d3',.45,.12)});box(floor,x,.43,z+.94,.68,.12,.72,'#697da5');cylinder(floor,x,.3,z+.94,.32,.35,.5,'#667899');box(floor,x,.91,z+.32,.67,.06,.23,'#444952');box(floor,x+.76,.91,z+.22,.22,.035,.11,'#dfd5be');});
  // Conference table, chairs and monitor wall.
  box(floor,0,.7,0,3.1,.22,1.35,'#9f7556');for(const x of [-1.23,1.23])for(const z of [-.45,.45])box(floor,x,.35,z,.14,.68,.14,'#74543e');
  for(let i=0;i<10;i++){const row=i<5?-1:1,col=i%5,x=(col-2)*1.18,z=row*1.58,a=row<0?Math.PI:0;const chair=box(floor,x,.42,z,.48,.55,.5,roleColors[i]);chair.rotation.y=a;box(floor,x,.17,z,.14,.36,.14,'#56647e')}
  // Lobby rug and sofa.
  box(floor,0,.105,3.65,4.5,.035,1.45,'#d2cbe2');for(let x=-1.95;x<2;x+=.26)box(floor,x,.13,3.65,.025,.012,1.3,'#f5e9f5',{cast:false});
  box(floor,0,.55,3.65,2.45,.7,.62,'#7f98be');box(floor,0,.92,3.42,2.45,.22,.3,'#96abd0');box(floor,-1.08,.93,3.65,.3,.42,.72,'#7388ae');box(floor,1.08,.93,3.65,.3,.42,.72,'#7388ae');
  box(floor,0,.38,4.9,1.15,.1,.5,'#9c7557');cylinder(floor,0,.2,4.9,.18,.18,.35,'#886547');
  // Plants: ceramic pots, stems and rounded leaves.
  [[-8.7,-4],[-8.8,4.5],[8.7,-4],[8.65,4.5],[-2.5,1.9],[2.4,1.9]].forEach(([x,z],i)=>{cylinder(floor,x,.25,z,.28,.38,.42,i%2?'#d1a795':'#c9b7a0');cylinder(floor,x,.76,z,.045,.06,.7,'#6a895a');for(let n=0;n<7;n++){const a=n*2.4,r=.28+(n%2)*.12;sphere(floor,x+Math.cos(a)*r,.85+(n%3)*.16,z+Math.sin(a)*r,.18,.32,.12,n%2?'#76a66d':'#5e9364').rotation.z=Math.cos(a)*.5}});

  const dogs=[],raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),ground=new THREE.Plane(new THREE.Vector3(0,1,0),-.08),hit=new THREE.Vector3();let drag=null;
  function makeDog(d,i){const g=new THREE.Group(),rig=new THREE.Group(),head=new THREE.Group(),coat=roleColors[i],cream='#f5dfc2',brown=['#725044','#8d5e43','#a36c46','#63504b','#795a47'][i%5],legs=[];g.add(rig);rig.add(head);head.position.set(0,1.03,-.24);
    // Smaller rounded dog meshes with hinged legs for a visible alternating walk cycle.
    for(const [x,z,phase] of [[-.23,-.28,0],[.23,-.28,Math.PI],[-.23,.27,Math.PI],[.23,.27,0]]){const leg=new THREE.Group();leg.position.set(x,.34,z);rig.add(leg);sphere(leg,0,-.08,0,.105,.2,.12,coat);sphere(leg,0,-.21,-.045,.135,.075,.19,cream);leg.userData.phase=phase;legs.push(leg)}
    sphere(rig,0,.58,-.03,.48,.43,.55,coat);sphere(rig,0,.72,-.13,.22,.27,.29,cream);
    sphere(head,0,.2,0,.53,.51,.49,cream);
    const earL=sphere(head,-.47,.02,.05,.19,.42,.17,brown),earR=sphere(head,.47,.02,.05,.19,.42,.17,brown);earL.rotation.z=-.25;earR.rotation.z=.25;
    sphere(head,0,.02,-.42,.32,.22,.31,cream);sphere(head,0,.075,-.68,.12,.095,.11,'#28212b');
    for(const x of [-.19,.19]){sphere(head,x,.28,-.39,.045,.07,.03,'#292630');sphere(head,x-.012,.305,-.415,.014,.02,.01,'#ffffff')}
    sphere(head,0,-.08,-.35,.07,.035,.025,'#d98687');
    const band=box(rig,0,.94,-.1,.56,.12,.46,coat);band.rotation.x=.22;sphere(rig,.29,.84,-.35,.11,.12,.08,cream);
    const tail=new THREE.Group();tail.position.set(0,.62,.45);rig.add(tail);sphere(tail,0,.08,.19,.13,.13,.28,brown);
    if(i===0){cylinder(head,0,.76,-.02,.18,.26,.1,'#d5b154');sphere(head,0,.85,-.02,.16,.11,.13,'#e8ca72')}
    else if(i===1||i===7){for(const x of [-.52,.52]){const h=cylinder(head,x,.2,.02,.09,.09,.23,'#34415f');h.rotation.z=Math.PI/2}const arch=new THREE.Mesh(new THREE.TorusGeometry(.47,.07,10,28,Math.PI),mat('#34415f'));arch.position.set(0,.38,.01);arch.rotation.z=Math.PI;head.add(arch)}
    else if(i===3){for(const x of [-.2,.2]){const rim=new THREE.Mesh(new THREE.TorusGeometry(.115,.03,8,18),mat('#61475c'));rim.position.set(x,.3,-.4);head.add(rim)}box(head,0,.3,-.4,.21,.03,.03,'#61475c')}
    else if(i===5){sphere(head,0,.72,-.04,.14,.1,.07,'#e68ca7');sphere(head,-.15,.73,-.04,.12,.11,.07,'#e68ca7');sphere(head,.15,.73,-.04,.12,.11,.07,'#e68ca7')}
    else if(i===9){box(rig,0,.64,-.51,.2,.25,.05,'#fff8ed');box(rig,0,.64,-.54,.13,.05,.015,'#67a683')}
    g.scale.setScalar(.58);g.traverse(o=>{if(o.isMesh){o.userData.agentIndex=i;o.castShadow=true}});g.position.set(...toWorld(...(d.zone||[50,50])));g.userData={index:i,mode:'idle',goal:g.position.clone(),home:g.position.clone(),speed:0,rig,head,legs,tail,desiredYaw:0};scene.add(g);dogs.push(g);return g;
  }
  function toWorld(px,pz){return [(px-50)*.18,0,(pz-50)*.105]}
  function toScreen(v){const p=v.clone();p.y+=1.28;p.project(camera);const r=root.getBoundingClientRect();return {x:(p.x*.5+.5)*r.width,y:(-.5*p.y+.5)*r.height}}
  function labelFor(i){let el=labels.querySelector(`[data-dog-label="${i}"]`);if(!el){el=document.createElement('button');el.type='button';el.className='dog-label';el.dataset.dogLabel=i;el.innerHTML=`<b>${agents[i].name}</b><small>idle</small>`;el.title=agents[i].role;el.onclick=()=>onSelect(i);labels.append(el)}return el}
  agents.forEach(makeDog);
  function status(i,text,kind='idle'){const e=labelFor(i);e.querySelector('small').textContent=text;e.dataset.status=kind;dogs[i].userData.mode=kind}
  function moveTo(i,px,pz,statusText='working',kind='working'){const g=dogs[i],pos=toWorld(px,pz);g.userData.goal.set(pos[0],.08,pos[2]);g.userData.mode=kind;g.userData.speed=0;g.userData.desiredYaw=0;status(i,statusText,kind)}
  function meet(){const xs=[-2.36,-1.18,0,1.18,2.36];dogs.forEach((g,i)=>{const row=i<5?-1:1,col=i%5;g.userData.mode='meeting';g.userData.desiredYaw=row<0?Math.PI:0;g.userData.goal.set(xs[col],.08,row*1.58);status(i,'In meeting','meeting')})}
  function wander(){dogs.forEach((g,i)=>{if(g.userData.mode==='meeting'||g.userData.mode==='working'||g.userData.mode==='waiting')return;const [x,z]=toWorld(agents[i].zone[0]+(Math.random()*6-3),agents[i].zone[1]+(Math.random()*6-3));g.userData.goal.set(clamp(x,-8.6,8.6),.08,clamp(z,-4.6,4.6));g.userData.mode='idle'})}
  function release(){dogs.forEach((g,i)=>{g.userData.mode='idle';g.userData.goal.copy(g.userData.home);status(i,'Idle','idle')})}
  function setStatus(i,t,k){status(i,t,k)}
  const canvas=renderer.domElement;
  function coords(e){const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1)}
  canvas.addEventListener('pointerdown',e=>{coords(e);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(dogs,true);if(!hits.length)return;const i=hits[0].object.userData.agentIndex;if(i==null||dogs[i].userData.mode==='working'||dogs[i].userData.mode==='meeting'||dogs[i].userData.mode==='waiting')return;drag={i,x:e.clientX,y:e.clientY,moved:false};dogs[i].userData.mode='drag';dogs[i].position.y=.58;canvas.setPointerCapture(e.pointerId);e.preventDefault()});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;coords(e);raycaster.setFromCamera(pointer,camera);if(raycaster.ray.intersectPlane(ground,hit)){const g=dogs[drag.i];g.position.x=clamp(hit.x,-8.7,8.7);g.position.y=.58;g.position.z=clamp(hit.z,-4.6,4.6);g.userData.goal.copy(g.position);g.userData.home.set(g.position.x,.08,g.position.z);if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>5)drag.moved=true}});
  canvas.addEventListener('pointerup',()=>{if(!drag)return;const i=drag.i,moved=drag.moved,g=dogs[i];g.userData.mode='idle';g.userData.goal.y=.08;status(i,'Idle','idle');drag=null;if(!moved)onSelect(i);else onPosition(i,g.position.x/.18+50,g.position.z/.105+50)});
  let ro=new ResizeObserver(()=>{const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight),aspect=w/h,view=Math.max(6.8,12.2/aspect);camera.left=-view*aspect;camera.right=view*aspect;camera.top=view;camera.bottom=-view;camera.updateProjectionMatrix();renderer.setSize(w,h)});ro.observe(root);
  let t=0,last=performance.now();function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;dogs.forEach((g,i)=>{const u=g.userData,mode=u.mode,diff=u.goal.clone().sub(g.position);diff.y=0;const len=diff.length();let walking=false;
    if(mode==='drag'){g.position.y=.58}
    else if(len>.055){diff.normalize();let steer=diff.clone();const gap=.78;for(const other of dogs){if(other===g||other.userData.mode==='drag')continue;const away=g.position.clone().sub(other.position);away.y=0;const d=away.length();if(d>0&&d<gap){away.normalize();steer.addScaledVector(away,(gap-d)*2.4)}}if(steer.lengthSq()<.02){u.speed=0}else{steer.normalize();const step=Math.min(len,dt*1.22);const candidate=g.position.clone().addScaledVector(steer,step);let blocked=false;for(const other of dogs){if(other===g||other.userData.mode==='drag')continue;if(candidate.distanceTo(other.position)<gap*.92){blocked=true;break}}if(!blocked){g.position.copy(candidate);walking=true;const desired=Math.atan2(steer.x,steer.z)+Math.PI;u.desiredYaw=desired;u.speed=1}}g.position.y+=(.08-g.position.y)*Math.min(1,dt*8)}
    else {u.speed=0;g.position.y+=(.08-g.position.y)*Math.min(1,dt*8);if(mode==='idle')g.position.y+=Math.sin(t*2+i)*.003}
    const turn=Math.atan2(Math.sin(u.desiredYaw-g.rotation.y),Math.cos(u.desiredYaw-g.rotation.y));g.rotation.y+=turn*Math.min(1,dt*7);
    const stride=walking?Math.sin(t*11+i*.7):mode==='working'?Math.sin(t*5+i)*.22:0;u.legs.forEach((leg,n)=>{leg.rotation.x=walking?Math.sin(t*11+i*.7+leg.userData.phase)*.62:mode==='working'&&n<2?Math.sin(t*7+i)*.13:0});u.rig.position.y=walking?Math.abs(stride)*.035:0;u.tail.rotation.x=Math.sin(t*7+i)*.16;u.head.rotation.x=mode==='working'?Math.sin(t*4+i)*.035:0;
    const p=toScreen(g.position);const l=labelFor(i);l.style.transform=`translate(-50%,-100%) translate(${p.x}px,${p.y}px)`;l.style.zIndex=String(Math.round(1000-p.y));l.hidden=p.x<-50||p.x>root.clientWidth+50||p.y<-20||p.y>root.clientHeight+30});renderer.render(scene,camera)}requestAnimationFrame(frame);
  const timer=setInterval(wander,9000);
  return {meet,moveTo,status,setStatus,wander,release,toWorld,dispose(){clearInterval(timer);ro.disconnect();renderer.dispose();scene.clear()}};
}
