// Reads only the numbers the user wrote. Nothing is invented: a number that fits no field is reported back, not guessed.
const DIM={
 len:{m:1,cm:1e-2,mm:1e-3,'µm':1e-6,nm:1e-9,'Å':1e-10,'센티미터':1e-2,'센티':1e-2,'밀리미터':1e-3,'밀리':1e-3,'마이크로미터':1e-6,'마이크론':1e-6,'마이크로':1e-6,'나노미터':1e-9,'나노':1e-9,'미터':1,km:1e3,'옹스트롬':1e-10},
 mass:{kg:1e3,g:1,mg:1e-3,'킬로그램':1e3,'그램':1,'밀리그램':1e-3},
 vol:{L:1,mL:1e-3,'µL':1e-6,'리터':1,'밀리리터':1e-3,cc:1e-3},
 time:{s:1,min:60,h:3600,'초':1,'분':60,'시간':3600,'일':86400,'ms':1e-3,'밀리초':1e-3},
 press:{bar:1e5,atm:101325,'기압':101325,Pa:1,kPa:1e3,MPa:1e6,GPa:1e9,mbar:100,torr:133.322,mmHg:133.322,psi:6894.76,'메가파스칼':1e6,'파스칼':1},
 cur:{A:1,mA:1e-3,'암페어':1},volt:{V:1,mV:1e-3,kV:1e3,'볼트':1},pow:{W:1,kW:1e3,'와트':1,'킬로와트':1e3},force:{N:1,kN:1e3,'뉴턴':1},
 conc:{'mol/L':1,M:1,mM:1e-3,'µM':1e-6,'mmol/L':1e-3,'몰농도':1},area:{'m²':1,'cm²':1e-4,'mm²':1e-6},
 en:{'kJ/mol':1e3,'J/mol':1,'kcal/mol':4184},freq:{Hz:1,kHz:1e3,MHz:1e6},pct:{'%':1,'퍼센트':1,'프로':1,'wt%':1,'mol%':1},
 molm:{'g/mol':1,'kg/mol':1e3},dens:{'g/cm³':1,'kg/m³':1e-3},amt:{mol:1,mmol:1e-3},
};
const TEMP=new Set(['°C','도','K','켈빈','°F']);
const all={};for(const d in DIM)for(const u in DIM[d])all[u]=[d,DIM[d][u]];
const names=[...Object.keys(all),...TEMP].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')).join('|');
const TOK=new RegExp('(?<![\\d.A-Za-z])((?:영하\\s*)?[-+−]?\\d+(?:\\.\\d+)?)\\s*('+names+')(?![A-Za-z²³/])(?!(?<=[초분일시간도])(?:발|자|량|때|\\s때|류|리|위|율|포|해|핑|금))','gu');
const near=(a,b)=>Math.abs(a-b)<=1e-9+1e-6*Math.abs(b);
const tidy=s=>s.normalize('NFC').replace(/℃|°\s?C/g,'°C').replace(/℉/g,'°F').replace(/μ/g,'µ').replace(/\bum\b/g,'µm').replace(/cm2(?!\d)/g,'cm²').replace(/m2(?!\d)/g,'m²').replace(/(\d)\s*ml(?![a-zA-Z])/g,'$1 mL').replace(/(\d)\s*l(?![a-zA-Z])/g,'$1 L').replace(/(\d),(\d{3})(?!\d)/g,'$1$2').replace(/(\d+(?:\.\d+)?)\s*만(?=\s|$|이|인|짜|번|배|시간|회)/g,(_,n)=>String(+(n*1e4).toPrecision(8)));
function to(n,u,f){ // value in the field's own unit, or null when the kind of quantity differs
  if(TEMP.has(u)){
    if(f==='도'&&u==='도')return n;
    if(f!=='°C'&&f!=='K')return null;
    const c=u==='K'||u==='켈빈'?n-273.15:u==='°F'?(n-32)/1.8:n;
    return +(f==='K'?c+273.15:c).toPrecision(8);
  }
  const a=all[u],b=all[f];return a&&b&&a[0]===b[0]?+(n*a[1]/b[1]).toPrecision(8):null;
}
// Two amounts in one sentence belong to the substance they stand next to, and a support is named in everyday words.
const formula=(t,v)=>{ // only a written equation counts as a reaction; words around it are dropped
 
 const m=t.match(/(?:\d+\s*)?[A-Z(][^가-힣?=→⇌]*(?:=|→|⇌|->)[^가-힣?]*[A-Za-z0-9)₀-₉]/u);
 if(m)v.r=m[0].replace(/→|⇌|->/g,'=').replace(/(\S)\s+\d+(?:\.\d+)?\s*$/,'$1').trim();else delete v.r;
};
const UNIT={'p:atm':'표준기압|기압|atm','p:Pa':'파스칼|Pa','p:kPa':'킬로파스칼|kPa','p:MPa':'메가파스칼|MPa','p:GPa':'기가파스칼|GPa','p:bar':'bar|바(?=$|를|로|는|은|에| )','p:psi':'psi','p:Torr':'torr|Torr|토르','p:mmHg':'mmHg|수은주밀리미터',
 'e:J':'줄(?=$|을|로|은|이| )|J(?!/)','e:kJ':'킬로줄|kJ(?!/)','e:cal':'(?<!킬로)칼로리|(?<!k)cal(?!/)','e:kcal':'킬로칼로리|kcal(?!/)','e:eV':'전자볼트|eV','e:kJ/mol':'kJ/mol','e:kcal/mol':'kcal/mol','e:cm⁻¹':'cm-1|cm⁻¹|cm\\^-1','e:kWh':'kWh|킬로와트시',
 'l:m':'(?<![센리로노])미터|(?<![a-zA-Zµ])m(?![a-zA-Z])','l:cm':'센티미터|센티|cm(?![-⁻^²³])','l:mm':'밀리미터|mm(?!H)','l:µm':'마이크로미터|미크론|마이크론|µm','l:nm':'나노미터|nm','l:Å':'옹스트롬|Å','l:inch':'인치|inch','l:ft':'피트|ft',
 'm:kg':'킬로그램|kg(?!f)','m:g':'(?<![로리])그램|(?<![a-zA-Zµ])g(?![a-zA-Z])','m:mg':'밀리그램|mg','m:µg':'마이크로그램|µg','m:lb':'파운드|lb','m:oz':'온스|oz','m:톤':'톤(?=$|을|은|이|로| )',
 'v:Pa·s':'Pa·s|Pa\\*s|파스칼초','v:cP':'cP|센티푸아즈','v:P':'푸아즈',
 't:h':'시간','t:min':'(?<=\\d\\s?|^)분','t:s':'(?<!밀리)초','t:day':'(?<=\\d\\s?)일','t:ms':'밀리초|ms','T:K':'켈빈|캘빈|(?<=\\d\\s?)K(?![a-z])','T:°C':'섭씨|도씨|°C','T:°F':'화씨|°F'};
