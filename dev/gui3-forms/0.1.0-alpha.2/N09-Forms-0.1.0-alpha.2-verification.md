# GUI3 N09 Forms 0.1.0-alpha.2 verification

The packed candidate opens the owning collapsed section and focuses its invalid input when the user activates an error-summary item by keyboard. The public package name is `@gui3/forms`. The package exports and peer ranges remain those of alpha.1.

## Inputs

- [Dev alpha.1 source](https://drive.google.com/file/d/1WaHcJWVuyGKa41tavLUgSifA_5O3qPTO/view) SHA-256 `9d38b3f097c9a5fa015b2aa447a05dcf3957f0c1d4f65d940dc721db16646623`.
- [N08/N09 compatibility review](https://drive.google.com/file/d/1cACkjM73FqObcSJLO1UjMso3yy4vEMBK/view), member `n09-summary-reveal.patch`, patch SHA-256 `fc61dfd2fce9127224320f762c2083ade68fcc4e2283896937d49d104033d552`.
- Candidate npm archive `gui3-forms-0.1.0-alpha.2.tgz`, SHA-256 `b264a9379ccf24199c98f757c9fc1797717e412ca98b7891c80d67e43a02f3d6`. The source rebuild reproduced that SHA-256.
- Consumer lock and versioned GUI3 dependency tarballs are in the developer kit. The consumer uses Tree alpha.1, Primitives alpha.2, Containers alpha.3, UX Core 0.1.0, Tokens 0.4.0 and React 19.2.0.

## Results

The package check passed TypeScript build, 7 registry entry checks, 6 unit and SSR tests, and N04 lint on 14 files with 0 errors and 0 warnings. The QA consumer installed the actual tarball with strict peers and a populated npm cache. A second portable consumer installed all ten vendored dependencies using an empty npm cache and networking disabled via npm offline mode. It rebuilt the tested HTML byte-for-byte. Browser runs used the locally built HTML with external networking disabled.

| Browser | Previously hidden Divider | Retained draft / commitment | Automated accessibility profiles | Errors / external requests |
| --- | --- | --- | --- | --- |
| Chromium 158.0.8127.0 | Section opened, exact input focused | 99 / 3, entity 0 | 4 | 0 / 0 |
| Firefox 146.0.1 | Section opened, exact input focused | 99 / 3, entity 0 | 4 | 0 / 0 |

The tests also exercised selection away and back, reopening the Tree branch, the focus command carrying entity ID 0, and editing the previously invalid field to commit 8. The machine-readable browser results and test harness are in the developer kit. M5 remains open for integrated conformance, Code-OSS primary and auxiliary windows, and manual assistive technology.
