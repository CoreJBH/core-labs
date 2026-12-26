# Sources and licences

## Libraries (app/vendor)

| Library | Used for | Licence |
| --- | --- | --- |
| three.js | 3D views | MIT (app/vendor/three.LICENSE.txt) |
| OpenChemLib | SMILES, structure drawing, substructure search | BSD 3-Clause (app/vendor/openchemlib.LICENSE.txt) |

## Data (app/data)

| Data | Where it comes from | Terms |
| --- | --- | --- |
| Thermodynamic tables (thermo.json) | NASA TM-4513 | US government public data |
| Substance list (names/struct/keys/index.bin) | Wikidata, Open Notebook Science | CC0 |
| Phase diagrams (phase.json, tern.json) | Computed here with pycalphad from the databases shipped with it: 72 systems from COST 507, 3 from the MatCalc steel database (ODbL), 18 ternary sections and the rest from published assessments | Computed output. The source databases are not redistributed here; the ODbL ones are attributed below |
| Precomputed molecule values (qm.json, ecache.json, mol/*.json) | Computed here with tblite (GFN2-xTB) and PySCF | Computed output |
| Crystal structures (crystals.json) | Compiled here from published structure parameters | Compiled output |

Programs used for the computation: tblite (LGPL), PySCF (Apache 2.0), RDKit (BSD), pycalphad (MIT). Only their results are included; the programs themselves are not part of the app.

## Deliberately not included

- Tables whose compilation is itself copyrighted: CRC Handbook, Yaws, NIST tables.
- NIMS thermodynamic database files, which carry a copyright notice.
- GPL-licensed Python packages (crystals).
- Measured dipole moments (NIST CCCBDB, Poling) used only to check the computed values.

## Attribution the data asks for

- Three steel systems (Fe-Cr, Fe-Mn, Fe-Mo) are computed from the MatCalc open steel database, which is published under the Open Database Licence. ODbL asks that a produced work name the database and its licence, which this file and the project page both do.
- Still to decide: the phase boundaries computed from that database and shipped in `app/data/phase.json` may count as a derivative database rather than a produced work. If they do, ODbL's share-alike term asks that those three systems be offered under ODbL once the repository is public. The owner can either say so in this file or take the three systems out; nothing is published while the repository is private.
- COST 507 is the frozen Round II database of the EU COST 507 project, distributed publicly through opencalphad.com.

## Worth a decision before the repository is public

- Five oxide systems were computed from files with no licence statement (a cement-clinker database written for a PhD thesis, and a sample database shipped with Equilipy). They were taken out before this repository was created, so neither the data nor its history is here.
- The code licence has not been chosen yet.

---

# 자료와 라이브러리의 출처 (한국어)

라이브러리: three.js(MIT), OpenChemLib(BSD 3-Clause). 자료: 열역학은 NASA TM-4513(미국 정부 공공자료), 물질 목록은 Wikidata와 Open Notebook Science(CC0), 상태도와 미리 계산해 둔 분자 값은 공개 도구(pycalphad, tblite, PySCF, RDKit)로 직접 계산한 결과입니다.

일부러 쓰지 않은 것: 표 자체에 저작권이 있는 CRC Handbook·Yaws·NIST 표, 저작권 표기가 붙은 NIMS 데이터베이스 파일, GPL 꾸러미(crystals). 검증에 쓴 쌍극자 실험값도 넣지 않았습니다.

산화물 상태도 5개는 라이선스 표기가 없는 파일로 계산한 것이라 저장소를 만들기 전에 뺐습니다. 강재 3개(Fe-Cr, Fe-Mn, Fe-Mo)는 MatCalc 공개 데이터베이스(ODbL)로 계산했고, 위와 홈페이지에 출처를 적어 두었습니다. 다만 그렇게 계산해 넣은 상 경계값(app/data/phase.json)이 '파생 데이터베이스'로 볼 여지가 있어, 저장소를 공개하면 그 3개를 ODbL로 함께 내놓아야 할 수 있습니다. 이 파일에 그렇게 적든지, 3개를 빼든지는 정하셔야 합니다.

코드 라이선스는 아직 정하지 않았습니다.
