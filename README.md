markdown

# Surround X

A step-by-step learning journey in multi-channel digital signal processing.

> **Experimental Project**  
> Surround X is an ongoing development project focused on understanding spatial audio and channel routing. Features are implemented iteratively as I learn.

## 5.1 Surround Audio Logic

The core engine handles discrete 5.1 surround channel separation, splitting audio streams into six independent channels:

- **FL / FR:** Front Left & Front Right (Stereo Image)
- **C:** Center (Primary Dialogue/Vocals)
- **LFE:** Low-Frequency Effects (Subwoofer / Bass)
- **SL / SR:** Surround Left & Surround Right (Rear Atmosphere)

## Background Conversion & UX

Conversion tasks are handled asynchronously to ensure the UI remains responsive. Instead of modal interruptions, the app utilizes:

- **Smooth Progress Tracking:** Non-blocking background threads for FFmpeg operations.
- **System Notifications:** Clean top-level status bar alerts upon completion.

## Cross-Platform Availability

Surround X is built using a unified codebase and deployed across multiple environments:

| Platform | Type | Details |
|----------|------|---------|
| **Web** | Browser | Standard web deployment |
| **Android** | Mobile | Capacitor APK build |
| **Windows** | Desktop | EXE via Capacitor + `--try-supported-channel-layouts` |

Windows builds use `--try-supported-channel-layouts` to bypass standard stereo limitations and output true multi-channel audio.

## Technical Stack

- **Frontend:** TypeScript
- **Audio Engine:** Web Audio API & DSP Libraries
- **Transcoding:** FFmpeg (WebAssembly & Native Versions)
- **Automation:** GitHub Actions Releases (CI/CD)

## Multi-Channel Configuration Notes

Achieving true surround output requires specific hardware/software alignment:

- **Software Routing:** Live multi-channel routing requires drivers that support multi-channel PCM.
- **Hardware Compatibility:** Note the difference between compressed bitstreaming (AC-3/DTS over Optical/SPDIF) versus live uncompressed multi-channel PCM.
- **OS Settings:** Ensure your OS speaker configuration is set to "5.1 Surround" before launching the application.

## Build Credits

This project is powered by **Google AI Studio** & **Gemini**.

Architecture, DSP logic implementations, and automated workflows were developed in collaboration with Google's generative AI models.

---

[📥 Surround X Download](../../releases