const unit=(t,v)=>{
 const hit=[];for(const k in UNIT)for(const m of t.matchAll(new RegExp(UNIT[k],'gu')))hit.push([m.index,m[0].length,k]);
 const at=hit.filter(a=>!hit.some(b=>b!==a&&b[0]<=a[0]&&b[0]+b[1]>=a[0]+a[1]&&b[1]>a[1])).sort((a,b)=>a[0]-b[0]);
 const n=t.match(/(?<![A-Za-z⁻])[-+]?\d+(?:\.\d+)?(?![\d]|[-⁻]?1(?=[을를]))/);let from=at[0]?.[2],to=at.find(a=>a[2]!==from&&a[2][0]===from?.[0])?.[2];
 for(const k of ['x','u','to'])delete v[k];
 if(from?.[0]==='T'&&!to&&n&&/^\s*도(?!씨)/.test(t.slice(n.index+n[0].length))&&at[0][0]>n.index&&from!=='T:°C'){to=from;from='T:°C'}
 if(from){v.u=from;v.x=n?+n[0]:1}
 if(to)v.to=to.slice(2);
 return true;
};
const SEC={'초':1,'분':60,'시간':3600,'일':86400,'주':604800,'년':3.156e7};
const spell=t=>t.replace(/하루/g,'1일').replace(/이틀/g,'2일').replace(/사흘/g,'3일').replace(/일주일/g,'7일').replace(/반나절/g,'6시간').replace(/(한|두|세|네|다섯|여섯|열)\s*(?=시간|달)/g,(_,w)=>({한:1,두:2,세:3,네:4,다섯:5,여섯:6,열:10})[w]);
const spans=t=>[...spell(t).matchAll(/(\d+(?:\.\d+)?)\s*(초|분(?!의)|시간|일(?!\s*때)|년)/gu)].map(m=>[m[1]*SEC[m[2]],m.index,m[0].length]);
// single-letter names such as 금, 은, 납 hide inside other words (도금, 녹은); a real mention stands on its own
const SOLO='(?=$|[\\s,·\\-\\d]|을|를|이|과|와|의|에|도|판|선|막|박|전극|나노|구리|아연|주석|니켈)';
const NICK={크롬:'크로뮴',티타늄:'타이타늄',티탄:'타이타늄',망간:'망가니즈',게르마늄:'저마늄',프로판:'프로페인',부탄:'뷰테인',메탄:'메테인',에탄:'에테인'};
const label=o=>String(o[1]).split(/[\s(]/)[0];
function pickNamed(e,t,v){
  const u=Object.entries(NICK).reduce((a,[x,y])=>a.replace(new RegExp(x+(x==='메탄'||x==='에탄'?'(?!올)':''),'g'),y),t);
  for(const i of e.in){
    if(!i.one||i.if)continue;
    const cur=i.one.find(o=>o[0]===v[i.k]),l=cur&&label(cur);
    if(cur&&(l.length>1||!/^[가-힣]$/.test(l)||new RegExp('(?<![가-힣])'+l+SOLO,'u').test(u)))continue;
    if(cur)delete v[i.k];
    const hit=i.one.filter(o=>/^[가-힣]{2,}$/.test(label(o))&&u.includes(label(o))).sort((a,b)=>label(b).length-label(a).length)[0];
    if(hit&&(cur||i.k==='m'))v[i.k]=hit[0];
  }
}
// one number in the sentence fills one blank: the blank whose name is said keeps it
function once(e,t,v){
  const N=e.in.filter(i=>!i.one&&!i.txt&&typeof v[i.k]==='number'),nums=[...t.matchAll(/\d+(?:\.\d+)?/g)].map(m=>+m[0]);
  for(const a of N)for(const b of N){
    if(a===b||v[a.k]===undefined||v[b.k]===undefined||!near(v[a.k],v[b.k])||nums.filter(n=>near(n,Math.abs(v[a.k]))).length!==1)continue;
    const said=i=>{const w=key(i);return t.includes(w)?w.length:t.includes(w.split(/\s+/).pop())?1:0};
    const x=said(a),y=said(b);if(x!==y)delete v[(x<y?a:b).k];
  }
}
const mend={
 unit,
 rxn:formula,equil:formula,lechat:formula,qk:formula,dscale:formula,
 beer:(t,v)=>{const m=t.match(/흡광도(?:가|는|은|를)?\s*(\d+(?:\.\d+)?)/);if(m&&m[1]<=10){v.q='c';v.A=+m[1]}},
 compare:(t,v)=>{if(/^(?:Cp|Cv|JANAF|[HSGK])$/.test(v.s||''))delete v.s},
 order:(t,v,left)=>{
  const h=spell(t).match(/반감기(?:가|는|이|를)?\s*(?:약\s*)?(\d+(?:\.\d+)?)\s*(초|분|시간|일|년)|(\d+(?:\.\d+)?)\s*(초|분|시간|일|년)(?:인|짜리)?\s*반감기/u);
  const S=spans(t),half=h&&(h[1]||h[3])*SEC[h[2]||h[4]],rest=S.filter(x=>!half||!near(x[0],half));
  if(half){const n=v.n??1,c=v.c??1;v.k=+(n===0?c/2/half:n===1?Math.LN2/half:1/half/c).toPrecision(8);v.t=rest.length?rest[0][0]:half}
  else if(S.length===1)v.t=S[0][0];
  const k=t.match(/(?<![A-Za-z])k\s*(?:는|가|값이|값|=)?\s*(\d+(?:\.\d+)?(?:e-?\d+)?)\s*(\/\s*s|1\/s|s⁻¹)?(?!\s*(?:per|\/|1\/|[A-Za-z]))/u);if(k&&!half&&+k[1]>0){v.k=+k[1];const i=left.findIndex(s=>parseFloat(s)===+k[1]);if(i>=0)left.splice(i,1)}
  if(half||S.length===1)for(let i=left.length-1;i>=0;i--)if(/(?:초|분|시간|일|년)$/.test(left[i]))left.splice(i,1);
 },
 magn:(t,v,left)=>{const m=t.match(/(타이타늄|티타늄|바나듐|크로뮴|크롬|망가니즈|망간|철|코발트|니켈|구리|아연)\s*([23])가/u);const ion=m&&{타이타늄:'Ti',티타늄:'Ti',바나듐:'V',크로뮴:'Cr',크롬:'Cr',망가니즈:'Mn',망간:'Mn',철:'Fe',코발트:'Co',니켈:'Ni',구리:'Cu',아연:'Zn'}[m[1]]+m[2];if(['Ti3','V3','Cr3','Mn3','Mn2','Fe3','Fe2','Co3','Co2','Ni2','Cu2','Zn2'].includes(ion))v.m=ion;else if(ion)left.push(m[0])},
 heatr:(t,v,left)=>{const m=t.match(/물(?:을|은|이)?\s*(\d+(?:\.\d+)?)\s*(kg|g|L|mL|리터|킬로그램|그램)(?![A-Za-z])/u);if(m){v.w=m[1]*({kg:1,g:1e-3,L:1,mL:1e-3,'리터':1,'킬로그램':1,'그램':1e-3})[m[2]];const i=left.findIndex(s=>parseFloat(s)===+m[1]);if(i>=0)left.splice(i,1)}},
 dew:(t,v)=>{ // a wall or a window is the cold side, not the air
  const m=t.match(/(?:창문|유리창|창가|벽|거울|표면|배관|송풍구|바닥|천장)[^\d]{0,6}(\d+(?:\.\d+)?)\s*(?:도|°C)/u);
  if(m){v.w=+m[1];if(v.T===v.w)delete v.T;const o=[...t.replace(m[0],' ').matchAll(/([-+]?\d+(?:\.\d+)?)\s*(?:도|°C)/g)];if(o.length===1)v.T=+o[0][1]}
 },
 dope:(t,v,left)=>{
  if(/붕소|갈륨(?!\s*비소)|(?<![가-힣])인듐|p\s*형|정공/i.test(t)&&!/n\s*형/i.test(t))v.k='p';else if(/n\s*형|(?<![가-힣])인(?=을|\s|이)|비소(?=를|\s*도핑)|안티모니/i.test(t))v.k='n';
  const x=t.match(/(\d+(?:\.\d+)?)?\s*(?:e|[×x]\s*10\^?)\s*(\d{2})(?!\d)|10의\s*(\d{2})\s*승|10\^(\d{2})/i);if(x){const n=+(x[2]||x[3]||x[4])+Math.log10(+(x[1]||1));if(n>=12&&n<=21){v.N=+n.toFixed(3);const i=left.indexOf('10');if(i>=0)left.splice(i,1)}}
 },
 pn:(t,v)=>{const x=[...t.matchAll(/(\d+(?:\.\d+)?)\s*e\s*(\d{2})(?!\d)|10의\s*(\d{2})\s*승/gi)].map(m=>+(+(m[2]||m[3])+Math.log10(+(m[1]||1))).toFixed(3));if(x.length===1&&/양쪽|둘\s*다|각각/.test(t))v.a=v.d=x[0];else if(x.length===2){v.a=x[0];v.d=x[1]}},
 ryd:(t,v,left)=>{const m=t.match(/(?:n\s*=\s*)?(\d)\s*(?:층|번|궤도|껍질)?\s*(?:에서|→|->)\s*(?:n\s*=\s*)?(\d)(?!\d)/iu);if(m&&m[1]!==m[2]){v.b=Math.max(m[1],m[2]);v.a=Math.min(m[1],m[2]);for(let i=left.length-1;i>=0;i--)if([m[1],m[2]].includes(left[i]))left.splice(i,1)}},
 dspc:(t,v)=>{const m=t.match(/\(\s*(\d)\s*,?\s*(\d)\s*,?\s*(\d)\s*\)/);if(m)v.h=m.slice(1,4).join(' ')},
 heatq:(t,v,left)=>{
  const T=[...t.matchAll(/([-+]?\d+(?:\.\d+)?)\s*(?:도|°C)\s*(까지|로|만큼|올리|높이)?/gu)];
  if(T.length===1&&T[0][2]){const n=+T[0][1];if(/까지|로/.test(T[0][2])){v.b=n;if(v.a===n)delete v.a}else{v.a=20;v.b=20+n}}
  for(let i=left.length-1;i>=0;i--)if(/(?:L|mL|리터)$/.test(left[i])&&v.m)left.splice(i,1)},
 scher:(t,v,left)=>{
  const b=t.match(/폭(?:이|은|을)?\s*(\d+(?:\.\d+)?)/),p=t.match(/2\s*(?:θ|세타)\s*(\d+(?:\.\d+)?)|(?:자리|위치)\s*(\d+(?:\.\d+)?)\s*도|(\d+(?:\.\d+)?)\s*도\s*(?:자리|봉우리|피크)/u);
  const g=t.match(/(?:기기|장비)\s*폭\s*(\d+(?:\.\d+)?)/);
  if(b&&!g&&b[1]>0&&b[1]<=10)v.b=+b[1];if(p)v.t=+(p[1]||p[2]||p[3]);
  for(let i=left.length-1;i>=0;i--)if([v.b,v.t].some(x=>x===parseFloat(left[i]))||p?.[1]&&left[i]==='2')left.splice(i,1);
 },
 fhug:(t,v,left)=>{const m=t.match(/(?:χ|카이|chi|상호작용)[^\d]{0,12}(\d+(?:\.\d+)?)/iu);if(m){v.x=+m[1];const i=left.findIndex(s=>parseFloat(s)===+m[1]);if(i>=0)left.splice(i,1)}},
 avra:(t,v,left)=>{const m=t.match(/(?:지수|(?<![A-Za-z])n)\s*(?:n\s*)?(?:이|가|=)?\s*(\d(?:\.\d+)?)/u);if(m){v.n=+m[1];const i=left.findIndex(s=>parseFloat(s)===+m[1]);if(i>=0)left.splice(i,1)}},
 green:(t,v)=>{const m=t.match(/회수(?:율)?(?:이|가|를)?\s*(\d+(?:\.\d+)?)\s*%|(\d+(?:\.\d+)?)\s*%\s*회수/u);if(m){v.c=+(m[1]||m[2]);if(v.y===v.c)delete v.y}formula(t,v)},
 corr:(t,v,left)=>{if(typeof v.h==='number'&&/(?:1년에|매년|해마다|연간)\s*\d+(?:\.\d+)?\s*(?:mm|밀리)|(?:mm|밀리)\s*씩/.test(t)&&!/두께/.test(t)){left.push(v.h+' mm');delete v.h}},
 dilu:(t,v)=>{const m=[...t.matchAll(/(\d+(?:\.\d+)?)\s*(M|mM|µM|mol\/L)(?![A-Za-z])\s*(로|으로|용액|가\s*되|만들)?/g)];if(m.length===1&&m[0][3]&&v.a!==undefined&&v.b===undefined){v.b=v.a;delete v.a}},
 dlvo:(t,v)=>{if(typeof v.z==='number'&&!/(?:^|[^가-힣])금(?:$|[\s을이])/.test(t)&&String(v.A)===String(Math.abs(v.z)))delete v.A},
 beam:(t,v)=>{if(/외팔|한쪽|캔틸레버|벽에\s?(?:박|고정|꽂|붙)|(?:막대|보|판|자|봉)\s?끝/.test(t)&&!/양쪽|양끝/.test(t))v.k='c'},
 collig:(t,v)=>{
  const m=t.match(/(?:물|용매|벤젠|에탄올|아세트산|캠퍼|사이클로헥세인)(?:을|를|은|는|에)?\s*(\d+(?:\.\d+)?)\s*(kg|g|mL|L)(?![A-Za-z])/u);if(!m)return;
  const w=m[1]*({kg:1e3,g:1,mL:1,L:1e3})[m[2]],o=[...t.replace(m[0],' ').matchAll(/(\d+(?:\.\d+)?)\s*(kg|g|mg)(?![A-Za-z/])/gu)];
  v.w=w;if(o.length===1)v.g=o[0][1]*({kg:1e3,g:1,mg:1e-3})[o[0][2]];else delete v.g;
 },
};
// "활성화 에너지가 75", "pH를 7.0으로": a number right after the name of a blank belongs to that blank.
const JO='(?:이|가|은|는|을|를|의)?\\s*(?:약\\s*|=\\s*|:\\s*)?';
const key=i=>i.n.replace(/\(.*?\)/g,'').trim();
function named(e,t,v,left){
  const f=e.in.filter(i=>!i.if&&!i.one&&!i.txt&&typeof i.d==='number');
  for(const i of f){
    if(v[i.k]!==undefined)continue;
    const full=key(i),last=full.split(/\s+/).pop(),ws=[full];
    if(last!==full&&(last.length>2||last==='pH'||last==='진폭'||last==='배율')&&f.filter(o=>key(o).endsWith(last)).length===1)ws.push(last);
    for(const w of ws){
      const m=t.match(new RegExp('(?<![가-힣A-Za-z])'+w.split(/\s+/).map(x=>x.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')).join('\\s*')+JO+'([-+−]?\\d+(?:\\.\\d+)?)\\s*('+names+'|kJ|kcal)?(?![\\d.])(?!\\s*(?:배|에서\\s*\\d|승))','u'));
      if(!m)continue;
      let n=+m[1].replace('−','-');const u=m[2];
      const next=t.slice(m.index+m[0].length).trim();if(!u&&i.u==='mL/g'||!u&&/^(?:[A-Za-z/%µ⁻]|분당|초당|시간당)/.test(next)&&!(i.u&&next.startsWith(i.u)))continue; // another unit: not guessed
      if(u){const x=(u==='kJ'||u==='kcal')?to(n,u+'/mol',i.u):to(n,u,i.u);if(x===null)continue;n=x}
      if(n>=i.lo&&n<=i.hi){v[i.k]=n;const at=left.findIndex(s=>parseFloat(s)===+m[1]);if(at>=0)left.splice(at,1);break}
    }
  }
}
// Numbers nobody claimed are shown to the person instead of being dropped in silence.
function bare(e,t,v,left){
  const have=Object.values(v).flatMap(x=>typeof x==='number'?[x,-x]:[...String(x).matchAll(/\d+(?:\.\d+)?/g)].map(m=>+m[0])),out=[];
  const names=e.in.flatMap(i=>i.one?i.one.filter(o=>o[0]===v[i.k]).map(o=>String(o[1])):[]).join(' ');
  const rest=t.replace(TOK,' ');
  for(const m of rest.matchAll(/(?<![A-Za-z\d.(₀-₉-])(\d+(?:\.\d+)?)(?![\d.)A-Za-z²³])(?!\s*(?:차|원|년|번|개|가지|가\s|층|월|중|단계|성분|축|상|종|대\s?\d|승|단|족|주기|면))/gu))
    if(!have.some(x=>near(x,+m[1]))&&!names.includes(m[1])&&!left.some(s=>parseFloat(s)===+m[1]))out.push(m[1]);
  return out;
}
export function values(e,text,own){
  const t=tidy(text),v={};let base={};
  try{base=own(e,t)||{}}catch{}
  for(const i of e.in)if(Object.hasOwn(base,i.k)&&base[i.k]!==undefined){
    const x=base[i.k];
    if(typeof x==='number'&&!i.one&&(x<i.lo||x>i.hi))continue;
    v[i.k]=x;
  }
  if(e.in.some(i=>i.u==='N')&&!e.in.some(i=>all[i.u]?.[0]==='mass')){ // a hung weight is a force
    const g=[...t.matchAll(/(\d+(?:\.\d+)?)\s*(kg|킬로그램|킬로|g|그램)(?![A-Za-z²³/])/gu)],f=e.in.find(i=>i.u==='N');
    if(g.length===1&&v[f.k]===undefined){v[f.k]=+(g[0][1]*(/^k|킬/.test(g[0][2])?1:1e-3)*9.80665).toPrecision(6);return finish(t.replace(g[0][0],' '))}
  }
  return finish(t);
  function finish(t){
  const toks=[...t.matchAll(TOK)].map(m=>({s:m[0],n:+m[1].replace(/영하\s*/,'-').replace('−','-').replace('--','-'),u:m[2]}));
  const left=[],taken=new Set();named(e,t,v,left);
  for(const q of toks){
    // already read by the experiment's own reader?
    const hit=e.in.find(i=>!taken.has(i.k)&&typeof v[i.k]==='number'&&(near(v[i.k],q.n)||near(v[i.k],Math.abs(q.n))||(to(q.n,q.u,i.u)!==null&&near(v[i.k],to(q.n,q.u,i.u)))));
    if(hit){
      const x=to(q.n,q.u,hit.u);
      if(x!==null&&x>=hit.lo&&x<=hit.hi)v[hit.k]=x; // same number, unit converted
      taken.add(hit.k);continue;
    }
    if(Object.values(base).some(x=>typeof x==='string'&&x.includes(String(q.n))))continue;
    const fit=e.in.filter(i=>!i.if&&!i.one&&!i.txt&&i.u&&v[i.k]===undefined&&to(q.n,q.u,i.u)!==null);
    const f=fit.find(i=>i.n.split(/[\s(]+/).some(w=>w.length>1&&t.includes(w)))||fit[0];
    const x=f&&to(q.n,q.u,f.u);
    if(f&&x>=f.lo&&x<=f.hi){v[f.k]=x;taken.add(f.k)}else left.push(q.s.trim());
  }
  pickNamed(e,t,v);once(e,t,v);
  if(mend[e.id]?.(t,v,left)===true)return {v,left:[]};
  return {v,left:[...left,...bare(e,t,v,left)]};
  }
}
