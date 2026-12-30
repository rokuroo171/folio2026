// All screen positions are CSS pixels with y down.
const NOISE = `
uniform vec2 res,meet;uniform float unit,span;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.03)+.125*vn(p*4.1)+.0625*vn(p*8.3);}`;

/* The break threshold depends only on position, so it is baked once. */
const READ_TH = `
uniform sampler2D map;
float th(vec2 px){vec2 v=texture2D(map,vec2(px.x/res.x,1.-px.y/res.y)).rg;return (v.x+v.y/255.)*2.;}`;

export const THRESHOLD = `precision highp float;varying vec2 uv;
${NOISE}
/* when each point of the surface breaks away */
float th(vec2 px){vec2 q=(px-meet)/unit;float d=length((px-meet)*vec2(1.,1.15))/span;return max(d*.82+(fbm((q+vec2(960.,522.))/150.)-.46)*.55+(vn(q/14.)-.5)*.045+.035,.012);}
void main(){float v=clamp(th(vec2(uv.x,1.-uv.y)*res)*.5,0.,1.)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0,1);}`;

export const QUAD_VERTEX = `attribute vec2 a;varying vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0,1);}`;

export const BLUR = `precision highp float;varying vec2 uv;uniform sampler2D s;uniform vec2 d;void main(){
vec4 c=texture2D(s,uv)*.227;c+=(texture2D(s,uv+d*1.385)+texture2D(s,uv-d*1.385))*.316;c+=(texture2D(s,uv+d*3.231)+texture2D(s,uv-d*3.231))*.0703;gl_FragColor=c;}`;

/* Everything low frequency in the surface: shadowed light, smudge and drift. */
export const LIGHT = `precision highp float;varying vec2 uv;uniform sampler2D b2;uniform float t,zoom;${NOISE}
void main(){
 vec2 m=vec2(meet.x/res.x,1.-meet.y/res.y),asp=vec2(res.x/res.y,1.);
 if(asp.x<1.)asp=vec2(1.,res.y/res.x);
 vec2 wu=m+(uv-m)*(1.-(zoom-1.)*.35);
 vec2 stp=(m-uv)/float(STEPS),sp=uv+stp*hs(uv*913.);float vis=1.;
 for(int i=0;i<STEPS;i++){vis*=1.-texture2D(b2,sp).a*(5.6/float(STEPS))*step(length((sp-m)*asp),length((uv-m)*asp)-.04);sp+=stp;}
 gl_FragColor=vec4(vis,fbm(wu*vec2(5.,3.2)+fbm(wu*9.)*1.3),fbm(uv*3.+vec2(t*.21,0.)),fbm(uv*3.+vec2(7.,-t*.17)));}`;

