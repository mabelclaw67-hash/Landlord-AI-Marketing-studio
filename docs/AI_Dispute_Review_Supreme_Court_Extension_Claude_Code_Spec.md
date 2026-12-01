# AI Dispute Review — BC Supreme Court Litigation Extension
## Claude Code Implementation Specification

**Project:** Vanisland AI Studio / Landlord AI Marketing Studio  
**Module:** AI Dispute Review  
**Target repository:** `mabelclaw67-hash/Landlord-AI-Marketing-Studio`  
**Production site:** `https://www.vanislandproperty.ca`  
**Existing intake route:** `/landlord-ai/dispute-review`  
**Existing admin route:** `/admin/dispute-reviews`  
**Existing report route:** `/dispute-review/report/:reviewId`  
**Existing Google Drive project folder:** `07 AI Dispute Review`  
**Project folder ID:** `1iIMToPAg8EBjiWs-fprXBZW_tpycJ000`  
**Authoritative workbook:** `AI Dispute Review - Data Tables`  
**Spreadsheet ID:** `1Vf19MSfp73g3h-nJg8cCDRwPuoFHMLRMkWMCj7gTZ90`  

---

# 1. Mission

Extend the existing **AI Dispute Review** module so that it supports **Supreme Court of British Columbia civil litigation** as a new dispute branch.

Do **not** build a separate Supreme Court application, separate intake route, separate master data table, or parallel report engine.

The correct architecture is:

```text
One public intake
One Review ID
One Dispute_Reviews table
One Dispute_Files table
One evidence-storage structure
One Admin review workspace
One bilingual report engine

Dynamic branch:
RTB / CRT / Strata / Small Claims / Supreme Court Litigation / Other
```

The existing V1 architecture and production behavior must remain intact.

---

# 2. Mandatory Read-Before-Edit Requirements

Before changing any code or spreadsheet data:

1. Read the entire existing technical record:
   - `AI Dispute Review - Technical Development Record V1.0.md`

2. Inspect the live spreadsheet headers and reference tables:
   - `Dispute_Reviews`
   - `Dispute_Files`
   - `Form_Fields`
   - `Report_Sections`
   - `Dropdown_Options`
   - `Development_Notes`

3. Inspect the current repository and compare it with production:
   - Confirm current Git branch.
   - Confirm latest commit.
   - Confirm whether local code is behind or ahead of production.
   - Confirm current Apps Script deployment version.
   - Do not overwrite newer production code with an older local base.

4. Read the actual frontend and backend implementation:
   - `src/pages/DisputeReview.jsx`
   - `src/pages/AdminDisputeReviews.jsx` or current equivalent
   - `src/utils/disputeReview.js`
   - `apps-script/DisputeReview.gs`
   - `Code.gs`
   - report-generation utilities
   - PDF-generation utilities
   - bilingual label and translation files
   - route configuration

5. Inspect the sample Supreme Court source materials already uploaded to the project folder, including:
   - amended Notice of Civil Claim
   - existing owner/source documents
   - English Litigation Assessment Report
   - Chinese Litigation Assessment Report
   - any related working documents

Do not assume filenames. List the folder and identify the actual files.

---

# 3. Non-Negotiable Architecture Rules

## 3.1 Single Source of Truth

The existing workbook remains authoritative.

Do not create:

```text
Supreme_Court_Reviews
Supreme_Court_Files
Litigation_Reviews
Court_Cases
```

Do not create a second independent questionnaire.

Do not hard-code a parallel Supreme Court field list in React when the fields belong in `Form_Fields`.

## 3.2 No Unsafe Schema Provisioning

Do not run any provisioning function that appends alternate headers.

Do not restore or call obsolete setup functions that can corrupt the live schema.

Before changing reference data:

- read the live headers;
- compare exact field keys;
- update only the intended rows;
- preserve all current rows and allowed values;
- do not change existing keys without a controlled migration.

## 3.3 Existing Services Must Continue Working

The following branches must remain functional:

