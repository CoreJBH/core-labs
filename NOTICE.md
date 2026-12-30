# 자료와 라이브러리의 출처

## 라이브러리

three.js(MIT, app/vendor/three.LICENSE.txt), OpenChemLib(BSD 3-Clause, app/vendor/openchemlib.LICENSE.txt).

## 폰 AI 모델

질문을 알아듣는 모델(app/data/router.bin)은 구글 FunctionGemma 270M을 Core Labs 질문으로 다시 학습시키고 8비트로 줄인 변형본입니다. Gemma 이용 약관을 따릅니다(app/vendor/gemma-NOTICE.txt, gemma-terms.txt, gemma-prohibited-use.txt).

## 자료

열역학은 NASA TM-4513(미국 정부 공공자료), 물질 목록은 Wikidata와 Open Notebook Science(CC0), 상태도와 미리 계산해 둔 분자 값은 공개 도구(pycalphad, tblite, PySCF, RDKit)로 직접 계산한 결과입니다.

일부러 쓰지 않은 것: 표 자체에 저작권이 있는 CRC Handbook·Yaws·NIST 표, 저작권 표기가 붙은 NIMS 데이터베이스 파일, GPL 꾸러미(crystals). 검증에 쓴 쌍극자 실험값도 넣지 않았습니다.

산화물 상태도 5개는 라이선스 표기가 없는 파일로 계산한 것이라 저장소를 만들기 전에 뺐습니다. 강재 3개(Fe-Co, Fe-Cr, Fe-Ni)는 MatCalc 공개 데이터베이스(ODbL)로 계산한 것이었는데, 계산해 넣은 상 경계값이 '파생 데이터베이스'로 볼 여지가 있어 0.5.1에서 뺐고, 저장소가 비공개인 동안 커밋 기록에서도 지웠습니다. Fe-Cr은 공개된 평가(Xiong 외, Calphad 35 (2011) 355)와 SGTE 순금속 자료로 다시 계산할 수 있지만, 처음 해 본 결과가 σ 상과 γ 고리를 재현하지 못해 대신 넣지 않았습니다.

코드 라이선스는 아직 정하지 않았습니다.

## 계산에 쓴 프로그램

tblite(LGPL), PySCF(Apache 2.0), RDKit(BSD), pycalphad(MIT). 결과만 앱에 들어 있고, 프로그램 자체는 앱의 일부가 아닙니다.
