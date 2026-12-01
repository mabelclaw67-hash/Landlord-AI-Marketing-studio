# AI Dispute Review — Technical Development Record

**Version:** 1.0  
**Record date:** 2026-07-20  
**Status:** Shadow / V1 deployed to production  
**Product owner:** Vanisland Property Management  
**Repository:** `mabelclaw67-hash/Landlord-AI-Marketing-Studio` (`main`)  
**Production site:** https://www.vanislandproperty.ca

## 1. Purpose

This document is the continuing technical record for the AI Dispute Review module. It records the product decisions, data architecture, routes, storage locations, bilingual rules, deployment method, verification results, known limitations, and safe extension rules required for future development.

The module follows the same product pattern as AI Property Strategy Assessment:

1. Structured AI Intake
2. AI Initial Review
3. Professional Review
4. Final English Report
5. Corresponding Chinese Report
6. Customer-ready PDF delivery

The module does not replace professional judgment and does not guarantee a tribunal or court outcome.

## 2. Product Architecture

### 2.1 Product hierarchy

`AI Review Center` is the public first-level product module.

Current services:

- AI Property Strategy Assessment
- AI Dispute Review

Public navigation, sidebar, homepage feature card, and mobile navigation should all point first to the AI Review Center. Property Assessment and Dispute Review remain separate child services.

### 2.2 Core design principles

- Single Source of Truth
- One Review Engine and one consistent customer journey
- Property data and Legal/Dispute data remain separate
- Two primary Dispute data tables only
- Structured intake before AI analysis
- Evidence completeness before strengths or outcome assessment
- AI organizes and drafts; professional reviewer decides
- English final report is the source of truth
- Chinese report is a faithful corresponding version
- No guaranteed outcome or legal-advice wording
- Current laws, rules, procedures, and deadlines require verification

## 3. Google Drive Structure

### 3.1 Project folder

- `07 AI Dispute Review`
- Folder ID: `1iIMToPAg8EBjiWs-fprXBZW_tpycJ000`
- URL: https://drive.google.com/drive/folders/1iIMToPAg8EBjiWs-fprXBZW_tpycJ000

### 3.2 Data workbook

- Name: `AI Dispute Review - Data Tables`
- Spreadsheet ID: `1Vf19MSfp73g3h-nJg8cCDRwPuoFHMLRMkWMCj7gTZ90`
- URL: https://docs.google.com/spreadsheets/d/1Vf19MSfp73g3h-nJg8cCDRwPuoFHMLRMkWMCj7gTZ90/edit

Worksheets:

1. `Dispute_Reviews` — 57 columns; one row per review
2. `Dispute_Files` — 18 columns; one row per uploaded file
3. `Form_Fields` — bilingual field definitions and dynamic question rules
4. `Report_Sections` — 15 bilingual report sections
5. `Dropdown_Options` — authoritative allowed values
6. `Development_Notes` — architecture decisions and safety rules

The workbook is authoritative. Code must adapt to the live headers and allowed option values. Do not run provisioning code that appends alternate headers.

### 3.3 Evidence storage

- Root folder: `Dispute Files`
- Folder ID: `1-HGl9Y7g2BfZ6y3XbqXoU05hB7j30l91`
- URL: https://drive.google.com/drive/folders/1-HGl9Y7g2BfZ6y3XbqXoU05hB7j30l91
- Case structure: `Dispute Files/<Review ID>/`

Each uploaded file must retain its original filename and be linked to the Review ID in `Dispute_Files`.

Supported V1 formats:

- PDF
- JPG / JPEG
- PNG
- DOC / DOCX

### 3.4 Report storage

- Root folder: `Dispute Reports`
- Folder ID: `1uE6oyIGmgzsQggv6W6Jg3DQ6srruYlQc`
- URL: https://drive.google.com/drive/folders/1uE6oyIGmgzsQggv6W6Jg3DQ6srruYlQc
- Case structure: `Dispute Reports/<Review ID>/`

Required filenames:

- `<Review ID>_AI_Dispute_Review_EN.pdf`
- `<Review ID>_AI_Dispute_Review_ZH.pdf`

Required write-back fields:

- `Report EN JSON`
- `Report EN URL`
- `Report ZH JSON`
- `Report ZH URL`

## 4. Review IDs and Data Flow

### 4.1 Review ID format

`ADR-YYYYMMDD-HHMMSS`

Example production test record:

`ADR-20260719-195345`

### 4.2 One-way flow

1. Customer opens public Dispute Review intake.
2. Frontend creates/uses a Review ID.
3. Intake data is written to one row in `Dispute_Reviews`.
4. Each upload is stored in `Dispute Files/<Review ID>/` and written as one row in `Dispute_Files`.
5. The AI engine checks intake completeness, evidence, signatures, dates, service, timeline, and deadlines.
6. AI draft is stored against the same Review ID.
7. Authorized Admin opens the review and adds professional notes and recommendation.
8. Final English report is generated.
9. Chinese report is generated from the finalized English content.
10. EN and ZH PDFs are stored in Drive and their URLs are written back to `Dispute_Reviews`.
11. Admin or authorized customer downloads the PDF files.