- RTB
- CRT
- Strata
- Small Claims
- Other

The existing Property Strategy Assessment must not be changed or mixed with legal/dispute data.

## 3.4 Bilingual Integrity

English remains the formal source of truth.

Chinese must be generated only from finalized English content.

Language switching must preserve:

- Review ID
- current step
- all entered values
- uploaded files
- original filenames
- selected dispute type
- dynamic answers

No mixed-language UI except unavoidable legal form names and proper nouns.

---

# 4. Product Change

Add a new dispute type:

```text
Supreme Court Litigation
```

Add the corresponding authority:

```text
Supreme Court of British Columbia
```

Chinese labels:

```text
BC省高等法院民事诉讼
BC省最高法院
```

Use the formal English court name exactly as written above.

The existing public route remains:

```text
/landlord-ai/dispute-review
```

The new branch must appear within the existing ten-step intake flow.

---

# 5. Spreadsheet Reference-Table Changes

## 5.1 Dropdown_Options

Add the following authoritative values without disturbing existing options.

### Dispute Type

```text
Supreme Court Litigation
```

### Tribunal / Authority

```text
Supreme Court of British Columbia
```

### Client Role

Confirm existing values and add only if absent:

```text
Plaintiff
Defendant
Petitioner
Respondent
Applicant
Application Respondent
Third Party
```

Do not remove the generic existing roles.

### Document Category

Confirm existing values and add only if absent:

```text
Pleading
Affidavit
Exhibit
Court Order
Application Record
Expert Report
Engineering Report
Survey
Permit / Municipal Record
Contract
Insurance Document
Correspondence
Photograph
Video
Financial Record
Title / Property Record
```

Preserve all existing RTB, CRT, Strata, and Small Claims categories.

### Next Step

Confirm existing values and add only if absent:

```text
Prepare Litigation Assessment
Obtain Legal Counsel
Prepare Form 2 Working Draft
Prepare Application Response
Prepare Injunction Response
Notify Insurer
Retain Expert
Request Particulars
Preserve Evidence
Consider Counterclaim
Consider Third Party Claim
```

---

## 5.2 Form_Fields

Add Supreme Court-specific dynamic fields. Use the live table structure and exact existing column order.

All fields below must have:

```text
Section = Supreme Court
Required = Conditional
AI Follow-up Logic = Show when Dispute Type = Supreme Court Litigation
```

Recommended rows:

