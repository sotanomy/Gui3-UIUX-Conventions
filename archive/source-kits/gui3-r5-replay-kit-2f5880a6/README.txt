GUI3 r5 independent retest

Reproduce the one open check in the filed Opus HOLD. This replay uses byte-identical copies of the r5 downloads. The two large originals are transported in 15 ordinary ZIP pieces. The published release IDs, bytes, hashes, and tag are preserved.

1. Make a directory named downloads. In the linked replay folder fetch the 12 r5-runtime-*.zip files, the three r5-bundle-*.zip files, and GUI3-UIUX-Conventions-Repository-2026-12-01-r5.zip as individual files. Put them in downloads, keep their exact filenames and leave those 16 ZIPs intact. An existing verified r5 source ZIP is interchangeable. Avoid Drive's bulk folder download because it would combine the pieces into one large ZIP.
https://drive.google.com/drive/folders/1LHUzFZHgrjyzvgTA33EHpqLWECMWiGBX

2. Extract this small GUI3-r5-replay-kit.zip into a sibling directory called kit. Use a Linux runner with Python, Git, Node.js 22.13+ and npm, as in your initial run. From the directory containing kit and downloads:

python3 kit/replay_r5.py --downloads downloads --work r5-check

3. The script verifies every transport ZIP and its payload, reconstructs the original files, compares them to the pinned published SHA-256 values, and checks the original external controls. It then runs the released verifier with --run-strict-consumer. It uses local files throughout. r5-check/transfer-checks.json describes the reconstructed bytes. r5-check/GUI3-0009-03-verifier.json is your own verifier output.

4. Inspect all eleven sections, exit code and findings. Advance the filed verdict only after your own passing run and identity checks. If a part is missing or damaged, refetch that individual filename and run the same command. If a test fails, record its section, observed result and owner. The small text packet contains both Carbon reports and the coordinator's supplementary browser, source and companion-link checks.

Original runtime SHA-256: 72359fb765457c19493fa38a268a6df01273bda0d39bcc8f24e83d897274ea39
Original Git bundle SHA-256: e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32
Original source ZIP SHA-256: 11fabd5405cc5c7a0132e56be96ac65192934007e1d2f3a442ba110776190c57
Original receipt SHA-256: b96ee0a8103e9c0e23028feccd541a0b08cdddbcdfbe7a21feb57b59998a7c0a
