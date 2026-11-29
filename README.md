<div align="center">

<!-- README Tab Bar -->
<table width="100%">
  <tr>
    <td align="left">
      <code>📄 README.md</code> &nbsp;•&nbsp; <code>Surround X</code> &nbsp;•&nbsp; <code>5.1 Audio Studio</code>
    </td>
    <td align="right">
      <code>● LIVE BUILD</code>
    </td>
  </tr>
</table>

<!-- Animated Red Gloss Glow Glass Panel -->
<svg width="100%" height="230" viewBox="0 0 800 230" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .glass-bg {
        fill: url(#redGlassGrad);
        stroke: url(#redBorderGrad);
        stroke-width: 2;
        animation: pulseGlow 3s ease-in-out infinite;
      }
      .gloss-sweep {
        fill: url(#glossHighlight);
        opacity: 0.35;
        animation: sweepGloss 4.5s ease-in-out infinite;
      }
      .title-text {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 28px;
        font-weight: 800;
        fill: #ffffff;
        letter-spacing: 0.5px;
      }
      .sub-text {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 13.5px;
        fill: #fecaca;
      }
      .badge-text {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 11.5px;
        font-weight: 700;
        fill: #ffe4e6;
      }
      .bar1 { animation: eq1 1.1s ease-in-out infinite; transform-origin: center bottom; }
      .bar2 { animation: eq2 0.85s ease-in-out infinite; transform-origin: center bottom; }
      .bar3 { animation: eq3 1.25s ease-in-out infinite; transform-origin: center bottom; }
      .bar4 { animation: eq4 0.95s ease-in-out infinite; transform-origin: center bottom; }
      .bar5 { animation: eq5 1.15s ease-in-out infinite; transform-origin: center bottom; }
      .bar6 { animation: eq6 0.9s ease-in-out infinite; transform-origin: center bottom; }

      @keyframes pulseGlow {
        0%, 100% { filter: drop-shadow(0 0 10px rgba(239, 68, 68, 0.35)); }
        50% { filter: drop-shadow(0 0 22px rgba(244, 63, 94, 0.65)); }
      }
      @keyframes sweepGloss {
        0% { transform: translateX(-420px) skewX(-18deg); }
        55%, 100% { transform: translateX(920px) skewX(-18deg); }
      }
      @keyframes eq1 { 0%, 100% { height: 14px; y: 156px; } 50% { height: 38px; y: 132px; } }
      @keyframes eq2 { 0%, 100% { height: 32px; y: 138px; } 50% { height: 12px; y: 158px; } }
      @keyframes eq3 { 0%, 100% { height: 18px; y: 152px; } 50% { height: 42px; y: 128px; } }
      @keyframes eq4 { 0%, 100% { height: 36px; y: 134px; } 50% { height: 15px; y: 155px; } }
      @keyframes eq5 { 0%, 100% { height: 20px; y: 150px; } 50% { height: 36px; y: 134px; } }
      @keyframes eq6 { 0%, 100% { height: 28px; y: 142px; } 50% { height: 12px; y: 158px; } }
    </style>

    <linearGradient id="redGlassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#450a0a" stop-opacity="0.92"/>
      <stop offset="50%" stop-color="#7f1d1d" stop-opacity="0.78"/>
      <stop offset="100%" stop-color="#2a0608" stop-opacity="0.95"/>
    </linearGradient>

    <linearGradient id="redBorderGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#fb7185"/>
      <stop offset="50%" stop-color="#ef4444"/>
      <stop offset="100%" stop-color="#f43f5e"/>
    </linearGradient>

    <linearGradient id="glossHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.0"/>
    </linearGradient>

    <clipPath id="panelClip">
      <rect x="20" y="14" width="760" height="202" rx="20"/>
    </clipPath>
  </defs>

  <!-- Outer Glass Panel -->
  <rect class="glass-bg" x="20" y="14" width="760" height="202" rx="20"/>

  <!-- Top Gloss Reflection Strip -->
  <g clip-path="url(#panelClip)">
    <rect x="24" y="16" width="752" height="58" rx="18" fill="url(#glossHighlight)" opacity="0.16"/>
    <!-- Animated Gloss Light Sweep -->
    <rect class="gloss-sweep" x="0" y="0" width="130" height="260"/>
  </g>

  <!-- Title & Subtitle -->
  <text x="52" y="64" class="title-text">Surround X</text>
  <text x="52" y="90" class="sub-text">Still learning &amp; building • 5.1 Surround Sound Upmixer &amp; Audio Converter</text>
  <text x="52" y="112" class="sub-text">Crafted with Gemini &amp; Google AI Studio</text>

  <!-- Animated 6-Channel Red Equalizer -->
  <g fill="#fb7185">
    <rect class="bar1" x="52" y="140" width="9" height="30" rx="4"/>
    <rect class="bar2" x="68" y="135" width="9" height="35" rx="4" fill="#f87171"/>
    <rect class="bar3" x="84" y="130" width="9" height="40" rx="4" fill="#fda4af"/>
    <rect class="bar4" x="100" y="136" width="9" height="34" rx="4" fill="#ef4444"/>
    <rect class="bar5" x="116" y="142" width="9" height="28" rx="4" fill="#f87171"/>
    <rect class="bar6" x="132" y="145" width="9" height="25" rx="4" fill="#fb7185"/>
  </g>

  <!-- Channel & Platform Pills -->
  <rect x="165" y="142" width="185" height="28" rx="14" fill="#991b1b" fill-opacity="0.65" stroke="#fb7185" stroke-opacity="0.6"/>
  <text x="257.5" y="160" text-anchor="middle" class="badge-text">FL · FR · C · LFE · SL · SR</text>

  <rect x="364" y="142" width="175" height="28" rx="14" fill="#991b1b" fill-opacity="0.65" stroke="#fb7185" stroke-opacity="0.6"/>
  <text x="451.5" y="160" text-anchor="middle" class="badge-text">Web · Android · Windows</text>

  <rect x="553" y="142" width="195" height="28" rx="14" fill="#991b1b" fill-opacity="0.65" stroke="#fb7185" stroke-opacity="0.6"/>
  <text x="650.5" y="160" text-anchor="middle" class="badge-text">Gemini + AI Studio</text>
</svg>

</div>

---

### About This Build
I am still learning step by step and building hands-on audio & software projects. **Surround X** is my personal build for **5.1 channel separation**, fast background conversion, top status bar completion alerts, and automated cross-platform releases.

### Built With
* **Gemini** & **Google AI Studio**
* **TypeScript / Web Audio / DSP**
* **Capacitor** & **GitHub Actions**

---

<div align="center">

<sub>Built while learning with <b>Gemini</b> &amp; <b>Google AI Studio</b> • <a href="../../releases">Surround X Download</a></sub>

</div>