| Field Label EN | Field Label ZH | Field Key | Field Type | Options / Validation | Why This Is Asked |
|---|---|---|---|---|---|
| Proceeding Type | 程序类型 | `sc_proceeding_type` | Single Select | Notice of Civil Claim, Petition, Notice of Application, Injunction Application, Counterclaim, Third Party Notice, Judicial Review, Other | Identifies the governing response process. |
| Court Registry | 法院登记处 | `sc_registry` | Text |  | Identifies filing location and registry. |
| Court File Number | 法院档案号 | `sc_court_file_number` | Text |  | Links all pleadings and court records. |
| Client Litigation Role | 客户诉讼身份 | `sc_client_role` | Single Select | Plaintiff, Defendant, Petitioner, Respondent, Applicant, Application Respondent, Third Party, Other | Determines perspective and required response. |
| Pleading Received | 收到的诉讼文件 | `sc_pleading_type` | Single Select | Notice of Civil Claim, Petition, Notice of Application, Counterclaim, Third Party Notice, Other | Identifies the document requiring action. |
| Date Served | 正式送达日期 | `sc_service_date` | Date |  | Controls response-deadline review. |
| Place of Service | 送达地点 | `sc_service_location` | Single Select | British Columbia, Elsewhere in Canada, United States, Outside Canada and United States, Not sure | Supports deadline verification. |
| Method of Service | 送达方式 | `sc_service_method` | Single Select | Personal service, Lawyer acceptance, Registered mail, Email, Substitutional service, Other, Not sure | Supports validity review. |
| Proof of Service Available? | 是否有送达证明 | `sc_proof_service` | Single Select | Yes, No, Not sure | Identifies procedural evidence. |
| Response Deadline Known? | 是否知道答辩期限 | `sc_response_deadline_known` | Single Select | Yes, No, Not sure | Controls urgent follow-up. |
| Response Deadline | 答辩截止日期 | `sc_response_deadline` | Date |  | Flags urgent or expired response risk. |
| Application Hearing Date | 申请听证日期 | `sc_application_hearing_date` | Date |  | Controls urgent application preparation. |
| Injunction Requested? | 是否申请禁令 | `sc_injunction_requested` | Single Select | Yes, No, Not sure | Identifies immediate operational risk. |
| Application Materials Received? | 是否收到申请材料 | `sc_application_materials` | Single Select | Complete, Partial, None, Not sure | Checks readiness to respond. |
| Multiple Plaintiffs? | 是否有多名原告 | `sc_multiple_plaintiffs` | Single Select | Yes, No, Not sure | Identifies party complexity. |
| Multiple Defendants? | 是否有多名被告 | `sc_multiple_defendants` | Single Select | Yes, No, Not sure | Identifies party complexity and conflict risk. |
| Number of Defendants | 被告人数 | `sc_defendant_count` | Number | Whole number, minimum 1 | Supports multi-party review. |
| Joint Representation Considered? | 是否考虑共同代理 | `sc_joint_representation` | Single Select | Yes, No, Not sure | Flags possible conflict review. |
| Lawyer Retained? | 是否已经聘请律师 | `sc_lawyer_retained` | Single Select | Yes, No, Consultation booked, Not sure | Determines immediate professional-review need. |
| Insurance Notified? | 是否已通知保险公司 | `sc_insurer_notified` | Single Select | Yes, No, Not applicable, Not sure | Identifies possible coverage prejudice. |
| Counterclaim Considered? | 是否考虑反诉 | `sc_counterclaim_considered` | Single Select | Yes, No, Not sure | Identifies responsive pleading strategy. |
| Third Party Claim Considered? | 是否考虑第三方诉讼 | `sc_third_party_claim` | Single Select | Yes, No, Not sure | Identifies contribution and indemnity issues. |
| Expert Evidence Required? | 是否需要专家证据 | `sc_expert_evidence` | Multi Select | Engineering, Survey, Appraisal, Accounting, Medical, Construction, Other, Not sure | Identifies technical evidence requirements. |
| Immediate Safety or Preservation Issue? | 是否存在紧急安全或证据保全问题 | `sc_urgent_preservation_issue` | Single Select | Yes, No, Not sure | Flags urgent protective action. |
| Documents Preserved? | 是否已保全文件和电子记录 | `sc_litigation_hold` | Single Select | Yes, No, Partly, Not sure | Supports litigation-hold recommendation. |

### Follow-up Logic

Implement dynamic follow-up behavior:

- If `sc_injunction_requested = Yes`, require or strongly prompt:
  - application materials;
  - affidavits;
  - hearing date;
  - requested order;
  - evidence of alleged irreparable harm.

- If `sc_multiple_defendants = Yes`, prompt:
  - names and roles;
  - whether interests align;
  - whether one party may blame another;
  - whether insurers or contracts differ.

- If `sc_insurer_notified = No`, create urgent flag:
  - `INSURER_NOT_NOTIFIED`

- If `sc_response_deadline` is past:
  - `COURT_RESPONSE_DEADLINE_PASSED`

- If within seven calendar days:
  - `COURT_RESPONSE_DEADLINE_URGENT`

- If `sc_proof_service = No` or `Not sure`:
  - `COURT_SERVICE_PROOF_MISSING`

- If `sc_injunction_requested = Yes` and application materials are partial/none:
  - `INJUNCTION_MATERIALS_INCOMPLETE`

- If `sc_multiple_defendants = Yes` and joint representation is Yes/Not sure:
  - `MULTI_DEFENDANT_CONFLICT_REVIEW`

- If expert evidence is selected but no corresponding expert file exists:
  - `EXPERT_EVIDENCE_MISSING`

