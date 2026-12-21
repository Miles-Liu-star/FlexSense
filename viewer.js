"use strict";
function plot(c,commands,color){
  const tools={};
  let tool,x=0,y=0,region=false;
  c.strokeStyle=c.fillStyle=color;
  for(const line of commands){
    if(line.startsWith("%ADD")){
      const [,id,type,params]=line.match(/ADD(\d+)(\w+),([^*]+)/);
      tools[id]=[type,...params.split("X").map(Number)];
      continue;
    }
    if(line.startsWith("G54")){tool=tools[Number(line.slice(4,-1))];continue}
    if(line==="G36*"){region=true;c.beginPath();continue}
    if(line==="G37*"){region=false;c.fill("evenodd");continue}
    const [,op,X,Y,I,J,d]=line.match(/^G0(\d)X(-?\d+)Y(-?\d+)(?:I(-?\d+)J(-?\d+))?D0(\d)\*/);
    const u=X/1e5,v=Y/1e5;
    if(d==="2"){if(region)c.moveTo(u,v)}
    else if(d==="3"){
      const [type,a,b,f,g,h]=tool;
      c.beginPath();
      if(type==="C")c.arc(u,v,a/2,0,Math.PI*2);
      else if(type==="RoundRect"){
        const w=Math.max(Math.abs(b),Math.abs(g))+a/2;
        const l=Math.max(Math.abs(f),Math.abs(h))+a/2;
        c.roundRect(u-w,v-l,2*w,2*l,a/2);
      }else c.roundRect(u-a/2,v-b/2,a,b,type==="O"?Math.min(a,b)/2:0);
      c.fill();
    }else{
      if(!region){c.beginPath();c.moveTo(x,y);c.lineWidth=tool[1]}
      if(op==="1")c.lineTo(u,v);
      else{
        const cx=x+I/1e5,cy=y+J/1e5;
        const start=Math.atan2(y-cy,x-cx);
        c.arc(cx,cy,Math.hypot(x-cx,y-cy),start,x===u&&y===v?start+(op==="2"?-2:2)*Math.PI:Math.atan2(v-cy,u-cx),op==="2");
      }
      if(!region)c.stroke();
    }
    x=u;y=v;
  }
}
function surface(side){
  const {width:w,height:h,layers}=boardData;
  const canvas=document.createElement("canvas");
  canvas.width=2048;
  canvas.height=Math.round(2048*h/w);
  const c=canvas.getContext("2d");
  c.setTransform(canvas.width/w,0,0,-canvas.height/h,0,canvas.height);
  c.fillStyle="#053934";
  c.fillRect(0,0,w,h);
  c.lineCap="round";
  const [copper,mask,silk]=layers[side-1];
  plot(c,copper,"#137863");
  plot(c,mask,"#ffda91");
  plot(c,silk,"#e4f7eb");
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;
  return new THREE.MeshStandardMaterial({map:texture,roughness:.63,metalness:.25});
}

function makePCB(){
  const {width:w,height:h,depth,vias}=boardData;
  const shape=new THREE.Shape();
  shape.moveTo(0,0);shape.lineTo(w,0);shape.lineTo(w,h);shape.lineTo(0,h);shape.closePath();
  for(const [x,y,hole] of vias){
    const cut=new THREE.Path();
    cut.absarc(x,y,hole/2,0,2*Math.PI,true);
    shape.holes.push(cut);
  }
  const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:6});
  const {position,uv}=geometry.attributes;
  const sides=geometry.groups[1].start;
  let bottom=0;
  for(let i=0;i<sides;i++){
    uv.setXY(i,position.getX(i)/w,position.getY(i)/h);
    if(position.getZ(i)===0)bottom++;
  }
  geometry.clearGroups();
  geometry.addGroup(0,bottom,0);
  geometry.addGroup(bottom,sides-bottom,1);
  geometry.addGroup(sides,position.count-sides,2);
  geometry.center();
  geometry.scale(1/w,1/w,1/w);
  return new THREE.Mesh(geometry,[surface(2),surface(1),new THREE.MeshStandardMaterial({color:0xb79a67,roughness:.72})]);
}

