# Core Labs

A chemistry and materials science lab app that runs on your phone without internet. The interface and results are in Korean.

Ask for something in plain language in the chat, and the app calculates it and presents a 3D figure on the left, a graph on the right, and below them the calculation steps and a Markdown report you can save. You can also go directly into an experiment screen, enter values, and run it. Nothing is sent outside, and the Android build has no internet permission.

## What's inside

| | |
| --- | --- |
| Experiments | 12 fields, 112 types |
| Examples | 10,638 sentences, all actually run |
| Substances | 74,951 |
| Crystal structures | 414 |
| Binary phase diagrams | 92 |
| Ternary isothermal sections | 18 |
| Pre-solved molecules | about 53,000 with GFN2-xTB, 416 with DFT(B3LYP/def2-SVP) |
| Checks against known values | 319, all pass |
| Plain questions not in the examples | 123 of 127 go to the right experiment |
| On-phone AI test (200 questions) | 194 correct, 1 wrong, 5 abstained |
| Refusing impossible requests (90 questions) | all 90 refused |

## AI that runs on the phone

A small model on the phone chooses which experiment to send what you typed in the chat to. It does not use the internet.

- Model file: `app/data/router.parts/` (a variant of Google's FunctionGemma 270M retrained on Core Labs questions and reduced to 8-bit, about 110MB). GitHub does not accept a single file over 100MB, so it is split into four parts. Join them once after downloading.

  ```sh
  python3 tools/join-router.py    # creates app/data/router.bin
  ```

- The runtime is `app/data/router.wasm` (source: `wasm/`).
- It follows the Gemma terms. See [NOTICE.md](NOTICE.md).

## Experiment plan

When an order comes in, the app does not calculate right away. It first shows a plan in the chat stating which experiment it will run with which values. The values can be edited in place, and values the app chose on its own are marked as "assumptions". You can switch to a different experiment, or edit the values after running and run it again. There are no popups.

Main features

- Instrument analysis: XRD, FTIR, Raman, NMR, UV-Vis, GC-MS, mass spec, TGA, DSC, electrochemistry, titration, UV photoelectron spectroscopy, and more. Pick a substance and put it into the instrument.
- Molecules: solves Hartree-Fock (STO-3G, 3-21G) on the phone to draw molecular orbitals, electron density, and electrostatic maps, and also shows pre-solved GFN2-xTB and DFT values.
- Reactions: products, reaction energy, and atoms moving along the path.
- Phase diagrams: phase fractions, intermetallic compounds, Scheil solidification, glass-forming range, ternary isothermal sections.
- Materials: 3-axis Ashby material selection.
- 17 retrosynthesis tracing rules. It refuses explosives, nerve agents, and regulated drugs.
- Property lookup: answers a single value, such as a melting point, boiling point, density, or crystal structure, directly. If it is not in the table, it says so.
- Parameter sweeps, identifying substances from your own FTIR·XRD data, exporting CSV·PNG·CIF·XYZ·Markdown, safety warnings, green chemistry metrics, Hansen solubility, Pourbaix diagrams, band structures and density of states.

## Folders

```
app/        web app: static files with no build step
  index.html
  js/       interface and calculations (ES modules)
  data/     substances, phase diagrams, thermodynamics, precomputed molecule values
  vendor/   three.js, OpenChemLib
android/    the app wrapped in a single WebView
mcp/        MCP server. Claude on a computer can use the same calculations
```

## Try it

```sh
python3 tools/join-router.py             # join the model file first
cd app && python3 -m http.server 8080    # then http://localhost:8080
```

## Building the Android APK

On Ubuntu, `aapt`, `zipalign`, `apksigner`, `javac`, `d8`, `python3`, and `node` are required.

```sh
python3 tools/join-router.py                                    # model file first
android/build_unsigned.sh <app folder> <version code> <version name> x x <out.apk>
python3 android/make-unsigned.py <base apk> app <out.apk> 0.8.3 803   # when reusing only the template
```

The signing key and password file are not in the repository. Sign it with your own key. Installers are published in the releases.

## Checks

```sh
checks/apkmatch.sh <apk> app       # whether the app in the APK matches this folder (only unzip and python3 needed)
python3 checks/retest.py           # input value checks
node checks/extended.mjs           # regression checks added in 0.6.2
```

`checks/ask.json` is a list of 127 plainly worded questions that are not in the examples, and the experiment each one should go to (and, for some, its values).

The on-phone AI tests (200 questions, 90 questions, 219 substance sentences) are training-side material and are not in the repository. The 319 known values, the 127 questions, whether all screens open, and whether the left menu opens on all screens and at all widths are checks run by launching a browser, and they are run on the development side.

## Data and license

See [NOTICE.md](NOTICE.md).