- If urgent preservation issue is Yes and litigation hold is No/Partly:
  - `LITIGATION_HOLD_REQUIRED`

---

# 6. Ten-Step Intake Flow

Preserve the existing visual design, component language, responsiveness, progress indicator, validation pattern, and bilingual behavior.

Do not create an eleventh visible step unless technically necessary and approved by the current UX structure.

The preferred Supreme Court branch mapping is:

## Step 1 — Contact Information

Keep existing fields.

## Step 2 — Dispute Type and Authority

Add:

- Supreme Court Litigation
- Supreme Court of British Columbia

Authority should auto-derive where possible but remain reviewable.

## Step 3 — Parties and Roles

Show:

- client litigation role;
- opposing party;
- multiple plaintiffs;
- multiple defendants;
- number of defendants;
- relationship between parties.

## Step 4 — Proceeding and Pleadings

Show:

- proceeding type;
- pleading received;
- registry;
- court file number;
- current proceeding status;
- application filed;
- response/counterclaim received.

## Step 5 — Service and Deadlines

Show:

- service date;
- location;
- method;
- proof;
- response deadline;
- hearing date;
- injunction status.

## Step 6 — Facts and Positions

Reuse:

- dispute summary;
- client position;
- opposing party position;
- desired outcome.

Use Supreme Court-specific prompts to encourage:

- concise chronology;
- pleaded claims;
- pleaded remedies;
- disputed material facts;
- urgent operational impact.

## Step 7 — Documents and Evidence

Reuse the existing multiple-file upload system.

Supreme Court upload guidance must mention:

- complete pleading;
- all pages and schedules;
- affidavits;
- exhibits;
- application records;
- court orders;
- contracts;
- permits;
- surveys;
- expert or engineering reports;
- correspondence;
- photographs;
- insurance and indemnity documents.

Original filenames must be preserved.

## Step 8 — Litigation Risks and Professional Status

Show:

- injunction;
- multiple defendants;
- joint representation;
- lawyer retained;
- insurer notified;
- counterclaim;
- third-party claim;
- expert evidence;
- litigation hold.

## Step 9 — Consent and Review

Keep privacy and contact consent.

Clearly state:

```text
This service provides a preliminary AI-assisted review and working materials for professional review. It is not legal advice, does not create a solicitor-client relationship, and does not guarantee a court outcome.
```

## Step 10 — Submission Summary

Show:

- Review ID;
- selected court branch;
- role;
- pleading type;
- response deadline;
- hearing date;
- uploaded-file count;
- urgent flags;
- expected output.

---

# 7. File Classification

Extend the file-classification engine for Supreme Court matters.

The engine should identify likely categories from filename, MIME type, and available extracted text.

Examples:

```text
Notice of Civil Claim -> Pleading
Response to Civil Claim -> Pleading
Petition -> Pleading
Affidavit -> Affidavit
Exhibit A/B/C -> Exhibit
Notice of Application -> Application Record
Draft Order / Entered Order -> Court Order
Geotechnical Report -> Engineering Report
Survey Plan -> Survey
Building Permit -> Permit / Municipal Record
Construction Contract -> Contract
Insurance Policy -> Insurance Document
Email chain -> Correspondence
```

Never infer that a document is signed, complete, filed, served, or current merely from its filename.

The AI must explicitly inspect and record:

- page completeness;
- signatures;
- filing stamp;
- amendment date;
- registry;
- court file number;
- party names;
- service evidence;
- referenced but missing schedules or exhibits.

---

# 8. AI Review Order

Preserve the V1 rule that evidence completeness precedes merits assessment.

For Supreme Court matters, analyze in this order:

1. Intake completeness.
2. Correct court and proceeding type.
3. Complete pleading or application materials.
4. Party names and roles.
5. Filing stamp, amendment date, registry, court file number.
6. Date, place, method, and proof of service.
7. Response/application deadlines requiring verification.
8. Timeline consistency.
9. Claims and remedies actually pleaded.
10. Evidence supporting each material allegation.
11. Missing decisive evidence.
12. Need for expert evidence.
13. Multi-party conflict, indemnity, and insurance issues.
14. Injunction or urgent-preservation risk.
15. Only then: evidence-supported strengths, weaknesses, and preliminary strategy.