/* The dreaming surface: back wall, light thrown past the hands, bloom, ember. */
export const SURFACE = `precision highp float;varying vec2 uv;uniform sampler2D s,b1,b2,b3,soft;uniform float t,dream,hit,zoom,light,heat;${NOISE}
void main(){
 vec2 m=vec2(meet.x/res.x,1.-meet.y/res.y),asp=vec2(res.x/res.y,1.);
 if(asp.x<1.)asp=vec2(1.,res.y/res.x);
 vec2 u=uv,q=(u-m)*asp;float r=length(q);
 vec4 low=texture2D(soft,uv);
 u+=(low.ba-.47)*.016*dream;
 float ring=exp(-pow((r-hit*.62)*16.,2.))*step(.001,hit)*exp(-hit*1.6);
 u+=normalize(q+1e-5)/asp*ring*.02;
 vec2 ab=(u-m)*.006*dream;
 vec4 f=texture2D(s,u);
 vec3 h=vec3(texture2D(s,u+ab).a,f.a,texture2D(s,u-ab).a);
 vec3 bg=vec3(14.,14.,13.)/255.;
 vec2 wu=m+(uv-m)*(1.-(zoom-1.)*.35),wq=(wu-m)*asp;
 float smudge=low.g,vis=low.r;
 float ang=atan(q.y,q.x);
 float shaft=(.55+.9*vn(vec2(ang*9.,t*.5))*vn(vec2(ang*23.,3.-t*.3))*2.)*exp(-r*2.4);
 bg+=vec3(.62,.58,.52)*exp(-dot(wq,wq)*3.2)*(.25+smudge*.9)*light*.16;
 bg+=vec3(1.,.93,.82)*shaft*vis*light*.17;
 vec3 col=bg+(vec3(.95,.945,.93)-bg)*h;
 col+=vec3(1.,.93,.82)*(texture2D(b1,u).a*.35+texture2D(b2,u).a*.6+texture2D(b3,u).a*.9)*dream*.55;
 float e=0.;for(int i=1;i<=6;i++){float k=float(i)/6.;e+=texture2D(b2,m+(u-m)*(1.-.09*k*dream)).a*(1.-k*.7);}
 col+=vec3(.92,.86,.78)*e*.09*dream;
 /* the page's red ember waits in the gap, then goes white at the touch */
 float px=length((vec2(uv.x,1.-uv.y)*res-meet));
 float spent=smoothstep(0.,1.,dream);
 vec3 red=vec3(.643,.157,.18);
 vec3 ember=mix(red,vec3(1.,.93,.82),heat);
 col=mix(col,ember,(1.-smoothstep(5.,7.,px))*(1.-spent));
 col+=ember*exp(-px*px/(230.+900.*heat))*.55*(1.-spent);
 col+=vec3(1.,.93,.82)*(exp(-r*r*900.)*.7+exp(-r*r*28.)*.14*(.85+.3*fbm(vec2(ang*5.,t*.6))))*dream;
 col+=vec3(.95,.9,.8)*ring*.09;
 col*=1.-dream*.28*smoothstep(.3,1.1,r);
 col+=(hs(uv*res+fract(t))-.5)*.018*smoothstep(0.,1.,t);
 gl_FragColor=vec4(col,1.);}`;

/* The surface breaks and the studio underneath shows through the hole. */
export const REVEAL = `precision highp float;varying vec2 uv;uniform sampler2D front;uniform float p,push;
${NOISE}${READ_TH}
void main(){
 vec2 px=meet+(vec2(uv.x,1.-uv.y)*res-meet)/push;
 float d=p>0.?th(px)-p:1.;
 if(d>0.){vec3 col=texture2D(front,vec2(px.x/res.x,1.-px.y/res.y)).rgb;
  if(p>0.){float born=smoothstep(.012,.07,p);col+=born*vec3(1.,.86,.66)*(1.-smoothstep(0.,.014,d))*.8;col+=born*vec3(.16,.14,.12)*(1.-smoothstep(0.,.06,d));}
  gl_FragColor=vec4(col,1.);return;}
 float edge=(1.-smoothstep(0.,.022,-d))*.5;
 gl_FragColor=vec4(vec3(.23,.2,.17)*edge,clamp(max(edge*1.6,(1.-smoothstep(0.,.14,-d))*.7),0.,1.));}`;

/* One broken crumb of charcoal: turned, stretched, ragged and pitted. */
const FLAKE = `precision highp float;varying vec4 c;varying float soft,seed,grit;
${NOISE}
void main(){
 vec2 g=(gl_PointCoord-.5)*2.;float a=seed*6.283;
 g=mat2(cos(a),-sin(a),sin(a),cos(a))*g;g.y*=1.+1.7*fract(seed*7.31)*grit;
 float edge=length(g)+(vn(g*3.2+seed*40.)-.5)*.9*grit;
 float body=1.-smoothstep(mix(.55,.1,soft),.98,edge);
 float tooth=smoothstep(.28,.72,vn(g*vec2(7.,11.)+seed*91.));
 float alpha=c.a*body*mix(1.,tooth,.8*grit);
 if(alpha<.008)discard;gl_FragColor=vec4(c.rgb*alpha,alpha);}`;

