"use strict";

// Regression coverage for bounded, validated, read-only collage photo previews.
// (2026-11-30: per-photo 600 KiB, total response 3.5 MiB, real-format validation,
// automatic size-ladder degradation, per-photo errors instead of whole-batch failure.)
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "Code.gs"), "utf8");
const names = [
  "collagePreviewLimits_",
  "detectImageContentType_",
  "base64LengthForBytes_",
  "getDriveThumbnailLink_",
  "buildCollagePreview_",
  "getCollagePhotoData_",
];
const functionSource = names.map((name) => {
  const match = source.match(new RegExp(`^function ${name}\\([^\\n]*\\n[\\s\\S]*?^\\}`, "m"));
  assert.ok(match, `${name} exists in Code.gs`);
  return match[0];
}).join("\n\n");

const KIB = 1024;
const JPEG_HEAD = [0xFF, 0xD8, 0xFF, 0xE0];
const PNG_HEAD = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];

function iterator(items) {
  let index = 0;
  return { hasNext: () => index < items.length, next: () => items[index++] };
}

// Apps Script returns signed bytes.
function signed(buf) { return Array.from(Int8Array.from(buf)); }
function image(kind, size) {
  const head = kind === "png" ? PNG_HEAD : JPEG_HEAD;
  const buf = Buffer.alloc(size, 7);
  Buffer.from(head).copy(buf);
  return buf;
}

// plan.perPhoto[i] = { link: bool, edges: { 1600: {status, kind, size}, ... }, thumb: {kind,size}|null }
function run({ photos, fileMime = "image/jpeg" }) {
  const fileIds = photos.map((_, index) => `photo-${index + 1}`);
  let originalReads = 0;
  const fetchLog = [];
  const files = photos.map((plan, index) => ({
    getId: () => fileIds[index],
    getName: () => `${fileIds[index]}.jpg`,
    getMimeType: () => fileMime,
    getThumbnail: () => plan.thumb ? ({ getBytes: () => signed(image(plan.thumb.kind, plan.thumb.size)) }) : null,
    getBlob: () => { originalReads++; throw new Error("Original photo read is prohibited in this test."); },
    getBytes: () => { originalReads++; throw new Error("Original photo read is prohibited in this test."); },
  }));
  const sandbox = {
    console: { log() {} },
    DriveApp: { getFolderById: () => ({ getFiles: () => iterator(files) }) },
    Utilities: { base64Encode: (bytes) => Buffer.from(Int8Array.from(bytes)).toString("base64") },
    ScriptApp: { getOAuthToken: () => "test-token" },
    UrlFetchApp: {
      fetch: (url) => {
        fetchLog.push(url);
        const idMatch = url.match(/files\/(photo-\d+)\?/);
        if (idMatch) {
          const plan = photos[fileIds.indexOf(idMatch[1])];
          if (!plan.link) return { getResponseCode: () => 404, getContentText: () => "{}" };
          return {
            getResponseCode: () => 200,
            getContentText: () => JSON.stringify({ thumbnailLink: `https://lh3.googleusercontent.com/drive-storage/${idMatch[1]}=s220` }),
          };
        }
        const m = url.match(/drive-storage\/(photo-\d+)=s(\d+)-rj$/);
        assert.ok(m, `unexpected URL shape: ${url}`);
        const plan = photos[fileIds.indexOf(m[1])];
        const edge = plan.edges[m[2]];
        if (!edge) return { getResponseCode: () => 404, getContent: () => [] };
        return {
          getResponseCode: () => edge.status || 200,
          getContent: () => signed(edge.html ? Buffer.from("<html>error</html>") : image(edge.kind, edge.size)),
        };
      },
    },
    getListingById_: () => ({ driveFolderLink: "https://drive.google.com/drive/folders/test-folder" }),
    extractDriveFolderId_: () => "test-folder",
  };
  vm.runInNewContext(`${functionSource}\nthis.result = getCollagePhotoData_("LST-TEST", ${JSON.stringify(fileIds)}, {});`, sandbox);
  return { result: sandbox.result, originalReads, fetchLog };
}

function b64Of(photo) { return photo.dataUrl.split(",")[1].length; }
function totalJson(result) { return JSON.stringify(result).length; }
const okEdges = { 1600: { kind: "jpeg", size: 280 * KIB }, 1280: { kind: "jpeg", size: 200 * KIB } };