If decisive documents are missing, use the existing required language:

```text
The available materials are insufficient for a reliable assessment. Additional documents or clarification are required.
```

Do not manufacture a win probability.

Do not claim that any deadline is definitively correct without current-rule verification.

---

# 9. Supreme Court Report Output

The existing 15 authoritative report sections remain the top-level report structure.

Do not create an unrelated second report engine.

For `Dispute Type = Supreme Court Litigation`, dynamically change the report title:

### English

```text
Preliminary Litigation Assessment Report
```

### Chinese

```text
初步诉讼评估报告
```

The existing 15 sections remain:

1. Executive Summary
2. Parties and Dispute Type
3. Client Position
4. Opposing Party Position
5. Key Timeline
6. Evidence Available
7. Missing or Defective Evidence
8. Service and Procedural Review
9. Legal / Compliance Issues to Verify
10. Strengths
11. Risks and Weaknesses
12. AI Confidence and Flags
13. Professional Preliminary Recommendation
14. Recommended Next Step
15. Disclaimer

## 9.1 Supreme Court Conditional Subsections

Within those sections, add structured Supreme Court analysis where applicable:

### Service and Procedural Review

- pleading type;
- date and place of service;
- response deadline status;
- application-hearing date;
- proof-of-service status;
- multi-party response status;
- need for immediate counsel;
- disclosure readiness;
- litigation hold;
- insurer notice.

### Legal / Compliance Issues to Verify

Potential verification items include:

- Supreme Court Civil Rules;
- Form 2 requirements;
- pleading sufficiency;
- service and deemed-receipt rules;
- limitation issues;
- Rule 7-1 document disclosure;
- Rule 8-1 application process;
- Rule 9-5 striking pleadings;
- Rule 9-6 summary judgment;
- counterclaim;
- third-party proceedings;
- expert evidence;
- interim injunction test;
- costs exposure.

Do not present all items automatically. Include only those relevant to the selected proceeding and materials.

### Risks and Weaknesses

Include, where supported:

- missed deadline;
- defective service;
- incomplete pleading package;
- unsupported material assertion;
- missing expert evidence;
- inconsistent party positions;
- joint-representation conflict;
- insurance-notice delay;
- overbroad requested relief;
- inability to quantify damages;
- possible double recovery;
- urgent injunction exposure.

---

# 10. Generated Deliverables

## 10.1 Primary Deliverable

The standard bilingual report remains the first deliverable:

```text
<Review ID>_AI_Dispute_Review_EN.pdf
<Review ID>_AI_Dispute_Review_ZH.pdf
```

For Supreme Court matters, the report title inside the PDF must be the litigation-assessment title.

Do not change existing required write-back fields:

- `Report EN JSON`
- `Report EN URL`
- `Report ZH JSON`
- `Report ZH URL`

## 10.2 Secondary Working Documents

Add Admin-only eligibility and generation controls for:

```text
Form 2 Working Draft
Application Response Working Draft
Injunction Response Checklist
Evidence Matrix
Deadline and Procedure Checklist
```

V1 of this extension must at minimum implement:

1. litigation-assessment report;
2. evidence-gap checklist in the report;
3. deadline/procedure review;
4. multi-defendant conflict flag;
5. injunction risk flag;
6. Form 2 eligibility status.

Generating a full Form 2 may be implemented only if it can be done safely within the current architecture and after the eligibility conditions below are met.

---

# 11. Form 2 Working Draft Safety Gate

Do not generate a filing-ready Form 2 automatically on public submission.

An Admin-only action may generate a **working draft** only when all of the following are confirmed:

