// mau.glsl.ts: một shader cho mọi chuyển cảnh. Nhoè = trung bình N vị trí máy trong lúc cửa trập mở, tính trong không gian sáng tuyến tính gần đúng.
export const DINH = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*0.5+0.5; gl_Position = vec4(p,0.,1.); }`;
export const MANH = `#version 300 es
precision highp float;
in vec2 uv; out vec4 ra;
uniform sampler2D A, B;
uniform vec2 khung;
uniform vec4 m0, m1;           // máy lúc mở và lúc đóng cửa trập: x, y, tỉ lệ, góc (rad)
uniform float moi, sang, mau, net, tim, ro, rem, giay, tan, hat, luotNhoe;
const float PI = 3.14159265;
float bam(vec2 v){ return fract(sin(dot(v, vec2(12.9898,78.233)) + hat)*43758.5453); }
float bamYen(vec2 v){ return fract(sin(dot(v, vec2(27.17,91.7)))*24634.6345); }
float on(vec2 v){ vec2 i=floor(v), f=fract(v); f=f*f*(3.-2.*f); return mix(mix(bamYen(i),bamYen(i+vec2(1,0)),f.x),mix(bamYen(i+vec2(0,1)),bamYen(i+vec2(1,1)),f.x),f.y); }
float on3(vec2 v){ return on(v)*.55+on(v*2.1+7.)*.3+on(v*4.3+3.)*.15; }
vec3 lt(vec3 c){ return c*c; }
vec3 A_(vec2 q){ return lt(texture(A,q).rgb); }
vec3 B_(vec2 q){ return lt(texture(B,q).rgb); }
vec2 quaMay(vec2 q, vec4 m){           // điểm trên màn -> điểm trên cảnh; ngoài mép thì soi gương (MIRRORED_REPEAT)
  vec2 c = q-.5; c.x *= khung.x/khung.y;
  float s=sin(m.w), co=cos(m.w); c = mat2(co,-s,s,co)*c/m.z;
  c.x /= khung.x/khung.y; return c+.5-m.xy;
}
vec3 canh(vec2 q){ if(moi<=0.) return A_(q); if(moi>=1.) return B_(q); return mix(A_(q),B_(q),moi); }
vec3 chup(vec2 q){
  if(net>0.0004){                        // mất nét: đĩa tròn, điểm sáng nở to như ống kính thật
    vec3 t=vec3(0.); float w=0.; float g=bam(q*khung)*6.2832;
    for(int i=0;i<72;i++){ float r=sqrt((float(i)+.5)/72.)*net; float a=float(i)*2.39996+g; vec3 c=canh(q+vec2(cos(a),sin(a)*khung.x/khung.y)*r); float k=1.+6.*pow(max(c.r,max(c.g,c.b)),4.); t+=c*k; w+=k; }
    return t/w;
  }
  if(luotNhoe<1.5) return canh(quaMay(q,m1));
  vec3 t=vec3(0.); float j=bam(q*khung);
  int n=int(luotNhoe);
  for(int i=0;i<n;i++){ float u=(float(i)+j)/float(n); t+=canh(quaMay(q,mix(m0,m1,u))); }
  return t/float(n);
}
vec3 to(vec3 c){ return sqrt(clamp(c,0.,1.)); }
/** Phơi sáng như phim: phần sáng cháy trước, phần tối vẫn đọc được. */
vec3 phoi(vec3 c, float e){ vec3 x=c*e; vec3 y=1.-exp(-x*1.25); return mix(c, max(y, min(x,vec3(1.))*.92), smoothstep(1.,1.35,e)); }
vec3 giayIn(vec2 q){                    // cảnh mới in trên giấy kem có nếp gấp chữ thập
  vec3 c=to(B_(clamp(q,0.,1.))); float y=dot(c,vec3(.3,.59,.11));
  vec3 muc=mix(vec3(y),c,.35); muc=mix(vec3(.36,.33,.30),vec3(.965,.945,.90),clamp(pow(muc,vec3(.86))*1.16+.05,0.,1.));
  float van=on3(q*khung/3.2)*.06+on3(q*khung/90.)*.07-.065;
  float gx=abs(q.x-.5)*khung.x, gy=min(abs(q.y-.335),abs(q.y-.667))*khung.y;
  float nep=-.10*exp(-gx/2.2)-.08*exp(-gy/2.2)+.035*exp(-abs(gx-7.)/6.)+.035*exp(-abs(gy-7.)/6.);
  vec3 g=muc+van+nep; g=mix(g,g*vec3(1.04,.98,.84),smoothstep(.75,.0,distance(q,vec2(0.,1.)))*.7);
  return g;
}
void main(){
  vec3 c;
  if(giay>=0.){
    vec3 nen=to(A_(uv)); nen=mix(nen,nen*vec3(1.05,.97,.93),.7);
    float vua=mix(.972,1.,tan); vec2 q=(uv-.5)/vua+.5;
    float rach=(on(uv*khung/9.)-.5)*.006*(1.-tan);
    float trong=step(rach,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));
    vec2 h=normalize(vec2(.86,-.51)); float d=dot(vec2(uv.x,uv.y-1.),h);       // mép lật chạy từ góc trên trái xuống góc dưới phải
    float dau=giay*1.62-.06; float rong=.31*(1.-smoothstep(.72,1.,giay));       // bề rộng phần còn cuộn
    float cong=smoothstep(dau-rong*2.2,dau-rong*.4,d);
    vec3 g=giayIn(q); g*=1.-.55*cong*step(.001,rong);
    c=nen;
    float bong=smoothstep(dau+.10,dau,d)*.45*step(.001,rong); c*=1.-bong*(1.-trong*step(d,dau));
    if(trong>.5&&d<dau-rong*.35) c=g;
    else if(d<dau&&rong>.001){ float u=(dau-d)/(rong*.35); vec3 lung=mix(vec3(.93,.90,.86),vec3(.34,.30,.27),smoothstep(0.,.75,u)); lung*=.9+.2*on3(uv*khung/60.); c=lung; }
    vec3 that=to(B_(uv)); c=mix(c,that,tan);
    ra=vec4(clamp(c,0.,1.),1.); return;
  }
  if(rem>=0.){
    float y=1.-uv.y; float tam=rem*1.45-.22; float day=.13;
    float lan=on(vec2(uv.x*46.,2.))*.05+on(vec2(uv.x*150.,5.))*.025;
    float d=y-tam-lan+.035; float phu=smoothstep(-day,-day*.25,d)*(1.-smoothstep(day*.1,day,d));
    vec3 nen=mix(B_(uv),A_(uv),smoothstep(-day*.55,day*.35,d));
    float cot=floor(uv.x*khung.x/(4.+22.*on(vec2(floor(uv.x*60.),9.))));
    float yy=1.-clamp(tam+(bamYen(vec2(cot,1.))-.5)*.10,0.,1.);
    vec3 s=mix(A_(vec2(uv.x,yy)),B_(vec2(uv.x,yy)),.5); float l=dot(s,vec3(.3,.59,.11)); s=mix(s,vec3(l)*vec3(.93,1.,1.08),.62); s=s*(.75+.75*bamYen(vec2(cot,3.)))+.05*bamYen(vec2(cot,4.));
    c=to(mix(nen,s,phu*.93)); ra=vec4(c,1.); return;
  }
  c=chup(uv);
  float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,mau);
  c=phoi(c,sang);
  vec3 v=to(c);
  if(tim>0.){ float y=dot(v,vec3(.3,.59,.11)); vec3 nhuom=mix(vec3(.25,.20,.42),vec3(1.,.97,1.),smoothstep(0.,.88,y)); v=mix(v,mix(v,nhuom,.62),tim*(1.-.55*smoothstep(.55,1.,y))); v+=vec3(.045,.03,.075)*tim*(1.-y); }
  if(ro>0.){                             // dải sáng dọc trôi từ phải sang trái, đỏ -> cam -> vàng chanh -> trắng theo độ dày
    float x=uv.x+.12*(on3(vec2(uv.y*1.7,hat*.0+1.))-.5);
    float mep=1.25-1.5*ro; float day=smoothstep(mep-.30,mep+.45,x);
    float dai=on3(vec2(x*3.1+ro*2.3,uv.y*.55+ro*.7))*.9+.35*on(vec2(x*11.+ro*5.,uv.y*.4));
    float s=clamp(day*(dai*1.45+.28)*ro*1.22+pow(ro,5.)*.85,0.,1.6);
    vec3 m=mix(vec3(.75,.05,.02),vec3(1.,.42,.06),smoothstep(.1,.5,s)); m=mix(m,vec3(1.,.80,.26),smoothstep(.55,.95,s)); m=mix(m,vec3(1.,.985,.90),smoothstep(1.,1.5,s));
    v=1.-(1.-v)*(1.-m*clamp(s,0.,1.)); v=mix(v,v*vec3(1.05,.98,.88),ro);
  }
  v+=(bam(uv*khung+3.)-.5)/255.;
  ra=vec4(clamp(v,0.,1.),1.);
}`;
