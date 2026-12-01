# Collage Cover — bounded preview fix (2026-11-30)

Status: **implemented and tested locally; NOT deployed.** Production deployment needs Mabel's final approval.
Class: Small Fix — Not Rebuild (one Apps Script function + helpers; frontend, layout, cover selection and cover saving unchanged).

## 1. Symptom
Admin → Listing LST-2026-030 → "生成拼图封面" with 5 photos selected failed with
`Collage photo previews exceed the safe response size. Select fewer photos and try again.`

## 2. Root cause (verified in production, 2026-11-30)
- Before 2026-11-08 `getCollagePhotoData_` returned full original photos (`getBlob()`) as Base64 → exceeded the Netlify 6 MB response limit.
- 2026-11-08 (`eb805e3`, "Use bounded previews for collage covers") switched to `file.getThumbnail()` plus a 4 MiB total cap that **threw for the whole batch**. This commit is live (Apps Script v182 = `eb805e3` + privacy fix `e710d47`, verified 19/19 by `clasp pull` on 2026-11-10; the error text exists only in this code). It was never overwritten: `git log -L` shows only two commits ever touched the function; later `apps-script/` changes (`18730ef`) did not touch it.
- The mechanism had two gaps: (a) format and size of the Drive default thumbnail are chosen by Drive, not by the code; (b) oversize = whole-batch failure.
- Measured per photo on the live listing (single-photo replays of the production endpoint):

| File | Original | Drive thumbnail | Response |
|---|---|---|---|
| 1-2.jpg (cover) | 2.95 MB | **PNG** 1448×1086 | **3.59 MB** |
| 2-5.jpg | 0.24 MB | JPEG 1600×1200 | 0.39 MB |
| 2-5jpg.jpg | 0.29 MB | JPEG 1600×1200 | 0.36 MB |
| 3.jpg | 0.24 MB | JPEG 1600×1200 | 0.39 MB |
| 6257 Footplan up.png | 0.46 MB | PNG 724×1000 | 0.49 MB |

  Total ≈ 5.2 MB > 4 MiB. The cover is first in order, so the cap tripped at the 3rd photo.
- Open question (not needed for the fix): why Drive returned a PNG thumbnail for 1-2.jpg (file was modified minutes before the test).

## 3. Change (`apps-script/Code.gs`)
- `collagePreviewLimits_()` — per photo ≤ **600 KiB Base64**; whole JSON response ≤ **3.5 MiB**; size ladder `1600 → 1280 → 1024 → 800 → 640 → 480` px (longest edge).
- `getDriveThumbnailLink_()` — read-only Drive API `files.get?fields=thumbnailLink` (scope `drive` already in `appsscript.json`; **no scope/permission change**).
- `buildCollagePreview_()` — for each rung requests `<thumbnailLink base>=s<edge>-rj`, then **inspects the real bytes** (`detectImageContentType_`: JPEG/PNG magic bytes) and the real Base64 size; the format is never assumed (`-rj` is only a request). First rung that is a real image within budget wins. Fallback: Drive `getThumbnail()` accepted only if it is a real image within budget. Never reads original blobs.
- `getCollagePhotoData_()` — per-photo budget = min(600 KiB, remaining response budget / remaining photos); one photo that cannot be reduced returns a per-photo `error` (frontend already reports it) instead of failing the batch; final guard still throws if the total would exceed 3.5 MiB (cannot happen with ≤ 5 × 600 KiB).
- Response items gain diagnostics `previewBytes`, `previewEdge`, `previewSource` (ignored by the frontend; they let us verify the live behavior).
- Unchanged: auth, listing/folder membership check, JPEG/PNG mime check, max 5 photos, no write/permission call on Drive.

## 4. Tests
Unit (`node apps-script/tests/collagePhotoData.test.cjs`, also all other `apps-script/tests/*.test.cjs`): PASS.
Covers: normal 5 photos; large PNG → automatic ladder degradation; worst case 5 × 600 KiB ≤ 3.5 MiB; HTML/500/invalid bytes skipped; thumbnailLink unavailable → verified fallback; nothing fits → per-photo error, others still returned; no original read; non-image and >5 photos rejected.

Browser tests in the live admin page (2026-11-30, Chrome). The **actual `Code.gs` functions** were run in the page with `UrlFetchApp` emulated by canvas resizing (Google's real `=sN-rj` behavior cannot be exercised before deployment), then the **real frontend** produced the collage; the endpoint response was substituted in the page only; nothing was written to Drive or the sheet.

| Test | Result |
|---|---|
| A. Regression: the 5 current photos (incl. 3.59 MB PNG cover, floor plan PNG) | all 5 OK, 100–499 KiB each, JPEG, 1600 px; total JSON **1.73 MB**; PSNR vs source 35.4–46.1 dB; collage 1200×900 generated in ~0.1 s client-side; cover in the large left panel; floor-plan text and dimensions legible |
| B. Stress: 5 generated 4032×3024 photos (5.36 MB each) + 3024×4032 floor plan | all OK at 1600 px, 259–467 KiB each; total **2.07 MiB** |
| C. Harsh stress: same 5, encoder quality 0.99 (forces larger files) | ladder degraded the noisy photos to 800 px (≈470 KiB), floor plan stayed 1600 px (449 KiB); total **2.28 MiB**; collage generated, layout identical |
| D. Save as cover payload (write blocked) | `uploadToSubfolder`, `03_Cover_Images`, `image/jpeg`, 429 KiB, request body 0.43 MB (limit 6 MB) — unchanged code path |

Not yet verified (needs deployment): real Google behavior of `=s<edge>-rj` and `thumbnailLink` with the script's OAuth token; real Apps Script execution time (single-photo calls measured 4–9 s with the old code; folder listing dominates; gateway deadline is 55 s).

## 5. Deployment plan (needs Mabel's approval — not done)
1. Merge branch `fix/collage-preview-bounded-2026-11-30` to `main`.
2. `clasp push --force`, create a new version, update the existing production deployment; `clasp pull --versionNumber N` and compare with git (19/19). Rollback target: v182.
3. Post-deploy acceptance on LST-2026-030 with the real 5 photos: response must show `previewSource: "thumbnailLink"`, every `previewBytes` ≤ 614400, total JSON < 3.5 MiB; generate collage, check layout/cover/floor plan, save cover once (Mabel's decision), record execution time here.
4. If `thumbnailLink` returns an unexpected format or HTTP error, the code falls back automatically to the verified `getThumbnail()` path (no worse than v182 for normal photos); capture the `attempts` log line (Apps Script executions) and report.