No Legal file or dispute record should be written into Property Assessment tables or ordinary property folders.

## 5. Public Routes

- Review Center: `/landlord-ai/review-center`
- Property Assessment: `/landlord-ai/strategy-assessment`
- Dispute Review Intake: `/landlord-ai/dispute-review`
- Dispute Report: `/dispute-review/report/:reviewId`
- Admin Dispute Reviews: `/admin/dispute-reviews`

The original Property Assessment route must remain available. First-level public entry points should use the Review Center route.

## 6. Frontend Components

Initial implementation added or uses:

- `src/pages/AIReviewCenter.jsx`
- `src/pages/DisputeReview.jsx`
- `src/pages/AdminDisputeReviews.jsx` (or the current equivalent Admin component)
- `src/utils/disputeReview.js`
- existing shared layout, navigation, and `.strategy-*` visual classes

The Dispute Review intentionally reuses the existing Property Assessment visual language. Its form components may remain locally defined until a controlled shared-component refactor is justified.

Public visibility requirements:

- Desktop top navigation: `AI Review` / `AI 初评`
- Desktop sidebar: `AI Review` / `AI 初评`
- Mobile navigation: `Review` / `初评`
- Homepage feature card: `AI Review Center` / `AI 初评中心`
- Review Center displays Property Assessment and Dispute Review as equally visible active cards

## 7. Apps Script Backend

Primary implementation files:

- `apps-script/DisputeReview.gs`
- `Code.gs` router additions

Expected actions include the deployed equivalents of:

- `startDisputeReview`
- `submitDisputeReview`
- `uploadDisputeFile`
- `getDisputeReview`
- `getDisputeReviews`
- `updateDisputeProfessionalReview`
- `generateDisputeReport`

The live code must use the exact action names shared by frontend and router.

Schema safety:

- `setupDisputeReviewDataTables()` was removed/replaced because alternate header definitions could corrupt the live reference tables.
- Use read-only schema verification (`verifyDisputeSchema()` or current equivalent).
- Never append columns simply because code contains a different label.
- Read live headers before any schema change.

Deployment baseline recorded during V1:

- Apps Script deployed through authenticated `clasp`
- Existing production deployment reused; no duplicate Web App created
- Reported deployed version during the initial end-to-end pass: `@86`
- Known baseline Git commit: `2c90535`
- Later navigation, Admin, bilingual, and PDF-download updates were deployed after this baseline; confirm the latest commit and Apps Script version from the live repository/deployment before future work.

Never store admin access codes or credentials in this document.

## 8. Intake and Dynamic Questions

Supported dispute types:

- RTB
- CRT
- Strata
- Small Claims
- Other

Dynamic fields are defined by `Form_Fields`, not hard-coded as a second independent questionnaire.

Examples of authoritative field keys:

- `rtb_tenancy_agreement`
- `rtb_notice_application`
- `rtb_proof_service`
- `rtb_inspection_reports`
- `rtb_deposit_amount`
- `rtb_rent_amount`
- `crt_notice`
- `crt_response_deadline`
- `strata_bylaw`
- `strata_hearing`
- `small_claims_pleadings`

Language switching must preserve all entered values, current step, uploaded files, original filenames, and Review ID.

## 9. AI Review Rules

The engine must analyze in this order:

1. Intake completeness
2. Presence of core documents
3. Signatures and document dates
4. Proof and method of service
5. Timeline consistency
6. Evidence supporting each material assertion
7. Missing decisive evidence
8. Procedural or deadline risk
9. Only then, evidence-supported strengths and risks

Required insufficiency language:

`The available materials are insufficient for a reliable assessment. Additional documents or clarification are required.`

If material evidence is missing, the system must not manufacture strengths or predict success.

## 10. Report Structure

The authoritative 15 sections are stored in `Report_Sections`:

1. Executive Summary / 争议摘要
2. Parties and Dispute Type / 当事人与争议类型
3. Client Position / 客户主张
4. Opposing Party Position / 对方主张
5. Key Timeline / 关键时间线
6. Evidence Available / 现有证据
7. Missing or Defective Evidence / 缺失或有缺陷的证据
8. Service and Procedural Review / 送达与程序审查
9. Legal / Compliance Issues to Verify / 需要核实的法律与合规问题
10. Strengths / 有利因素
11. Risks and Weaknesses / 风险与薄弱环节
12. AI Confidence and Flags / AI信心与风险标记
13. Professional Preliminary Recommendation / 专业初步建议
14. Recommended Next Step / 建议下一步
15. Disclaimer / 免责声明

Required disclaimer:

`This report is a preliminary AI-assisted review based on the information and documents provided. It is not legal advice and does not guarantee any tribunal or court outcome. Final conclusions require professional review and verification of current laws, rules, deadlines, and evidence.`

## 11. Bilingual Rules