- complete Notice of Civil Claim uploaded;
- all pages and schedules present;
- court file number confirmed;
- registry confirmed;
- exact plaintiff and defendant names confirmed;
- client role is Defendant;
- service date and location confirmed;
- professional review completed;
- material admissions/denials reviewed;
- conflict review completed or flagged;
- user has requested response preparation.

Every generated draft must display prominently:

```text
WORKING DRAFT — NOT FOR FILING
This document must be reviewed and finalized by British Columbia legal counsel before filing or service.
```

The generator must:

- respond paragraph by paragraph;
- support `Admitted`, `Denied`, and `Outside Knowledge`;
- include defendant facts;
- include legal basis;
- include relief requested;
- identify unresolved placeholders;
- never invent facts;
- never silently choose admissions.

If the safety gate is not satisfied, show:

```text
Form 2 is not yet eligible for generation.
```

Then list the missing requirements.

---

# 12. Admin Workspace Changes

Extend the current Admin Dispute Reviews workspace without creating a separate admin application.

Add Supreme Court-specific display blocks:

- Court and registry;
- court file number;
- proceeding type;
- client litigation role;
- service and deadline status;
- injunction flag;
- multiple-defendant flag;
- lawyer-retained status;
- insurer-notified status;
- expert-evidence status;
- litigation-hold status;
- Form 2 eligibility.

Add filters:

- Dispute Type = Supreme Court Litigation
- Urgent court deadline
- Injunction requested
- Multiple defendants
- Insurer not notified
- Expert evidence missing
- Form 2 eligible / not eligible

Add Admin actions, subject to existing permission controls:

- Generate/update litigation-assessment report;
- add professional notes;
- add professional final recommendation;
- open evidence folder;
- mark conflict review completed;
- mark insurer notified;
- mark legal counsel retained;
- assess Form 2 eligibility;
- generate Form 2 working draft if eligible.

Do not expose internal legal notes or admin credentials to the public frontend.

---

# 13. Sample Case / End-to-End Verification

Use the uploaded anonymized or test-ready Supreme Court neighbouring-construction matter as the first end-to-end test.

Do not expose personal information publicly.

Create a new test Review ID using the production format:

```text
ADR-YYYYMMDD-HHMMSS
```

Suggested test attributes:

```text
Dispute Type: Supreme Court Litigation
Tribunal / Authority: Supreme Court of British Columbia
Client Role: Defendant
Proceeding Type: Notice of Civil Claim
Multiple Defendants: Yes
Number of Defendants: 5
Injunction Requested: Yes
Expert Evidence: Engineering, Survey, Appraisal
Recommended Next Step: Prepare Litigation Assessment
```

Verify that the system can produce:

- English Preliminary Litigation Assessment Report;
- corresponding Chinese report;
- evidence inventory;
- missing-evidence analysis;
- service/deadline review;
- multi-defendant conflict flag;
- injunction risk flag;
- Form 2 eligibility result;
- real downloadable PDFs;
- Drive URLs written back to the same review row.

Mark the record clearly as test data if it is not a real client matter.

---

# 14. Technical Implementation Expectations

## 14.1 Frontend

- Preserve existing design language.
- Preserve mobile responsiveness.
- Preserve current validation behavior.
- Render dynamic questions from authoritative configuration where the current system supports it.
- Avoid duplicating question definitions.
- Preserve form state during language switching.
- Preserve upload state during navigation.
- Prevent duplicate submissions.
- Display clear error messages.
- Do not expose raw stack traces or Apps Script errors.

## 14.2 Backend

- Use existing action names and router pattern where possible.
- Extend existing payload validation.
- Store Supreme Court dynamic answers consistently.
- Continue linking every file to Review ID.
- Continue preserving original filename.
- Extend AI-analysis logic without breaking existing branches.
- Extend report generation using conditional templates.
- Continue saving PDFs in:
  - `Dispute Reports/<Review ID>/`
- Continue saving evidence in:
  - `Dispute Files/<Review ID>/`

## 14.3 Data Storage

Prefer existing fields whenever semantically correct.

