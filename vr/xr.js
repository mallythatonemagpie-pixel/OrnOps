'use strict';
(() => {
const canvas=document.getElementById('preview'), enter=document.getElementById('enter'),status=document.getElementById('status');
const gl=canvas.getContext('webgl',{xrCompatible:true,alpha:false,antialias:true});
if(!gl){status.textContent='WebGL unavailable. Use the original dashboards.';return;}
const V='attribute vec3 p;attribute vec3 c;attribute vec2 uv;uniform mat4 vp;varying vec3 color;varying vec2 tex;void main(){gl_Position=vp*vec4(p,1.);color=c;tex=uv;gl_PointSize=3.;}';
const F='precision mediump float;varying vec3 color;varying vec2 tex;uniform sampler2D image;uniform float textured;void main(){gl_FragColor=vec4(color,1.);if(textured>.5)gl_FragColor=texture2D(image,tex);}';
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,V));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,F));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
const p=gl.getAttribLocation(prog,'p'),c=gl.getAttribLocation(prog,'c'),uv=gl.getAttribLocation(prog,'uv'),vp=gl.getUniformLocation(prog,'vp'),textured=gl.getUniformLocation(prog,'textured');
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),scale=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const matrix=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[i*4+j]+=a[k*4+j]*b[i*4+k];return o;};
function perspective(aspect){const n=.05,f=80,s=1/Math.tan(Math.PI/5);return new Float32Array([s/aspect,0,0,0,0,s,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
const translation=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
function mesh(vertices,mode=gl.TRIANGLES){const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);return {buffer,count:vertices.length/8,mode};}
function vertex(v,pos,col,tex=[0,0]){v.push(...pos,...col,...tex);}
function tri(v,a,b,d,col){[a,b,d].forEach(x=>vertex(v,x,col));}
function quad(v,a,b,d,e,col){tri(v,a,b,d,col);tri(v,a,d,e,col);}
function line(v,a,b,col){vertex(v,a,col);vertex(v,b,col);}
function ellipsoid(v,center,r,col){const pt=(a,b)=>add(center,[r[0]*Math.cos(b)*Math.cos(a),r[1]*Math.sin(b),r[2]*Math.cos(b)*Math.sin(a)]);for(let j=0;j<8;j++)for(let i=0;i<16;i++){const a=i*Math.PI/8,b=j*Math.PI/8-Math.PI/2,d=Math.PI/8,shade=.72+.28*Math.sin(b+d/2);quad(v,pt(a,b),pt(a+d,b),pt(a+d,b+d),pt(a,b+d),scale(col,shade));}}
function draw(m,mat,texture){gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);for(const [loc,size,offset] of [[p,3,0],[c,3,12],[uv,2,24]]){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,32,offset);}gl.uniformMatrix4fv(vp,false,mat);gl.uniform1f(textured,texture?1:0);if(texture)gl.bindTexture(gl.TEXTURE_2D,texture);gl.drawArrays(m.mode,0,m.count);}
let seed=107;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
const ground=[],grid=[],mountains=[],stars=[],clouds=[],rain=[];
quad(ground,[-8,0,-8],[8,0,-8],[8,0,8],[-8,0,8],[.055,.13,.16]);
for(let i=-8;i<=8;i++){line(grid,[i,.012,-8],[i,.012,8],[.10,.27,.30]);line(grid,[-8,.012,i],[8,.012,i],[.10,.27,.30]);}
// Illuminated radial deck, low railing and station pedestal anchors.
for(let i=0;i<128;i++){const a=i*Math.PI/64,b=(i+1)*Math.PI/64;const at=(r,h,t)=>[Math.cos(t)*r,h,Math.sin(t)*r];for(const r of [2.9,4.9,6.8])line(grid,at(r,.025,a),at(r,.025,b),r===4.9?[.22,.62,.57]:[.10,.27,.30]);quad(ground,at(6.85,.035,a),at(7.0,.035,a),at(7.0,.035,b),at(6.85,.035,b),[.08,.29,.32]);line(grid,at(7,1.05,a),at(7,1.05,b),[.15,.35,.39]);if(i%8===0)line(grid,at(7,.02,a),at(7,1.05,a),[.13,.31,.34]);}
for(let k=0;k<80;k++){const a=k*Math.PI/40,b=(k+1)*Math.PI/40,r=21;const h=1+rnd()*4;tri(mountains,[r*Math.cos(a),0,r*Math.sin(a)],[r*Math.cos(b),0,r*Math.sin(b)],[r*Math.cos((a+b)/2),h,r*Math.sin((a+b)/2)],[.075,.17+.06*rnd(),.21]);}
for(let i=0;i<170;i++){const a=rnd()*6.283,b=.2+rnd()*1.1;vertex(stars,[35*Math.cos(a)*Math.cos(b),35*Math.sin(b),35*Math.sin(a)*Math.cos(b)],[.35,.56,.63]);}
for(let i=0;i<20;i++){const a=rnd()*6.283,r=12+rnd()*6,base=[r*Math.cos(a),4+rnd()*2,r*Math.sin(a)];for(let k=0;k<5;k++)ellipsoid(clouds,add(base,[(rnd()-.5)*3,rnd()*1.1,(rnd()-.5)*2]),[1.2+rnd(),.5+rnd(),1+rnd()],[.65,.76,.81]);}
for(let i=0;i<500;i++){const a=rnd()*6.283,r=7+rnd()*8,x=Math.cos(a)*r,z=Math.sin(a)*r,y=rnd()*5;line(rain,[x,y,z],[x+.035,y+.21,z],[.23,.50,.66]);}
const world=[mesh(ground),mesh(grid,gl.LINES),mesh(mountains),mesh(stars,gl.POINTS)],cloud=mesh(clouds),rainMesh=mesh(rain,gl.LINES);
// Immersion layer: stationary atmospheric deck with a woodland research edge.
const terrain1609=[],forest1609=[],weather1609=[],fireflies1609=[],firefliesBalanced1609=[],firefliesLite1609=[];
function at1609(radius,h,angle){return [radius*Math.cos(angle),h,radius*Math.sin(angle)];}
function cone1609(v,x,z,y,h,r,col){
 for(let i=0;i<10;i++){const a=i*Math.PI/5,b=(i+1)*Math.PI/5;tri(v,[x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x,y+h,z],scale(col,.72+.28*(i/9)));}
}
for(let i=0;i<96;i++){
 const a=i*Math.PI/48,b=(i+1)*Math.PI/48;
 const h1=.35+.28*Math.sin(a*5),h2=.35+.28*Math.sin(b*5);
 quad(terrain1609,at1609(8,-.08,a),at1609(8,-.08,b),at1609(20,h2,b),at1609(20,h1,a),[.045,.12+.025*Math.sin(a*3),.09]);
 // subtle atmospheric rings, not a live radar display
 for(const rad of [2.75,3.1,3.5])line(weather1609,[-6+rad*Math.cos(a),.07,-3.5+rad*Math.sin(a)],[-6+rad*Math.cos(b),.07,-3.5+rad*Math.sin(b)],[.16,.57,.55]);
 if(i%8===0)line(weather1609,[-6,.08,-3.5],[-6+3.5*Math.cos(a),.08,-3.5+3.5*Math.sin(a)],[.1,.25,.29]);
 if(i%6===0){
  const x=2.7*Math.cos(a),z=2.7*Math.sin(a);
  line(weather1609,[x,.06,z],[x,.19,z],[.45,.95,.78]);
 }
}
for(let i=0;i<64;i++){
 const a=-.1+rnd()*Math.PI*.85,rad=8.7+rnd()*9,x=Math.cos(a)*rad,z=Math.sin(a)*rad,h=2.3+rnd()*3.6;
 cone1609(forest1609,x,z,0,h*.5,.17,[.19,.12,.075]);
 for(let k=0;k<3;k++)cone1609(forest1609,x,z,h*(.2+k*.17),h*.6,1.05*(1-k*.2),[.07,.27+.04*k,.16+.02*k]);
}
for(let i=0;i<360;i++){
 const a=rnd()*Math.PI*2,dist=1.3+rnd()*15,point=at1609(dist,.4+rnd()*5.2,a),color=i%4===0?[.86,.72,.32]:[.32,.83,.65];
 vertex(fireflies1609,point,color);if(i<190)vertex(firefliesBalanced1609,point,color);if(i<85)vertex(firefliesLite1609,point,color);
}
const terrainMesh1609=mesh(terrain1609),forestMesh1609=mesh(forest1609),weatherMesh1609=mesh(weather1609,gl.LINES),particleMesh1609=mesh(fireflies1609,gl.POINTS),particleBalanced1609=mesh(firefliesBalanced1609,gl.POINTS),particleLite1609=mesh(firefliesLite1609,gl.POINTS);
let quality1609='balanced',particles1609=true,mouse1609=[0,0],view1609=[0,0];
function rotate1609(yaw,pitch){
 const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch);
 return matrix(new Float32Array([a,0,-b,0,0,1,0,0,b,0,a,0,0,0,0,1]),new Float32Array([1,0,0,0,0,c,d,0,0,-d,c,0,0,0,0,1]));
}
const stations=[], W=1024,H=640;let scene=1,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,weather={status:'Awaiting regional model'},notebook={},session=null,space=null,layer=null,hover='',nextNavigation=null,contextLost=false;
const scenes=['Clear night','Cloud laboratory','Rain laboratory'];
function station(id,angle,title,subhead){const dir=[Math.sin(angle),0,-Math.cos(angle)],right=[Math.cos(angle),0,Math.sin(angle)],center=add(scale(dir,3.45),[0,1.65,0]),w=2.75,h=1.72;
const pt=(x,y)=>add(add(center,scale(right,(x-.5)*w)),[0,(.5-y)*h,0]),v=[];
for(const [x,y] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])vertex(v,pt(x,y),[1,1,1],[x,y]);
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d'),texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
const s={id,dir,right,center,w,h,title,subhead,cv,ctx,texture,mesh:mesh(v),buttons:[]};stations.push(s);return s;}
station('weather',-.98,'WeatherOps','REGIONAL MODEL / BUNINYONG');station('command',0,'Horizon XR','IMMERSIVE OPERATIONS CENTRE');station('nest',.98,'OrnOps','READ-ONLY LOCAL NOTEBOOK');station('lab',Math.PI,'Cloud Dynamics','CONCEPTUAL ATMOSPHERIC LAB');
function btn(s,x,y,w,label,action){const g=s.ctx,h=66;g.fillStyle=hover===s.id+action?'#adf2e2':'#20434e';g.fillRect(x,y,w,h);g.strokeStyle='#77d7c3';g.lineWidth=2;g.strokeRect(x,y,w,h);g.fillStyle=hover===s.id+action?'#071e24':'#dafff5';g.font='bold 25px system-ui';g.fillText(label,x+15,y+42,w-30);s.buttons.push({x,y,w,h,action});}
function text(g,t,x,y,size=30,color='#d6eeed'){g.fillStyle=color;g.font=size+'px system-ui';g.fillText(String(t),x,y,W-x-28);}
function redraw(){previewDirty28=true;for(const s of stations){const g=s.ctx;s.buttons=[];g.fillStyle='#0d202b';g.fillRect(0,0,W,H);g.strokeStyle='#64c7ba';g.lineWidth=5;g.strokeRect(3,3,W-6,H-6);g.fillStyle='#143641';g.fillRect(0,0,W,100);text(g,s.subhead,32,36,22,'#86d8ca');text(g,s.title,30,82,46,'#f0fffc');g.strokeStyle='#325763';g.beginPath();g.moveTo(32,120);g.lineTo(992,120);g.stroke();
if(s.id==='command'){text(g,'360° field operations',32,188,48);text(g,'Look left for weather, right for nest records.',32,250);text(g,'Turn around for the atmospheric laboratory.',32,300);text(g,'Current environment: '+scenes[scene],32,371,32,'#8ce3d3');btn(s,32,445,304,'Next environment','scene');btn(s,352,445,304,paused?'Resume effects':'Pause effects','pause');btn(s,672,445,320,'Refresh data','refresh');btn(s,32,540,304,'Exit immersive VR','exit');btn(s,352,540,304,particles1609?'Particles on':'Particles off','particles1609');btn(s,672,540,320,'Quality: '+quality1609,'quality1609');}
if(s.id==='weather'){const w=weather.data||{};const metric=(x,u)=>Number.isFinite(x)?x+u:'—';text(g,'Temperature',32,170,29,'#8cc2c4');text(g,metric(w.temperature_2m,' °C'),32,235,64);text(g,'Humidity',530,170,29,'#8cc2c4');text(g,metric(w.relative_humidity_2m,' %'),530,235,64);text(g,'Wind  '+metric(w.wind_speed_10m,' km/h'),32,310,36);text(g,'Cloud  '+metric(w.cloud_cover,' %'),530,310,36);text(g,weather.status,32,383,25,'#8ce3d3');text(g,'Open-Meteo · model, not official warnings',32,430,25);btn(s,32,540,304,'Refresh model','refresh');btn(s,352,540,380,'Open full WeatherOps','weather');}
if(s.id==='nest'){text(g,'Local saved notebook',32,174,35,'#8ce3d3');text(g,notebook.available?notebook.records+' saved records':'No readable local notebook',32,251,51);text(g,notebook.available?notebook.nests+' nest profiles · '+notebook.seasons+' seasons':'Existing data has not been copied or changed.',32,310,31);text(g,'Saved user records only; embedded archive excluded.',32,372,25);text(g,'No live bird detection or private location shown.',32,417,25);btn(s,32,540,380,'Open full OrnOps','nest');btn(s,430,540,300,'Refresh records','refresh');}
if(s.id==='lab'){text(g,scenes[scene],32,182,52);text(g,scene===0?'Clear-sky landscape and stars':scene===1?'Procedural 3D cloud masses':'Cloud masses with animated precipitation',32,250,32);text(g,'Educational visualization, not radar.',32,320,30,'#8ce3d3');text(g,'The weather model panel is separate.',32,372,29);btn(s,32,445,304,'Clear night','clear');btn(s,352,445,304,'Clouds','cloud');btn(s,672,445,320,'Rain','rain');btn(s,32,540,304,paused?'Resume effects':'Pause effects','pause');}
gl.bindTexture(gl.TEXTURE_2D,s.texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s.cv);}}
let loading=false;
async function refresh(){try{const d=JSON.parse(localStorage.getItem('ornops-v11-notebook'));notebook=d?.version===11&&Array.isArray(d.records)&&Array.isArray(d.nests)&&Array.isArray(d.seasons)?{available:true,records:d.records.length,nests:d.nests.length,seasons:d.seasons.length}:{};}catch{notebook={};}if(loading){redraw();return;}loading=true;weather={status:'Refreshing regional model…'};redraw();try{const response=await fetch('https://api.open-meteo.com/v1/forecast?latitude=-37.651&longitude=143.884&current=temperature_2m,relative_humidity_2m,wind_speed_10m,cloud_cover&timezone=Australia%2FMelbourne',{cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error('HTTP');const d=await response.json();if(!d.current||typeof d.current.time!=='string'||!Number.isFinite(d.current.temperature_2m))throw Error('Invalid model');weather={data:d.current,status:'Model valid '+d.current.time.replace('T',' ')+' local'};}catch{weather={status:'Model unavailable · retry when online'};}finally{loading=false;redraw();}}
function act(action){if(action==='scene')scene=(scene+1)%3;if(action==='clear')scene=0;if(action==='cloud')scene=1;if(action==='rain')scene=2;if(action==='pause'){paused=!paused;syncPause17019();}if(action==='particles1609')particles1609=!particles1609;if(action==='quality1609')quality1609=quality1609==='balanced'?'high':quality1609==='high'?'low':'balanced';if(action==='refresh')refresh();if(action==='exit'&&session)session.end().catch(()=>{});if(action==='weather'||action==='nest'){nextNavigation=action==='weather'?'../weatherops/index.html':'../ornops/index.html';if(session)session.end().catch(()=>{nextNavigation=null;});else location.href=nextNavigation;}redraw();}
function hit(pose){if(!pose)return null;const m=pose.transform.matrix,o=[m[12],m[13],m[14]],d=[-m[8],-m[9],-m[10]];let nearest=null;for(const s of stations){const den=dot(d,s.dir);if(den<.0001)continue;const t=dot(sub(s.center,o),s.dir)/den;if(t<0||t>(nearest?.t??Infinity))continue;const hit=sub(add(o,scale(d,t)),s.center),x=(dot(hit,s.right)/s.w+.5)*W,y=(.5-hit[1]/s.h)*H;if(x<0||x>W||y<0||y>H)continue;const button=s.buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);nearest={t,button,s,o,d};}return nearest;}
const rayBuffers=[];
function ray(pose,target,index){const rayBuffer=rayBuffers[index]??(rayBuffers[index]=gl.createBuffer());if(!pose)return;const m=pose.transform.matrix,o=[m[12],m[13],m[14]],d=[-m[8],-m[9],-m[10]],v=[];line(v,o,add(o,scale(d,target?.t??4)),[.46,1,.81]);gl.bindBuffer(gl.ARRAY_BUFFER,rayBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);return {buffer:rayBuffer,count:2,mode:gl.LINES};}
function render(mat,time,rays=[]){gl.enable(gl.DEPTH_TEST);for(const m of world)draw(m,mat);draw(terrainMesh1609,mat);draw(forestMesh1609,mat);draw(weatherMesh1609,mat);if(particles1609&&!paused){const drift=Math.sin(time*.00021)*.25;draw(quality1609==='low'?particleLite1609:quality1609==='high'?particleMesh1609:particleBalanced1609,matrix(mat,translation(drift+(session?0:mouse1609[0]*.14),.2+Math.sin(time*.00038)*.19,session?0:mouse1609[1]*.14)));}if(scene>0)draw(cloud,matrix(mat,translation(paused?0:Math.sin(time*.00014)*.75,0,0)));if(scene===2)draw(rainMesh,matrix(mat,translation(0,paused?0:-(time*.0012%1),0)));for(const s of stations)draw(s.mesh,mat,s.texture);for(const r of rays)if(r)draw(r,mat);}
var previewDirty28=true;let previewRaf28=0,lastView28=[0,0];
function preview(time){previewRaf28=0;if(session||contextLost)return;if(document.visibilityState==='hidden')return;
if(paused&&!previewDirty28){previewRaf28=requestAnimationFrame(preview);return;}
previewDirty28=false;lastView28=[view1609[0],view1609[1]];gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.025,.068,.11,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(!paused){view1609[0]+=(mouse1609[0]*.23-view1609[0])*.07;view1609[1]+=(mouse1609[1]*.08-view1609[1])*.07;}render(matrix(matrix(perspective(canvas.width/canvas.height),rotate1609(view1609[0],view1609[1])),translation(0,-1.55,0)),time);previewRaf28=requestAnimationFrame(preview);}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='hidden'&&!session&&!contextLost&&!previewRaf28){previewDirty28=true;previewRaf28=requestAnimationFrame(preview);}});
function xrFrame(time,frame){const active=frame.session;if(active!==session)return;active.requestAnimationFrame(xrFrame);const pose=frame.getViewerPose(space);if(!pose)return;let selected='',rays=[];for(const source of active.inputSources){const input=frame.getPose(source.targetRaySpace,space),target=hit(input);if(target?.button)selected=target.s.id+target.button.action;rays.push([input,target]);}if(selected!==hover){hover=selected;redraw();}gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer);gl.clearColor(.025,.068,.11,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);for(const view of pose.views){const viewport=layer.getViewport(view);gl.viewport(viewport.x,viewport.y,viewport.width,viewport.height);const mat=matrix(view.projectionMatrix,view.transform.inverse.matrix);render(mat,time,rays.map(([p,h],i)=>ray(p,h,i)));}}
async function start(){if(session)return;enter.disabled=true;try{session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','hand-tracking']});const active=session;active.addEventListener('end',()=>{session=null;hover='';layer=null;space=null;enter.disabled=contextLost;status.textContent=contextLost?'Graphics context lost. Reload the XR page to retry.':'VR ended. Your existing data is unchanged.';if(nextNavigation){const url=nextNavigation;nextNavigation=null;location.href=url;}else if(!contextLost){redraw();requestAnimationFrame(preview);}});await gl.makeXRCompatible();layer=new XRWebGLLayer(active,gl,{alpha:false,antialias:true});active.updateRenderState({baseLayer:layer,depthNear:.05,depthFar:80});try{space=await active.requestReferenceSpace('local-floor');}catch{const local=await active.requestReferenceSpace('local');space=local.getOffsetReferenceSpace(new XRRigidTransform({x:0,y:-1.6,z:0}));}if(session!==active)return;active.addEventListener('select',e=>{const target=hit(e.frame.getPose(e.inputSource.targetRaySpace,space));if(target?.button)act(target.button.action);});status.textContent='Immersive session running.';active.requestAnimationFrame(xrFrame);}catch(e){if(session){try{await session.end();}catch{session=null;}}enter.disabled=false;status.textContent='Unable to start VR: '+(e.message||'headset permission or graphics unavailable');}}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;enter.disabled=true;status.textContent='Graphics context lost. Reload the XR page to retry.';if(session)session.end().catch(()=>{});});
canvas.addEventListener('pointermove',e=>{if(session||e.pointerType==='touch')return;const b=canvas.getBoundingClientRect();mouse1609=[Math.max(-1,Math.min(1,(e.clientX-b.left)/b.width*2-1)),Math.max(-1,Math.min(1,(e.clientY-b.top)/b.height*2-1))];});canvas.addEventListener('pointerleave',()=>{mouse1609=[0,0];});
function syncPause17019(){const b=document.getElementById('pause17019');if(b){b.textContent=paused?'Resume scenery':'Pause scenery';b.setAttribute('aria-pressed',String(paused));}}
document.getElementById('pause17019')?.addEventListener('click',()=>act('pause'));syncPause17019();
enter.addEventListener('click',start);document.getElementById('scene').addEventListener('click',()=>act('scene'));document.getElementById('refresh').addEventListener('click',refresh);
document.getElementById('fx1609')?.addEventListener('click',()=>act('particles1609'));document.getElementById('quality1609')?.addEventListener('click',()=>act('quality1609'));
redraw();requestAnimationFrame(preview);refresh();
setInterval(()=>{if(document.visibilityState!=='hidden')refresh();},300000);
(async()=>{try{const supported=window.isSecureContext&&navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr');enter.disabled=!supported;status.textContent=supported?'Immersive VR available. Select Enter immersive VR.':'Immersive VR unavailable in this browser. Open this HTTPS site in Meta Quest Browser.';}catch{status.textContent='Could not check WebXR support. Use a compatible headset browser.';}})();
})();