- English final report is the formal original and Single Source of Truth.
- Chinese is generated only after the English professional review is finalized.
- Chinese must not add facts, conclusions, risk levels, or recommendations absent from English.
- Both versions use the same Review ID and source evidence.
- English changes require Chinese regeneration or a visible out-of-sync status.
- Names, addresses, file names, evidence titles, and original evidence content are not automatically rewritten.
- Interface language controls all labels, instructions, validation messages, upload messages, actions, and report display.
- Do not show a mixed-language interface except for unavoidable legal form names and proper nouns.

Preferred professional recommendation fields for ongoing development:

- `Professional Final Recommendation EN`
- `Professional Final Recommendation ZH`

If the live table still uses one recommendation column, treat bilingual separation as a controlled schema migration, not an automatic column append.

## 12. Admin Workspace

Admin Dispute Reviews is an authorized Legal-domain workspace.

Required capabilities:

- Search and list reviews
- Open Intake details
- View uploaded evidence
- View AI preliminary review
- Add Professional Notes
- Add Professional Final Recommendation
- Update status and priority
- Generate or update reports
- Open English report
- Download English PDF
- Open Chinese report
- Download Chinese PDF
- Open the Review evidence folder

Admin UI requirements confirmed in production:

- Chinese labels display in Chinese; English labels display in English
- Dates are formatted for the selected language, not raw ISO strings
- Currency is formatted (example: `$4,200.00 CAD`)
- Report action bar remains easy to reach
- Report generation time is visible
- Download produces an actual `.pdf`, not an HTML page or Drive preview shortcut

Admin access codes are credentials. They must not be committed, documented here, printed in logs, or exposed to the public frontend.

## 13. PDF Delivery

Admin report controls include:

- Generate / Update Reports
- Open English Report
- Download English PDF
- Open Chinese Report
- Download Chinese PDF
- Evidence Folder

Download requirements:

- Real PDF bytes with `.pdf` MIME type
- Correct deterministic filename
- Readable English and Chinese fonts
- All 15 sections and disclaimer present
- File can be emailed, uploaded to an AI system, or retained as evidence
- Drive preview and actual download are separate actions
- Legal folders must not be made public merely to enable download

## 14. Production Verification Record

End-to-end test record:

- Review ID: `ADR-20260719-195345`
- Label: `TEST — AI Dispute Review End-to-End Verification`
- Dispute type: RTB
- Intake successfully written to `Dispute_Reviews`
- One test PDF and one test PNG uploaded to production Drive
- Both file rows successfully written to `Dispute_Files`
- Original filenames preserved
- EN/ZH report switch used the same Review ID and 15-section structure
- Engine correctly refused a merits assessment when the tenancy agreement was deliberately withheld
- Passed filing deadline was flagged Urgent
- Existing routes passed regression testing during the initial production deployment
- Admin report controls and bilingual labels were subsequently visible in production
- PDF open/download controls were subsequently visible in production

This is test data and should remain clearly marked `TEST / Closed` if retained.

## 15. Known Maintenance Rules

Before any future change:

1. Read live Sheet headers and option values.
2. Read current production Apps Script before pushing.
3. Confirm frontend, router, and backend action names match.
4. Preserve the existing production Web App deployment; avoid duplicates.
5. Do not modify Property Assessment tables or business logic.
6. Do not combine Legal files with Property files.
7. Run build and review the exact Git diff.
8. Deploy through the authenticated established path.
9. Verify Netlify is Published.
10. Test from the public homepage, not only by typing a deep route.
11. Perform one real upload and one real download test.
12. Regress existing public routes and Admin access.

## 16. Known Limitations and Future Work

Items to verify or improve in controlled future releases:

- Confirm the latest Git commit and Apps Script deployed version after the final navigation/PDF changes.
- Confirm professional recommendation EN/ZH field separation in the live schema.
- Add explicit bilingual sync status if English is edited after Chinese generation.
- Consider a secure customer delivery link with expiration/access token.
- Add audit fields for professional reviewer and review completion time.
- Add file-size and file-count limits to `Form_Fields` or a single configuration source.
- Add safe handling for email `.eml` files only if a real client need emerges.
- Add document OCR/extraction status without duplicating evidence data.
- Add automated tests for sheet-header compatibility, action routing, bilingual section parity, and download MIME type.
- Remove empty test folders only after confirming they contain no records or evidence.

Do not add separate databases for RTB, CRT, Strata, or Small Claims. Use `Dispute Type` and configuration-driven questions.

## 17. Change Log

### V1.0 — 2026-07-20

- Established Legal-domain Google Drive folders and six-sheet workbook
- Built public AI Review Center and Dispute Review intake
- Added dynamic RTB/CRT/Strata/Small Claims questions
- Added real PDF/image upload to Drive and Sheet indexing
- Added AI preliminary review and evidence insufficiency safeguards
- Added Admin Dispute Reviews workspace
- Added professional review and report actions
- Added bilingual report display rules
- Added English and Chinese PDF open/download controls
- Unified first-level product positioning under AI Review Center
- Recorded initial end-to-end production test

---

**Continuation rule:** Update this file after every material schema, route, deployment, security, report, or storage change. Add a dated Change Log entry rather than rewriting historical records.
