# Collage Cover — bounded preview fix (2026-11-30)

Status: **DEPLOYED 2026-11-30 (Mabel approved) — Apps Script v184, main 9c6e406. Production acceptance PASSED (section 6).**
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
- **Token safety (pre-deploy check 1):** the OAuth token is attached only to the fixed `https://www.googleapis.com/drive/v3/files/<id>` URL and to `https://*.googleusercontent.com/` image URLs (`isTrustedGoogleImageUrl_`; rejects other hosts, `http`, userinfo `@`, ports, look-alike suffixes). `thumbnailLink` itself must pass the same check. `followRedirects:false` on every call; a redirect hop is followed manually (max 2) and only if the target also passes the check (`fetchTrustedGoogleImage_`). The only `console.log` on this path prints file id and `edge:type:size` attempts — never the token or a URL. The file id comes from the listing-folder listing, not from the request.
- **Time budget (pre-deploy check 2):** new size requests stop after 25 s (`ladderBudgetMs`), shared equally by the remaining photos; a request is started only if the slowest request seen so far would still finish inside the slice; ≥2 failed fetches per photo stop the resizable path; a far-too-large answer skips one rung. Simulated worst case (every rung too large, all 5 photos): network time ≤ 17.5 s at 0.5 s/fetch, 24 s at 1.5 s, 24 s at 4 s, 24 s at 8 s per fetch. Add folder listing (~2–5 s, pre-existing), 5 × `getThumbnail()` fallback and Base64 encoding → expected worst case well under 45 s against the 55 s gateway limit. Not measurable until deployed (real fetch latency).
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

Pre-deploy checks (2026-11-30): token/redirect/log tests, worst-case time tests and the "one photo failed" behavior are in the unit test. Frontend: when any selected photo has no `dataUrl`, `handleGenerateCollage` throws ("拼图照片读取失败：N 张成功，M 张失败。"), no collage is created and the Save button does not appear — verified live in the admin page with a simulated per-photo error (4 OK + 1 error).

Not yet verified (needs deployment): real Google behavior of `=s<edge>-rj` and `thumbnailLink` with the script's OAuth token; real Apps Script execution time (single-photo calls measured 4–9 s with the old code; folder listing dominates; gateway deadline is 55 s).

## 5. Deployment plan (needs Mabel's approval — not done)
1. Merge branch `fix/collage-preview-bounded-2026-11-30` to `main`.
2. `clasp push --force`, create a new version, update the existing production deployment; `clasp pull --versionNumber N` and compare with git (19/19). Rollback target: v182.
3. Post-deploy acceptance on LST-2026-030 with the real 5 photos: response must show `previewSource: "thumbnailLink"`, every `previewBytes` ≤ 614400, total JSON < 3.5 MiB; generate collage, check layout/cover/floor plan, save cover once (Mabel's decision), record execution time here.
4. If `thumbnailLink` returns an unexpected format or HTTP error, the code falls back automatically to the verified `getThumbnail()` path (no worse than v182 for normal photos); capture the `attempts` log line (Apps Script executions) and report.

## 6. Production acceptance (2026-11-30, LST-2026-030, real 5 photos, live admin page)
Deploy: PR #12 squash-merged -> `main` 9c6e406; `clasp push` + version 184; production deployment moved @182 -> @184; `clasp pull --versionNumber 184` == main (19/19).

| Check | Result |
|---|---|
| Endpoint call | HTTP 200, 7.1 s, total JSON 1.88 MB (< 3.5 MiB) |
| Per photo | all 5 `previewSource: thumbnailLink`, JPEG, edge 1600: 1-2.jpg 546 KiB (was a 3.59 MB PNG response), 2-5.jpg 379, 2-5jpg.jpg 404, 3.jpg 385, floor plan 118 KiB (all <= 600 KiB) |
| Collage | generated, cover in large left panel, floor plan legible |
| Save as cover (once) | 2 calls HTTP 200 (6.0 s upload + 4.4 s record); Drive: `03_Cover_Images/collage_cover__1796095751243.jpg`, 328,527 bytes, image/jpeg |
| Original integrity | 1-2.jpg still 2,951,378 bytes, modified before the test; only 1 new file (the cover) created/modified under the listing folder after the test; no original touched |
| Rollback needed | No |
