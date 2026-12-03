// Le shader du fond (GLSL) : ciel, étoiles, naine brune ou bloc de glace, traînées de la tempête.
// Uniformes : R taille en pixels, T temps (s), S force de la tempête, F éclat, M décor (0 naine, 1 glace),
// E énergie du relais (0 à 1), D position et rayon de l'astre (x, y, r).
export const SHADER_FOND = `precision mediump float;uniform vec2 R;uniform float T,S,F,M,E;uniform vec3 D;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
void main(){vec2 fc=gl_FragCoord.xy,uv=fc/R;vec3 c=vec3(.010,.013,.022);
 c+=vec3(.05,.025,.05)*pow(fb(uv*2.5+vec2(T*.004,0.)),2.)*1.4;
 vec2 g=fc/(2.2*R.y/900.);vec2 cl=floor(g/9.);float r=h(cl);if(r>.88){vec2 s=(cl+vec2(h(cl+1.3),h(cl+2.7)))*9.;float d=length(g-s);c+=vec3(.78,.84,1.)*smoothstep(1.3,0.,d)*(.45+.4*sin(T*1.7+r*50.))*(r>.97?1.6:.8);}
 vec2 p=(fc-D.xy)/D.z;float l=length(p);
 if(M>.5){float a=atan(p.y,p.x);float ed=1.+.22*(n(vec2(cos(a),sin(a))*1.6+4.)-.5)+.07*(n(vec2(cos(a),sin(a))*6.+9.)-.5);float d=l-ed;
  if(d<0.){vec2 q=p*2.;float tx=fb(q*1.3+3.);float cr=smoothstep(.035,0.,abs(fb(q*2.4+7.)-.5));
   vec3 col=mix(vec3(.022,.032,.05),vec3(.085,.115,.16),tx)+vec3(.22,.3,.4)*cr*.18;
   col+=vec3(.32,.45,.62)*smoothstep(-.1,0.,d)*.3*(.5+.5*E);
   vec2 L=vec2(-.78,.22);float ld=length(p-L);col+=vec3(.25,.32,.38)*smoothstep(.13,.1,ld)*(.3+.2*E);
   col+=vec3(1.,.72,.42)*E*exp(-ld*11.)*(.9+.1*sin(T*1.3));
   col+=vec3(1.,.22,.15)*exp(-length(p-L-vec2(.06,.08))*60.)*step(.75,fract(T*.45))*(.4+.6*E);
   col+=vec3(.6,.85,1.)*exp(-length(p-L+vec2(.09,.02))*70.)*E*(.5+.5*sin(T*.7));
   c=col*(.5+.5*E);}
  else c+=vec3(.25,.35,.5)*exp(-d*16.)*.08*E;}
 else{
 if(l<1.){float z=sqrt(1.-l*l);vec3 N=vec3(p,z);float la=asin(N.y),lo=atan(N.x,N.z)+T*.025;
  float w=fb(vec2(lo*1.6,la*3.2)+T*.008);float t2=fb(vec2(lo*5.,la*24.)-vec2(T*.03,0.));float b=sin(la*15.+w*7.+t2*3.5);
  vec3 col=mix(vec3(.10,.025,.03),vec3(.48,.15,.07),.5+.5*b);col=mix(col,vec3(.95,.45,.18),pow(max(w-.35,0.)*1.6,2.5));
  float lit=clamp(dot(N,normalize(vec3(-.55,.35,.75))),0.,1.);col*=(.18+1.05*lit)*(.4+.6*pow(z,.4));c=col;}
 else c+=vec3(.7,.2,.08)*exp(-(l-1.)*7.)*.42;
 float fd=length(p-vec2(-.62,.68));c+=vec3(1.,.62,.32)*F*(exp(-fd*5.)*1.3+exp(-fd*1.6)*.25);}
 vec2 q=mat2(.92,-.38,.38,.92)*(fc/R.y);float ln=floor(q.y*110.),rr=h(vec2(ln,4.));float x=fract(q.x*.35-T*(.9+rr*2.2)+rr*17.);
 float lane=smoothstep(.5,.0,abs(fract(q.y*110.)-.5)*2.);float st=smoothstep(0.,.015,x)*smoothstep(.16,.0,x)*step(1.-S*.3,rr)*lane;c+=vec3(.72,.88,1.)*st*.5*min(S,1.2);
 c+=vec3(.5,.7,1.)*S*S*.02*h(fc*.5+T);
 c*=(1.-.6*pow(length(uv-.5)*1.3,2.2))*(.55+.45*E);c+=(h(fc+fract(T))-.5)*.03;gl_FragColor=vec4(c,1.);}`;
