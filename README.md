<div align="center">

<svg width="100%" height="215" viewBox="0 0 800 215" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="redTabBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#450a0a"/>
      <stop offset="55%" stop-color="#991b1b"/>
      <stop offset="100%" stop-color="#2a0507"/>
    </linearGradient>

    <linearGradient id="redGlowBorder" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ff4d6d"/>
      <stop offset="50%" stop-color="#ef4444"/>
      <stop offset="100%" stop-color="#ff758f"/>
    </linearGradient>

    <linearGradient id="glassGloss" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.0"/>
    </linearGradient>

    <clipPath id="tabClip">
      <rect x="16" y="12" width="768" height="190" rx="18"/>
    </clipPath>
  </defs>

  <!-- Outer Red Gloss Glow Tab -->
  <rect x="16" y="12" width="768" height="190" rx="18" fill="url(#redTabBg)" stroke="url(#redGlowBorder)" stroke-width="2.5">
    <animate attributeName="stroke-opacity" values="0.65;1;0.65" dur="2.6s" repeatCount="indefinite"/>
  </rect>

  <!-- Glass Gloss Layer & Animated Sweep -->
  <g clip-path="url(#tabClip)">
    <rect x="16" y="12" width="768" height="54" fill="url(#glassGloss)" opacity="0.22"/>

    <rect x="-140" y="0" width="110" height="220" fill="#ffffff" opacity="0.14" transform="skewX(-18)">
      <animate attributeName="x" values="-180;920;-180" dur="4.2s" repeatCount="indefinite"/>
    </rect>
  </g>

  <!-- Tab Header Pill -->
  <rect x="44" y="28" width="128" height="24" rx="12" fill="#450a0a" stroke="#fb7185" stroke-width="1"/>
  <circle cx="58" cy="40" r="4" fill="#fb7185">
    <animate attributeName="opacity" values="1;0.25;1" dur="1.4s" repeatCount="indefinite"/>
  </circle>
  <text x="69" y="44" fill="#ffe4e6" font-family="monospace" font-size="11" font-weight="bold">README TAB</text>

  <!-- Title & Learning Subtitle -->
  <text x="44" y="82" fill="#ffffff" font-family="sans-serif" font-size="24" font-weight="bold">Surround X</text>
  <text x="44" y="106" fill="#fecdd3" font-family="sans-serif" font-size="13">Learning &amp; building 5.1 surround sound • Created with Gemini &amp; Google AI Studio</text>

  <!-- Animated Red Equalizer Bars -->
  <rect x="44" y="132" width="8" height="36" rx="4" fill="#fda4af">
    <animate attributeName="height" values="12;38;16;32;12" dur="1.1s" repeatCount="indefinite"/>
    <animate attributeName="y" values="156;130;152;136;156" dur="1.1s" repeatCount="indefinite"/>
  </rect>
  <rect x="58" y="128" width="8" height="40" rx="4" fill="#fb7185">
    <animate attributeName="height" values="34;14;40;18;34" dur="0.9s" repeatCount="indefinite"/>
    <animate attributeName="y" values="134;154;128;150;134" dur="0.9s" repeatCount="indefinite"/>
  </rect>
  <rect x="72" y="134" width="8" height="34" rx="4" fill="#f43f5e">
    <animate attributeName="height" values="16;40;12;36;16" dur="1.25s" repeatCount="indefinite"/>
    <animate attributeName="y" values="152;128;156;132;152" dur="1.25s" repeatCount="indefinite"/>
  </rect>
  <rect x="86" y="130" width="8" height="38" rx="4" fill="#fda4af">
    <animate attributeName="height" values="30;12;36;16;30" dur="1.0s" repeatCount="indefinite"/>
    <animate attributeName="y" values="138;156;132;152;138" dur="1.0s" repeatCount="indefinite"/>
  </rect>
  <rect x="100" y="136" width="8" height="32" rx="4" fill="#fb7185">
    <animate attributeName="height" values="14;34;18;38;14" dur="1.15s" repeatCount="indefinite"/>
    <animate attributeName="y" values="154;134;150;128;154" dur="1.15s" repeatCount="indefinite"/>
  </rect>

  <!-- Channels & Platforms Tag inside Red Tab -->
  <rect x="124" y="136" width="215" height="28" rx="14" fill="#2a0507" stroke="#fb7185" stroke-width="1"/>
  <text x="231.5" y="154" text-anchor="middle" fill="#ffe4e6" font-family="monospace" font-size="11.5" font-weight="bold">FL · FR · C · LFE · SL · SR</text>

  <rect x="352" y="136" width="215" height="28" rx="14" fill="#2a0507" stroke="#fb7185" stroke-width="1"/>
  <text x="459.5" y="154" text-anchor="middle" fill="#ffe4e6" font-family="monospace" font-size="11.5" font-weight="bold">Web · Android · Windows</text>
</svg>

[![Gemini](https://img.shields.io/badge/Built%20With-Gemini-991b1b?style=for-the-badge)](../../releases)
[![Google AI Studio](https://img.shields.io/badge/Powered%20By-Google%20AI%20Studio-7f1d1d?style=for-the-badge)](../../releases)

</div>

---

### About
I am currently learning and experimenting with audio processing, cross-platform apps, and UI builds. **Surround X** is a personal project exploring **5.1 channel separation**, background conversion, top status bar notifications, and automated builds.

### Built With
* **Gemini** & **Google AI Studio**
* **TypeScript / Web Audio / DSP**
* **Capacitor** & **GitHub Actions**

---

<div align="center">

<sub>Built while learning with <b>Gemini</b> &amp; <b>Google AI Studio</b> • <a href="../../releases">Surround X Download</a></sub>

</div>
