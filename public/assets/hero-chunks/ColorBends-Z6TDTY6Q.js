"use client";import{A as ke,C as Se,E as Te,F as qe,G as Le,I as Me,m as Re,o as T,p as se,r as W,z as be}from"./chunk-35CJTCJ7.js";import{d as oe,e as je,f as Ce}from"./chunk-NI67DA5F.js";var r=oe(je(),1);var Pe=`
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
`;function Be(B,y){let p=[...B.querySelectorAll(".st-carousel, .st-accordions, .st-final-panel")],b=!0,h=!0,g=()=>{b=!0},E=new ResizeObserver(()=>{h=!0,g()}),k=new MutationObserver(g);for(let f of p)E.observe(f),f.classList.contains("st-final-panel")||k.observe(f,{attributes:!0,attributeFilter:["style"]});E.observe(B),window.addEventListener("scroll",g,{passive:!0});let q=new Float32Array(p.length);return{measure(){if(!b)return;b=!1,h&&(p.forEach((d,x)=>{q[x]=parseFloat(getComputedStyle(d).borderTopLeftRadius)||0}),h=!1);let f=y.uCanvas.value.y,w=0;for(let d=0;d<p.length&&w<y.uGlassRects.value.length;d++){let x=p[d],u=x.getBoundingClientRect();u.top>=f||u.bottom<=0||!u.width||!u.height||x.style.opacity==="0"||(y.uGlassRects.value[w].set(u.left+u.width/2,f-u.top-u.height/2,u.width/2,u.height/2),y.uGlassRadii.value.setComponent(w,q[d]),w++)}y.uGlassCount.value=w},dispose(){E.disconnect(),k.disconnect(),window.removeEventListener("scroll",g),y.uGlassCount.value=0}}}var Fe=oe(Ce(),1),A=8,De=`
#define MAX_COLORS ${A}
uniform vec2 uCanvas;
uniform float uTime;
uniform float uSpeed;
uniform vec2 uRot;
uniform int uColorCount;
uniform vec3 uColors[MAX_COLORS];
uniform int uTransparent;
uniform float uScale;
uniform float uFrequency;
uniform float uWarpStrength;
uniform vec2 uPointer; // in NDC [-1,1]
uniform float uMouseInfluence;
uniform float uParallax;
uniform float uNoise;
uniform int uIterations;
uniform float uIntensity;
uniform float uBandWidth;
varying vec2 vUv;
${Pe}

void main() {
  float t = uTime * uSpeed;
  vec3 glass = refractGlass(vUv);
  vec2 sampleUv = glass.xy;
  vec2 p = sampleUv * 2.0 - 1.0;
  p += uPointer * uParallax * 0.1;
  vec2 rp = vec2(p.x * uRot.x - p.y * uRot.y, p.x * uRot.y + p.y * uRot.x);
  vec2 q = vec2(rp.x * (uCanvas.x / uCanvas.y), rp.y);
  q /= max(uScale, 0.0001);
  q /= 0.5 + 0.2 * dot(q, q);
  q += 0.2 * cos(t) - 7.56;
  vec2 shift = vec2(0.2 * cos(t) - 7.56);
  vec2 toward = (uPointer - rp);
  q += toward * uMouseInfluence * 0.2;

    for (int j = 0; j < 5; j++) {
      if (j >= uIterations - 1) break;
      vec2 rr = sin(1.5 * (q.yx * uFrequency) + 2.0 * cos(q * uFrequency));
      q += (rr - q) * 0.15;
      shift *= 0.85;
    }

    vec3 col = vec3(0.0);
    float a = 1.0;

    if (uColorCount > 0) {
      vec2 s = q;
      vec3 sumCol = vec3(0.0);
      float cover = 0.0;
      for (int i = 0; i < MAX_COLORS; ++i) {
            if (i >= uColorCount) break;
            s -= 0.01;
            vec2 r = sin(1.5 * (s.yx * uFrequency) + 2.0 * cos(s * uFrequency));
            float m0 = length(r + sin(5.0 * r.y * uFrequency - 3.0 * t + float(i)) / 4.0);
            float kBelow = clamp(uWarpStrength, 0.0, 1.0);
            float kMix = pow(kBelow, 0.3); // strong response across 0..1
            float gain = 1.0 + max(uWarpStrength - 1.0, 0.0); // allow >1 to amplify displacement
            vec2 disp = (r - s) * kBelow;
            vec2 warped = s + disp * gain;
            float spare = 1.0 - kBelow * gain;
            if (spare != 0.0) warped -= shift * spare;
            float m1 = length(warped + sin(5.0 * warped.y * uFrequency - 3.0 * t + float(i)) / 4.0);
            float m = mix(m0, m1, kMix);
            float w = 1.0 - exp(-uBandWidth / exp(uBandWidth * m));
            sumCol += uColors[i] * w;
            cover = max(cover, w);
      }
      col = clamp(sumCol, 0.0, 1.0);
      a = uTransparent > 0 ? cover : 1.0;
    } else {
        vec2 s = q;
        for (int k = 0; k < 3; ++k) {
            s -= 0.01;
            vec2 r = sin(1.5 * (s.yx * uFrequency) + 2.0 * cos(s * uFrequency));
            float m0 = length(r + sin(5.0 * r.y * uFrequency - 3.0 * t + float(k)) / 4.0);
            float kBelow = clamp(uWarpStrength, 0.0, 1.0);
            float kMix = pow(kBelow, 0.3);
            float gain = 1.0 + max(uWarpStrength - 1.0, 0.0);
            vec2 disp = (r - s) * kBelow;
            vec2 warped = s + disp * gain;
            float spare = 1.0 - kBelow * gain;
            if (spare != 0.0) warped -= shift * spare;
            float m1 = length(warped + sin(5.0 * warped.y * uFrequency - 3.0 * t + float(k)) / 4.0);
            float m = mix(m0, m1, kMix);
            col[k] = 1.0 - exp(-uBandWidth / exp(uBandWidth * m));
        }
        a = uTransparent > 0 ? max(max(col.r, col.g), col.b) : 1.0;
    }

    col *= uIntensity;

    if (uNoise > 0.0001) {
      float n = fract(sin(dot(gl_FragCoord.xy + vec2(uTime), vec2(12.9898, 78.233))) * 43758.5453123);
      col += (n - 0.5) * uNoise;
      col = clamp(col, 0.0, 1.0);
    }

    if (uTheme != 0) {
      // Keep the site's interactive aurora over the desktop theme, with a
      // single background pass even when all four glass panels are mounted.
      vec3 light = col * a;
      if (uTheme == 1) {
        col = fibers(sampleUv, t) + light * 0.16;
      } else {
        col = iridescence(sampleUv) + (light - 0.48 * a) * 0.13;
      }
      col += vec3(0.53,0.78,1.0) * glass.z * 0.68;
      a = 1.0;
    }
    vec3 rgb = (uTransparent > 0) ? col * a : col;
    gl_FragColor = vec4(rgb, a);
}
`,$e=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;function Ye({className:B="",style:y,active:p=!0,onStatusChange:b,toolboxTheme:h,glassRoot:g,rotation:E=90,speed:k=.2,colors:q=[],transparent:f=!0,autoRotate:w=0,scale:d=1,frequency:x=1,warpStrength:u=1,mouseInfluence:O=1,parallax:z=.5,noise:V=.15,iterations:U=1,intensity:N=1.5,bandWidth:_=6}){let X=(0,r.useRef)(null),ie=(0,r.useRef)(null),C=(0,r.useRef)(null),S=(0,r.useRef)(null),j=(0,r.useRef)(null),D=(0,r.useRef)(null),$=(0,r.useRef)([]),F=(0,r.useRef)(p),G=(0,r.useRef)(b);F.current=p,G.current=b;let Y=(0,r.useRef)(null),ae=(0,r.useRef)(E),le=(0,r.useRef)(w),ce=(0,r.useRef)(new T(0,0)),Ge=(0,r.useRef)(new T(0,0)),He=(0,r.useRef)(8),K=(0,r.useRef)(0),ue={speed:k,scale:d,frequency:x,warpStrength:u,mouseInfluence:O,parallax:z,noise:V,iterations:U,intensity:N,bandWidth:_,transparent:f},ve=(0,r.useRef)(ue);return ve.current=ue,(0,r.useEffect)(()=>{let e=X.current,t=ve.current,v=new Se,l=new qe(-1,1,1,-1,0,1),i=new Te(2,2),n=Array.from({length:A},()=>new se(0,0,0)),s=new ke({vertexShader:$e,fragmentShader:De,uniforms:{uCanvas:{value:new T(1,1)},uTheme:{value:0},uGlassCount:{value:0},uGlassRects:{value:Array.from({length:4},()=>new W)},uGlassRadii:{value:new W},uSwirls:{value:Array.from({length:6},()=>new W(0,0,0,0))},uTime:{value:0},uSpeed:{value:t.speed},uRot:{value:new T(1,0)},uColorCount:{value:0},uColors:{value:n},uTransparent:{value:t.transparent?1:0},uScale:{value:t.scale},uFrequency:{value:t.frequency},uWarpStrength:{value:t.warpStrength},uPointer:{value:new T(0,0)},uPointerLight:{value:0},uMouseInfluence:{value:t.mouseInfluence},uParallax:{value:t.parallax},uNoise:{value:t.noise},uIterations:{value:t.iterations},uIntensity:{value:t.intensity},uBandWidth:{value:t.bandWidth}},premultipliedAlpha:!0,transparent:!0});S.current=s;let Q=new be(i,s);v.add(Q);let o;try{o=new Me({antialias:!1,powerPreference:"high-performance",alpha:!0})}catch(a){S.current=null,i.dispose(),s.dispose(),console.warn("ColorBends could not create a WebGL renderer:",a.message),G.current?.("fallback");return}ie.current=o,o.outputColorSpace=Re,o.setClearColor(0,t.transparent?0:1),o.domElement.style.width="100%",o.domElement.style.height="100%",o.domElement.style.display="block",e.appendChild(o.domElement);let Ie=new Le,J=window.matchMedia("(prefers-reduced-motion: reduce)"),fe=()=>{let a=e.clientWidth||1,c=e.clientHeight||1,re=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(2073600/(a*c)));o.getPixelRatio()!==re&&o.setPixelRatio(re),o.setSize(a,c,!1),s.uniforms.uCanvas.value.set(a,c)},L=0,Z=!0,H=!1,de=!1,R=!1,M=()=>{R||(R=!0,G.current?.("fallback"))},me=o.debug,We=me.onShaderError;me.onShaderError=(...a)=>{We?.(...a),M()},o.domElement.addEventListener("webglcontextlost",M);let ee=(a=0)=>{if(R)return;L+=a,s.uniforms.uTime.value=L,D.current?.measure();let c=$.current;if(c.length){for(;c.length&&L-c[0].start>=3.2;)c.shift();for(let m=0;m<c.length;m++){let{x:Ve,y:Ue,start:Ne}=c[m],I=L-Ne,_e=s.uniforms.uSwirls.value[m],ne=1+.4*I,Xe=Math.exp(-I*1.35)-Math.exp(-I*10);_e.set(Ve,Ue,.21*ne,3*Xe*Math.min(1,(3.2-I)/.8)/(ne*ne))}for(let m=c.length;m<6;m++)s.uniforms.uSwirls.value[m].w=0}let we=(ae.current%360+le.current*L)*Math.PI/180,Ae=Math.cos(we),Oe=Math.sin(we);s.uniforms.uRot.value.set(Ae,Oe);let ye=Ge.current,ze=ce.current,xe=Math.min(1,a*He.current);ye.lerp(ze,xe),s.uniforms.uPointer.value.copy(ye);let Ee=s.uniforms.uPointerLight;Ee.value+=(K.current-Ee.value)*xe;try{o.render(v,l),o.getContext().isContextLost()&&M(),!de&&!R&&(de=!0,G.current?.("live"))}catch(m){console.warn("ColorBends could not draw its first frame:",m.message),M()}},pe=()=>{if(C.current=null,!F.current||!Z||document.hidden||R)return;let a=Ie.getDelta(),c=J.matches;ee(H||c?0:a),H=!1,!c&&!R&&(C.current=requestAnimationFrame(pe))},P=()=>{!F.current||C.current!==null||!Z||document.hidden||R||(H=!0,C.current=requestAnimationFrame(pe))};j.current=()=>{ee(),P()};let te=()=>{fe(),ee()};if(fe(),"ResizeObserver"in window){let a=new ResizeObserver(te);a.observe(e),Y.current=a}else window.addEventListener("resize",te);let he=()=>{document.hidden||(H=!0,P())},ge=new IntersectionObserver(a=>{Z=a.some(c=>c.isIntersecting),P()});return ge.observe(e),document.addEventListener("visibilitychange",he),J.addEventListener("change",P),()=>{C.current!==null&&cancelAnimationFrame(C.current),C.current=null,j.current=null,ge.disconnect(),document.removeEventListener("visibilitychange",he),J.removeEventListener("change",P),o.domElement.removeEventListener("webglcontextlost",M),Y.current?Y.current.disconnect():window.removeEventListener("resize",te),i.dispose(),s.dispose(),o.dispose(),o.forceContextLoss(),o.domElement&&o.domElement.parentElement===e&&e.removeChild(o.domElement)}},[]),(0,r.useEffect)(()=>{let e=g?.current,t=S.current?.uniforms;if(!e||!t)return;let v=Be(e,t);return D.current=v,()=>{v.dispose(),D.current=null}},[g]),(0,r.useEffect)(()=>{let e=g?.current,t=S.current?.uniforms;if(!e||!t||h!=="light")return;let v=l=>{if(!l.isPrimary||l.button!==0||l.target.closest('dialog,header.st-header,input,textarea,[role="slider"]'))return;let{x:i,y:n}=t.uCanvas.value,s=$.current;s.length<6&&s.push({x:l.clientX/i,y:1-l.clientY/n,start:t.uTime.value})};return e.addEventListener("pointerdown",v,{passive:!0}),()=>{e.removeEventListener("pointerdown",v),$.current.length=0,t.uSwirls.value.forEach(l=>{l.w=0})}},[h,g]),(0,r.useEffect)(()=>{let e=S.current,t=ie.current;if(!e)return;ae.current=E,le.current=w,e.uniforms.uSpeed.value=k,e.uniforms.uTheme.value=h==="light"?2:h==="dark"?1:0,e.uniforms.uScale.value=d,e.uniforms.uFrequency.value=x,e.uniforms.uWarpStrength.value=u,e.uniforms.uMouseInfluence.value=O,e.uniforms.uParallax.value=z,e.uniforms.uNoise.value=V,e.uniforms.uIterations.value=U,e.uniforms.uIntensity.value=N,e.uniforms.uBandWidth.value=_;let v=i=>{let n=i.replace("#","").trim(),s=n.length===3?[parseInt(n[0]+n[0],16),parseInt(n[1]+n[1],16),parseInt(n[2]+n[2],16)]:[parseInt(n.slice(0,2),16),parseInt(n.slice(2,4),16),parseInt(n.slice(4,6),16)];return new se(s[0]/255,s[1]/255,s[2]/255)},l=(q||[]).filter(Boolean).slice(0,A).map(v);for(let i=0;i<A;i++){let n=e.uniforms.uColors.value[i];i<l.length?n.copy(l[i]):n.set(0,0,0)}e.uniforms.uColorCount.value=l.length,e.uniforms.uTransparent.value=f?1:0,t&&t.setClearColor(0,f?0:1),j.current?.()},[p,h,E,w,k,d,x,u,O,z,V,U,N,_,q,f]),(0,r.useEffect)(()=>{let e=S.current,t=X.current;if(!e||!t)return;let v=i=>{let n=t.getBoundingClientRect(),s=(i.clientX-n.left)/(n.width||1)*2-1,Q=-((i.clientY-n.top)/(n.height||1)*2-1);ce.current.set(s,Q),K.current=i.pointerType==="mouse"&&F.current?1:0},l=()=>{K.current=0};return window.addEventListener("pointermove",v,{passive:!0}),document.documentElement.addEventListener("pointerleave",l),()=>{window.removeEventListener("pointermove",v),document.documentElement.removeEventListener("pointerleave",l)}},[]),(0,Fe.jsx)("div",{ref:X,className:`color-bends-container ${B}`,style:y})}export{Ye as default};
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