const POINT_OUT = `gl_Position=vec4(pos.x/res.x*2.-1.,1.-pos.y/res.y*2.,0,1);`;

/* Grains of the surface itself, blowing toward and past the lens. */
export const GRAIN_VERTEX = `precision highp float;attribute vec2 a;uniform float p,t,push,dpr;uniform sampler2D front;varying vec4 c;varying float soft,seed,grit;
${NOISE}${READ_TH}
void main(){
 float r1=hs(a*.137),r2=hs(a*.291+3.),r3=hs(a*.517+9.);
 vec2 px=a+vec2(r1,r2)*4.-2.;
 float age=(p-th(px))/(.26+.3*r3);
 if(age<=0.||age>=1.){gl_Position=vec4(2.,2.,0,1);gl_PointSize=0.;return;}
 float z=1.-pow(age,1.6)*(.5+.48*r1);
 vec2 q=(px-meet)/unit;
 vec2 swirl=vec2(fbm(q/190.+t*.35)-.47,fbm(q/190.+9.-t*.3)-.47);
 vec2 off=px-meet+(normalize(px-meet+.001)*(90.+260.*r2)*age*age+swirl*520.*age+vec2(70.,-110.*r2)*age)*unit;
 vec2 pos=meet+off*push/max(z,.07);
 vec3 s=texture2D(front,vec2(px.x/res.x,1.-px.y/res.y)).rgb;
 float lit=smoothstep(.1,.6,s.r);
 vec3 col=mix(s,vec3(1.,.87,.68),(1.-smoothstep(0.,.18,age))*(.25+.4*r2));
 col=mix(col,vec3(.95,.93,.89),lit*.5);
 col=mix(col,vec3(.62,.585,.53)*(.45+r1),(1.-lit)*smoothstep(0.,.22,age)*step(.35,r2)*.9);
 ${POINT_OUT}
 gl_PointSize=clamp((1.6+4.4*r3*r3*r3)*(1.-.35*age)/max(z,.07),1.,46.)*dpr;
 soft=clamp((gl_PointSize/dpr-6.)/24.,0.,1.);seed=hs(a*.611+1.);grit=smoothstep(3.,9.,gl_PointSize/dpr);gl_PointSize*=1.+.7*grit;
 c=vec4(col,(1.-smoothstep(.62,1.,age))*(1.-soft*.6));}`;

export const GRAIN_FRAGMENT = FLAKE;

/* Leftover charcoal dust hanging in the dark: mostly grit, some flakes, a few smears. */
export const DUST_VERTEX = `precision highp float;attribute vec2 a;uniform float t,zoom,amt,dpr;varying vec4 c;varying float soft,seed,grit;
${NOISE}
void main(){
 float r1=hs(a*.731),r2=hs(a*.377+5.),r3=hs(a*.113+2.),r4=hs(a*.911+7.);
 float flake=step(.7,r3),smear=step(.975,r3),par=.3+r4*r4*.9+smear*.8;
 vec2 pos=vec2(r1*1.3-.15,r2*1.3-.15)*res+vec2(sin(t*.22+r2*6.)*9.-t*2.5*par,t*3.2*par)*unit;
 pos=meet+(pos-meet)*(1.+(zoom-1.)*par*.8);
 ${POINT_OUT}
 float size=mix(1.5+2.*r4,6.+18.*r4*r4,flake);size=mix(size,(60.+110.*r4)*unit,smear);
 gl_PointSize=size*dpr;soft=smear;seed=hs(a*.229+4.);grit=smoothstep(2.5,6.,size);
 float lit=.75+.8*exp(-length(pos-meet)/(330.*unit));
 float alpha=mix(mix(.62,.8,flake),.2,smear)*(.55+r1*.45);
 c=vec4(mix(vec3(.6,.56,.51),vec3(.86,.82,.75),r1*r1)*lit,alpha*amt);}`;

export const DUST_FRAGMENT = FLAKE;
