# Iteration 0003 · Independent Atlas QA addendum

**Decision A · ACCEPT for the four frozen Iteration 0002 r1 artifacts.** The previously blocked source identity check passed. This addendum supersedes only Decision A’s conditional HOLD. The earlier decision, independent replay and stage are preserved at their original Drive IDs. [Original Decision A and separate reference review](https://drive.google.com/file/d/1hCiSnz0B8xbBTGfMZQtUjlZgJ0L9rReX/view)

## Scope and method

On 30 November 2026, the reviewer retrieved the original source ZIP from its authenticated Drive file reference with inline base64 disabled. SHA-256 was calculated over the complete original byte stream. The ZIP directory was read in memory, all 316 members passed CRC validation, and both packaged copies of the portable chooser were hashed independently. The reviewer also streamed and hashed the standalone chooser, Site archive, route manifest and independent replay, and checked each of the four staged artifact head revision IDs against the original review.

| Frozen artifact | Current Drive revision | Bytes | Observed SHA-256 |
| --- | --- | ---: | --- |
| [Source ZIP](https://drive.google.com/file/d/1whSEytW8KN24d2DlWVhKN4PxZGBOG5s8/view) | `0B8rPA87arommTm9HMlBVR3N6b2J0Wmgwc1NiWE9hMlRLU3JjPQ` | 27,106,214 | `d43c8680bd0ec0df7457913cd46b79a00cc0f0c104acf97c9fa2278042cc65dd` |
| [Offline chooser](https://drive.google.com/file/d/1BdzGcTP16U-zFOeDf5cUnt42qym12Zzm/view) | `0B8rPA87arommSFR4dDRvOWxUNW5ZSWk0Vk9YYndmZCtWTGRvPQ` | 7,649,156 | `e54f600a35226b60b67d371dedf5bc02e34fb0cac939e039aa7d475fb85f9858` |
| [Staged Site archive](https://drive.google.com/file/d/10XJanochteuplzZ9nZjLre8_k7yeSPq0/view) | `0B8rPA87arommNGtUNHBMVFBDdVkzVkxOT21SY2QrY3J3NVhJPQ` | 2,965,281 | `44319562002c39184f6402a118f94894a253e9ef77abf39017b6baebbfdbfaf4` |
| [Route manifest](https://drive.google.com/file/d/1Tdsx8yLTAk9kroeOGo8uxNpnRxb7lcpW/view) | `0B8rPA87arommeU1INHNHdGNGVytTVm03TzJob1NWL0JNOFd3PQ` | 25,303 | `6c17f6e9ddb4530ebec61752ff942a8aee93dee20b1181c953eef913b3587d7d` |

The ZIP members `atlas/GUI3-N06-Scenario-Atlas.html` and `site/assets/package-decision-atlas.html` each measured 7,649,156 bytes and matched the standalone chooser’s SHA-256 above. Each staged Drive file still has exactly one revision.

## Evidence inherited from the frozen stage

The QA replay file measures 494,369 bytes, SHA-256 `96847777110f32d8606da9daabbd6730fce25e254796dbe62841475035e00ed8`. The 0002 reviewer recorded 70/70 offline matrix checks, 138/138 exact offline Escape returns and 30/30 exact hosted Escape returns using Chromium 158 (headless shell and full) and Firefox 155 on the locally served Site. All ten historical payloads matched. No external requests or page/console errors were observed. The addendum closes the source-identity condition by byte comparison and carries those replay results forward. [Machine-readable independent replay](https://drive.google.com/file/d/1va_nAUvLokRp8I42K6HTMw_zI8X77cjX/view)

The decision covers rows 0 and 1 as shipped, with SVG, React 19.2.0 and ECharts 5.6.0-gui3-offline-bridge. F-1 still affects isolated valid samples, including zero, in the bridge SVG. Upstream ECharts, native Code-OSS, physical display cadence and manual screen-reader review retain their recorded scope. M6-Table and M6-Charts remain open. This decision permits the reviewed Dev filing under the iteration’s destination authority. Live Site publication and the Perfetto reference disposition are separate decisions.
