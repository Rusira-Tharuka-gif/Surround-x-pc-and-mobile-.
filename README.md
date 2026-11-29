<div align="center">

<!-- Top README Tab Header Bar -->
<a href="#surround-x"><img src="https://img.shields.io/badge/README-Active-DC2626?style=for-the-badge&labelColor=1A080C" alt="README Tab" /></a>
<a href="#51-surround-channel-separation"><img src="https://img.shields.io/badge/5.1_Channels-FL_·_FR_·_C_·_LFE_·_SL_·_SR-18181B?style=for-the-badge&labelColor=09090B" alt="5.1 Channels Tab" /></a>
<a href="#fast-conversion--status-bar-notifications"><img src="https://img.shields.io/badge/Pipeline-Fast_DSP_&_Alerts-18181B?style=for-the-badge&labelColor=09090B" alt="Pipeline Tab" /></a>
<a href="#cross-platform--build-stack"><img src="https://img.shields.io/badge/Platforms-Web_·_Android_·_Windows-18181B?style=for-the-badge&labelColor=09090B" alt="Platforms Tab" /></a>
<a href="../../releases"><img src="https://img.shields.io/badge/Releases-APK_&_EXE-7F1D1D?style=for-the-badge&labelColor=09090B" alt="Releases Tab" /></a>

<br /><br />

<!-- Animated Red Gloss Glow Glass Panel -->
<img src="./.github/assets/surround-x-panel.svg" alt="Surround X — Red Gloss Glow Glass Panel · Powered by Google AI Studio &amp; Gemini" width="100%" />

</div>

---

### Surround X

> I am still learning and building **Surround X** step by step—improving audio DSP clarity, multi-platform packaging, and workflow automation with each update.  
> **Powered by Google AI Studio & Gemini.**

**Surround X** is a stereo-to-5.1 surround sound studio and audio converter designed for clean 6-channel separation, fast background processing, and cross-platform playback across **Web**, **Android**, and **Windows**.

---

### 5.1 Surround Channel Separation

Surround X splits incoming stereo audio into six discrete, phase-clean channels so vocals, bass, and spatial ambience stay distinct without muddiness or clipping:

| Channel | Role in 5.1 Mix | Signal Routing |
| :--- | :--- | :--- |
| **FL / FR** | Front Left & Front Right | Wide stereo front soundstage with preserved imaging |
| **C** | Center | Dialogue and primary vocal focus anchored cleanly to center |
| **LFE** | Subwoofer (Low-Frequency Effects) | Smoothly low-pass filtered bass routed without heavy surround bleed |
| **SL / SR** | Surround Left & Surround Right | Ambient and spatial side/difference cues with controlled delay & levels |

- Supports **AC3**, **DTS**, **FLAC**, and **8D Spatial** audio export formats alongside an interactive 6-channel acoustic stage monitor.

---

### Fast Conversion & Status Bar Notifications

- **High-Throughput Processing**: Optimized Web Worker DSP batching, precomputed channel coefficients, and FFmpeg WASM encoding keep large media conversions smooth without freezing the interface, with clean cancellation support.
- **Top System Status Bar Notifications Only**: Progress updates (silent) and single completion alerts are routed directly to the OS / system status notification bar instead of cluttering the app UI with banners or toasts.
- **Reliable Export & Save**: Direct file download handling with clean MIME types, filenames, and fallback save/share actions for mobile browsers and Android WebView.

---

### Cross-Platform & Build Stack

| Platform | Runtime & Packaging | Key Audio & System Notes |
| :--- | :--- | :--- |
| **Web** | React + Vite + TypeScript | Web Audio API 6-channel discrete routing, DSP Workers, FFmpeg WASM |
| **Android** | Capacitor + Gradle (`.apk`) | Mobile WebView download support & native notification bar integration |
| **Windows** | Electron (`.exe` NSIS & Portable) | Appends `--try-supported-channel-layouts` before app ready for hardware multi-channel audio output |

- **Core Stack**: TypeScript, React, Tailwind CSS, Web Audio / DSP, FFmpeg (`@ffmpeg/ffmpeg`), Capacitor, and Electron.
- **Automated Releases**: Every push to `main` runs **GitHub Actions Releases** (`.github/workflows/release-builds.yml`) to compile, test, package both the **Android APK** and **Windows EXE**, and publish them automatically.
- **Built With**: **Powered by Google AI Studio & Gemini**, credited for development assistance, architecture iteration, and build guidance throughout this learning journey.

---

<div align="center">
  <sub><a href="../../releases">Surround X Download</a></sub>
</div>
