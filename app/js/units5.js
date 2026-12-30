// A closed vocabulary of dimension-compatible Korean aliases. No free text inside output.
const names={
 'p:atm':'기압|표준기압|atm','p:Pa':'파스칼|Pa','p:kPa':'킬로파스칼|kPa','p:MPa':'메가파스칼|MPa','p:bar':'바|bar',
 'l:m':'미터|m','l:cm':'센티미터|센티|cm','l:mm':'밀리미터|mm','l:µm':'마이크로미터|미크론|μm|µm','l:nm':'나노미터|nm',
 'm:kg':'킬로그램|kg','m:g':'그램|g','m:mg':'밀리그램|mg','m:µg':'마이크로그램|μg|µg',
 't:h':'시간|h','t:min':'분|min','t:s':'초|s','t:ms':'밀리초|ms',
 'e:J':'줄|J','e:kJ':'킬로줄|kJ','e:eV':'전자볼트|eV','e:kcal':'킬로칼로리|kcal',
 'T:K':'켈빈|캘빈|K','T:°C':'섭씨|도씨|°C|℃','T:°F':'화씨|℉|°F'
};
const codes=new Map(Object.entries(names).flatMap(([k,a])=>a.split('|').map(t=>[t,k])));
const forms=[...codes.keys()].sort((a,b)=>b.length-a.length).join('|');
const request=new RegExp('^([+-]?(?:[0-9]+(?:[.][0-9]+)?|[.][0-9]+))('+forms+')(?:에서|을|를|은|는|이|가|=|→|->)?(?:몇)?('+forms+')(?:으로|로|이야|야|인가요|일까|인지|면)?(?:변환|환산|바꿔|알려)?(?:해줘|해줄래|주세요|줘|줘요)?[?.!]*$','u');
export function convert(t,exp){
 const m=request.exec(t.replace(/\s+/gu,'').replace(/−/g,'-'));
 if(!m)return null;
 const x=Number(m[1]),u=codes.get(m[2]),v=codes.get(m[3]);
 const invalid=()=>({by:'ask',steps:[],notes:[],log:[],ask:{q:'같은 종류의 단위와 유효한 값으로 다시 입력해 주세요.',chips:[]}});
 if(!exp||![u,v].every(z=>exp.in.find(k=>k.k==='u')?.one?.some(([code])=>code===z)))return invalid();
 if(u[0]!==v[0]||u===v||!Number.isFinite(x)||Math.abs(x)>1e30||
    (u==='T:K'&&x<0)||(u==='T:°C'&&x< -273.15)||(u==='T:°F'&&x< -459.67))return invalid();
 return {by:'catalog',steps:[{do:'exp',id:'unit',v:{x,u,to:v.slice(2)}}],notes:['단위 변환 · '+x+' '+u.slice(2)+' → '+v.slice(2)],log:[],kind:'exp'};
}