// 1. Normal photos: first rung fits, nothing degrades, originals untouched.
{
  const { result, originalReads } = run({ photos: Array(5).fill({ link: true, edges: okEdges }) });
  assert.equal(result.length, 5);
  assert.ok(result.every((p) => p.dataUrl.startsWith("data:image/jpeg;base64,")), "JPEG previews keep their real type");
  assert.ok(result.every((p) => p.previewEdge === 1600 && p.previewSource === "thumbnailLink"));
  assert.ok(result.every((p) => b64Of(p) <= 600 * KIB), "each preview <= 600 KiB Base64");
  assert.equal(originalReads, 0, "original photo blobs are never read");
}

// 2. Large phone photo: 1600 is a 3.5 MB PNG, 1280 still too big, 800 fits -> auto-degrades.
{
  const heavy = {
    link: true,
    edges: {
      1600: { kind: "png", size: 2_700_000 },
      1280: { kind: "jpeg", size: 700 * KIB },
      1024: { kind: "jpeg", size: 520 * KIB }, // 520 KiB raw = ~693 KiB Base64 -> too big,
      800: { kind: "jpeg", size: 300 * KIB },
    },
  };
  const { result } = run({ photos: Array(5).fill(heavy) });
  assert.ok(result.every((p) => p.dataUrl && p.previewEdge === 800), "ladder stops at the first rung that fits");
  assert.ok(result.every((p) => b64Of(p) <= 600 * KIB));
  assert.ok(totalJson(result) <= 3.5 * 1024 * KIB, "total response <= 3.5 MiB");
}

// 3. Worst case: every photo is exactly at the per-photo cap -> still under 3.5 MiB total.
{
  const edge = { kind: "jpeg", size: Math.floor(600 * KIB * 3 / 4) }; // Base64 = 600 KiB
  const { result } = run({ photos: Array(5).fill({ link: true, edges: { 1600: edge } }) });
  assert.ok(result.every((p) => p.dataUrl));
  assert.ok(totalJson(result) <= 3.5 * 1024 * KIB, "5 x 600 KiB stays inside the 3.5 MiB response budget");
}

// 4. Format is verified, not assumed: HTML error page or wrong bytes with HTTP 200 are skipped.
{
  const plan = {
    link: true,
    edges: { 1600: { html: true }, 1280: { status: 500 }, 1024: { kind: "jpeg", size: 100 * KIB } },
  };
  const { result } = run({ photos: [plan, plan] });
  assert.ok(result.every((p) => p.previewEdge === 1024 && p.dataUrl.startsWith("data:image/jpeg")), "invalid or failed rungs are skipped");
}

// 5. thumbnailLink unavailable -> Drive getThumbnail fallback (JPEG/PNG verified, within budget).
{
  const { result } = run({ photos: [{ link: false, edges: {}, thumb: { kind: "jpeg", size: 90 * KIB } }] });
  assert.equal(result[0].previewSource, "getThumbnail");
  assert.ok(result[0].dataUrl.startsWith("data:image/jpeg;base64,"));
}

// 6. Nothing fits -> per-photo error, the other photos are still returned, no whole-batch throw.
{
  const tooBig = { link: true, edges: { 1600: { kind: "png", size: 2_700_000 }, 480: { kind: "png", size: 900 * KIB } }, thumb: { kind: "png", size: 2_000_000 } };
  const { result, originalReads } = run({ photos: [{ link: true, edges: okEdges }, tooBig, { link: true, edges: okEdges }] });
  assert.equal(result.length, 3);
  assert.ok(result[0].dataUrl && result[2].dataUrl, "other photos still succeed");
  assert.match(result[1].error, /within 600 KiB/, "oversize photo reports a clear per-photo error");
  assert.equal(originalReads, 0, "no fallback to full originals");
}

// 7. Missing thumbnail everywhere -> clear per-photo error.
{
  const { result } = run({ photos: [{ link: false, edges: {}, thumb: null }] });
  assert.match(result[0].error, /could not be produced/i);
}

// 8. Non-image files and unknown ids are rejected per photo.
{
  const { result } = run({ photos: [{ link: true, edges: okEdges }], fileMime: "application/pdf" });
  assert.match(result[0].error, /not a JPEG or PNG/);
}
assert.throws(() => run({ photos: Array(6).fill({ link: true, edges: okEdges }) }), /maximum 5 photos/);

console.log("PASS: collage previews are validated, bounded (600 KiB each, 3.5 MiB total), auto-degrading and never read original blobs");
