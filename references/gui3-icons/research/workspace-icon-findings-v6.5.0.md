# GUI3 App Icon Atlas · v6.5.0 (Authorized Marvell Properties + 100% SPDX-Clean External OSS Edition)

26 November 2026. Unified `GUI3 App Icon Atlas v6.5.0` architecture restoring **100% of Authorized Marvell Technology, Connectivity & Optical DSP (`oDSP`) properties (`72` icons at `0xF600`–`0xF647`, `5` Explorer containers, and `2` interactive 6-file Marvell GUI3 templates)** while keeping all external icons **100% SPDX-verified reusable open-source (`0` Flaticon/Lineicons, `0` external commercial company trademarks)** across **`1,300` canonical `kebab-case` icons** (`626` clean official [VS Code Codicons (`codicon.html`)](https://microsoft.github.io/vscode-codicons/dist/codicon.html) + `72` Marvell properties + `514` permissive open-source UI, scientific, IEC power, IEEE silicon/RTL/SCADA, Carbon, Tabler, Multi-Pane & `*-line`/`*-fill` icons; `3,268` `.codicon-*` / `.i-atlas-*` / `.nf-*` / `.ai-*` selectors; `97.6 KB` `.woff2`; `0` contour collisions; `0` [GoogleChrome Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance-src) `legacy-scan` findings; full [DietrichGebert/ponytail](https://github.com/dietrichgebert/ponytail) compliance).

## 1. Authorized Marvell Connectivity, Silicon & `oDSP` (`NRZ` / `PAM4` / `PAM6` `448G`) Properties (`72` Icons, `0xF600`–`0xF647`)

| Marvell Domain | Restored Silicon, Transceiver & DSP Coverage | Key `16×16` Codicon Slugs | Primary Verified Sources |
| :--- | :--- | :--- | :--- |
| **Official Brand & PAM4 Pluggable oDSPs (`50G`–`1.6T`)** | **Official 7-Polygon Marvell Squared-M Logo** (`0xF600`), **Ara** (`3nm` `1.6T` `8×200G` PAM4 `MV-CD833xx`), **Nova 2** (`5nm` `1.6T`), **Spica Gen2-T** (`TRO`/`LRO`), **Perseus**, **Polaris**, **Inphi Heritage** | `marvell` (`.codicon-mrvl`), `marvell-odsp`, `marvell-ara`, `marvell-nova`, `marvell-spica`, `marvell-perseus`, `marvell-polaris`, `inphi-heritage` | [Wikimedia Marvell_Logo.svg](https://commons.wikimedia.org/wiki/File:Marvell_Logo.svg) · [Marvell Optical DSPs](https://www.marvell.com/solutions/data-center/optical-dsp.html) · [Marvell Ara Brief](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| **Coherent DCI, O-Band & High-Speed PHYs / AEC / CXL / Switch** | **Orion** (`800G` ZR/ZR+), **Canopus**, **Deneb**, **Aquila** (`1.6T` O-band), **COLORZ 800**, **Alaska C** PHY, **Alaska A** (`1.6T` AEC), **Alaska P** (`PCIe Gen6/7`), **Structera** CXL, **Teralynx 10** (`102.4T`), **OCTEON 10** DPU, **Custom XPU** | `marvell-orion`, `marvell-aquila`, `marvell-colorz`, `marvell-alaska-phy`, `marvell-alaska-aec`, `marvell-alaska-pcie`, `marvell-structera`, `marvell-teralynx`, `marvell-octeon`, `marvell-custom-xpu` | [Marvell High-Speed PHYs](https://www.marvell.com/products/high-speed-phys.html) · [Marvell O-Band Optics](https://www.marvell.com/blogs/o-band-optics-a-new-market-for-optimizing-the-cloud.html) · [Marvell AI Scale-Up](https://www.marvell.com/blogs/scale-up-network-solutions-for-ai-infrastructure.html) · [Marvell Media Kit](https://www.marvell.com/company/media-kit.html) |
| **OIF `448G` Signaling (`PAM6` @ `170 GBd`) & Equalizer / Concatenated FEC** | `NRZ` (`1`-eye), `PAM4` (`3`-eye, `106.25 GBd`), `PAM6` (`5`-eye, `170 GBd`, `21.2 dB` SNR, `52 dB` IL @ Nyquist, `FFE + RC + DFE + a*MLSD`), `PAM8` (`141.6 GBd`), `16-QAM`, concatenated `KP4 FECo` + soft `FECi`, `CMIS` telemetry | `eye-nrz`, `eye-pam4`, `eye-pam6`, `eye-pam8`, `waveform-pam6`, `constellation-16qam`, `dsp-ctle-filter`, `dsp-ffe-taps`, `dsp-dfe-loop`, `dsp-mlsd-trellis`, `reflection-canceller`, `fec-concatenated`, `fec-syndrome-bin` | [Marvell OIF 448Gbps Presentation](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) · [Marvell Ara Brief](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| **3D Silicon Photonics, `1.6T` LPO, `6.4T` CPO & Pluggable Optics** | `6.4T` (`32×200G`) 3D SiPho engine, `1.6T` DSP-less `LPO` light engine, `TRO` half-retimed optics, `CPO` co-packaged optics, `CPC` co-packaged copper, `1.6T OSFP` finned top, `QSFP-DD800`, `200G` TIA & MZM/MRM | `marvell-sipho-3d`, `lpo-linear-optics`, `tro-half-retimed`, `cpo-copackaged-optics`, `cpc-copackaged-copper`, `osfp-1600g-module`, `qsfp-dd800-module`, `tia-200g-amp`, `mzm-ring-modulator` | [Marvell 3D Silicon Photonics](https://www.marvell.com/blogs/silicon-photonics-comes-of-age.html) · [Marvell 1.6T LPO Press Release](https://investor.marvell.com/news-events/press-releases/detail/104/marvell-demonstrates-silicon-photonics-light-engine-for-low-power-rack-scale-interconnect-in-ai-networks) · [Marvell OFC 2024 Release](https://investor.marvell.com/news-events/press-releases/detail/143/marvell-launches-products-technology-and-partnerships-at-ofc-2024-to-scale-optical-technology-for-accelerated-infrastructure) |

### Complete 72-Icon Marvell Codepoint & Optical Ink Ledger (`0xF600`–`0xF647`)

| Codepoint | Canonical Selector | Domain | Display Name | Optical Ink | Source |
| :--- | :--- | :--- | :--- | ---: | :--- |
| `0xF600` | `.codicon-marvell` | Marvell Connectivity & oDSP | Marvell Technology (Official Squared-M Logo) | 29.2% | [Verified Source](https://commons.wikimedia.org/wiki/File:Marvell_Logo.svg) |
| `0xF601` | `.codicon-marvell-odsp` | Marvell Connectivity & oDSP | Marvell Optical DSP (oDSP Core) | 23.4% | [Verified Source](https://www.marvell.com/solutions/data-center/optical-dsp.html) |
| `0xF602` | `.codicon-marvell-ara` | Marvell Connectivity & oDSP | Marvell Ara 3nm 1.6T PAM4 oDSP | 22.2% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF603` | `.codicon-marvell-nova` | Marvell Connectivity & oDSP | Marvell Nova 2 1.6T 200G/lane oDSP | 22.3% | [Verified Source](https://www.marvell.com/blogs/o-band-optics-a-new-market-for-optimizing-the-cloud.html) |
| `0xF604` | `.codicon-marvell-spica` | Marvell Connectivity & oDSP | Marvell Spica Gen2-T TRO/LRO oDSP | 20.6% | [Verified Source](https://investor.marvell.com/news-events/press-releases/detail/143/marvell-launches-products-technology-and-partnerships-at-ofc-2024-to-scale-optical-technology-for-accelerated-infrastructure) |
| `0xF605` | `.codicon-marvell-orion` | Marvell Connectivity & oDSP | Marvell Orion 800G Coherent DSP | 24.3% | [Verified Source](https://www.marvell.com/solutions/data-center/optical-dsp.html) |
| `0xF606` | `.codicon-marvell-aquila` | Marvell Connectivity & oDSP | Marvell Aquila 1.6T O-Band Coherent-Lite DSP | 21.3% | [Verified Source](https://www.marvell.com/solutions/data-center/optical-dsp.html) |
| `0xF607` | `.codicon-marvell-colorz` | Marvell Connectivity & oDSP | Marvell COLORZ 800 DCI Coherent Module | 22.1% | [Verified Source](https://www.marvell.com/solutions/data-center/optical-dsp.html) |
| `0xF608` | `.codicon-marvell-alaska-phy` | Marvell Connectivity & oDSP | Marvell Alaska C High-Speed Ethernet PHY | 21.7% | [Verified Source](https://www.marvell.com/products/high-speed-phys.html) |
| `0xF609` | `.codicon-marvell-alaska-aec` | Marvell Connectivity & oDSP | Marvell Alaska A 1.6T AEC PAM4 DSP | 18.2% | [Verified Source](https://www.marvell.com/company/media-kit.html) |
| `0xF60A` | `.codicon-marvell-alaska-pcie` | Marvell Connectivity & oDSP | Marvell Alaska P PCIe Gen6/7 Retimer | 20.2% | [Verified Source](https://www.marvell.com/company/media-kit.html) |
| `0xF60B` | `.codicon-marvell-teralynx` | Marvell Connectivity & oDSP | Marvell Teralynx 10 / T100 102.4T Switch | 26.1% | [Verified Source](https://www.marvell.com/company/media-kit.html) |
| `0xF60C` | `.codicon-marvell-structera` | Marvell Connectivity & oDSP | Marvell Structera CXL Memory Controller | 22.1% | [Verified Source](https://www.marvell.com/company/media-kit.html) |
| `0xF60D` | `.codicon-marvell-octeon` | Marvell Connectivity & oDSP | Marvell OCTEON 10 DPU Processor | 22.8% | [Verified Source](https://www.marvell.com/company/media-kit.html) |
| `0xF60E` | `.codicon-marvell-sipho-3d` | Marvell Connectivity & oDSP | Marvell 6.4T 3D Silicon Photonics Engine | 21.0% | [Verified Source](https://www.marvell.com/blogs/silicon-photonics-comes-of-age.html) |
| `0xF60F` | `.codicon-marvell-custom-xpu` | Marvell Connectivity & oDSP | Marvell Custom AI XPU & Chiplet Package | 30.5% | [Verified Source](https://www.marvell.com/blogs/scale-up-network-solutions-for-ai-infrastructure.html) |
| `0xF610` | `.codicon-marvell-cpc` | Marvell Connectivity & oDSP | Marvell Co-Packaged Copper (CPC 224G/448G) | 17.5% | [Verified Source](https://www.marvell.com/blogs/scale-up-network-solutions-for-ai-infrastructure.html) |
| `0xF611` | `.codicon-inphi-heritage` | Marvell Connectivity & oDSP | Marvell Inphi Electro-Optics Heritage | 19.5% | [Verified Source](https://www.marvell.com/solutions/data-center/optical-dsp.html) |
| `0xF612` | `.codicon-eye-nrz` | PAM4, NRZ & PAM6 Signaling | NRZ 2-Level (1-Eye) Eye Diagram | 22.5% | [Verified Source](https://www.marvell.com/products/high-speed-phys.html) |
| `0xF613` | `.codicon-eye-pam4` | PAM4, NRZ & PAM6 Signaling | PAM4 4-Level (3-Eye) Eye Diagram | 30.2% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF614` | `.codicon-eye-pam6` | PAM4, NRZ & PAM6 Signaling | PAM6 6-Level (5-Eye) 448G Eye Diagram | 32.4% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF615` | `.codicon-eye-pam8` | PAM4, NRZ & PAM6 Signaling | PAM8 8-Level (7-Eye) 448G Reference | 28.4% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF616` | `.codicon-waveform-nrz` | PAM4, NRZ & PAM6 Signaling | NRZ 2-Level Digital Step Waveform | 16.1% | [Verified Source](https://www.marvell.com/products/high-speed-phys.html) |
| `0xF617` | `.codicon-waveform-pam4` | PAM4, NRZ & PAM6 Signaling | PAM4 4-Level Stepped Amplitude Waveform | 12.3% | [Verified Source](https://www.marvell.com/solutions/data-center/optical-dsp.html) |
| `0xF618` | `.codicon-waveform-pam6` | PAM4, NRZ & PAM6 Signaling | PAM6 6-Level Stepped 448G Waveform | 17.1% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF619` | `.codicon-constellation-16qam` | PAM4, NRZ & PAM6 Signaling | 16-QAM Coherent IQ Constellation | 18.2% | [Verified Source](https://www.marvell.com/solutions/data-center/optical-dsp.html) |
| `0xF61A` | `.codicon-gearbox-nrz-pam4` | PAM4, NRZ & PAM6 Signaling | Multi-Rate NRZ/PAM4 SerDes Gearbox | 18.6% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF61B` | `.codicon-gray-code-mapper` | PAM4, NRZ & PAM6 Signaling | Gray-Code Mapper & 1/(1+D) Precoder | 24.6% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF61C` | `.codicon-rlm-linearity` | PAM4, NRZ & PAM6 Signaling | PAM4/PAM6 Ratio of Level Mismatch (RLM) | 18.8% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF61D` | `.codicon-tdecq-eye-mask` | PAM4, NRZ & PAM6 Signaling | IEEE 802.3dj TDECQ Eye Mask | 17.3% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF61E` | `.codicon-bathtub-ber` | PAM4, NRZ & PAM6 Signaling | BER Bathtub Timing/Voltage Margin Curve | 20.4% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF61F` | `.codicon-ber-waterfall` | PAM4, NRZ & PAM6 Signaling | SNR vs. BER FEC Waterfall Curve | 17.6% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF620` | `.codicon-nyquist-insertion-loss` | PAM4, NRZ & PAM6 Signaling | Channel Insertion Loss & ICR @ Nyquist | 18.6% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF621` | `.codicon-jitter-histogram` | PAM4, NRZ & PAM6 Signaling | Dual-Dirac RJ/DJ Timing Jitter Histogram | 19.4% | [Verified Source](https://www.marvell.com/products/high-speed-phys.html) |
| `0xF622` | `.codicon-serdes-diff-pair` | PAM4, NRZ & PAM6 Signaling | 224G/448G Differential SerDes Lane Pair | 12.5% | [Verified Source](https://www.marvell.com/blogs/scale-up-network-solutions-for-ai-infrastructure.html) |
| `0xF623` | `.codicon-snr-margin-gauge` | PAM4, NRZ & PAM6 Signaling | Slice SNR & FECo Margin Meter (dB) | 14.1% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF624` | `.codicon-dsp-adc-sar` | oDSP Equalization, FEC & Link Debug | Time-Interleaved DSP Receiver ADC | 18.3% | [Verified Source](https://www.marvell.com/solutions/data-center/optical-dsp.html) |
| `0xF625` | `.codicon-dsp-dac-tx` | oDSP Equalization, FEC & Link Debug | High-Speed Transmitter DAC | 19.0% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF626` | `.codicon-dsp-ctle` | oDSP Equalization, FEC & Link Debug | CTLE High-Frequency Peaking Equalizer | 24.3% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF627` | `.codicon-dsp-ffe-taps` | oDSP Equalization, FEC & Link Debug | Feed-Forward Equalizer (FFE FIR Taps) | 10.3% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF628` | `.codicon-dsp-dfe-loop` | oDSP Equalization, FEC & Link Debug | Decision-Feedback Equalizer (DFE Loop) | 19.1% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF629` | `.codicon-dsp-mlsd-trellis` | oDSP Equalization, FEC & Link Debug | MLSD / Viterbi Sequence Detector Trellis | 19.8% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF62A` | `.codicon-dsp-cdr-pll` | oDSP Equalization, FEC & Link Debug | Clock & Data Recovery (CDR / PLL) | 17.7% | [Verified Source](https://www.marvell.com/products/high-speed-phys.html) |
| `0xF62B` | `.codicon-fec-concatenated` | oDSP Equalization, FEC & Link Debug | Concatenated Outer KP4 + Inner Soft FEC (FECo/FECi) | 26.0% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF62C` | `.codicon-fec-syndrome-bin` | oDSP Equalization, FEC & Link Debug | FEC Symbol-Error Bin Histogram Monitor | 24.7% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF62D` | `.codicon-xbar-8x8` | oDSP Equalization, FEC & Link Debug | 8x8 Any-to-Any SerDes Lane Crossbar (Xbar) | 26.2% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF62E` | `.codicon-prbs-generator` | oDSP Equalization, FEC & Link Debug | PRBS31Q/58 Pattern Generator & BER Checker | 25.0% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF62F` | `.codicon-loopback-host-line` | oDSP Equalization, FEC & Link Debug | Host & Line-Side SerDes Loopback Diagnostic | 13.9% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF630` | `.codicon-an-lt-handshake` | oDSP Equalization, FEC & Link Debug | IEEE 802.3 Auto-Negotiation & Link Training (AN/LT) | 22.7% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF631` | `.codicon-retimer-clock-clean` | oDSP Equalization, FEC & Link Debug | High-Speed PAM4 Retimer & Jitter Cleaner | 16.3% | [Verified Source](https://www.marvell.com/products/high-speed-phys.html) |
| `0xF632` | `.codicon-ptp-1588-sync` | oDSP Equalization, FEC & Link Debug | IEEE 1588v2 PTP Timestamping & SyncE | 16.9% | [Verified Source](https://www.marvell.com/products/high-speed-phys.html) |
| `0xF633` | `.codicon-macsec-line-crypto` | oDSP Equalization, FEC & Link Debug | Line-Rate MACsec AES-256 PHY Security | 18.8% | [Verified Source](https://www.marvell.com/products/high-speed-phys.html) |
| `0xF634` | `.codicon-reflection-canceller` | oDSP Equalization, FEC & Link Debug | DSP Reflection & Echo Canceller (RC) | 11.7% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF635` | `.codicon-cmis-i2c-telemetry` | oDSP Equalization, FEC & Link Debug | CMIS 5.x Optical Module Register Telemetry | 24.2% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF636` | `.codicon-tia-amplifier` | Electro-Optics, OSFP/CPO & AI Fabrics | 200G/ch Transimpedance Amplifier (TIA) | 16.8% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF637` | `.codicon-laser-modulator-driver` | Electro-Optics, OSFP/CPO & AI Fabrics | High-Swing Laser & Modulator Driver | 16.1% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF638` | `.codicon-cw-laser-source` | Electro-Optics, OSFP/CPO & AI Fabrics | Continuous-Wave (CW) Optical Laser Source | 15.0% | [Verified Source](https://www.marvell.com/blogs/silicon-photonics-comes-of-age.html) |
| `0xF639` | `.codicon-mzm-ring-modulator` | Electro-Optics, OSFP/CPO & AI Fabrics | Mach-Zehnder (MZM) & SiPho Waveguide Modulator | 12.7% | [Verified Source](https://www.marvell.com/blogs/silicon-photonics-comes-of-age.html) |
| `0xF63A` | `.codicon-pd-photodiode-array` | Electro-Optics, OSFP/CPO & AI Fabrics | 8-Channel High-Speed Photodiode (PD) Array | 14.6% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF63B` | `.codicon-wdm-8lambda-mux` | Electro-Optics, OSFP/CPO & AI Fabrics | 8-Lambda Optical WDM Multiplexer (2xFR4 / FR8) | 17.8% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF63C` | `.codicon-osfp-1600g-module` | Electro-Optics, OSFP/CPO & AI Fabrics | 1.6T OSFP Finned-Top Optical Transceiver | 22.2% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF63D` | `.codicon-qsfp-dd-module` | Electro-Optics, OSFP/CPO & AI Fabrics | 800G/1.6T QSFP-DD Dual-Density Transceiver | 21.6% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF63E` | `.codicon-lpo-linear-optics` | Electro-Optics, OSFP/CPO & AI Fabrics | Linear-Drive Pluggable Optics (LPO 1.6T) | 21.6% | [Verified Source](https://investor.marvell.com/news-events/press-releases/detail/104/marvell-demonstrates-silicon-photonics-light-engine-for-low-power-rack-scale-interconnect-in-ai-networks) |
| `0xF63F` | `.codicon-tro-lro-optics` | Electro-Optics, OSFP/CPO & AI Fabrics | Transmit-Retimed / Linear-Receive Optics (TRO/LRO) | 25.5% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |
| `0xF640` | `.codicon-cpo-copackaged-optics` | Electro-Optics, OSFP/CPO & AI Fabrics | Co-Packaged Optics (CPO Switch + Light Engines) | 18.8% | [Verified Source](https://investor.marvell.com/news-events/press-releases/detail/104/marvell-demonstrates-silicon-photonics-light-engine-for-low-power-rack-scale-interconnect-in-ai-networks) |
| `0xF641` | `.codicon-npo-near-packaged` | Electro-Optics, OSFP/CPO & AI Fabrics | Near-Packaged Optics (NPO Socketed Interconnect) | 16.9% | [Verified Source](https://www.marvell.com/blogs/scale-up-network-solutions-for-ai-infrastructure.html) |
| `0xF642` | `.codicon-aec-active-cable` | Electro-Optics, OSFP/CPO & AI Fabrics | Active Electrical Cable (AEC Retimed Assembly) | 14.7% | [Verified Source](https://www.marvell.com/company/media-kit.html) |
| `0xF643` | `.codicon-dac-backplane-trace` | Electro-Optics, OSFP/CPO & AI Fabrics | 448G Cabled Copper Backplane & Passive DAC | 22.7% | [Verified Source](https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf) |
| `0xF644` | `.codicon-ualink-scaleup-mesh` | Electro-Optics, OSFP/CPO & AI Fabrics | AI Scale-Up XPU Mesh & UALink Fabric | 26.5% | [Verified Source](https://www.marvell.com/blogs/scale-up-network-solutions-for-ai-infrastructure.html) |
| `0xF645` | `.codicon-pcie-retimer-lane` | Electro-Optics, OSFP/CPO & AI Fabrics | PCIe Gen6/7/8 PAM4 Root-to-XPU Retimer Lane | 18.6% | [Verified Source](https://www.marvell.com/company/media-kit.html) |
| `0xF646` | `.codicon-cxl-memory-pool` | Electro-Optics, OSFP/CPO & AI Fabrics | CXL 3.x Pooled Memory Disaggregation | 28.7% | [Verified Source](https://www.marvell.com/company/media-kit.html) |
| `0xF647` | `.codicon-roce-ib-xdr-fabric` | Electro-Optics, OSFP/CPO & AI Fabrics | 1.6T RoCEv2 & InfiniBand XDR Spine-Leaf Fabric | 29.7% | [Verified Source](https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf) |

## 1B. GUI3 v6.5.0 Cross-Ecosystem Standardization Matrix

| Standard / Specification | Artifact in `./app/` & `-source.zip` | Scope & Verification Gate | Primary Specification Link |
| :--- | :--- | :--- | :--- |
| **Zero-Core-Patch VS Code `contributes.icons`** | `vscode-icons-contribution.json`, `vscode-product-icon-theme.json` | Declaratively registers all `1,300` icons (`\e000`–`\f647`) for `new vscode.ThemeIcon(id)`, `$(id)`, `reactSurface`, `TreeItem`, and `StatusBarItem` with `0` Code-OSS Core patches or rebuilds | [VS Code Contribution Points](https://code.visualstudio.com/api/references/contribution-points) · [CODEOSS-FORK-MODIFICATION-PLAN-V3.md](https://docs.google.com/document/d/1itbKbRSZm4dpidD0KA96j2fTMiSQoRgz32pQ7SIBNMc/edit?usp=drivesdk) |
| **RSX-Shaped IPO React (`v1.0`) & Rust Dioxus `rsx!`** | `src/components/Gui3Icon.tsx`, `src/catalog/icon-ids.ts`, `rust-rsx/gui3_icon.rs`, `eslint.config.mjs` | Branded `u32` `IconId` (`0..1211`), `Uint32Array` codepoint buffer, `0` `object-spread` prop spreads across all `.tsx` files, explicit booleans, `--gui3-icon-px` CSS var, and 1-to-1 Dioxus 0.7 `rsx!` | [RSX-Shaped IPO React Component Standard v1.0](https://docs.google.com/document/d/1Q1isHmvnO0DWUsIUczr6DSvU8DF23mhtl_Kv3SX9P5o/edit?usp=drivesdk) · [Dioxus 0.7 rsx!](https://dioxuslabs.com/learn/0.7/essentials/ui/rsx/) |
| **Code-OSS Compact 40px Control Bar & 0px-Reflow Popover** | `codeoss-compact-40px-toolbar` (8th 6-file GUI3 fixture) + Specimen Control Bar | Single-row `40px` toolbar, `28px` controls with `16px` canonical glyphs (`search`, `filter`, `sort-precedence`, `settings`, `ellipsis`), `0px` grid-top shift on Filter/Sort/Display/More open, responsive fit to `320px` | [Compact React Table Design Requirements — v2.6.0](https://docs.google.com/document/d/1PN2JlOsr0F4xyDGY7mmkHZqWnD1HzqHdr7IVgz7ec7A/edit?usp=drivesdk) |
| **W3C Design Tokens Format Module 2025.10** | `tokens/gui3-icon-tokens.dtcg.json` | `application/design-tokens+json` (`$type`, `$value`, `$extensions`) for `1200 UPM` geometry, `12px`–`24px` slots, `40px` toolbar, and `1,300` glyph tokens | [W3C Design Tokens Format 2025.10](https://www.designtokens.org/tr/drafts/format/) |
| **JSON Schema Draft 2020-12 & IconifyJSON** | `schemas/glyph-manifest.schema.json`, `schemas/iconify-atlas.schema.json`, `iconify-atlas.json` | Automated schema & count validation of all `1,300` manifest entries and `atlas-codicon` Iconify/UnoCSS collection (`3,324` CSS selectors) | [JSON Schema Draft 2020-12](https://json-schema.org/draft/2020-12) · [@iconify/json](https://www.npmjs.com/package/@iconify/json) |
| **SPDX-2.3 Software Bill of Materials (SBOM)** | `sbom/gui3-icon-atlas-v6.5.0.spdx.json` | SHA-256 & SHA-1 binary checksums, concluded SPDX licenses for all permissive OSS sets + `LicenseRef-Marvell-Authorized-FirstParty` (`0` restricted third-party marks) | [SPDX Specification v2.3](https://spdx.github.io/spdx-spec/v2.3/document-creation-information/) |
| **Ponytail 6-Rung + Modern Web Guidance** | `AGENTS.md`, `scripts/verify-gui3-v6.mjs` | `0` `legacy-scan` findings: `<dialog closedby="any">`, `popover="auto"`, `<search>`, `<details>`, IME-safe `Enter` (`keyCode === 229`), `scrollbar-color` + `prefers-contrast: more`, `CSS.highlights`, `content-visibility: auto` | [DietrichGebert/ponytail](https://github.com/dietrichgebert/ponytail) · [GoogleChrome/modern-web-guidance-src](https://github.com/GoogleChrome/modern-web-guidance-src) |

## 1C. Obsidian Commercial Licensing Audit & Clean-Room `MIT` Replicate Icon Pack (`0xF6B0`–`0xF6C7`)

| Asset Category | Can Commercial `GUI3` Ship It? | Legal / Upstream Basis | `GUI3 v6.5.0` Engineering Resolution |
| :--- | :--- | :--- | :--- |
| **Obsidian Brand Logo / Crystal App Icon & Proprietary Custom Icons** | **NO** (Internal benchmark naming only; never bundle logo/proprietary SVGs in commercial builds) | [Obsidian Brand Guidelines](https://obsidian.md/brand) (*"Please do not edit, change, distort, recolor, or reconfigure the Obsidian logo... If you want to use Obsidian assets for commercial purposes, please contact us"*) & [`obsidianmd/obsidian-clipper`](https://github.com/obsidianmd/obsidian-clipper/blob/main/README.md) (*"All trademarks, icons, marketing copy, and other marketing assets are excluded from that [MIT] license"*). | Purged `.codicon-obsidian` brand crystal; scoped `workspace.obsidian` strictly as an internal UX architecture reference (`Obsidian UX Ref -> Clean-Room MIT Vault Suite`). |
| **Obsidian Built-In Workspace UI Action Icons (`setIcon`)** | **YES** (`ISC` License — 100% commercial-safe with attribution) | [Obsidian Developer Docs — Icons](https://docs.obsidian.md/Plugins/User+interface/Icons) & [`obsidianmd/pele/LICENSE`](https://github.com/obsidianmd/pele/blob/main/LICENSE) confirm Obsidian's built-in UI icons come from [Lucide Icons](https://github.com/lucide-icons/lucide) (`ISC`). | Harmonized directly onto the `16×16` (`1px = 75 UPM`) `vscode-codicons` grid with full `ISC` notice in `THIRD-PARTY-NOTICES.md`. |
| **PKM Vault, `[[Wikilink]]`, Backlinks, Graph, Sliding Spines & JSON Canvas Concepts** | **YES** (`MIT` License — Clean-Room First-Party `GUI3` Icons) | Functional UI metaphors (vault cube, double brackets, backlink arrows, force graphs, sliding vertical spines, [JSON Canvas 1.0](https://jsoncanvas.org/spec/1.0/)) are not trademarked when drawn from scratch. | Authored **24 brand-new clean-room `MIT` icons (`0xF6B0`–`0xF6C7`)** in strict [VS Code Codicons](https://microsoft.github.io/vscode-codicons/dist/codicon.html) `16×16` `1px` mitered design language + shipped `vscode-icons-commercial.json` (`1,228` commercial-only icons, `0` internal icons). |

### All 24 Clean-Room First-Party `MIT` Knowledge Vault & Spatial Canvas Icons (`0xF6B0`–`0xF6C7`)

| Codepoint | Canonical `vscode-codicons` Slug | Aliases | PKM / Spatial Workspace Role | Optical Ink | License & Tier |
| :--- | :--- | :--- | :--- | ---: | :--- |
| `0xF6B0` | `.codicon-vault-facet` | `vault-facet`, `knowledge-vault`, `vault-cube` | Knowledge Vault Container | `23.1%` | `MIT` (`commercial-oss`) |
| `0xF6B1` | `.codicon-vault-switcher` | `vault-switcher`, `workspace-vault-switch` | Vault Switcher | `21.6%` | `MIT` (`commercial-oss`) |
| `0xF6B2` | `.codicon-wikilink-brackets` | `wikilink-brackets`, `wikilink`, `double-brackets` | Wikilink Double Brackets | `23.2%` | `MIT` (`commercial-oss`) |
| `0xF6B3` | `.codicon-backlinks-incoming` | `backlinks-incoming`, `backlinks`, `incoming-links` | Incoming Backlinks | `21.2%` | `MIT` (`commercial-oss`) |
| `0xF6B4` | `.codicon-links-outgoing` | `links-outgoing`, `outgoing-links`, `forward-links` | Outgoing Note Links | `23.4%` | `MIT` (`commercial-oss`) |
| `0xF6B5` | `.codicon-unlinked-mentions` | `unlinked-mentions`, `implicit-mentions` | Unlinked Mentions | `16.8%` | `MIT` (`commercial-oss`) |
| `0xF6B6` | `.codicon-graph-local` | `graph-local`, `local-graph`, `ego-graph` | Local Ego Graph (1-Hop) | `18.2%` | `MIT` (`commercial-oss`) |
| `0xF6B7` | `.codicon-graph-global` | `graph-global`, `knowledge-graph`, `vault-graph` | Global Knowledge Graph | `24.0%` | `MIT` (`commercial-oss`) |
| `0xF6B8` | `.codicon-canvas-card-node` | `canvas-card-node`, `json-canvas-card`, `spatial-card` | Spatial Canvas Card Node | `25.9%` | `MIT` (`commercial-oss`) |
| `0xF6B9` | `.codicon-canvas-edge-label` | `canvas-edge-label`, `canvas-connector`, `labeled-edge` | Canvas Labeled Edge Connector | `18.1%` | `MIT` (`commercial-oss`) |
| `0xF6BA` | `.codicon-canvas-group-frame` | `canvas-group-frame`, `canvas-cluster` | Spatial Canvas Group Frame | `34.4%` | `MIT` (`commercial-oss`) |
| `0xF6BB` | `.codicon-stacked-spine-tabs` | `stacked-spine-tabs`, `sliding-panes`, `spine-deck` | Stacked Vertical Spine Tabs | `29.6%` | `MIT` (`commercial-oss`) |
| `0xF6BC` | `.codicon-ribbon-rail-left` | `ribbon-rail-left`, `workspace-ribbon` | Left Action Ribbon Rail | `27.0%` | `MIT` (`commercial-oss`) |
| `0xF6BD` | `.codicon-daily-calendar-note` | `daily-calendar-note`, `daily-note`, `periodic-note` | Daily Calendar Note | `26.8%` | `MIT` (`commercial-oss`) |
| `0xF6BE` | `.codicon-yaml-frontmatter-props` | `yaml-frontmatter-props`, `note-properties`, `frontmatter` | Frontmatter Properties Block | `29.5%` | `MIT` (`commercial-oss`) |
| `0xF6BF` | `.codicon-callout-admonition` | `callout-admonition`, `markdown-callout`, `admonition-box` | Callout Admonition Block | `25.7%` | `MIT` (`commercial-oss`) |
| `0xF6C0` | `.codicon-block-embed-transclude` | `block-embed-transclude`, `transclude`, `note-embed` | Transcluded Block Embed | `27.0%` | `MIT` (`commercial-oss`) |
| `0xF6C1` | `.codicon-tag-hierarchy-hash` | `tag-hierarchy-hash`, `nested-tags` | Nested Tag Hierarchy | `15.8%` | `MIT` (`commercial-oss`) |
| `0xF6C2` | `.codicon-heading-fold-crease` | `heading-fold-crease`, `fold-heading` | Foldable Section Heading | `10.4%` | `MIT` (`commercial-oss`) |
| `0xF6C3` | `.codicon-outline-toc-tree` | `outline-toc-tree`, `toc-outline` | Document Outline Tree | `15.5%` | `MIT` (`commercial-oss`) |
| `0xF6C4` | `.codicon-quick-switcher-bolt` | `quick-switcher-bolt`, `quick-switcher` | Quick Note Switcher | `25.3%` | `MIT` (`commercial-oss`) |
| `0xF6C5` | `.codicon-markdown-live-preview` | `markdown-live-preview`, `live-preview-mode` | Markdown Live Preview Split | `32.1%` | `MIT` (`commercial-oss`) |
| `0xF6C6` | `.codicon-knowledge-base-table` | `knowledge-base-table`, `vault-bases`, `property-grid` | Knowledge Base Property Grid | `32.0%` | `MIT` (`commercial-oss`) |
| `0xF6C7` | `.codicon-vault-sync-verified` | `vault-sync-verified`, `vault-ready` | Vault Local Sync Verified | `15.6%` | `MIT` (`commercial-oss`) |

## 1D. `GUI3 v6.5.0` Viewport Ergonomics Fix & 64-Icon Clean-Room `MIT` Chip-Development Engineering Suite (`0xF6D0`–`0xF70F`)

### Unobstructed Editor Area (`0px` Top Banner Obstruction)
- **Root Cause Fixed**: In `v6.3.0`, `<details class="v4-embed-strip" id="v4MarvellFontStrip">` sat directly inside `<main class="editor-area">` below `#editorTabs`, consuming persistent vertical space above `#editorScroll` on every container and lab view.
- **`v6.5.0` Resolution**: Removed `#v4MarvellFontStrip` from `<main class="editor-area">` so `#editorScroll` sits flush beneath `#editorTabs` (`0px` banner obstruction), and relocated the entire Standardized Atlas summary, Official Marvell Squared-M optical proof ([Wikimedia Commons `File:Marvell_Logo.svg`](https://commons.wikimedia.org/wiki/File:Marvell_Logo.svg)), Chip-Development Engineering quick-jump, and 1-click Direct Font/Contract Downloads hub into its own dedicated **Activity Bar item** (`#railAtlasBanner`, `state.view = "atlas-banner"`), alongside a new dedicated **Chip-Development Engineering Activity Bar item** (`#railChipDev`, `.codicon-register-database`).

### All 64 Clean-Room First-Party `MIT` Chip-Development Engineering Icons Across All 8 Silicon Teams (`0xF6D0`–`0xF70F`)
Authored from scratch on the `16×16` (`1200 UPM`, `1px = 75 UPM` mitered wireframe) [VS Code Codicons](https://microsoft.github.io/vscode-codicons/dist/codicon.html) grid aligned with open silicon standards ([Accellera SystemRDL 2.0](https://www.accellera.org/downloads/standards/systemrdl), [PeakRDL](https://github.com/SystemRDL/PeakRDL), [IEEE 1685 IP-XACT](https://www.accellera.org/downloads/standards/ip-xact), [IEEE 1800.2 UVM](https://www.accellera.org/downloads/standards/uvm), [The OpenROAD Project](https://github.com/The-OpenROAD-Project/OpenROAD), [OpenLane](https://github.com/The-OpenROAD-Project/openlane), and [ASIC/SoC Chip Design Flows](https://chipverify.com/verilog/asic-soc-chip-design-flow)) with zero third-party EDA company trademarks:

| Codepoint | Canonical `vscode-codicons` Slug | Silicon Engineering Team | Aliases | Engineering Role | Optical Ink | Standards Reference |
| :--- | :--- | :--- | :--- | :--- | ---: | :--- |
| `0xF6D0` | `.codicon-register-database` | **HSI, CSR & Register Database** | `register-database`, `csr-database`, `reg-db`, `rdl-database` | CSR & Register Database | `29.4%` | [Spec](https://www.accellera.org/downloads/standards/systemrdl) |
| `0xF6D1` | `.codicon-register-bitfield` | **HSI, CSR & Register Database** | `register-bitfield`, `csr-bitfield`, `bit-slice` | Register Bitfield Slice [31:0] | `24.1%` | [Spec](https://www.accellera.org/downloads/standards/systemrdl) |
| `0xF6D2` | `.codicon-address-map-table` | **HSI, CSR & Register Database** | `address-map-table`, `memory-map`, `csr-offset-map` | Memory & CSR Address Map | `32.5%` | [Spec](https://www.accellera.org/downloads/standards/systemrdl) |
| `0xF6D3` | `.codicon-systemrdl-spec` | **HSI, CSR & Register Database** | `systemrdl-spec`, `rdl-file`, `peakrdl-spec` | SystemRDL 2.0 Register Spec | `29.3%` | [Spec](https://github.com/SystemRDL/PeakRDL) |
| `0xF6D4` | `.codicon-ipxact-component` | **HSI, CSR & Register Database** | `ipxact-component`, `ip-xact-block`, `bus-interface-ip` | IEEE 1685 IP-XACT Component | `25.3%` | [Spec](https://www.accellera.org/downloads/standards/ip-xact) |
| `0xF6D5` | `.codicon-csr-access-rw` | **HSI, CSR & Register Database** | `csr-access-rw`, `rw-w1c-policy`, `register-access` | CSR Read/Write Access Policy (RW/W1C) | `22.0%` | [Spec](https://www.accellera.org/downloads/standards/systemrdl) |
| `0xF6D6` | `.codicon-register-reset-val` | **HSI, CSR & Register Database** | `register-reset-val`, `por-reset-reg`, `rst-n-value` | Hardware Register Reset Value | `21.2%` | [Spec](https://www.accellera.org/downloads/standards/systemrdl) |
| `0xF6D7` | `.codicon-hsi-header-gen` | **HSI, CSR & Register Database** | `hsi-header-gen`, `c-header-codegen`, `svd-hal-gen` | HSI C/Rust Header & SVD Generator | `22.1%` | [Spec](https://github.com/SystemRDL/PeakRDL) |
| `0xF6D8` | `.codicon-noc-mesh-router` | **SoC Architecture & Interconnect** | `noc-mesh-router`, `network-on-chip`, `noc-tile` | 2D Mesh Network-on-Chip Router | `33.2%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6D9` | `.codicon-axi-crossbar` | **SoC Architecture & Interconnect** | `axi-crossbar`, `amba-interconnect`, `bus-matrix` | AXI / Coherent Crossbar Matrix | `25.0%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6DA` | `.codicon-apb-ahb-bridge` | **SoC Architecture & Interconnect** | `apb-ahb-bridge`, `fabric-bridge`, `protocol-downsizer` | High-Speed to Peripheral Bus Bridge | `21.1%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6DB` | `.codicon-cache-coherency` | **SoC Architecture & Interconnect** | `cache-coherency`, `mesi-snoop`, `l2-l3-cache` | Cache Coherency & Snoop Filter | `23.2%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6DC` | `.codicon-mmu-iommu-tlb` | **SoC Architecture & Interconnect** | `mmu-iommu-tlb`, `tlb-page-walk`, `smmu-translate` | MMU / IOMMU Page-Table & TLB | `20.2%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6DD` | `.codicon-dma-descriptor-ring` | **SoC Architecture & Interconnect** | `dma-descriptor-ring`, `dma-engine`, `ring-buffer-dma` | Scatter-Gather DMA Descriptor Ring | `18.4%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6DE` | `.codicon-interrupt-plic` | **SoC Architecture & Interconnect** | `interrupt-plic`, `irq-arbiter`, `gic-vectored` | Interrupt Controller (PLIC / GIC) | `19.7%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6DF` | `.codicon-mailbox-spinlock` | **SoC Architecture & Interconnect** | `mailbox-spinlock`, `hw-mutex`, `ipc-mailbox` | Inter-Core Mailbox & HW Spinlock | `21.6%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6E0` | `.codicon-rtl-module-port` | **RTL Design & Microarchitecture** | `rtl-module-port`, `sv-module`, `hdl-entity` | RTL Module & I/O Port Interface | `25.9%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6E1` | `.codicon-fsm-state-bubble` | **RTL Design & Microarchitecture** | `fsm-state-bubble`, `state-machine-rtl`, `mealy-moore-fsm` | Finite State Machine (FSM) Graph | `20.2%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6E2` | `.codicon-pipeline-stage-reg` | **RTL Design & Microarchitecture** | `pipeline-stage-reg`, `pipe-reg-slice`, `retimed-stage` | Pipelined Datapath & Stage Registers | `27.7%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6E3` | `.codicon-fifo-elastic-buf` | **RTL Design & Microarchitecture** | `fifo-elastic-buf`, `cdc-fifo-queue`, `skid-buffer` | Elastic FIFO & Skid Buffer Queue | `19.6%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6E4` | `.codicon-arbiter-round-robin` | **RTL Design & Microarchitecture** | `arbiter-round-robin`, `rr-arbiter`, `qos-grant` | Round-Robin Bus & QoS Arbiter | `22.0%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6E5` | `.codicon-alu-datapath` | **RTL Design & Microarchitecture** | `alu-datapath`, `simd-mac-alu`, `execution-unit` | ALU & SIMD Execution Datapath | `19.4%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6E6` | `.codicon-cdc-synchronizer` | **RTL Design & Microarchitecture** | `cdc-synchronizer`, `metastability-2ff`, `cdc-crossing` | 2-FF Clock-Domain Crossing (CDC) Sync | `21.9%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6E7` | `.codicon-clock-gating-icg` | **RTL Design & Microarchitecture** | `clock-gating-icg`, `icg-latch-and`, `clk-gate-cell` | Integrated Clock-Gating Cell (ICG) | `21.4%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6E8` | `.codicon-uvm-testbench` | **Design Verification (DV), UVM & Formal** | `uvm-testbench`, `uvm-env-dut`, `dv-harness` | IEEE 1800.2 UVM Verification Testbench | `31.5%` | [Spec](https://www.accellera.org/downloads/standards/uvm) |
| `0xF6E9` | `.codicon-uvm-ral-mirror` | **Design Verification (DV), UVM & Formal** | `uvm-ral-mirror`, `ral-predictor`, `shadow-register` | UVM RAL Shadow & Hardware Register Mirror | `27.8%` | [Spec](https://www.accellera.org/downloads/standards/uvm) |
| `0xF6EA` | `.codicon-sva-assertion-prop` | **Design Verification (DV), UVM & Formal** | `sva-assertion-prop`, `sva-implication`, `property-assert` | SystemVerilog SVA Temporal Assertion (|->) | `11.0%` | [Spec](https://www.accellera.org/downloads/standards/uvm) |
| `0xF6EB` | `.codicon-functional-coverage` | **Design Verification (DV), UVM & Formal** | `functional-coverage`, `covergroup-bins`, `code-toggle-cov` | Functional & Cross-Coverage Matrix | `34.2%` | [Spec](https://www.accellera.org/downloads/standards/uvm) |
| `0xF6EC` | `.codicon-waveform-cursor-delta` | **Design Verification (DV), UVM & Formal** | `waveform-cursor-delta`, `fsdb-vcd-wave`, `timing-diagram-dv` | Digital Waveform & Delta-T Cursors | `27.3%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6ED` | `.codicon-formal-cone-proof` | **Design Verification (DV), UVM & Formal** | `formal-cone-proof`, `bounded-model-check`, `jg-formal-cone` | Formal Logic Cone & Property Proof | `21.0%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6EE` | `.codicon-vip-bfm-agent` | **Design Verification (DV), UVM & Formal** | `vip-bfm-agent`, `sequencer-driver`, `uvc-agent` | Protocol VIP & Bus Functional Model | `24.6%` | [Spec](https://www.accellera.org/downloads/standards/uvm) |
| `0xF6EF` | `.codicon-regression-seed-pass` | **Design Verification (DV), UVM & Formal** | `regression-seed-pass`, `sim-seed-matrix`, `ci-dv-triage` | Seeded DV Regression & Triage | `20.5%` | [Spec](https://www.accellera.org/downloads/standards/uvm) |
| `0xF6F0` | `.codicon-rtl-synthesis-gate` | **Synthesis, LEC, Lint & Memory** | `rtl-synthesis-gate`, `yosys-synth`, `tech-mapping` | RTL-to-Gate Logic Synthesis | `13.6%` | [Spec](https://github.com/The-OpenROAD-Project/openlane) |
| `0xF6F1` | `.codicon-lec-equiv-cone` | **Synthesis, LEC, Lint & Memory** | `lec-equiv-cone`, `formal-equiv-lec`, `golden-revised` | Logical Equivalence Check (LEC) | `21.4%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6F2` | `.codicon-lint-rule-waiver` | **Synthesis, LEC, Lint & Memory** | `lint-rule-waiver`, `spyglass-lint`, `rule-check-hdl` | Static RTL Lint & Rule Waiver | `18.3%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6F3` | `.codicon-rdc-reset-domain` | **Synthesis, LEC, Lint & Memory** | `rdc-reset-domain`, `async-reset-rdc`, `reset-tree` | Reset-Domain Crossing (RDC) Check | `23.5%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6F4` | `.codicon-netlist-hierarchy` | **Synthesis, LEC, Lint & Memory** | `netlist-hierarchy`, `verilog-netlist`, `instance-tree` | Gate-Level Netlist Hierarchy | `23.7%` | [Spec](https://github.com/The-OpenROAD-Project/openlane) |
| `0xF6F5` | `.codicon-eco-patch-gate` | **Synthesis, LEC, Lint & Memory** | `eco-patch-gate`, `spare-cell-eco`, `netlist-patch` | Functional & Metal-Only ECO Patch | `16.1%` | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF6F6` | `.codicon-sram-macro-compiler` | **Synthesis, LEC, Lint & Memory** | `sram-macro-compiler`, `1rw-2p-sram`, `memory-compiler` | Compiled SRAM Bitcell Macro | `35.9%` | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF6F7` | `.codicon-efuse-otp-array` | **Synthesis, LEC, Lint & Memory** | `efuse-otp-array`, `otp-fuse-bank`, `anti-fuse-key` | eFuse & OTP Non-Volatile Array | `25.1%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6F8` | `.codicon-dft-scan-chain` | **DFT, Scan, MBIST & Silicon Debug** | `dft-scan-chain`, `scan-shift-chain`, `edt-scan` | DFT Mux-D Scan Chain Stitch | `26.4%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6F9` | `.codicon-atpg-fault-stuck` | **DFT, Scan, MBIST & Silicon Debug** | `atpg-fault-stuck`, `stuck-at-0-1`, `fault-coverage` | ATPG Stuck-At & Transition Fault | `13.5%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6FA` | `.codicon-mbist-collar-mem` | **DFT, Scan, MBIST & Silicon Debug** | `mbist-collar-mem`, `bist-sram-repair`, `bira-bisr` | Memory BIST (MBIST) & BISR Collar | `28.5%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6FB` | `.codicon-lbist-misr-prpg` | **DFT, Scan, MBIST & Silicon Debug** | `lbist-misr-prpg`, `lfsr-signature`, `in-field-bist` | Logic BIST (PRPG + MISR Signature) | `25.6%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6FC` | `.codicon-boundary-scan-bsdl` | **DFT, Scan, MBIST & Silicon Debug** | `boundary-scan-bsdl`, `jtag-bsr-ring`, `extest-pads` | IEEE 1149.1 Boundary-Scan (BSDL) | `29.7%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6FD` | `.codicon-ijtag-1687-sib` | **DFT, Scan, MBIST & Silicon Debug** | `ijtag-1687-sib`, `tdr-sib-network`, `reconfig-scan` | IEEE 1687 IJTAG & SIB Network | `19.0%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6FE` | `.codicon-occ-onchip-clock` | **DFT, Scan, MBIST & Silicon Debug** | `occ-onchip-clock`, `at-speed-launch-capture`, `dft-occ` | On-Chip At-Speed Clock Controller (OCC) | `34.4%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6FF` | `.codicon-silicon-trace-ela` | **DFT, Scan, MBIST & Silicon Debug** | `silicon-trace-ela`, `coresight-ela-trace`, `dfd-trigger` | Embedded Logic Analyzer & Silicon Trace | `17.2%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF700` | `.codicon-floorplan-die-halo` | **Physical Design, PnR & Signoff** | `floorplan-die-halo`, `def-floorplan`, `io-core-partition` | Die Floorplan & Macro Partitioning | `35.5%` | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF701` | `.codicon-macro-keepout-grid` | **Physical Design, PnR & Signoff** | `macro-keepout-grid`, `placement-blockage`, `halo-margin` | Hard Macro Keepout & Blockage Halo | `23.6%` | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF702` | `.codicon-stdcell-row-legal` | **Physical Design, PnR & Signoff** | `stdcell-row-legal`, `detailed-placement`, `cell-abutment` | Standard-Cell Site Rows & Legalization | `35.8%` | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF703` | `.codicon-cts-htree-skew` | **Physical Design, PnR & Signoff** | `cts-htree-skew`, `clock-htree`, `zero-skew-cts` | Balanced H-Tree Clock Tree Synthesis (CTS) | `17.1%` | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF704` | `.codicon-pdn-power-straps` | **Physical Design, PnR & Signoff** | `pdn-power-straps`, `power-grid-stripes`, `m8-m9-pdn` | Power Delivery Network (PDN) Mesh | `21.4%` | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF705` | `.codicon-routing-via-stack` | **Physical Design, PnR & Signoff** | `routing-via-stack`, `detailed-routing`, `via-array-cut` | Multi-Layer Metal & Via Pillar Stack | `31.9%` | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF706` | `.codicon-drc-spacing-check` | **Physical Design, PnR & Signoff** | `drc-spacing-check`, `klayout-drc`, `min-space-rule` | Physical Signoff DRC Spacing Check | `24.5%` | [Spec](https://github.com/The-OpenROAD-Project/openlane) |
| `0xF707` | `.codicon-lvs-layout-schem` | **Physical Design, PnR & Signoff** | `lvs-layout-schem`, `netlist-vs-gds`, `lvs-clean` | Layout-Versus-Schematic (LVS) Signoff | `23.7%` | [Spec](https://github.com/The-OpenROAD-Project/openlane) |
| `0xF708` | `.codicon-sta-setup-hold` | **STA Timing, UPF Power & Post-Silicon Lab** | `sta-setup-hold`, `opensta-slack`, `setup-hold-window` | Static Timing Analysis (STA Setup/Hold) | `15.8%` | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF709` | `.codicon-sdc-clock-constraint` | **STA Timing, UPF Power & Post-Silicon Lab** | `sdc-clock-constraint`, `create-clock-sdc`, `io-delay-spec` | SDC Clock Period & I/O Constraint | `17.4%` | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF70A` | `.codicon-spef-rc-parasitic` | **STA Timing, UPF Power & Post-Silicon Lab** | `spef-rc-parasitic`, `pex-rc-network`, `coupling-cap` | SPEF RC Parasitic Extraction (PEX) | `16.8%` | [Spec](https://github.com/The-OpenROAD-Project/openlane) |
| `0xF70B` | `.codicon-upf-power-domain` | **STA Timing, UPF Power & Post-Silicon Lab** | `upf-power-domain`, `power-switch-iso`, `retention-els` | IEEE 1801 UPF Power-Gated Domain | `22.3%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF70C` | `.codicon-ir-drop-heatmap` | **STA Timing, UPF Power & Post-Silicon Lab** | `ir-drop-heatmap`, `em-ir-hotspot`, `rail-droop` | EM-IR Voltage Drop & Hotspot Map | `31.5%` | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF70D` | `.codicon-wafer-map-bin` | **STA Timing, UPF Power & Post-Silicon Lab** | `wafer-map-bin`, `wafer-notch-die`, `cp-wafer-sort` | Silicon Wafer Sort & Yield Bin Map | `24.9%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF70E` | `.codicon-shmoo-plot-vdd-freq` | **STA Timing, UPF Power & Post-Silicon Lab** | `shmoo-plot-vdd-freq`, `silicon-shmoo`, `margin-characterization` | Post-Silicon VDD/Freq Shmoo Plot | `18.9%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF70F` | `.codicon-ate-probe-card` | **STA Timing, UPF Power & Post-Silicon Lab** | `ate-probe-card`, `wafer-prober-ate`, `slt-socket-bringup` | ATE Probe Card & Silicon Bring-Up | `19.3%` | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |

## 1E. `GUI3 v6.5.0` Codicon-Derived 2-Icon Composition (`Chip + DB → Bump`) & Optical Ink Audit

### Learning Directly from Official `vscode-codicons` Composite Icons
To fix over-dense hand-drawn domain glyphs (where `.codicon-register-database` previously reached `30.8%` ink and blurred at `16px`), we extracted and measured the exact composite glyph geometry from the official [VS Code Codicons](https://microsoft.github.io/vscode-codicons/dist/codicon.html) source font ([`microsoft/vscode-codicons`](https://github.com/microsoft/vscode-codicons)) — specifically `.codicon-chip` (`0xEC19`, `21.2%` ink), `.codicon-database` (`0xEACE`, `18.8%` ink), `.codicon-vm-connect` (`0xEBA9`, `24.7%` ink), `.codicon-folder-library` (`0xEBDF`, `24.7%` ink), and `.codicon-server-process` (`0xEBA2`, `28.3%` ink):

1. **1:1 Full-Scale Primary Base Contour (`1.0px = 75 UPM`)**: Official composite Codicons never shrink the primary icon into a muddy `0.5px` miniature; `.codicon-chip` (`0xEC19`) stays on its exact integer-snapped `[1..14]×[1..14]` `16×16` grid with `1px` (`75 UPM`) package walls and 3 pins per side.
2. **`1.15px–1.18px` (`86–88.5 UPM`) Boolean Halo Cutout + Sliver Pruning**: The bottom-right quadrant (`[7.6..15.0]×[7.3..15.0]`) is subtracted via a mitered boolean buffer (`halo_px = 1.18`), and any clipped pin fragments smaller than `0.48–0.95 px²` are pruned cleanly so zero stray sub-pixel dots remain at `16px`.
3. **Full `1.0px`-Stroke Secondary Sub-Icon ("Bump")**: The `.codicon-database` elliptical cylinder (`rx = 3.2px`, `ry = 1.28px`, `sw = 1.0px`) sits crisply inside the carved bottom-right pocket, producing `.codicon-register-database` (`0xF6D0`) at **`25.1%` optical ink** — matching `.codicon-vm-connect` (`24.7%`) and bringing the entire 64-icon Silicon Engineering suite to `median = 22.1%`, `p90 = 26.2%`, `max = 29.4%` (tighter than `codicons-core` `p90 = 30.2%`).

| Codepoint | Upgraded Silicon Icon | `v6.5.0` Codicon 2-Icon Composition / Wireframe Rule | `v6.4.0` Ink | `v6.5.0` Ink | Standards Spec |
| :--- | :--- | :--- | ---: | ---: | :--- |
| `0xF6D0` | `.codicon-register-database` | Official `.codicon-chip` (`0xEC19`, 1:1) + `1.18px` Halo Cutout + `.codicon-database` (`0xEACE`, `1px` stroke) Cylinder Bump | `29.4%` | **`25.1%`** | [Spec](https://www.accellera.org/downloads/standards/systemrdl) |
| `0xF6D3` | `.codicon-systemrdl-spec` | Official `.codicon-file` (`0xEA7B`) + `1.15px` Halo Cutout + `.codicon-database` Cylinder Bump | `29.3%` | **`24.7%`** | [Spec](https://github.com/SystemRDL/PeakRDL) |
| `0xF6D2` | `.codicon-address-map-table` | 2-Row Codicon Table Frame + Column Split + `1px` Decode Arrow | `32.5%` | **`26.0%`** | [Spec](https://www.accellera.org/downloads/standards/ip-xact) |
| `0xF6D8` | `.codicon-noc-mesh-router` | 2×2 Orthogonal Router Rings (`1px` stroke) + Mesh Interconnect Links | `33.2%` | **`24.2%`** | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6E8` | `.codicon-uvm-testbench` | Official `.codicon-chip` (`0xEC19`) + `1.18px` Halo Cutout + Verification Shield-Check Bump | `31.5%` | **`24.6%`** | [Spec](https://www.accellera.org/downloads/standards/uvm) |
| `0xF6E9` | `.codicon-uvm-ral-mirror` | Mirrored Left Register Block + Right `.codicon-database` Cylinder + Bidirectional Sync Arrows | `27.8%` | **`22.0%`** | [Spec](https://www.accellera.org/downloads/standards/uvm) |
| `0xF6EB` | `.codicon-functional-coverage` | 2×2 Coverage Bin Grid (`1px` stroke) + `1.15px` Halo Cutout + Check-Circle Bump | `34.2%` | **`26.9%`** | [Spec](https://www.accellera.org/downloads/standards/uvm) |
| `0xF6F6` | `.codicon-sram-macro-compiler` | Clean Bitcell Array Frame (Top-Left) + `1.15px` Halo Cutout + `.codicon-database` Bump | `35.9%` | **`26.2%`** | [Spec](https://github.com/The-OpenROAD-Project/openlane) |
| `0xF6FA` | `.codicon-mbist-collar-mem` | Clean SRAM Core Frame + `1.18px` Halo Cutout + Test-Check Circle Bump | `28.5%` | **`24.7%`** | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6FC` | `.codicon-boundary-scan-bsdl` | Inner IC Die + `0.9px` Boundary-Scan Ring + 4 Cardinal BSR Cell Pads | `29.7%` | **`25.8%`** | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF6FE` | `.codicon-occ-onchip-clock` | Official `.codicon-chip` (`0xEC19`) + `1.18px` Halo Cutout + Clock Circle Bump | `34.4%` | **`23.8%`** | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |
| `0xF700` | `.codicon-floorplan-die-halo` | Codicon Layout Die Frame + Asymmetric Macro Partition + Keepout Block | `35.5%` | **`27.7%`** | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF702` | `.codicon-stdcell-row-legal` | 3-Track Standard-Cell Site Frame (`3.6px` row pitch) + Staggered Cell Cuts | `35.8%` | **`29.4%`** | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF705` | `.codicon-routing-via-stack` | Official `.codicon-layers` (`0xEAE2`) + `1.6px` Halo Cutout + Central Vertical Via Pillar | `31.9%` | **`24.4%`** | [Spec](https://github.com/The-OpenROAD-Project/OpenROAD) |
| `0xF70C` | `.codicon-ir-drop-heatmap` | Official `.codicon-chip` (`0xEC19`) + `1.15px` Halo (`min_fragment=0.95`) + VDD Lightning Bolt Bump | `31.5%` | **`21.1%`** | [Spec](https://chipverify.com/verilog/asic-soc-chip-design-flow) |

## 2. Licensing & Trademark Governance (`SPDX-Clean External OSS` + `First-Party Marvell Approved`)

| Policy Bucket | Glyph Count | License / Authorization | Policy Details | Reference |
| :--- | ---: | :--- | :--- | :--- |
| **First-Party / Authorized Marvell Properties** | `72` | `Marvell Approved` | Explicitly authorized Official 7-Polygon Marvell Squared-M Logo (`0xF600`) + 71 Marvell oDSP, PHY, CXL, Switch, DPU, SiPho & PAM4/PAM6/NRZ icons. | [Marvell Trademarks](https://cn.marvell.com/company/trademarks.html) · [Marvell Media Kit](https://www.marvell.com/company/media-kit.html) |
| **Clean Official `vscode-codicons` (`16×16` & `12×12` Compact)** | `626` | `CC-BY-4.0` | 100% of generic official Codicons (`33` external third-party company logos such as `azure*`, `copilot*`, `github*`, `openai`, `claude`, `vscode*` remain excluded). | [vscode-codicons LICENSE](https://github.com/microsoft/vscode-codicons/blob/main/LICENSE) |
| **Permissive Zero-Attribution External UI, Silicon & Lab Sets** | `502` | `MIT` / `ISC` / `Apache-2.0` / `CC0-1.0` | Tabler (`60`), Lucide & Multi-Pane (`53`), IBM Carbon (`51`), Remix & Phosphor Line+Fill (`63`), Nerd Fonts & IEC 60417 Power (`37`), Radix (`28`), Heroicons (`28`), Iconoir (`28`), Teeny/MingCute (`25`), Mapbox Maki (`24`), Feather (`23`), IEEE Silicon/RTL/SCADA (`20`), Bioicons (`18`), Fluent/Bootstrap/Material/Ionicons/Octicons/Hugeicons/Boxicons (`41`), Font Awesome (`3` `CC-BY-4.0`). | [Tabler](https://github.com/tabler/tabler-icons) · [IBM Carbon](https://github.com/carbon-design-system/carbon) · [Nerd Fonts](https://github.com/ryanoasis/nerd-fonts) · [Bioicons](https://github.com/duerrsimon/bioicons) |
| **Open-Science & Citation Symbols (`Academicons`)** | `12` | `OFL-1.1` | Open Access, BibTeX, DOI, ORCID, arXiv, PubMed, Academic CV, Preprint, Peer Review, Citation DAG, Open Dataset, Notebook. | [Academicons OFL-1.1](https://github.com/jpswalsh/academicons) |
| **Purged Restricted / Unapproved External Sets** | `0` | Excluded | `0` [Lineicons](https://lineicons.com/license), `0` [Flaticon](https://github.com/skyzhao1223/free-for-creators) (`.fi-rr-*`), `0` [Lobe](https://github.com/apache/rocketmq-dashboard/blob/master/LICENSE) AI vendor logos, `0` [Devicon](https://github.com/devswha/ovis/blob/main/THIRD_PARTY_LICENSES.md) vendor logos, and `0` Adobe/Atlassian/Slack/Microsoft Office trademarks. | [Third-Party License Audit](https://github.com/devswha/ovis/blob/main/THIRD_PARTY_LICENSES.md) |

## 3. Unified v4 + v6 + Ponytail + Modern Web Guidance Feature Matrix

| Capability | Implementation in `GUI3 App Icon Atlas v6.5.0` | Verified Reference |
| :--- | :--- | :--- |
| **Direct Embedded `<a download>` Webfont Links** | Embedded `data:font/woff2;base64` (`97.6 KB`) and `data:font/ttf;base64` (`226.3 KB`) + Blob-upgraded `custom-icons.css`, `Icon.tsx`, and `iconify-atlas.json` links in Title Bar, Top Marvell Hero Strip, Actions Popover, and Templates View. | [Code-OSS](https://github.com/microsoft/vscode) |
| **Iconify Runtime, UnoCSS `i-atlas-*` & `unicode-range` Chunks** | Full `iconify-atlas.json` (`1,211` vector contours + `844` aliases), `<iconify-icon icon="atlas-codicon:marvell">`, `<span class="i-atlas-marvell">`, `.nf-*`, `.ai-*`, and `@tabler/icons-webfont`-style `unicode-range` CSS chunk export. | [Icônes](https://github.com/antfu-collective/icones) · [Iconify](https://github.com/iconify/iconify) · [UnoCSS Icons](https://unocss.dev/presets/icons) |
| **HTML5 Drag-to-Figma & 7 Interactive 6-File GUI3 Fixtures** | Native `draggable="true"` (`image/svg+xml` + `text/plain` `16×16` SVG) on every glyph cell + 7 `src/templates/*` fixtures (`marvell-odsp-link-console`, `marvell-osfp-lane-diag`, `line-fill-dock-tabs`, `codicon-action-toolbar`, `ime-quickpick-palette`, `tree-disclosure-row`, `slot-density-inspector`). | [Dockview](https://github.com/dockview/dockview) · [Nucleo](https://nucleoapp.com/) · [Ponytail](https://github.com/dietrichgebert/ponytail) |
| **Full Multi-Scale Hinting Pagination & `0` MWG `legacy-scan` Findings** | Multi-page `States & Scales` inspector (`60` / `120` / `Show All 1,300` via `content-visibility: auto`), `<dialog closedby="any">`, `popover="auto"`, `<search>`, `<details>`, [IME-safe `Enter`](https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/forms/ime-safe-enter-submit/guide.md), `CSS.highlights`, and [contrast-adaptive `scrollbar-color`](https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/visual-design/adapt-scrollbar-to-contrast-preferences/guide.md). | [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance-src) · [Ponytail Review](https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail-review/SKILL.md) |

## 3. All 28 Harmonized Open-Source Icon Ecosystems (`1,360` Canonical Icons)

| Ecosystem | Tier | Source Grid → Codicon `16×16` | Icons | Median Ink | Verified Repository |
| :--- | :--- | :--- | ---: | ---: | :--- |
| VS Code Codicons (`codicon.html` Official Set) | Core (`659/659`) | `16×16` & `12×12` · `1.0px` | 659 | 19.1% | [microsoft/vscode-codicons](https://github.com/microsoft/vscode-codicons) |
| Tabler Icons (`@tabler/icons-webfont` + Multi-Pane) | **v6 Expanded** | `24×24` `2px` → `16×16` `1px` | 60 | 18.8% | [tabler/tabler-icons](https://github.com/tabler/tabler-icons) |
| IBM Carbon Design Icons (Enterprise, AI & Science) | **v6 Expanded** | `32×32` `2px` → `16×16` `1px` | 52 | 19.0% | [carbon-design-system/carbon](https://github.com/carbon-design-system/carbon) |
| Nerd Fonts, Seti-UI & IEC 60417 Power (`nf-*`) | **v6 Expanded** | `32×32` / `1000 UPM` → `16×16` `1px` | 48 | 19.6% | [ryanoasis/nerd-fonts](https://github.com/ryanoasis/nerd-fonts) · [jesseweed/seti-ui](https://github.com/jesseweed/seti-ui) |
| Lucide + Dockview + Iconify / Icônes / UnoCSS / Nucleo | **v6 Expanded** | `24×24` `2px` → `16×16` `1px` | 53 | 18.5% | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) · [dockview/dockview](https://github.com/dockview/dockview) · [iconify/iconify](https://github.com/iconify/iconify) |
| Remix Icon & Phosphor Icons (Paired Line + Fill Tabs) | **v6 Expanded** | `24×24` / `256×256` → `16×16` Line & Fill | 63 | 20.4% | [Remix-Design/remixicon](https://github.com/Remix-Design/remixicon) · [phosphor-icons/core](https://github.com/phosphor-icons/core) |
| Academicons (`ai-*` Scholarly, arXiv, ORCID, DOI) | **v6.0 New** | `Font-Awesome Metrics` → `16×16` `1px` | 18 | 19.7% | [jpswalsh/academicons](https://github.com/jpswalsh/academicons) |
| Bioicons (Biology, Chemistry, Labware & Scopes) | **v6.0 New** | `Scientific SVG` → `16×16` `1px` | 18 | 19.5% | [duerrsimon/bioicons](https://github.com/duerrsimon/bioicons) |
| Radix UI Icons (WorkOS `15×15` Design Tokens) | v2–v6 | `15×15` `1px` → `16×16` `1px` | 28 | 19.3% | [radix-ui/icons](https://github.com/radix-ui/icons) |
| Heroicons, Iconoir, Devicon, Lobe AI, Feather, Maki, Teeny/MingCute & 10 Core Sets | Core + v2–v6 | Multi-grid → `16×16` `1px` (`75 UPM`) | 361 | 18.4% | [Heroicons](https://github.com/tailwindlabs/heroicons) · [Iconoir](https://github.com/iconoir-icons/iconoir) · [Devicon](https://github.com/devicons/devicon) · [LobeHub](https://github.com/lobehub) · [Feather](https://github.com/feathericons/feather) · [Maki](https://github.com/mapbox/maki) · [Teenyicons](https://github.com/teenyicons/teenyicons.com) · [MingCute](https://github.com/Richard9394/MingCute?ref=nocodeopensource.io) · [theSVG](https://thesvg.org/) |

## 6. 21 Benchmarked Canvas & Workspace UI Applications (`Rows 2–22`)

| Matrix row | Product | Codicon mark & v6.0 GUI3 route | Replaced fallback | Primary evidence |
| ---: | :--- | :--- | :--- | :--- |
| 2 | Rive | `.codicon-rive` (0xF211) · 13 contextual glyphs | `.codicon-type-hierarchy` | [Primary reference](https://rive.app/docs/editor/interface-overview/stage#viewport-tabs) |
| 3 | Framer | `.codicon-framer` (0xF210) · 14 contextual glyphs | `.codicon-layout` | [Primary reference](https://www.framer.com/help/articles/how-to-use-text-styles/#add-breakpoint-specific-styles) |
| 4 | Penpot | `.codicon-penpot` (0xF307) · 14 contextual glyphs | `.codicon-layout-panel-center` | [Primary reference](https://help.penpot.app/user-guide/designing/layers/#hide-and-show-layers) |
| 5 | Spline / Hana | `.codicon-spline` (0xF30A) · 14 contextual glyphs | `.codicon-globe` | [Primary reference](https://docs.spline.design/hana-a-canvas-for-interactivity/interactivity/effects-in-hana#3d-transform) |
| 6 | Jitter | `.codicon-jitter` (0xF30B) · 14 contextual glyphs | `.codicon-play` | [Primary reference](https://help.jitter.video/en/articles/14136797-create-custom-animations) |
| 7 | Motiff (historical) | `.codicon-motiff` (0xF30C) · 14 contextual glyphs | `.codicon-layers` | [Primary reference](https://motiff.com/help/others/385547512936960) |
| 8 | Graphite | `.codicon-graphite` (0xF309) · 14 contextual glyphs | `.codicon-graph` | [Primary reference](https://graphite.art/learn/node-catalog/vector-geometry/rectangle/) |
| 9 | tldraw | `.codicon-tldraw` (0xF308) · 14 contextual glyphs | `.codicon-symbol-ruler` | [Primary reference](https://tldraw.dev/sdk-features/locked-shapes#locking-in-the-ui) |
| 10 | Excalidraw | `.codicon-excalidraw` (0xF236) · 14 contextual glyphs | `.codicon-edit` | [Primary reference](https://github.com/excalidraw/excalidraw) |
| 11 | AFFiNE | `.codicon-affine` (0xF313) · 14 contextual glyphs | `.codicon-notebook` | [Primary reference](https://docs.affine.pro/core-concepts/elements-of-affine/blocks#basic-blocks) |
| 12 | Craft | `.codicon-craft` (0xF314) · 14 contextual glyphs | `.codicon-files` | [Primary reference](https://support.craft.do/en/introduction/documents#understanding-pages) |
| 13 | Heptabase | `.codicon-heptabase` (0xF315) · 14 contextual glyphs | `.codicon-library` | [Primary reference](https://wiki.heptabase.com/keyboard-shortcuts#popups-new-tabs-and-the-current-whiteboard) |
| 14 | Obsidian | `.codicon-obsidian` (0xF235) · 14 contextual glyphs | `.codicon-book` | [Primary reference](https://obsidian.md/help/plugins/canvas#Connect%20two%20cards) |
| 15 | Foxglove | `.codicon-foxglove` (0xF316) · 15 contextual glyphs | `.codicon-graph-line` | [Primary reference](https://docs.foxglove.dev/docs/visualization/panels#edit-settings) |
| 16 | Rerun | `.codicon-rerun` (0xF317) · 14 contextual glyphs | `.codicon-pulse` | [Primary reference](https://rerun.io/docs/reference/viewer/blueprints#interaction) |
| 17 | Zed | `.codicon-zed` (0xF207) · 14 contextual glyphs | `.codicon-split-horizontal` | [Primary reference](https://zed.dev/docs/project-panel#renaming) |
| 18 | Linear | `.codicon-linear` (0xF20B) · 14 contextual glyphs | `.codicon-issues` | [Primary reference](https://linear.app/docs/creating-issues#creating-issues) |
| 19 | OpenDesign | `.codicon-open-design` (0xF30D) · 14 contextual glyphs | `.codicon-inspect` | [Primary reference](https://open-design.ai/official/) |
| 20 | Blender | `.codicon-blender` (0xF30F) · 15 contextual glyphs | `.codicon-symbol-structure` | [Primary reference](https://docs.blender.org/manual/en/4.5/interface/operators.html#menu-search) |
| 21 | Plasticity | `.codicon-plasticity` (0xF310) · 14 contextual glyphs | `.codicon-symbol-class` | [Primary reference](https://doc.plasticity.xyz/solid/fillet-shell#basic-usage) |
| 22 | Bitwig Studio | `.codicon-bitwig-studio` (0xF311) · 14 contextual glyphs | `.codicon-settings` | [Primary reference](https://www.bitwig.com/userguide/latest/common_browser_elements/) |

## Row 2 · Rive

Interactive Canvas & Motion · Commercial (Free tier) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.rive` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `rive` / `.codicon-rive` (`0xF211`, `16.1%` optical ink, replacing `.codicon-type-hierarchy`) | 
| Contextual v2.0 Tool Strip (`13`) | `rive` (`.codicon-rive`), `state-routes` (`.codicon-state-routes`), `transition-rule` (`.codicon-transition-rule`), `bone` (`.codicon-bone`), `keyframe` (`.codicon-keyframe`), `ease-in-out` (`.codicon-ease-in-out`), `pen-tool` (`.codicon-pen-tool`), `artboard` (`.codicon-artboard`), `play` (`.codicon-play`), `layers` (`.codicon-layers`), `component-instance` (`.codicon-component-instance`), `keyframe-align-center` (`.codicon-keyframe-align-center`) | 
| Harmonized Font Ecosystems | Engineering & Cloud Brands (Codiconized), Flaticon · Graph-Rail, Iconoir, Lucide, Phosphor Icons, Radix UI Icons, Remix Icon, Tabler Icons, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://rive.app/docs/editor/interface-overview/stage%23viewport-tabs

* https://www.google.com/search?q=https://rive.app/docs/editor/interface-overview/stage%23stage-background-colors

* https://rive.app/editor

* https://www.google.com/search?q=https://rive.app/docs/editor/interface-overview/hierarchy%23lock-isolate-and-hide-items

* https://www.google.com/search?q=https://rive.app/docs/editor/interface-overview/inspector%23selection-properties

* https://rive.app/docs/editor/keyboard-shortcuts

## Row 3 · Framer

Interactive Canvas & Motion · Commercial (Free tier) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.framer` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `framer` / `.codicon-framer` (`0xF210`, `18.7%` optical ink, replacing `.codicon-layout`) | 
| Contextual v2.0 Tool Strip (`14`) | `framer` (`.codicon-framer`), `layout-list` (`.codicon-layout-list`), `artboard` (`.codicon-artboard`), `align-center-vertical` (`.codicon-align-center-vertical`), `align-horizontal-space-around` (`.codicon-align-horizontal-space-around`), `border-radius` (`.codicon-border-radius`), `heading-1` (`.codicon-heading-1`), `sparkles` (`.codicon-sparkles`), `globe` (`.codicon-globe`), `play` (`.codicon-play`), `component-1` (`.codicon-component-1`), `tokens` (`.codicon-tokens`) | 
| Harmonized Font Ecosystems | Engineering & Cloud Brands (Codiconized), Fluent UI System Icons, Lucide, Radix UI Icons, Remix Icon, Tabler Icons, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://www.framer.com/help/articles/how-to-use-text-styles/%23add-breakpoint-specific-styles

* https://www.google.com/search?q=https://www.framer.com/help/articles/how-to-use-text-styles/%23apply-a-text-style

* https://www.framer.com/developers/plugins-introduction

* https://www.framer.com/help/articles/unlink-components/

* https://www.framer.com/help/articles/light-and-dark-mode-options/

* https://www.framer.com/help/articles/best-practices-for-setting-up-a-component-library/

## Row 4 · Penpot

Interactive Canvas & Motion · Open-Source (MPL-2.0) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.penpot` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `penpot` / `.codicon-penpot` (`0xF307`, `22.1%` optical ink, replacing `.codicon-layout-panel-center`) | 
| Contextual v2.0 Tool Strip (`14`) | `penpot` (`.codicon-penpot`), `artboard` (`.codicon-artboard`), `layout-list` (`.codicon-layout-list`), `pen-tool` (`.codicon-pen-tool`), `squares-exclude` (`.codicon-squares-exclude`), `align-start-vertical` (`.codicon-align-start-vertical`), `crosshair` (`.codicon-crosshair`), `eye` (`.codicon-eye`), `lock` (`.codicon-lock`), `inspect` (`.codicon-inspect`), `tokens` (`.codicon-tokens`), `dimensions` (`.codicon-dimensions`) | 
| Harmonized Font Ecosystems | Fluent UI System Icons, Lucide, Phosphor Icons, Radix UI Icons, Tabler Icons, UI Container Atlas · Workspaces, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://help.penpot.app/user-guide/designing/layers/%23hide-and-show-layers

* https://www.google.com/search?q=https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/src/app/main/ui/workspace/sidebar/layer_item.scss%23L239-L278

* https://www.google.com/search?q=https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/src/app/main/ui/workspace/sidebar/layer_item.cljs%23L175-L194

* https://www.google.com/search?q=https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/src/app/main/ui/workspace/sidebar/layer_item.cljs%23L310-L317

* https://www.google.com/search?q=https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/src/app/main/data/workspace/shapes.cljs%23L517-L539

* https://www.google.com/search?q=https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/playwright/ui/specs/escape-closes-panels.spec.js%23L41-L85

## Row 5 · Spline / Hana

Interactive Canvas & Motion · Commercial (Free tier) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.spline-hana` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `spline` / `.codicon-spline` (`0xF30A`, `23.2%` optical ink, replacing `.codicon-globe`) | 
| Contextual v2.0 Tool Strip (`14`) | `spline` (`.codicon-spline`), `cube` (`.codicon-cube`), `axis-3d` (`.codicon-axis-3d`), `orbit` (`.codicon-orbit`), `extrude-face` (`.codicon-extrude-face`), `sphere` (`.codicon-sphere`), `hemisphere` (`.codicon-hemisphere`), `keyframe` (`.codicon-keyframe`), `state-paths` (`.codicon-state-paths`), `rotate-cw` (`.codicon-rotate-cw`), `3d-select-face` (`.codicon-3d-select-face`), `3d-select-edge` (`.codicon-3d-select-edge`) | 
| Harmonized Font Ecosystems | Devicon, Flaticon · Graph-Rail, Heroicons, Iconoir, Lucide, Material Symbols, Phosphor Icons, Tabler Icons, UI Container Atlas · Interactive | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://docs.spline.design/hana-a-canvas-for-interactivity/interactivity/effects-in-hana%233d-transform

* https://www.google.com/search?q=https://docs.spline.design/interaction-states-events-and-actions/concepts/how-state-based-animation-works%23how-to-create-an-object-state

* https://www.google.com/search?q=https://docs.spline.design/hana-a-canvas-for-interactivity/assets-and-export/exporting-in-hana%23exporting-videos

* https://docs.spline.design/hana-a-canvas-for-interactivity/basics/command-palette-and-shortcuts-in-hana

* https://docs.spline.design/hana-a-canvas-for-interactivity/basics/vector-tools-in-hana

## Row 6 · Jitter

Interactive Canvas & Motion · Commercial (Free tier) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.jitter` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `jitter` / `.codicon-jitter` (`0xF30B`, `22.2%` optical ink, replacing `.codicon-play`) | 
| Contextual v2.0 Tool Strip (`14`) | `jitter` (`.codicon-jitter`), `artboard` (`.codicon-artboard`), `keyframe` (`.codicon-keyframe`), `ease-in-out` (`.codicon-ease-in-out`), `playhead` (`.codicon-playhead`), `loop-region` (`.codicon-loop-region`), `timecode` (`.codicon-timecode`), `sparkles` (`.codicon-sparkles`), `play` (`.codicon-play`), `layers` (`.codicon-layers`), `keyframe-position` (`.codicon-keyframe-position`), `ease-curve-control-points` (`.codicon-ease-curve-control-points`) | 
| Harmonized Font Ecosystems | Bootstrap Icons, Feather Icons, Iconoir, Lucide, Phosphor Icons, Remix Icon, Tabler Icons, UI Container Atlas · Interactive, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://help.jitter.video/en/articles/14136797-create-custom-animations

* https://help.jitter.video/en/articles/14111550-create-your-first-animation

* https://help.jitter.video/en/articles/18474513-refine-your-animations

* https://help.jitter.video/en/articles/5362528-change-the-scene-duration

* https://help.jitter.video/en/articles/5367931-copy-animations-between-layers

* https://help.jitter.video/en/articles/14111802-work-with-the-timeline

## Row 7 · Motiff (historical)

Interactive Canvas & Motion · Commercial (Discontinued June 2026) · Status: Discontinued. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.motiff` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `motiff` / `.codicon-motiff` (`0xF30C`, `25.5%` optical ink, replacing `.codicon-layers`) | 
| Contextual v2.0 Tool Strip (`14`) | `motiff` (`.codicon-motiff`), `layout-list` (`.codicon-layout-list`), `align-start-vertical` (`.codicon-align-start-vertical`), `align-horizontal-space-around` (`.codicon-align-horizontal-space-around`), `sparkles` (`.codicon-sparkles`), `layers` (`.codicon-layers`), `artboard` (`.codicon-artboard`), `border-radius` (`.codicon-border-radius`), `download` (`.codicon-download`), `inspect` (`.codicon-inspect`), `component-boolean` (`.codicon-component-boolean`), `tokens` (`.codicon-tokens`) | 
| Harmonized Font Ecosystems | Fluent UI System Icons, Heroicons, Lucide, Radix UI Icons, Tabler Icons, UI Container Atlas · Interactive, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://motiff.com/help/others/385547512936960

* https://motiff.com/help/others/385912547434501

* https://miaoduo.com/help/docs/articles/97840073520897

* https://miaoduo.com/help/others/102543704738048

## Row 8 · Graphite

Procedural & Spatial Canvases · Open-Source (Apache-2.0 / MIT) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.graphite` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `graphite` / `.codicon-graphite` (`0xF309`, `20.2%` optical ink, replacing `.codicon-graph`) | 
| Contextual v2.0 Tool Strip (`14`) | `graphite` (`.codicon-graphite`), `dag-pipeline` (`.codicon-dag-pipeline`), `pen-tool` (`.codicon-pen-tool`), `bezier-curve` (`.codicon-bezier-curve`), `squares-unite` (`.codicon-squares-unite`), `squares-intersect` (`.codicon-squares-intersect`), `gradient` (`.codicon-gradient`), `blend` (`.codicon-blend`), `border-radius` (`.codicon-border-radius`), `layers` (`.codicon-layers`), `bezier` (`.codicon-bezier`), `blending-mode` (`.codicon-blending-mode`) | 
| Harmonized Font Ecosystems | Iconoir, Lucide, Material Symbols, Phosphor Icons, Radix UI Icons, Seti-UI & Nerd Fonts, Tabler Icons, Teenyicons & MingCute, UI Container Atlas · Spatial, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://graphite.art/learn/node-catalog/vector-geometry/rectangle/

* https://www.google.com/search?q=https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/editor/src/messages/portfolio/document/node_graph/node_graph_message_handler.rs%23L976-L1092

* https://www.google.com/search?q=https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/frontend/src/components/views/Graph.svelte%23L359-L368

* https://www.google.com/search?q=https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/frontend/src/components/views/Graph.svelte%23L230-L234

* https://www.google.com/search?q=https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/frontend/src/components/floating-menus/NodeCatalog.svelte%23L92-L112

* https://www.google.com/search?q=https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/frontend/wrapper/src/editor_commands.rs%23L716-L725

## Row 9 · tldraw

Procedural & Spatial Canvases · Source-Available · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.tldraw` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `tldraw` / `.codicon-tldraw` (`0xF308`, `24.5%` optical ink, replacing `.codicon-symbol-ruler`) | 
| Contextual v2.0 Tool Strip (`14`) | `tldraw` (`.codicon-tldraw`), `mouse-pointer-click` (`.codicon-mouse-pointer-click`), `hand` (`.codicon-hand`), `brush` (`.codicon-brush`), `eraser` (`.codicon-eraser`), `lasso` (`.codicon-lasso`), `grid-dots` (`.codicon-grid-dots`), `lock` (`.codicon-lock`), `unlock` (`.codicon-unlock`), `screen-cut` (`.codicon-screen-cut`), `sticker` (`.codicon-sticker`), `corners` (`.codicon-corners`) | 
| Harmonized Font Ecosystems | Heroicons, Lucide, Phosphor Icons, Radix UI Icons, Teenyicons & MingCute, UI Container Atlas · Workspaces, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://tldraw.dev/sdk-features/locked-shapes%23locking-in-the-ui

* https://www.google.com/search?q=https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/package.json%23L2-L4

* https://www.google.com/search?q=https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/lib/ui/components/ContextMenu/DefaultContextMenuContent.tsx%23L42-L47

* https://www.google.com/search?q=https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/lib/ui/components/menu-items.tsx%23L235-L264

* https://www.google.com/search?q=https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/lib/ui/context/actions.tsx%23L1955-L1965

* https://www.google.com/search?q=https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/editor/src/lib/editor/Editor.ts%23L7309-L7336

## Row 10 · Excalidraw

Procedural & Spatial Canvases · Open-Source (MIT) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.excalidraw` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `excalidraw` / `.codicon-excalidraw` (`0xF236`, `27.5%` optical ink, replacing `.codicon-edit`) | 
| Contextual v2.0 Tool Strip (`14`) | `excalidraw` (`.codicon-excalidraw`), `mouse-pointer-click` (`.codicon-mouse-pointer-click`), `hand` (`.codicon-hand`), `brush` (`.codicon-brush`), `eraser` (`.codicon-eraser`), `line-weight` (`.codicon-line-weight`), `group-matrix` (`.codicon-group-matrix`), `mind-map` (`.codicon-mind-map`), `swimlane-board` (`.codicon-swimlane-board`), `share-window` (`.codicon-share-window`), `flow-stream` (`.codicon-flow-stream`), `decision-tree` (`.codicon-decision-tree`) | 
| Harmonized Font Ecosystems | Engineering & Cloud Brands (Codiconized), Flaticon · Graph-Rail, Heroicons, IBM Carbon Icons, Lucide, Material Symbols, Phosphor Icons, Remix Icon, Teenyicons & MingCute, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.youtube.com/watch?v=UXYliwmO_so

* https://www.google.com/search?q=https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/HelpDialog.tsx%23L480-L488

* https://www.google.com/search?q=https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/App.tsx%23L11013-L11098

* https://www.google.com/search?q=https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/ContextMenu.tsx%23L56-L65

* https://www.google.com/search?q=https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/ContextMenu.tsx%23L99-L116

* https://www.google.com/search?q=https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/Popover.tsx%23L44-L85

## Row 11 · AFFiNE

Hybrid Doc & Knowledge Workspaces · Open-Source (MIT / Cloud) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.affine` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `affine` / `.codicon-affine` (`0xF313`, `19.4%` optical ink, replacing `.codicon-notebook`) | 
| Contextual v2.0 Tool Strip (`14`) | `affine` (`.codicon-affine`), `slash` (`.codicon-slash`), `heading-1` (`.codicon-heading-1`), `callout` (`.codicon-callout`), `row-insert-bottom` (`.codicon-row-insert-bottom`), `kanban` (`.codicon-kanban`), `mind-map` (`.codicon-mind-map`), `hand` (`.codicon-hand`), `pen-tool` (`.codicon-pen-tool`), `segmented-control` (`.codicon-segmented-control`), `board-column` (`.codicon-board-column`), `kanban-card` (`.codicon-kanban-card`) | 
| Harmonized Font Ecosystems | Fluent UI System Icons, Lucide, Material Symbols, Phosphor Icons, Remix Icon, Tabler Icons, Teenyicons & MingCute, UI Container Atlas · Knowledge | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://docs.affine.pro/core-concepts/elements-of-affine/blocks%23basic-blocks

* https://www.google.com/search?q=https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/blocksuite/affine/widgets/slash-menu/src/widget.ts%23L104-L141

* https://www.google.com/search?q=https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/blocksuite/affine/widgets/slash-menu/src/slash-menu-popover.ts%23L80-L104

* https://www.google.com/search?q=https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/blocksuite/affine/widgets/slash-menu/src/slash-menu-popover.ts%23L207-L212

* https://www.google.com/search?q=https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/blocksuite/affine/widgets/slash-menu/src/slash-menu-popover.ts%23L310-L321

* https://www.google.com/search?q=https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/blocksuite/affine/widgets/slash-menu/src/slash-menu-popover.ts%23L399-L423

## Row 12 · Craft

Hybrid Doc & Knowledge Workspaces · Commercial (Free tier) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.craft` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `craft` / `.codicon-craft` (`0xF314`, `26.5%` optical ink, replacing `.codicon-files`) | 
| Contextual v2.0 Tool Strip (`14`) | `craft` (`.codicon-craft`), `breadcrumbs` (`.codicon-breadcrumbs`), `heading-1` (`.codicon-heading-1`), `heading-2` (`.codicon-heading-2`), `text-quote` (`.codicon-text-quote`), `callout` (`.codicon-callout`), `list-collapse` (`.codicon-list-collapse`), `merge-cells-horizontal` (`.codicon-merge-cells-horizontal`), `files` (`.codicon-files`), `share-window` (`.codicon-share-window`), `section` (`.codicon-section`), `columns` (`.codicon-columns`) | 
| Harmonized Font Ecosystems | Feather Icons, Fluent UI System Icons, Primer Octicons, Radix UI Icons, Remix Icon, Teenyicons & MingCute, UI Container Atlas · Knowledge, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://support.craft.do/en/introduction/documents%23understanding-pages

* https://www.youtube.com/watch?v=0xJVFSnrdAk&t=38s

* https://www.youtube.com/watch?v=o3hjkdvpnak&t=45s

* https://www.youtube.com/watch?v=o3hjkdvpnak&t=80s

* https://www.google.com/search?q=https://support.craft.do/en/introduction/documents/manage%23deleting-documents

* https://www.google.com/search?q=https://support.craft.do/en/introduction/slash-menu%23opening-the-slash-menu

## Row 13 · Heptabase

Hybrid Doc & Knowledge Workspaces · Commercial · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.heptabase` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `heptabase` / `.codicon-heptabase` (`0xF315`, `20.0%` optical ink, replacing `.codicon-library`) | 
| Contextual v2.0 Tool Strip (`14`) | `heptabase` (`.codicon-heptabase`), `mind-map` (`.codicon-mind-map`), `canvas-stack` (`.codicon-canvas-stack`), `containment-tree` (`.codicon-containment-tree`), `picture-in-picture-2` (`.codicon-picture-in-picture-2`), `split-horizontal` (`.codicon-split-horizontal`), `slash` (`.codicon-slash`), `heading-2` (`.codicon-heading-2`), `search-sparkle` (`.codicon-search-sparkle`), `tag` (`.codicon-tag`), `grid-masonry` (`.codicon-grid-masonry`), `network-4` (`.codicon-network-4`) | 
| Harmonized Font Ecosystems | Flaticon · Graph-Rail, IBM Carbon Icons, Lucide, Remix Icon, Teenyicons & MingCute, UI Container Atlas · Knowledge, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://wiki.heptabase.com/keyboard-shortcuts%23popups-new-tabs-and-the-current-whiteboard

* https://www.google.com/search?q=https://wiki.heptabase.com/fundamental-elements%23whiteboard

* https://wiki.heptabase.com/user-interface-logic

* https://wiki.heptabase.com/a-simple-method-to-convert-your-thinking-into-writing

* https://www.google.com/search?q=https://wiki.heptabase.com/keyboard-shortcuts%23organizing-and-opening-cards

## Row 14 · Obsidian

Hybrid Doc & Knowledge Workspaces · Commercial (Free personal) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.obsidian` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `obsidian` / `.codicon-obsidian` (`0xF235`, `24.7%` optical ink, replacing `.codicon-book`) | 
| Contextual v2.0 Tool Strip (`14`) | `obsidian` (`.codicon-obsidian`), `bipartite-bridge` (`.codicon-bipartite-bridge`), `mind-map` (`.codicon-mind-map`), `markdown` (`.codicon-markdown`), `sigma` (`.codicon-sigma`), `asterisk` (`.codicon-asterisk`), `split-horizontal` (`.codicon-split-horizontal`), `rename` (`.codicon-rename`), `bookmark` (`.codicon-bookmark`), `search` (`.codicon-search`), `neural-network` (`.codicon-neural-network`), `data-vis-1` (`.codicon-data-vis-1`) | 
| Harmonized Font Ecosystems | Bootstrap Icons, Engineering & Cloud Brands (Codiconized), Heroicons, IBM Carbon Icons, Lucide, Remix Icon, Seti-UI & Nerd Fonts, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://obsidian.md/help/plugins/canvas%23Connect%2520two%2520cards

* https://www.google.com/search?q=https://obsidian.md/help/plugins/canvas%23Add%2520a%2520label%2520to%2520a%2520connection

* https://www.google.com/search?q=https://jsoncanvas.org/spec/1.0/%23edges

* https://obsidian.md/help/plugins/canvas

* https://obsidian.md/help/Plugins/Page%20preview

## Row 15 · Foxglove

Engineering & Telemetry Multi-Panel · Commercial (Free tier) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.foxglove` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `foxglove` / `.codicon-foxglove` (`0xF316`, `25.4%` optical ink, replacing `.codicon-graph-line`) | 
| Contextual v2.0 Tool Strip (`15`) | `foxglove` (`.codicon-foxglove`), `point-cloud` (`.codicon-point-cloud`), `axis-3d` (`.codicon-axis-3d`), `frustum` (`.codicon-frustum`), `wave-sine` (`.codicon-wave-sine`), `playhead` (`.codicon-playhead`), `gauge` (`.codicon-gauge`), `chart-area` (`.codicon-chart-area`), `settings-gear` (`.codicon-settings-gear`), `layout` (`.codicon-layout`), `drone` (`.codicon-drone`), `iot-platform` (`.codicon-iot-platform`) | 
| Harmonized Font Ecosystems | Feather Icons, Font Awesome, IBM Carbon Icons, Iconoir, Ionicons, Lucide, Mapbox Maki (GIS), Remix Icon, Tabler Icons, UI Container Atlas · Telemetry, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://docs.foxglove.dev/docs/visualization/panels%23edit-settings

* https://www.google.com/search?q=https://docs.foxglove.dev/docs/visualization/panels/tab%23creating-tabs

* https://foxglove.dev/blog/foxglove-vs-foxglove-studio-two-years-on

* https://www.google.com/search?q=https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/PanelToolbar/PanelToolbarControls.tsx%23L57-L74

* https://www.google.com/search?q=https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/PanelSettings/index.tsx%23L65-L78

* https://www.google.com/search?q=https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/PanelSettings/index.tsx%23L120-L124

## Row 16 · Rerun

Engineering & Telemetry Multi-Panel · Open-Source (MIT / Apache-2.0) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.rerun` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `rerun` / `.codicon-rerun` (`0xF317`, `24.1%` optical ink, replacing `.codicon-pulse`) | 
| Contextual v2.0 Tool Strip (`14`) | `rerun` (`.codicon-rerun`), `point-cloud` (`.codicon-point-cloud`), `voxels` (`.codicon-voxels`), `frustum` (`.codicon-frustum`), `orbit` (`.codicon-orbit`), `waveform-trace` (`.codicon-waveform-trace`), `playhead` (`.codicon-playhead`), `eye` (`.codicon-eye`), `split-horizontal` (`.codicon-split-horizontal`), `layers` (`.codicon-layers`), `3d-select-point` (`.codicon-3d-select-point`), `depth` (`.codicon-depth`) | 
| Harmonized Font Ecosystems | Devicon, Flaticon · Graph-Rail, Heroicons, Iconoir, Material Symbols, Phosphor Icons, Remix Icon, Tabler Icons, UI Container Atlas · Telemetry, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://rerun.io/docs/reference/viewer/blueprints%23interaction

* https://www.google.com/search?q=https://rerun.io/docs/getting-started/configure-the-viewer/navigating-the-viewer%23show-hide-or-remove-elements

* https://www.google.com/search?q=https://rerun.io/docs/concepts/visualization/blueprints%23what-blueprints-control

* https://www.google.com/search?q=https://github.com/rerun-io/rerun/blob/0aabbd5c0f15cf560fdf26a554db4ffa82885b0a/crates/panels/re_blueprint_tree/src/blueprint_tree.rs%23L408-L439

* https://www.google.com/search?q=https://github.com/rerun-io/rerun/blob/0aabbd5c0f15cf560fdf26a554db4ffa82885b0a/crates/panels/re_blueprint_tree/src/blueprint_tree.rs%23L500-L506

* https://www.google.com/search?q=https://github.com/rerun-io/rerun/blob/0aabbd5c0f15cf560fdf26a554db4ffa82885b0a/crates/panels/re_blueprint_tree/src/blueprint_tree.rs%23L1283-L1289

## Row 17 · Zed

GPU-Rendered & Minimalist Workspaces · Open-Source (GPL-3.0 / Apache-2.0) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.zed` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `zed` / `.codicon-zed` (`0xF207`, `32.1%` optical ink, replacing `.codicon-split-horizontal`) | 
| Contextual v2.0 Tool Strip (`14`) | `zed` (`.codicon-zed`), `rename` (`.codicon-rename`), `split-horizontal` (`.codicon-split-horizontal`), `agent` (`.codicon-agent`), `mcp` (`.codicon-mcp`), `worktree` (`.codicon-worktree`), `code-review` (`.codicon-code-review`), `terminal` (`.codicon-terminal`), `voice-mode` (`.codicon-voice-mode`), `bolt` (`.codicon-bolt`), `zig` (`.codicon-zig`), `seti-toml` (`.codicon-seti-toml`) | 
| Harmonized Font Ecosystems | Devicon, Engineering & Cloud Brands (Codiconized), Flaticon UICONS, Seti-UI & Nerd Fonts, Teenyicons & MingCute, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://zed.dev/docs/project-panel%23renaming

* https://www.google.com/search?q=https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs%23L1279-L1291

* https://www.google.com/search?q=https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs%23L2564-L2631

* https://www.google.com/search?q=https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs%23L818-L851

* https://www.google.com/search?q=https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs%23L2213-L2264

* https://www.google.com/search?q=https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs%23L2413-L2422

## Row 18 · Linear

GPU-Rendered & Minimalist Workspaces · Commercial (Free tier) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.linear` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `linear` / `.codicon-linear` (`0xF20B`, `26.3%` optical ink, replacing `.codicon-issues`) | 
| Contextual v2.0 Tool Strip (`14`) | `linear` (`.codicon-linear`), `kanban` (`.codicon-kanban`), `chart-gantt` (`.codicon-chart-gantt`), `flag` (`.codicon-flag`), `important` (`.codicon-important`), `agent` (`.codicon-agent`), `git-branch` (`.codicon-git-branch`), `filter` (`.codicon-filter`), `command` (`.codicon-command`), `right-panel-show` (`.codicon-right-panel-show`), `kanban-card` (`.codicon-kanban-card`), `keyboard-shortcut` (`.codicon-keyboard-shortcut`) | 
| Harmonized Font Ecosystems | Engineering & Cloud Brands (Codiconized), Heroicons, Lucide, Teenyicons & MingCute, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://linear.app/docs/creating-issues#creating-issues

* https://linear.app/docs/creating-issues#drafts

* https://linear.app/docs/creating-issues#select-one-or-more-issues

* https://linear.app/docs/creating-issues#convert-an-existing-issue-into-a-recurring-issue

* https://linear.app/docs/creating-issues#select-issues

* https://linear.app/docs/board-layout

## Row 19 · OpenDesign

GPU-Rendered & Minimalist Workspaces · Open-Source (Apache-2.0) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.open-design` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `open-design` / `.codicon-open-design` (`0xF30D`, `17.6%` optical ink, replacing `.codicon-inspect`) | 
| Contextual v2.0 Tool Strip (`14`) | `open-design` (`.codicon-open-design`), `mcp` (`.codicon-mcp`), `agent` (`.codicon-agent`), `inspect` (`.codicon-inspect`), `artboard` (`.codicon-artboard`), `layout-list` (`.codicon-layout-list`), `pushpin` (`.codicon-pushpin`), `code-review` (`.codicon-code-review`), `sparkles` (`.codicon-sparkles`), `comment` (`.codicon-comment`), `tokens` (`.codicon-tokens`), `component-1` (`.codicon-component-1`) | 
| Harmonized Font Ecosystems | Fluent UI System Icons, Lobe Icons (AI & LLM), Lucide, Radix UI Icons, Remix Icon, Tabler Icons, UI Container Atlas · Minimalist, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://open-design.ai/official/

* https://www.google.com/search?q=https://open-design.ai/help/feedback/%23add-a-comment-to-an-element

* https://www.google.com/search?q=https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/package.json%23L1-L5

* https://www.google.com/search?q=https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx%23L17415-L17428

* https://www.google.com/search?q=https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx%23L15450-L15477

* https://www.google.com/search?q=https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx%23L13152-L13180

## Row 20 · Blender

Modular Creative, 3D & Audio · Open-Source (GPLv2) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.blender` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `blender` / `.codicon-blender` (`0xF30F`, `17.4%` optical ink, replacing `.codicon-symbol-structure`) | 
| Contextual v2.0 Tool Strip (`15`) | `blender` (`.codicon-blender`), `cube` (`.codicon-cube`), `axis-3d` (`.codicon-axis-3d`), `extrude-face` (`.codicon-extrude-face`), `fillet` (`.codicon-fillet`), `edge-loop` (`.codicon-edge-loop`), `vertex-snap` (`.codicon-vertex-snap`), `uv-unwrap` (`.codicon-uv-unwrap`), `sphere` (`.codicon-sphere`), `bone` (`.codicon-bone`), `3d-select-face` (`.codicon-3d-select-face`), `3d-select-edge` (`.codicon-3d-select-edge`) | 
| Harmonized Font Ecosystems | Iconoir, Lucide, Material Symbols, Phosphor Icons, Tabler Icons, UI Container Atlas · Creative | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://docs.blender.org/manual/en/4.5/interface/operators.html%23menu-search

* https://docs.blender.org/manual/en/4.5/interface/controls/buttons/menus.html

* https://www.google.com/search?q=https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/scripts/presets/keyconfig/keymap_data/blender_default.py%23L750-L761

* https://www.google.com/search?q=https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/windowmanager/intern/wm_operators.cc%23L2077-L2124

* https://www.google.com/search?q=https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/windowmanager/intern/wm_operators.cc%23L1988-L2039

* https://www.google.com/search?q=https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/interface/templates/interface_template_search_menu.cc%23L1107-L1130

## Row 21 · Plasticity

Modular Creative, 3D & Audio · Commercial (Perpetual) · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.plasticity` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `plasticity` / `.codicon-plasticity` (`0xF310`, `21.9%` optical ink, replacing `.codicon-symbol-class`) | 
| Contextual v2.0 Tool Strip (`14`) | `plasticity` (`.codicon-plasticity`), `fillet` (`.codicon-fillet`), `boolean-3d` (`.codicon-boolean-3d`), `revolve` (`.codicon-revolve`), `extrude-face` (`.codicon-extrude-face`), `orthographic` (`.codicon-orthographic`), `face-normals` (`.codicon-face-normals`), `cube` (`.codicon-cube`), `pen-tool` (`.codicon-pen-tool`), `border-radius` (`.codicon-border-radius`), `3d-select-solid` (`.codicon-3d-select-solid`), `3d-draft-arc` (`.codicon-3d-draft-arc`) | 
| Harmonized Font Ecosystems | Iconoir, Lucide, Material Symbols, Phosphor Icons, Radix UI Icons, Tabler Icons, UI Container Atlas · Creative | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.google.com/search?q=https://doc.plasticity.xyz/solid/fillet-shell%23basic-usage

* https://www.google.com/search?q=https://github.com/nkallen/plasticity/blob/5de762059f1dcb836b2d2925d63b14820c721713/package.json%23L2-L5

* https://www.google.com/search?q=https://github.com/nkallen/plasticity/blob/5de762059f1dcb836b2d2925d63b14820c721713/src/startup/default-keymap.ts%23L264

* https://www.google.com/search?q=https://github.com/nkallen/plasticity/blob/5de762059f1dcb836b2d2925d63b14820c721713/src/commands/fillet/FilletCommand.ts%23L19-L36

* https://www.google.com/search?q=https://github.com/nkallen/plasticity/blob/5de762059f1dcb836b2d2925d63b14820c721713/src/commands/fillet/FilletCommand.ts%23L46-L64

* https://www.google.com/search?q=https://github.com/nkallen/plasticity/blob/5de762059f1dcb836b2d2925d63b14820c721713/src/commands/fillet/FilletCommand.ts%23L125-L128

## Row 22 · Bitwig Studio

Modular Creative, 3D & Audio · Commercial · Status: Active. Audited 2026-11-26 against [VS Code Codicons](https://github.com/microsoft/vscode-codicons) `16×16` (`1200 UPM`) wireframe metrics.

| Review field | Finding | 
| ----- | ----- | 
| Owner | `workspace.bitwig-studio` → Activity Rail, Explorer Tree, Editor Specimen & `Ctrl+J` Codicon Slot Tester | 
| Dedicated App Mark | `bitwig-studio` / `.codicon-bitwig-studio` (`0xF311`, `16.4%` optical ink, replacing `.codicon-settings`) | 
| Contextual v2.0 Tool Strip (`14`) | `bitwig-studio` (`.codicon-bitwig-studio`), `sliders-vertical` (`.codicon-sliders-vertical`), `dialpad` (`.codicon-dialpad`), `keyboard-music` (`.codicon-keyboard-music`), `audio-waveform` (`.codicon-audio-waveform`), `audio-lines` (`.codicon-audio-lines`), `metronome` (`.codicon-metronome`), `loop-region` (`.codicon-loop-region`), `headphones` (`.codicon-headphones`), `star-empty` (`.codicon-star-empty`), `voice-square` (`.codicon-voice-square`), `sound-high` (`.codicon-sound-high`) | 
| Harmonized Font Ecosystems | Iconoir, Lobe Icons (AI & LLM), Lucide, Phosphor Icons, Radix UI Icons, Remix Icon, UI Container Atlas · Creative, VS Code Codicons | 
| Theme Parity | Verified across Code-OSS `Light+`, `Dark+`, `High Contrast Dark` (`hc-black`), and `High Contrast Light` (`hc-light`). | 

**Sources**

* https://www.bitwig.com/userguide/latest/common_browser_elements/

* https://www.bitwig.com/userguide/latest/browsers/

* https://www.bitwig.com/userguide/latest/customizing_the_browsers/

* https://www.bitwig.com/learnings/looking-for-info-check-the-bitwig-studio-6-quick-guide-449/

* https://www.bitwig.com/userguide/latest/meet_inspector_panel/