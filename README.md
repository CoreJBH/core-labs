# Core Labs

A chemistry and materials-engineering lab that runs offline on a phone.

Type an order in plain words and the app works it out: a 3D view on the left, a chart on the right, the equations line by line underneath, and a Markdown report you can save. You can also open an experiment and set the numbers yourself. Nothing is sent anywhere; there is no network permission in the Android build.

## What is in it

| | |
| --- | --- |
| Experiments | 108 kinds, in 12 fields |
| Worked examples | 15,640 sentences, every one of them runnable |
| Substances | 74,951 |
| Crystal structures | 414 |
| Binary phase diagrams | 94 |
| Ternary isothermal sections | 18 |
| Molecules solved ahead of time | ~53,000 with GFN2-xTB, 416 with DFT (B3LYP/def2-SVP) |
| Checks against known values | 299, all passing |

Main features

- Instrument analysis: SEM, TEM, AFM, FTIR, Raman, XRD, XPS, EDS — pick a substance and put it in the instrument.
- Molecules: Hartree-Fock on the phone (STO-3G, 3-21G) with molecular orbitals, electron density and electrostatic maps, beside GFN2-xTB and DFT values solved ahead of time.
- Reactions: products, reaction energy, and the atoms moving along the path.
- Phase diagrams: phase fractions, intermetallics, Scheil solidification, glass-forming ranges, ternary isothermal sections.
- Materials: Ashby selection with three axes.
- Synthesis routes (retrosynthesis) with 17 disconnection rules. Explosives, nerve agents and controlled drugs are refused.
- Sweeping conditions to find the best one, identifying your own FTIR/XRD data, export to CSV, PNG, CIF, XYZ and Markdown, safety warnings, green-chemistry metrics, Hansen solubility, Pourbaix diagrams, band structure and DOS.

## Layout

```
app/        the web app: plain static files, no build step
  index.html
  js/       screens and calculations (ES modules)
  data/     substances, phase diagrams, thermodynamics, precomputed molecule values
  vendor/   three.js, OpenChemLib
android/    a single WebView wrapper
mcp/        an MCP server, so Claude on a computer can use the same calculations
```

## Running it

```
cd app && python3 -m http.server 8080    # then open http://localhost:8080
```

## Building the Android APK

On Ubuntu you need `aapt`, `apksigner`, `zipalign`, `dalvik-exchange`, `libandroid-23-java` and `android-framework-res`.

```
android/src-app/build.sh <app folder> <versionCode> <versionName> <keystore> <password file> <out.apk>
```

No signing key or password file is in this repository. Sign with your own key.

## Data and licences

See [NOTICE.md](NOTICE.md).

## Language

The app opens in English. Korean is in Settings > Language, and orders can be typed in either language.

---

# Core Labs (한국어)

화학과 재료공학을 한 곳에서 다루는 실험실 앱입니다. 인터넷 없이 폰에서 돌아갑니다.

채팅창에 평소 말로 주문하면 앱이 계산해서, 왼쪽에 3D 그림, 오른쪽에 그래프, 아래에 계산 과정과 보고서를 내놓습니다. 실험 화면에 직접 들어가 값을 넣어 돌릴 수도 있습니다.

실험 108가지, 예시 15,640개, 물질 74,951가지, 결정 414가지, 2성분 상태도 94개, 3성분 등온 단면 18개가 들어 있고, 알려진 값 299개와 맞습니다. 분자는 GFN2-xTB로 5만여 가지, DFT(B3LYP/def2-SVP)로 416가지를 미리 풀어 두었습니다.

앱은 영어로 열립니다. 설정 > Language에서 한국어를 고를 수 있고, 주문은 두 언어 다 알아듣습니다.

돌려 보기: `cd app && python3 -m http.server 8080`

자료 출처와 라이선스는 [NOTICE.md](NOTICE.md)를 보세요. 서명 키는 저장소에 들어 있지 않습니다.