Dynamic Supreme Court answers may continue to be stored in the existing structured answer mechanism, such as `Follow-up Answers` and `AI Analysis JSON`, unless the live implementation already has a safer normalized method.

Do not append many new columns to `Dispute_Reviews` merely for convenience.

Any proposed schema migration must be:

- explicitly justified;
- minimal;
- backward compatible;
- documented;
- verified against production;
- applied only after backup.

---

# 15. Testing Requirements

## 15.1 Regression Tests

Verify all existing branches:

- RTB
- CRT
- Strata
- Small Claims
- Other

For each, confirm:

- intake loads;
- dynamic fields work;
- submission succeeds;
- files upload;
- Admin opens;
- AI draft opens;
- report generation works;
- bilingual switching works.

## 15.2 Supreme Court Tests

Test at minimum:

### Scenario A — Complete Defence Intake

- Notice of Civil Claim uploaded;
- five defendants;
- service date known;
- injunction requested;
- expert materials uploaded;
- insurer notified;
- professional review completed.

Expected:

- litigation report generated;
- urgent injunction flag;
- conflict-review flag;
- Form 2 eligible after Admin confirmation.

### Scenario B — Missing Pleading

Expected:

- insufficient-materials language;
- no merits conclusion;
- Form 2 not eligible.

### Scenario C — Deadline Passed

Expected:

- urgent deadline flag;
- prominent Admin and report warning;
- no definitive legal conclusion about extension.

### Scenario D — Multiple Defendants / Possible Conflict

Expected:

- conflict-review flag;
- recommendation for independent legal conflict assessment;
- no statement that one lawyer can definitely act.

### Scenario E — No Insurer Notice

Expected:

- urgent insurance-notice flag;
- recommended next step to notify insurer promptly.

### Scenario F — Language Switching

Expected:

- no lost fields;
- no lost upload;
- same Review ID;
- Chinese labels;
- English remains report source of truth.

### Scenario G — Mobile

Test the full ten-step workflow on narrow viewport.

---

# 16. Acceptance Criteria

The extension is complete only when all criteria below are satisfied.

## Product

- Supreme Court Litigation appears as a live dispute type.
- The existing ten-step intake dynamically supports Supreme Court cases.
- Existing branches remain intact.
- UI remains bilingual and responsive.

## Data

- No new parallel master tables.
- Existing Review ID flow remains intact.
- Files remain linked to the same Review ID.
- Reference data is updated without header corruption.

## AI Review

- Supreme Court evidence and procedure checks run in the required order.
- Missing decisive documents stop merits assessment.
- Deadline, service, injunction, conflict, insurer, expert, and preservation flags work.
- No fabricated facts or win percentages.

## Reports

- English litigation-assessment PDF generates.
- Chinese corresponding PDF generates.
- PDF download returns an actual PDF.
- Both URLs write back to the correct row.
- Existing RTB report generation still works.

## Admin

- Supreme Court filters and case details are visible.
- Professional notes and recommendation work.
- Form 2 eligibility is visible.
- Working draft is gated and marked not for filing.

## Deployment

- Changes committed to Git.
- Pushed to `main` only after verification.
- Netlify production deployment succeeds.
- Apps Script uses the existing production deployment.
- No duplicate Apps Script Web App.
- Live API is verified directly.
- Production intake is verified.
- Admin is verified.
- Drive report files are verified.

---

# 17. Deployment Safety

Before deployment:

1. Record current Git commit.
2. Record current Netlify production deployment.
3. Record current Apps Script deployment ID and version.
4. Back up or export the authoritative spreadsheet.
5. Confirm no uncommitted unrelated work.
6. Confirm production and local code bases match.

During deployment:

- reuse the existing Apps Script deployment;
- do not create a duplicate Web App;
- do not overwrite live data;
- do not rename routes;
- do not remove existing reference rows.

After deployment:

- verify live frontend;
- verify Apps Script API;
- verify one RTB regression record;
- verify one Supreme Court test record;
- verify Admin;
- verify EN and ZH PDF downloads;
- verify Drive folder placement;
- verify spreadsheet write-back;
- verify mobile.

