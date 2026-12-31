"use client";import{A as j,C as ee,E as te,F as re,G as ne,I as oe,m as K,o as S,r as M,z as Z}from"./chunk-35CJTCJ7.js";import{d as W,e as he,f as J}from"./chunk-NI67DA5F.js";var r=W(he(),1);var se=`
uniform int uTheme;
uniform vec4 uGlassRects[4];
uniform vec4 uGlassRadii;
uniform int uGlassCount;
uniform vec4 uSwirls[6];
uniform float uPointerLight;

vec3 refractGlass(vec2 uv) {
  vec2 pixel = uv * uCanvas;
  for (int i = 0; i < 4; i++) {
    if (i >= uGlassCount) break;
    vec4 rect = uGlassRects[i];
    vec2 local = pixel - rect.xy;
    vec2 edge = abs(local) - rect.zw;
    if (max(edge.x, edge.y) > 0.0 || max(edge.x, edge.y) < -32.0) continue;
    float radius = uGlassRadii[i];
    vec2 q = edge + radius;
    vec2 outer = max(q, 0.0);
    float corner = length(outer);
    float depth = radius - corner - min(max(q.x,q.y),0.0);
    if (depth < 0.0 || depth > 16.5) continue;
    vec2 axis = q.x > q.y ? vec2(1,0) : vec2(0,1);
    vec2 normal = sign(local) * (corner > 0.0001 ? outer / corner : axis);
    float u = 1.0 - depth / 16.5;
    float lift = 0.78 * (1.0 - sqrt(max(0.0, 1.0-u*u))) + 0.22 * u*u;
    float dist = length(pixel - (uPointer + 1.0) * 0.5 * uCanvas);
    float glint = uPointerLight * (1.0 - smoothstep(0.0, 175.0, dist)) * u * u;
    return vec3(uv - normal * min(54.0, rect.w * 0.3) * lift / uCanvas, glint);
  }
  return vec3(uv, 0.0);
}

// The four-layer desktop preset. A rotation matrix applies the twist directly,
// avoiding polar-coordinate singularities at the middle of the screen.
vec3 fibers(vec2 st, float time) {
  vec2 uv = (st * 2.0 - 1.0) * vec2(uCanvas.x / uCanvas.y, -1.0);
  const vec3 lines = vec3(20.,14.,53.) / 255.;
  const vec3 glow = vec3(52.,55.,160.) / 255.;
  float s = sin(0.25 * time), c = cos(0.25 * time);
  vec2 p = mat2(c,-s,s,c) * uv * 0.5;
  vec3 color = vec3(0);
  for (int i = 1; i <= 4; i++) {
    float fi = float(i);
    p += 0.015 * sin(p.yx * fi * 3.0 + time * (0.15 + fi * 0.08));
    float twist = sin(length(p) * 5.0 - time * 1.2 + fi) * 0.1;
    s = sin(twist);
    c = cos(twist);
    p = mat2(c,s,-s,c) * p;
    float stripe = abs(sin(p.x * (5.0 + fi * 2.0) + sin(p.y * 3.0 + time)));
    float bloom = exp(-10.0 * abs(sin(p.x * 3.0 + time + fi)));
    color += (lines * pow(max(0.0, 1.0 - stripe),16.0) + glow * bloom * 0.8) / fi;
  }
  float center = exp(-2.2 * dot(uv,uv));
  float cloud = exp(-1.5 * length(uv + vec2(sin(time * 0.3) * 0.25, cos(time * 0.25) * 0.18)));
  color += (lines * 0.85567 - glow * 0.06186) * center + (lines * 0.19588 + glow * 0.2268) * cloud;
  color *= 1.0 - 0.8 * smoothstep(0.35, 1.45, length(uv));
  color = 1.0 - exp(-color * 2.0);
  color.b *= 1.25;
  return vec3(18.,15.,23.)/255.0 + color;
}

vec3 iridescence(vec2 st) {
  vec2 aspect = uCanvas / min(uCanvas.x,uCanvas.y);
  for (int k = 0; k < 6; k++) {
    vec4 swirl = uSwirls[k];
    if (swirl.w == 0.0) continue;
    vec2 delta = (st - swirl.xy) * aspect;
    float angle = swirl.w * exp(-dot(delta,delta) / (swirl.z * swirl.z));
    float c = cos(angle), s = sin(angle);
    st = swirl.xy + mat2(c,s,-s,c) * delta / aspect;
  }
  vec2 uv = (st * 2.0 - 1.0) * aspect / 0.9;
  float t = uTime * 0.9;
  float d = -t * 0.5;
  float a = 0.0;
  for (int i = 0; i < 8; i++) {
    a += cos(float(i) - d - a * uv.x);
    d += sin(uv.y * float(i) + a);
  }
  d += t * 0.5;
  vec3 col = vec3(cos(uv * vec2(d,a)) * 0.6 + 0.4, cos(a+d) * 0.5 + 0.5);
  col = cos(col * cos(vec3(d,a,2.5)) * 0.5 + 0.5) * vec3(142.,236.,252.)/255.0;
  float luma = dot(col,vec3(0.2126,0.7152,0.0722));
  return ((mix(vec3(luma),col,0.7) - 0.5) * 0.85 + 0.5) * 0.95;
}
`;function ie(R,w){let v=[...R.querySelectorAll(".st-carousel, .st-accordions, .st-final-panel")],g=!0,y=!0,a=()=>{g=!0},d=new ResizeObserver(()=>{y=!0,a()}),T=new MutationObserver(a);for(let f of v)d.observe(f),f.classList.contains("st-final-panel")||T.observe(f,{attributes:!0,attributeFilter:["style"]});d.observe(R),window.addEventListener("scroll",a,{passive:!0});let C=new Float32Array(v.length);return{measure(){if(!g)return;g=!1,y&&(v.forEach((u,E)=>{C[E]=parseFloat(getComputedStyle(u).borderTopLeftRadius)||0}),y=!1);let f=w.uCanvas.value.y,m=0;for(let u=0;u<v.length&&m<w.uGlassRects.value.length;u++){let E=v[u],c=E.getBoundingClientRect();c.top>=f||c.bottom<=0||!c.width||!c.height||E.style.opacity==="0"||(w.uGlassRects.value[m].set(c.left+c.width/2,f-c.top-c.height/2,c.width/2,c.height/2),w.uGlassRadii.value.setComponent(m,C[u]),m++)}w.uGlassCount.value=m},dispose(){d.disconnect(),T.disconnect(),window.removeEventListener("scroll",a),w.uGlassCount.value=0}}}var ce=W(J(),1),we=`
uniform vec2 uCanvas;
uniform float uTime;
uniform vec2 uPointer;
varying vec2 vUv;
${se}

void main() {
  vec3 glass = refractGlass(vUv);
  vec3 color;
  if (uTheme == 1) {
    color = fibers(glass.xy, uTime * 0.2);
  } else {
    color = iridescence(glass.xy);
  }
  gl_FragColor = vec4(color + vec3(0.53, 0.78, 1.0) * glass.z * 0.68, 1.0);
}
`,ge=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;function Ee({active:R,onStatusChange:w,theme:v,glassRoot:g}){let y=(0,r.useRef)(null),a=(0,r.useRef)(null),d=(0,r.useRef)(null),T=(0,r.useRef)(null),C=(0,r.useRef)(null),f=(0,r.useRef)([]),m=(0,r.useRef)(R),u=(0,r.useRef)(w);m.current=R,u.current=w;let E=(0,r.useRef)(null),c=(0,r.useRef)(new S(0,0)),le=(0,r.useRef)(new S(0,0)),q=(0,r.useRef)(0);return(0,r.useEffect)(()=>{let t=y.current,l=new ee,p=new re(-1,1,1,-1,0,1),i=new te(2,2),o=new j({vertexShader:ge,fragmentShader:we,uniforms:{uCanvas:{value:new S(1,1)},uTheme:{value:1},uGlassCount:{value:0},uGlassRects:{value:Array.from({length:4},()=>new M)},uGlassRadii:{value:new M},uSwirls:{value:Array.from({length:6},()=>new M(0,0,0,0))},uTime:{value:0},uPointer:{value:new S(0,0)},uPointerLight:{value:0}}});d.current=o;let x=new Z(i,o);l.add(x);let e;try{e=new oe({antialias:!1,powerPreference:"high-performance"})}catch(n){d.current=null,i.dispose(),o.dispose(),console.warn("Toolbox backdrop could not create a WebGL renderer:",n.message),u.current?.("fallback");return}e.outputColorSpace=K,e.domElement.style.width="100%",e.domElement.style.height="100%",e.domElement.style.display="block",t.appendChild(e.domElement);let A=new ne,F=window.matchMedia("(prefers-reduced-motion: reduce)"),D=()=>{let n=t.clientWidth||1,s=t.clientHeight||1,k=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(2073600/(n*s)));e.getPixelRatio()!==k&&e.setPixelRatio(k),e.setSize(n,s,!1),o.uniforms.uCanvas.value.set(n,s)},H=0,V=!0,P=!1,I=!1,b=!1,L=()=>{b||(b=!0,u.current?.("fallback"))},X=e.debug,ae=X.onShaderError;X.onShaderError=(...n)=>{ae?.(...n),L()},e.domElement.addEventListener("webglcontextlost",L);let O=(n=0)=>{if(b)return;H+=n,o.uniforms.uTime.value=H,C.current?.measure();let s=f.current;if(s.length){for(;s.length&&H-s[0].start>=3.2;)s.shift();for(let h=0;h<s.length;h++){let{x:ve,y:de,start:fe}=s[h],z=H-fe,me=o.uniforms.uSwirls.value[h],U=1+.4*z,pe=Math.exp(-z*1.35)-Math.exp(-z*10);me.set(ve,de,.21*U,3*pe*Math.min(1,(3.2-z)/.8)/(U*U))}for(let h=s.length;h<6;h++)o.uniforms.uSwirls.value[h].w=0}let k=le.current,ue=c.current,Q=Math.min(1,n*8);k.lerp(ue,Q),o.uniforms.uPointer.value.copy(k);let $=o.uniforms.uPointerLight;$.value+=(q.current-$.value)*Q;try{e.render(l,p),e.getContext().isContextLost()&&L(),!I&&!b&&(I=!0,u.current?.("live"))}catch(h){console.warn("Toolbox backdrop could not draw its first frame:",h.message),L()}},Y=()=>{if(a.current=null,!m.current||!V||document.hidden||b)return;let n=A.getDelta(),s=F.matches;O(P||s?0:n),P=!1,!s&&!b&&(a.current=requestAnimationFrame(Y))},G=()=>{!m.current||a.current!==null||!V||document.hidden||b||(P=!0,a.current=requestAnimationFrame(Y))};T.current=()=>{O(),G()};let B=()=>{D(),O()};if(D(),"ResizeObserver"in window){let n=new ResizeObserver(B);n.observe(t),E.current=n}else window.addEventListener("resize",B);let _=()=>{document.hidden||(P=!0,G())},N=new IntersectionObserver(n=>{V=n.some(s=>s.isIntersecting),G()});return N.observe(t),document.addEventListener("visibilitychange",_),F.addEventListener("change",G),()=>{a.current!==null&&cancelAnimationFrame(a.current),a.current=null,T.current=null,N.disconnect(),document.removeEventListener("visibilitychange",_),F.removeEventListener("change",G),e.domElement.removeEventListener("webglcontextlost",L),E.current?E.current.disconnect():window.removeEventListener("resize",B),i.dispose(),o.dispose(),e.dispose(),e.forceContextLoss(),e.domElement&&e.domElement.parentElement===t&&t.removeChild(e.domElement)}},[]),(0,r.useEffect)(()=>{let t=g?.current,l=d.current?.uniforms;if(!t||!l)return;let p=ie(t,l);return C.current=p,()=>{p.dispose(),C.current=null}},[g]),(0,r.useEffect)(()=>{let t=g?.current,l=d.current?.uniforms;if(!t||!l||v!=="light")return;let p=i=>{if(!i.isPrimary||i.button!==0||i.target.closest('dialog,header.st-header,input,textarea,[role="slider"]'))return;let{x:o,y:x}=l.uCanvas.value,e=f.current;e.length<6&&e.push({x:i.clientX/o,y:1-i.clientY/x,start:l.uTime.value})};return t.addEventListener("pointerdown",p,{passive:!0}),()=>{t.removeEventListener("pointerdown",p),f.current.length=0,l.uSwirls.value.forEach(i=>{i.w=0})}},[v,g]),(0,r.useEffect)(()=>{let t=d.current;t&&(t.uniforms.uTheme.value=v==="light"?2:1,T.current?.())},[R,v]),(0,r.useEffect)(()=>{let t=d.current,l=y.current;if(!t||!l)return;let p=o=>{let x=l.getBoundingClientRect(),e=(o.clientX-x.left)/(x.width||1)*2-1,A=-((o.clientY-x.top)/(x.height||1)*2-1);c.current.set(e,A),q.current=o.pointerType==="mouse"&&m.current?1:0},i=()=>{q.current=0};return window.addEventListener("pointermove",p,{passive:!0}),document.documentElement.addEventListener("pointerleave",i),()=>{window.removeEventListener("pointermove",p),document.documentElement.removeEventListener("pointerleave",i)}},[]),(0,ce.jsx)("div",{ref:y,className:"st-backdrop-surface"})}export{Ee as default};
/*!
 * GhostFibers and Iridescence shader portions adapted from React Bits for the Yanzu website.
 * MIT + Commons Clause License Condition v1.0
 *
 * Copyright (c) 2026 David Haz
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, and distribute the Software **as part of an application, website, or product**, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * ## Commons Clause Restriction
 *
 * You may use this Software, including for any commercial purpose, **so long as you do not sell, sublicense, or redistribute the components themselves-whether alone, in a bundle, or as a ported version.**
 *
 * ## No Warranty
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
