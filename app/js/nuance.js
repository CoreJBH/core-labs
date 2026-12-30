// Infer the quantity being requested, keeping an explicit measurement ahead of a material name.
const links=[
 ['rxn',/깁스|자유에너지|반응/,/자발|유리한|어느쪽|저절로/],
 ['equil',/오래|한참|충분히|최종/,/반응률|반응비율|몇퍼.*반응|전환/],
 ['flame',/가스불|불길|연소중|불타/,/뜨거|최고온도|몇도/],
 ['elling',/산화물|광석/,/환원순|금속.*뽑|환원가능/],
 ['dscale',/이론|생성물|수확량/,/실제.*(?:프로|퍼|양)|수득|수율/],
 ['therm',/가열|온도|여름|고온|뜨겁/,/늘어|팽창|길어지|고정.*힘/],
 ['crack',/금간|균열|크랙|흠집/,/한계|버티|파괴|허용/],
 ['fatig',/하중|힘|응력/,/반복.*(?:수명|파단)|넣었다뺐다|가했다뺐다/],
 ['compo',/섬유|복합재/,/뻣뻣|딱딱|강성|탄성/],
 ['dspc',/hkl|밀러|회절/,/간격|면사이|간거리/],
 ['vac',/원자|격자/,/결손|빠진자리|빈칸/],
 ['debye',/저온|결정|고체/,/비열|열용량/],
 ['photo',/금속|광자/,/빛.*전자.*나오|빛.*전자방출/],
 ['cnt',/카이랄|키랄/,/튜브|지름|직경/],
 ['ksp',/같은이온|공통이온/,/녹아|녹을|녹나|녹지|녹는/],
 ['alpha',/산도|ph/,/주로.*이온|이온.*주로|우세종|해리정도/],
 ['pdsolvus',/고체|고용체/,/녹을수있는한계|최대.*녹|고용한계/],
 ['heatr',/반응|발열/,/열.*물.*(?:온도|몇도|올라)/],
 ['qdot',/양자점|퀀텀닷|점크기/,/발광|빛.*색|방출파장/],
];
export function focus(t,previous){
 const s=t.normalize('NFKC').toLowerCase().replace(/\s+/gu,'');
 if(/(?:반응몫|반응지수|평형상수|(?:^|[^a-z])q(?:값|랑|를|와|가|구))/.test(s)&&/비교|평형상수|크기|대소/.test(s))return ['qk'];
 if(/경도|비커스|로크웰/.test(s)&&/강도|환산|변환/.test(s)&&!/인장시험|시편/.test(s))return ['hard'];
 if(/수소/.test(s)&&/전자|전이|궤도/.test(s)&&/빛|색|스펙트럼|파장/.test(s))return ['ryd'];
 if(/불순물|도핑/.test(s)&&/규소|실리콘|반도체/.test(s)&&/전기|전도|저항/.test(s))return ['dope'];
 if(/도금|전착/.test(s)&&/두께|무게|석출/.test(s)&&!/부식/.test(s))return ['electro'];
 if(/정반응/.test(s)&&/역반응/.test(s)&&/시간|속도/.test(s))return ['revkin'];
 if(/혼합|섞|비커/.test(s)&&/물질|재료/.test(s)&&/결과|변화|반응/.test(s)&&!/금속|유리|고분자|위험/.test(s))return ['mixany'];
 if(previous.length)return previous;
 return links.filter(([id,a,b])=>a.test(s)&&b.test(s.replace(a,'_'))).map(x=>x[0]);
}
export function unquantified(text){
 const s=text.replace(/\s+/gu,'');
 return /스트레칭|서술|정의해|무슨뜻|이론설명|차이(?:점)?(?:만|설명)|원리설명|알려주지마/.test(s)||/^(?:단단|무거우|가벼우|뜨거우|길다|얼마나)(?:하면|면|하게)?(?:얼마나|얼마|어떻게|뭐야)?[!?]*$/.test(s);
}