---

# 18. Required Completion Report

After implementation, create a new Markdown file in the same Google Drive project folder:

```text
AI Dispute Review - Supreme Court Extension Technical Record V1.1.md
```

The technical record is mandatory and must include all of the following.

## 18.1 Executive Status

- Completed / partially completed / blocked
- Production status
- Date completed
- Implementer
- Repository and branch

## 18.2 Baseline Before Work

- starting Git commit;
- starting Apps Script version and deployment ID;
- starting Netlify deployment;
- live spreadsheet schema inspected;
- backups created.

## 18.3 Files Changed

List every changed file with a concise explanation.

Example:

```text
src/pages/DisputeReview.jsx
- Added Supreme Court branch rendering.
- Preserved existing ten-step structure.
```

## 18.4 Spreadsheet Changes

For each modified reference table:

- exact sheet;
- exact rows or keys added;
- values added;
- confirmation that no headers changed;
- confirmation that existing values remain.

## 18.5 Frontend Implementation

Document:

- dispute-type branch;
- fields;
- dynamic logic;
- validation;
- bilingual behavior;
- mobile behavior.

## 18.6 Backend Implementation

Document:

- Apps Script actions changed;
- payload changes;
- AI-analysis changes;
- file-classification changes;
- report-generation changes;
- Form 2 eligibility logic.

## 18.7 Report Changes

Document:

- dynamic title;
- conditional Supreme Court subsections;
- English/Chinese source-of-truth workflow;
- generated filenames;
- Drive folder and URLs.

## 18.8 Admin Changes

Document:

- filters;
- fields;
- flags;
- actions;
- Form 2 eligibility display.

## 18.9 Safety Controls

Confirm:

- no parallel master table;
- no schema provisioning;
- no fabricated deadline;
- no auto-generated filing-ready Form 2;
- no public exposure of credentials;
- no mixed legal/property data.

## 18.10 Tests Performed

Provide a test matrix with:

- test name;
- input;
- expected result;
- actual result;
- pass/fail;
- evidence URL or screenshot path.

Include all regression and Supreme Court scenarios.

## 18.11 Production Verification

Provide:

- final Git commit;
- Netlify production deployment ID;
- Apps Script deployed version;
- existing deployment ID;
- live route tested;
- live API tested;
- Admin tested;
- test Review ID;
- report file URLs.

## 18.12 Known Limitations

List every deferred item honestly.

Do not state “fully complete” if Form 2 generation, OCR, expert parsing, or any other requested function is only partially implemented.

## 18.13 Rollback Instructions

Provide exact rollback steps for:

- Git;
- Netlify;
- Apps Script;
- spreadsheet reference rows;
- test records.

## 18.14 Recommended Next Phase

Recommend only evidence-based next work, such as:

- Form 2 drafting engine;
- Petition response;
- application-response package;
- evidence matrix;
- lawyer-review workflow;
- anonymized sample library.

---

# 19. Final Claude Code Response Required

At the end of the work session, provide a concise but complete final response containing:

1. completion status;
2. Git commit;
3. branch;
4. push status;
5. Netlify production status and deployment ID;
6. Apps Script version and deployment ID;
7. spreadsheet changes;
8. test Review ID;
9. English report URL;
10. Chinese report URL;
11. technical-record Markdown URL;
12. known limitations;
13. any manual action still required.

Do not report success based only on local builds.

Production and Drive outputs must be verified directly.

---

# 20. Scope Boundary

This extension is an **AI-assisted preliminary review and case-preparation workflow**.

It must not represent itself as:

- a lawyer;
- a law firm;
- legal advice;
- guaranteed court representation;
- a guaranteed deadline calculator;
- a guaranteed outcome predictor.

The system may:

- organize facts;
- identify missing documents;
- review procedural readiness;
- flag deadlines requiring verification;
- prepare structured assessments;
- create professional-review working drafts.

The system must preserve professional-review controls at every legally consequential stage.
