# Core Labs 0.4.0

## New

- **Synthesis routes (retrosynthesis).** 17 disconnection rules take a target apart until every piece is a substance the app knows, and the route is drawn step by step. Explosives, nerve agents, controlled drugs and other hazardous or regulated families are refused, by name and by structure.
- **Molecules solved ahead of time.** About 53,000 with GFN2-xTB and 416 with DFT (B3LYP/def2-SVP). The molecule screen shows them at once, and reaction energies use them when both sides are covered.
- **Ternary isothermal sections**: 18 systems.
- **Condition sweeps**: sweep one or two conditions of any experiment and see where the best result sits.
- **Identify your own data**: feed in an FTIR or XRD measurement and the app looks for the substance.
- **Export**: CSV, PNG, CIF, XYZ and Markdown.
- Interface: renamed to Core Labs, text and 3D one step smaller, every screen matched to the home screen, swipe from the left for the menu, delete all records, a small tesseract spinning while the app answers.
- The word "quantum" is gone from the interface; a value is labelled with the method that produced it (DFT, xTB, HF).

## Fixed

- Reaction calculations that took 20 s on larger molecules now take 2–3 s.
- Reactions containing iodine failed outright; they now report a product and say the energy could not be computed.
- Switching screens quickly could break the atom, orbital and crystal screens.
- SiC, BN and Si₃N₄ were treated as liquids and refused by the instrument screens.

## Checked

- 299 checks against known values (eutectics, melting points, standard potentials, lattice constants, bond lengths) pass.
- All 3,557 worked examples run without failure.
- xTB dipole moments differ from measured values by 0.37 D on average (79 molecules); xTB bond lengths differ from B3LYP/6-31G* geometries by 0.01 Å on average (74 bonds).
- The APK makes no outside requests, and has no missing files or script errors.

## Not checked

- The app has not been tried on a real phone.
- Identifying your own measurement data has only been tried with simulated data.
- The interface is Korean; an English interface is the next piece of work.

## Signing

This build is signed with a test key. Once an app is installed with one key, a build signed with another key cannot replace it, so the release key should be settled before the APK is handed around.

---

# Core Labs 0.4.0 (한국어)

## 새로 들어간 것

- **합성 경로 찾기(역합성)**: 되짚기 규칙 17가지로 살 수 있는 물질까지 가는 길을 찾아 그림으로 그립니다. 폭발물, 신경작용제, 마약류는 이름으로도 구조로도 거절합니다.
- **미리 계산해 둔 분자 값**: GFN2-xTB 5만여 가지, DFT(B3LYP/def2-SVP) 416가지. 분자 화면에 바로 뜨고, 반응 에너지도 이 값을 씁니다.
- 세 금속 등온 단면 18개.
- 조건 훑기, 내 측정 데이터(FTIR·XRD)로 물질 찾기, 내보내기(CSV·PNG·CIF·XYZ·md).
- 화면 정리: 이름을 Core Labs로, 글자와 3D를 한 단계 작게, 모든 화면을 홈과 같은 모양으로, 왼쪽에서 밀면 메뉴, 기록 전부 지우기, 답하는 동안 작은 테서랙트.
- 화면에서 '양자'라는 말을 빼고 DFT, xTB, HF처럼 계산 방법 이름으로 적습니다.

## 고친 것

- 큰 분자에서 20초 걸리던 반응 계산이 2~3초로 줄었습니다.
- 아이오딘이 든 반응이 통째로 오류던 것을 고쳤습니다.
- 화면을 빨리 넘길 때 원자·오비탈·결정 화면에서 나던 오류를 고쳤습니다.
- SiC, BN, Si₃N₄를 액체로 잘못 보던 것을 고쳤습니다.

## 확인한 것과 못 한 것

알려진 값 299개와 맞고, 예시 3,557개가 모두 돌아갑니다. xTB 쌍극자는 실험값과 평균 0.37 D, 구조는 B3LYP/6-31G*와 평균 0.01 Å 차이입니다. 실제 폰에서는 아직 써 보지 못했고, 내 측정 데이터 찾기는 모의 데이터로만 시험했습니다. 영어 화면은 다음 작업입니다.

## 서명

시험용 키로 서명했습니다. 키를 바꾸면 덮어 설치가 되지 않으니, 널리 나누기 전에 정식 키를 정하는 것이 좋습니다.