function startViewer(prefix,board){
  const control=id=>document.getElementById(prefix+id);
  const host=control("stage"),canvas=control("board");
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(33,1,.1,10);

  scene.add(board,new THREE.HemisphereLight(0xedffff,0xc4dcfa,1.7));
  const key=new THREE.DirectionalLight(0xfff4dc,1.55);
  key.position.set(-2,3,4);
  const rim=new THREE.DirectionalLight(0x98ffff,2);
  rim.position.set(3,1,-2);
  scene.add(key,rim);
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let auto=!reduced.matches,visible=false,frame=0,last=0;
  let yaw=-.41,pitch=-.46,zoom=1,dist=0;
  const points=new Map();
  const play=control("spin");
  function updateLabel(){
    control("plus").ariaLabel=t("Zoom in","放大");
    control("minus").ariaLabel=t("Zoom out","缩小");
    play.textContent=auto?"Ⅱ":"▷";
    play.ariaLabel=auto?t("Pause rotation","暂停旋转"):t("Rotate","自动旋转");
    control("reset").ariaLabel=t("Reset view","重置视角");
    canvas.ariaLabel=(prefix?"HP-MAIN-R1":"HP-FLEX-R1")+t(". Drag or use arrow keys to rotate.","。拖动或使用方向键旋转。");
    control("hint").textContent=t("Drag to rotate","拖动旋转");
  }
  function draw(now){
    frame=0;
    if(!visible||document.hidden)return;
    if(auto)yaw+=Math.min(50,now-last)*.00021;
    last=now;
    board.rotation.set(pitch,yaw,-.18,"XYZ");
    camera.position.z=2.1*Math.max(1,1/camera.aspect)/zoom;
    renderer.render(scene,camera);
    if(auto)request();
  }
  function request(){if(!frame)frame=requestAnimationFrame(draw)}
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    request();
  }
  function change(dx=0,dy=0,factor=1){
    if(auto){auto=false;updateLabel()}
    yaw+=dx;pitch+=dy;
    zoom=Math.min(2.2,Math.max(.72,zoom*factor));
    request();
  }
  function distance(){
    const [a,b]=points.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    points.set(e.pointerId,e);
    if(points.size===2)dist=distance();
    change();
  };
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>points.delete(e.pointerId);
  canvas.onpointermove=e=>{
    const prev=points.get(e.pointerId);
    if(!prev)return;
    points.set(e.pointerId,e);
    if(points.size===2){
      const next=distance();
      if(dist)change(0,0,next/dist);
      dist=next;
    }else change((e.x-prev.x)*.009,(e.y-prev.y)*.009);
  };
  canvas.addEventListener("wheel",e=>{
    if(document.activeElement!==canvas&&!e.ctrlKey)return;
    e.preventDefault();change(0,0,Math.exp(-e.deltaY*.001));
  },{passive:false});
  canvas.onkeydown=e=>{
    const action={ArrowLeft:[-.15],ArrowRight:[.15],ArrowUp:[0,-.15],ArrowDown:[0,.15],"+":[0,0,1.1],"-":[0,0,.9]}[e.key];
    if(action){e.preventDefault();change(...action)}
  };
  control("reset").onclick=()=>{yaw=-.41;pitch=-.46;zoom=1;change()};
  control("plus").onclick=()=>change(0,0,1.13);
  control("minus").onclick=()=>change(0,0,1/1.13);
  play.onclick=()=>{auto=!auto;updateLabel();request()};
  reduced.onchange=()=>{auto=!reduced.matches;updateLabel();request()};
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()}).observe(host);
  document.addEventListener("visibilitychange",request);
  document.addEventListener("language",updateLabel);
  updateLabel();resize();
}

function unavailable(prefix,error){
  console.error(error);
  const stage=document.getElementById(prefix+"stage");
  stage.classList.add("blank-stage");
  const label=()=>stage.textContent=t("3D view unavailable","三维视图暂不可用");
  document.addEventListener("language",label);
  label();
  document.getElementById(prefix+"controls").hidden=true;
}

const legacy=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  legacy.disconnect();
  const file=document.createElement("script");
  file.src="assets/board.js";
  file.onload=()=>{
    try{startViewer("pcb-",makePCB())}catch(error){unavailable("pcb-",error)}
  };
  file.onerror=e=>unavailable("pcb-",e);
  document.head.append(file);
},{rootMargin:"250px"});
legacy.observe($("#reader-model"));

const media=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(!isIntersecting)target.pause();
});
for(const video of document.querySelectorAll("video")){
  media.observe(video);
  video.onplay=()=>document.querySelectorAll("video").forEach(other=>{if(other!==video)other.pause()});
}

// The local STEP export uses tightly packed float vectors and unsigned short indices.
async function sampleAssembly(){
  const bytes=Uint8Array.from(atob(sampleGzip),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  const buffer=await new Response(stream).arrayBuffer();
  const length=new DataView(buffer).getUint32(12,true);
  const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,length)));
  function read(id){
    const a=gltf.accessors[id],view=gltf.bufferViews[a.bufferView];
    const Type=a.componentType===5126?Float32Array:Uint16Array;
    return new Type(buffer,28+length+(view.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==="VEC3"?3:1));
  }
  const parts=[];
  let vertices=0,indices=0;
  function visit(id,parent){
    const n=gltf.nodes[id];
    const local=new THREE.Matrix4().compose(new THREE.Vector3(...(n.translation||[])),
      new THREE.Quaternion(...(n.rotation||[])),new THREE.Vector3(...(n.scale||[1,1,1])));
    const matrix=parent.clone().multiply(local);
    if(n.mesh!==undefined)for(const p of gltf.meshes[n.mesh].primitives){
      const xyz=read(p.attributes.POSITION),normals=read(p.attributes.NORMAL),tri=read(p.indices);
      const color=gltf.materials[p.material].pbrMetallicRoughness.baseColorFactor;
      parts.push({xyz,normals,tri,color,matrix});
      vertices+=xyz.length;
      indices+=tri.length;
    }
    for(const child of n.children||[])visit(child,matrix);
  }
  for(const id of gltf.scenes[0].nodes)visit(id,new THREE.Matrix4());
  const pos=new Float32Array(vertices),normal=new Float32Array(vertices),rgb=new Float32Array(vertices);
  const index=new Uint32Array(indices),vec=new THREE.Vector3();
  let offset=0,k=0;
  for(const {xyz,normals,tri,color,matrix} of parts){
    for(const i of tri)index[k++]=offset/3+i;
    for(let i=0;i<xyz.length;i+=3){
      vec.fromArray(xyz,i).applyMatrix4(matrix).toArray(pos,offset);
      vec.fromArray(normals,i).transformDirection(matrix).toArray(normal,offset);
      vec.fromArray(color).toArray(rgb,offset);
      offset+=3;
    }
  }
  const geometry=new THREE.BufferGeometry();
  for(const [name,data] of Object.entries({position:pos,normal,color:rgb}))geometry.setAttribute(name,new THREE.BufferAttribute(data,3));
  geometry.setIndex(new THREE.BufferAttribute(index,1));
  geometry.center();
  const size=geometry.boundingBox.getSize(vec);
  geometry.scale(...Array(3).fill(1/Math.max(size.x,size.y,size.z)));
  return new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.58,metalness:.12}));
}
sampleAssembly().then(mesh=>startViewer("",mesh)).catch(error=>unavailable("",error));
