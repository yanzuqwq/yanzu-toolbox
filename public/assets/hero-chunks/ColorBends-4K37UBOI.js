"use client";import{A as ce,C as fe,E as me,F as de,G as ve,I as pe,m as ie,o as d,p as G,z as le}from"./chunk-35CJTCJ7.js";import{d as X,e as Be,f as se}from"./chunk-NI67DA5F.js";var n=X(Be(),1);var he=X(se(),1),y=8,Me=`
#define MAX_COLORS ${y}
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

void main() {
  float t = uTime * uSpeed;
  vec2 p = vUv * 2.0 - 1.0;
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

    vec3 rgb = (uTransparent > 0) ? col * a : col;
    gl_FragColor = vec4(rgb, a);
}
`,Ie=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;function Fe({className:we="",style:ge,active:R=!0,onStatusChange:U,rotation:C=90,speed:x=.2,colors:j=[],transparent:h=!0,autoRotate:S=0,scale:T=1,frequency:q=1,warpStrength:b=1,mouseInfluence:k=1,parallax:B=.5,noise:M=.15,iterations:I=1,intensity:F=1.5,bandWidth:L=6}){let H=(0,n.useRef)(null),D=(0,n.useRef)(null),c=(0,n.useRef)(null),w=(0,n.useRef)(null),P=(0,n.useRef)(null),W=(0,n.useRef)(R),g=(0,n.useRef)(U);W.current=R,g.current=U;let O=(0,n.useRef)(null),$=(0,n.useRef)(C),Q=(0,n.useRef)(S),Y=(0,n.useRef)(new d(0,0)),Ee=(0,n.useRef)(new d(0,0)),ye=(0,n.useRef)(8),J={speed:x,scale:T,frequency:q,warpStrength:b,mouseInfluence:k,parallax:B,noise:M,iterations:I,intensity:F,bandWidth:L,transparent:h},K=(0,n.useRef)(J);return K.current=J,(0,n.useEffect)(()=>{let e=H.current,t=K.current,f=new fe,i=new de(-1,1,1,-1,0,1),u=new me(2,2),o=Array.from({length:y},()=>new G(0,0,0)),s=new ce({vertexShader:Ie,fragmentShader:Me,uniforms:{uCanvas:{value:new d(1,1)},uTime:{value:0},uSpeed:{value:t.speed},uRot:{value:new d(1,0)},uColorCount:{value:0},uColors:{value:o},uTransparent:{value:t.transparent?1:0},uScale:{value:t.scale},uFrequency:{value:t.frequency},uWarpStrength:{value:t.warpStrength},uPointer:{value:new d(0,0)},uMouseInfluence:{value:t.mouseInfluence},uParallax:{value:t.parallax},uNoise:{value:t.noise},uIterations:{value:t.iterations},uIntensity:{value:t.intensity},uBandWidth:{value:t.bandWidth}},premultipliedAlpha:!0,transparent:!0});w.current=s;let Re=new le(u,s);f.add(Re);let r;try{r=new pe({antialias:!1,powerPreference:"high-performance",alpha:!0})}catch(a){w.current=null,u.dispose(),s.dispose(),console.warn("ColorBends could not create a WebGL renderer:",a.message),g.current?.("fallback");return}D.current=r,r.outputColorSpace=ie,r.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),r.setClearColor(0,t.transparent?0:1),r.domElement.style.width="100%",r.domElement.style.height="100%",r.domElement.style.display="block",e.appendChild(r.domElement);let Ce=new ve,A=window.matchMedia("(prefers-reduced-motion: reduce)"),Z=()=>{let a=e.clientWidth||1,l=e.clientHeight||1;r.setSize(a,l,!1),s.uniforms.uCanvas.value.set(a,l)},V=0,z=!0,E=!1,ee=!1,m=!1,v=()=>{m||(m=!0,g.current?.("fallback"))},re=r.debug,xe=re.onShaderError;re.onShaderError=(...a)=>{xe?.(...a),v()},r.domElement.addEventListener("webglcontextlost",v);let N=(a=0)=>{if(m)return;V+=a,s.uniforms.uTime.value=V;let ue=($.current%360+Q.current*V)*Math.PI/180,Se=Math.cos(ue),Te=Math.sin(ue);s.uniforms.uRot.value.set(Se,Te);let ae=Ee.current,qe=Y.current,be=Math.min(1,a*ye.current);ae.lerp(qe,be),s.uniforms.uPointer.value.copy(ae);try{r.render(f,i),r.getContext().isContextLost()&&v(),!ee&&!m&&(ee=!0,g.current?.("live"))}catch(ke){console.warn("ColorBends could not draw its first frame:",ke.message),v()}},ne=()=>{if(c.current=null,!W.current||!z||document.hidden||m)return;let a=Ce.getDelta(),l=A.matches;N(E||l?0:a),E=!1,!l&&!m&&(c.current=requestAnimationFrame(ne))},p=()=>{!W.current||c.current!==null||!z||document.hidden||m||(E=!0,c.current=requestAnimationFrame(ne))};P.current=()=>{N(),p()};let _=()=>{Z(),N()};if(Z(),"ResizeObserver"in window){let a=new ResizeObserver(_);a.observe(e),O.current=a}else window.addEventListener("resize",_);let te=()=>{document.hidden||(E=!0,p())},oe=new IntersectionObserver(a=>{z=a.some(l=>l.isIntersecting),p()});return oe.observe(e),document.addEventListener("visibilitychange",te),A.addEventListener("change",p),()=>{c.current!==null&&cancelAnimationFrame(c.current),c.current=null,P.current=null,oe.disconnect(),document.removeEventListener("visibilitychange",te),A.removeEventListener("change",p),r.domElement.removeEventListener("webglcontextlost",v),O.current?O.current.disconnect():window.removeEventListener("resize",_),u.dispose(),s.dispose(),r.dispose(),r.forceContextLoss(),r.domElement&&r.domElement.parentElement===e&&e.removeChild(r.domElement)}},[]),(0,n.useEffect)(()=>{let e=w.current,t=D.current;if(!e)return;$.current=C,Q.current=S,e.uniforms.uSpeed.value=x,e.uniforms.uScale.value=T,e.uniforms.uFrequency.value=q,e.uniforms.uWarpStrength.value=b,e.uniforms.uMouseInfluence.value=k,e.uniforms.uParallax.value=B,e.uniforms.uNoise.value=M,e.uniforms.uIterations.value=I,e.uniforms.uIntensity.value=F,e.uniforms.uBandWidth.value=L;let f=u=>{let o=u.replace("#","").trim(),s=o.length===3?[parseInt(o[0]+o[0],16),parseInt(o[1]+o[1],16),parseInt(o[2]+o[2],16)]:[parseInt(o.slice(0,2),16),parseInt(o.slice(2,4),16),parseInt(o.slice(4,6),16)];return new G(s[0]/255,s[1]/255,s[2]/255)},i=(j||[]).filter(Boolean).slice(0,y).map(f);for(let u=0;u<y;u++){let o=e.uniforms.uColors.value[u];u<i.length?o.copy(i[u]):o.set(0,0,0)}e.uniforms.uColorCount.value=i.length,e.uniforms.uTransparent.value=h?1:0,t&&t.setClearColor(0,h?0:1),P.current?.()},[R,C,S,x,T,q,b,k,B,M,I,F,L,j,h]),(0,n.useEffect)(()=>{let e=w.current,t=H.current;if(!e||!t)return;let f=i=>{let u=t.getBoundingClientRect(),o=(i.clientX-u.left)/(u.width||1)*2-1,s=-((i.clientY-u.top)/(u.height||1)*2-1);Y.current.set(o,s)};return window.addEventListener("pointermove",f,{passive:!0}),()=>{window.removeEventListener("pointermove",f)}},[]),(0,he.jsx)("div",{ref:H,className:`color-bends-container ${we}`,style:ge})}export{Fe as default};
