// ============================================================
//  Vanisland AI Marketing Studio — Apps Script Backend v0.3
//  Spreadsheet ID : 1pRjwVN05ysN0u-c2FZb9xE9sIy7k6iHF09DIrw39Jw4
//  Drive Folder ID: 1NeilrEpNtuwNkru9xNTWDmZ_LL3jIqWD
// ============================================================

var SPREADSHEET_ID  = "1pRjwVN05ysN0u-c2FZb9xE9sIy7k6iHF09DIrw39Jw4";
var DRIVE_FOLDER_ID = "1NeilrEpNtuwNkru9xNTWDmZ_LL3jIqWD";
var APPLICANT_SENSITIVE_ROOT_FOLDER_ID = "1rP1Z05zTkOh8Rp9NMdXOrWEh8t7Qi2nA";
var APPLICANT_SENSITIVE_ROOT_FOLDER_NAME = "Applicant Sensitive Data";
// Applicant Sensitive Data must NOT live under DRIVE_FOLDER_ID: that folder
// carries a direct (non-inherited) "Anyone with the link" grant for public
// listing-photo browsing, and Drive permission inheritance cannot be severed
// for a descendant — DriveApp.setSharing(PRIVATE) is rejected with
// "Access denied: DriveApp.", and the inherited grant cannot be deleted via
// the Drive API on the child (404 Permission not found) even after disabling
// inheritance. Parented one level up instead, under the studio's own root
// (which has no public grant anywhere in its ancestry), private sharing
// works normally. The root is resolved only by the canonical folder ID above;
// the backend must never search by name or create a replacement root.
var DAILY_MARKET_BRIEF_SPREADSHEET_ID = "1kmV7FdBX6S06lGIZy3HveryolVbeMsC0pDXrWn4BcC8";
var PROPERTY_STRATEGY_SPREADSHEET_ID = "1F3rPmEMsOoTFWYo3CPD76BS4RuRbSPTCB47g5YTHopE";
var PROPERTY_STRATEGY_REPORTS_FOLDER_ID = "1J4p5SdWLGcSVzbZnAhla3PRR8fJgJUll";
var RENTAL_INTELLIGENCE_SPREADSHEET_ID = "1hst3mcCLeCbMmRBnH3OkKEPOEWbSVvONsRxMUiPKg5E";
var LISTINGS_SHEET  = "01 Listings";
var CONTACTS_SHEET  = "Contacts";
var INTAKE_SHEET    = "07 Intake Records";
var SYSTEM_SETTINGS_SHEET = "08 System Settings";
var DAILY_MARKET_BRIEF_SHEET = "01 Daily Market Brief";
var RETIREMENT_CONDO_BRIEF_SHEET = "04 Retirement Condo Brief";
var DAILY_MARKET_BRIEF_CONFIG_SHEET = "02 Config";
var DAILY_MARKET_BRIEF_SYNC_LOG_SHEET = "03 Sync Log";
var WEBSITE_REPORTS_SHEET = "Website Reports";
var PROPERTY_STRATEGY_ASSESSMENTS_SHEET = "Strategy_Assessments";
var PROPERTY_STRATEGY_FILES_SHEET = "Assessment_Files";
var COMMUNITY_KNOWLEDGE_BASE_SHEET = "Community_Knowledge_Base";
var COMMUNITY_TAGS_SHEET = "Community_Tags";
var COMMUNITY_SCORING_SHEET = "Community_Scoring";
var PROPERTY_FIT_MATRIX_SHEET = "Property_Fit_Matrix";
var AI_DECISION_HINTS_SHEET = "AI_Decision_Hints";
var DAILY_MARKET_BRIEF_SYNC_HANDLER = "syncDailyMarketBriefFromLatestReport";
var ADMIN_NOTIFICATION_EMAIL = "support@vanislandproperty.ca";
var OUTGOING_EMAIL_ADDRESS = "support@vanislandproperty.ca";
var OUTGOING_EMAIL_NAME = "Vanisland Property Management";

// All automated mail must use the approved Gmail "Send mail as" alias. This
// deliberately fails instead of falling back to the script owner's personal
// mailbox, so applicant communications never leave with the wrong sender.
function sendCompanyEmail_(to, subject, body, extraOptions) {
  var aliases = GmailApp.getAliases();
  if (aliases.indexOf(OUTGOING_EMAIL_ADDRESS) === -1) {
    throw new Error(
      "Outgoing email is not configured. Add " + OUTGOING_EMAIL_ADDRESS +
      " as a verified Gmail 'Send mail as' alias for the Apps Script execution account."
    );
  }
  var options = Object.assign({}, extraOptions || {}, {
    from: OUTGOING_EMAIL_ADDRESS,
    replyTo: OUTGOING_EMAIL_ADDRESS,
    name: OUTGOING_EMAIL_NAME
  });
  GmailApp.sendEmail(to, subject, body, options);
}

var INTAKE_HEADERS = [
  // System
  "Record ID",                       // A
  "Listing ID",                      // B
  "Submitted At",                    // C
  // Applicant info
  "Applicant Name",                  // D
  "Email",                           // E
  "Phone",                           // F
  "Date of Birth",                   // G
  "Current Address",                 // H
  "WeChat",                          // I
  // Employment / Income
  "Employment Status",               // J
  "Employer",                        // K
  "Monthly Income",                  // L
  // Reference & Credit
  "Landlord Reference",              // M
  "Credit History",                  // N
  // Move-in / Occupancy
  "Move-in Date",                    // O
  "Lease Term Requested",            // P
  "Occupants",                       // Q  (total occupants)
  "Adults",                          // R
  "Minors",                          // S
  "Occupant Names Ages",             // T
  // Joint applicant
  "Has Joint Applicant",             // U
  "Joint Name",                      // V
  "Joint Phone",                     // W
  "Joint Email",                     // X
  "Joint DOB",                       // Y
  "Joint Address",                   // Z
  "Joint Employment",                // AA
  "Joint Income",                    // AB
  "Joint Employer Contact",          // AC
  "Joint Landlord Reference",        // AD
  "Joint Credit Info",               // AE
  "Joint Proof of Income",           // AF
  // Lease / Deposit
  "Deposit Funds Available",         // AF
  "Deposit Agreement",               // AG
  // Pets
  "Has Pets",                        // AH
  "Pet Deposit Funds",               // AI
  "Pet Details",                     // AJ
  // Tenancy history
  "Eviction History",                // AK
  // Smoking
  "Smokes Vapes Cannabis",           // AL
  "No Smoking Agreement",            // AM
  // Supporting documents
  "Proof of Income",                 // AN
  // Tenant insurance
  "Has Tenant Insurance",            // AO
  "Tenant Insurance Agreement",      // AP
  "Proof Insurance Before Move-in",  // AQ
  // Additional info
  "Reason for Moving",               // AR
  "Parking Request",                 // AS
  "Additional Notes",                // AT
  // Admin (managed by backend only)
  "PDF URL",                         // AU
  "Application Download Token",
  "Application Download Expires At",
  "Review Status",                   // AV
  "Internal Notes",                  // AW
  "Updated At",                      // AX
  "Shortlist Status",
  "Document Request Sent",
  "Document Request Sent At",
  "Upload Token",
  "Upload Token Expires At",
  "Upload Link",
  "Support Document Folder URL",
  "Document Upload Status",
  "Uploaded File Count",
  "Last Upload At",
  "Screening Report Status",
  "Screening Report Generated At",
  "Screening Report URL",
  "Screening Report Markdown",
  "Data Retention Status",
  "Retention Expiry Date",
  "Retention Action",
  "Retention Notes",
  "Sensitive Files Deleted At",
  "Archived Tenant File URL",
  "Rented Notification Status",
  "Rented Notification Sent At",
  "Rented Notification Failure",
  "Rented Notification Sent",
];

var CONTACT_HEADERS = [
  "Name",
  "Email",
  "Phone",
  "WeChat ID",
  "City",
  "Service Interest",
  "Message",
  "Submitted At",
  "Approval Status",
  "Approved Module",
  "Access Type",
  "Payment Status",
  "Access Code",
  "Approved At",
  "Access Expires At",
  "Approval Email Sent At",
  "Admin Notes",
];

// ── Column reference — actual "01 Listings" header row ────────────────────────
//
//  A  0   Listing ID
//  B  1   Created Date
//  C  2   Owner Name
//  D  3   Owner Email
//  E  4   Property Address
//  F  5   City
//  G  6   Province
//  H  7   Bedrooms
//  I  8   Bathrooms
//  J  9   Rent
//  K  10  Available Date
//  L  11  Lease Term
//  M  12  Utilities
//  N  13  Pet Policy
//  O  14  Parking
//  P  15  Laundry
//  Q  16  Smoking Policy
//  R  17  Key Features
//  S  18  Target Audience
//  T  19  Language
//  U  20  Platforms          (comma-string for manual rows; JSON array for app rows)
//  V  21  Status
//  W  22  Drive Folder Link  ← EXISTING column — source of truth for listing photos
//  X  23  Outputs            JSON object  (app-managed)
//  Y  24  Review Status      JSON object  (app-managed)
//  Z  25  Compliance Flag    JSON object  (app-managed)
//  AA 26  Media Checklist    JSON array   (app-managed)
//  AB 27  Drive Files        JSON array   (app-managed, legacy upload refs)
//
// All read/write uses header-name lookups (getHeaderMap_) so column order
// changes in the sheet will not break the mapping.

var LISTING_HEADERS = [
  "Listing ID",        // A  0
  "Created Date",      // B  1
  "Owner Name",        // C  2
  "Owner Email",       // D  3
  "Property Address",  // E  4
  "City",              // F  5
  "Province",          // G  6
  "Bedrooms",          // H  7
  "Bathrooms",         // I  8
  "Rent",              // J  9
  "Available Date",    // K 10
  "Lease Term",        // L 11
  "Utilities",         // M 12
  "Pet Policy",        // N 13
  "Parking",           // O 14
  "Laundry",           // P 15
  "Smoking Policy",    // Q 16
  "Key Features",      // R 17
  "Target Audience",   // S 18
  "Language",          // T 19
  "Platforms",         // U 20
  "Workflow Status",   // V 21  — actual header name in the sheet
  "Drive Folder Link", // W 22  — existing column, source of truth for photos
  "Final Package Link", // X 23  URL to admin marketing package
  "Published Link",     // Y 24  URL to public tenant-facing listing
  "Listing Status",     // Z 25  tenant-facing public listing status
  "Open House Date / Time", // AA 26
  "Open House Viewing Instructions", // AB 27
  "Open House Parking Notes", // AC 28
  "Outputs",           // Z 25  JSON (generated copy — app-managed)
  "Media Checklist",      // AA 26 JSON
  "Drive Files",          // AB 27 JSON
  "Enhanced Folder ID",   // AC 28 — 02_AI_Enhanced_Photos subfolder Drive ID
  "videoUrl",             // AD 29 — generated MP4 video URL (Google Drive link)
  "publicVideoUrl",       //        Cloudinary CDN URL for playback (set by uploadVideoToCloudinary_)
  "Cover Image File ID",  //        fileId of the selected/generated cover image
  "Created By Email",
  "Created By Access Code",
  "Created By Role",
];

// ── Router ───────────────────────────────────────────────────────────────────

function rentalDoGet_(e) {
  try {
    var action = (e.parameter && e.parameter.action) || "";
    if (action === "ping")               return ok({ status: "connected" });
    var publicGetActions = ["getListings", "getListingById", "getListingFolder", "getListingSubfolder", "getPublicListingCovers", "getDailyMarketBrief", "getRetirementBrief", "getWebsiteReport", "getApplicationPdfDownloadData", "validateUploadToken"];
    var isPublicGet = publicGetActions.indexOf(action) >= 0;
    var auth = resolveAccessContext_(e.parameter || {}, "rental", { allowAdmin: true, allowNoAccess: isPublicGet });
    if (action === "getListings")         return ok(getListings_(auth));
    if (action === "getListingById")      return ok(getListingById_(e.parameter.listingId, auth));
    if (action === "getListingFolder")    return ok(getListingFolderFiles_(e.parameter.folderId, e.parameter.listingId, auth));
    if (action === "getListingSubfolder") return ok(getListingSubfolderFiles_(e.parameter.folderId, e.parameter.subfolderName, e.parameter.listingId, auth));
    if (action === "getPublicListingCovers") return ok(getPublicListingCoverBundle_());
    if (action === "getDailyMarketBrief") return ok(getDailyMarketBrief_());
    if (action === "getRetirementBrief") return ok(getRetirementBrief_(e && e.parameter ? e.parameter.date : ""));
    if (action === "getWebsiteReport") return ok(getWebsiteReport_(e.parameter.reportId));
    // Writes to the brief sheet, so it is admin-only (the hourly trigger does the routine sync).
    if (action === "syncDailyMarketBrief") { assertAdmin_(auth); return ok(syncDailyMarketBriefFromLatestReport_()); }
    if (action === "getApplicationById")  return ok(getApplicationById_(e.parameter.applicationId, auth));
    if (action === "getApplicationPdfDownloadData") return ok(getApplicationPdfDownloadData_(e.parameter.recordId, e.parameter.token));
    if (action === "validateUploadToken") return ok(validateUploadToken_(e.parameter.listingId, e.parameter.recordId, e.parameter.token));
    return err("Unknown GET action: " + action);
  } catch (ex) {
    return err(ex.message);
  }
}

function rentalDoPost_(e) {
  try {
    var body   = JSON.parse(e.postData.contents);
    var action = body.action || "";
    if (["uploadSupportingDocument", "notifySupportingDocumentsUploaded", "uploadPublicSupportingDocument", "notifyPublicSupportingDocumentsUploaded", "uploadDisputeFile", "uploadPropertyStrategyFile"].indexOf(action) >= 0) {
      assertPublicUploadBridge_(body);
    }
    // Retired single-password admin endpoints: tell stale tabs to reload.
    if (action === "validateAdminAccessCode" || action === "updateAdminAccessCode") {
      return err("Admin sign-in now requires two-step verification. Please reload the page.");
    }
    // Actions that do not require any session (login/public endpoints)
    var noAuthActions = ["saveContact", "savePropertyStrategyAssessment", "getRentalIntelligenceCommunities", "getRentalIntelligenceKnowledge", "saveRentalApplication", "getRentalApplicationResume", "updateRentalApplication", "getListings", "getListingById", "getListingFolder", "getListingSubfolder", "getPublicListingCovers", "getApplicationPdfDownloadData", "validateUploadToken", "uploadSupportingDocument", "notifySupportingDocumentsUploaded", "uploadPublicSupportingDocument", "notifyPublicSupportingDocumentsUploaded", "startDisputeReview", "uploadDisputeFile", "deleteDisputeFile", "submitDisputeReview", "downloadDisputeReportPdf", "startPropertyStrategyAssessment", "uploadPropertyStrategyFile", "deletePropertyStrategyFile", "getPropertyStrategyFiles", "downloadPropertyStrategyReportPdf", "recoverPropertyStrategyReport", "recoverDisputeReport"];
    var isNoAuth = noAuthActions.indexOf(action) >= 0;
    var auth = resolveAccessContext_(body || {}, "rental", {
      allowAdmin: true,
      allowNoAccess: isNoAuth,
    });
    if (action === "getListings")       return ok(getListings_(auth));        // POST avoids GET cache
    if (action === "getListingById")    return ok(getListingById_(body.listingId, auth));
    if (action === "getListingFolder")  return ok(getListingFolderFiles_(body.folderId, body.listingId, auth));
    if (action === "getListingSubfolder") return ok(getListingSubfolderFiles_(body.folderId, body.subfolderName, body.listingId, auth));
    if (action === "getPublicListingCovers") return ok(getPublicListingCoverBundle_());
    if (action === "getCollagePhotoData") return ok(getCollagePhotoData_(body.listingId, body.fileIds, auth));
    if (action === "generateListingId") return ok({ listingId: generateListingId_() });
    if (action === "saveListing")       return ok(saveListing_(body.data, auth));
    if (action === "saveContact")       return ok(saveContact_(body.data));
    if (action === "savePropertyStrategyAssessment") return ok(savePropertyStrategyAssessment_(body.data, body.origin));
    if (action === "getRentalIntelligenceCommunities") return ok(getRentalIntelligenceCommunities_(body.data || body));
    if (action === "getRentalIntelligenceKnowledge") return ok(getRentalIntelligenceKnowledge_(body.data || body));
    if (action === "getPropertyStrategyReports") return ok(getPropertyStrategyReports_(auth));
    if (action === "getPropertyStrategyReport") return ok(getPropertyStrategyReport_(body.assessmentId, auth));
    if (action === "regeneratePropertyStrategyReport") return ok(regeneratePropertyStrategyReport_(body.assessmentId, auth));
    // ── AI Property Strategy Assessment — file uploads (see PropertyStrategyFiles.gs) ──
    if (action === "startPropertyStrategyAssessment")  return ok(startPropertyStrategyAssessment_(body.data || body));
    if (action === "uploadPropertyStrategyFile")       return ok(uploadPropertyStrategyFile_(body.data || body));
    if (action === "deletePropertyStrategyFile")       return ok(deletePropertyStrategyFile_(body.data || body));
    if (action === "getPropertyStrategyFiles")         return ok(getPropertyStrategyFiles_(body.data || body));
    if (action === "downloadPropertyStrategyReportPdf") return ok(downloadPropertyStrategyReportPdf_(body.data || body, auth));
    if (action === "recoverPropertyStrategyReport")    return ok(recoverPropertyStrategyReport_(body.data || body));
    if (action === "verifyPropertyStrategyFileStorage") { assertAdmin_(auth); return ok(verifyPropertyStrategyFileStorage()); }
    if (action === "setupPropertyStrategyFileStorage") { assertAdmin_(auth); return ok(setupPropertyStrategyFileStorage()); }
    // ── AI Dispute Review (see DisputeReview.gs) ──
    if (action === "startDisputeReview")  return ok(startDisputeReview_(body.data || body));
    if (action === "uploadDisputeFile")   return ok(uploadDisputeFile_(body.data || body));
    if (action === "deleteDisputeFile")   return ok(deleteDisputeFile_(body.data || body));
    if (action === "submitDisputeReview") return ok(submitDisputeReview_(body.data, body.origin));
    if (action === "getDisputeReviews")   return ok(getDisputeReviews_(auth));
    if (action === "getDisputeReview")    return ok(getDisputeReview_(body.reviewId, auth));
    if (action === "updateDisputeProfessionalReview") return ok(updateDisputeProfessionalReview_(body.data, auth));
    if (action === "generateDisputeReport") return ok(generateDisputeReport_(body.reviewId, body.data, auth));
    if (action === "downloadDisputeReportPdf") return ok(downloadDisputeReportPdf_(body.data || body, auth));
    if (action === "recoverDisputeReport") return ok(recoverDisputeReport_(body.data || body));
    if (action === "generateDisputeAiAnalysis") return ok(generateDisputeAiAnalysis_(body.reviewId, auth, { dryRun: body.dryRun }));
    if (action === "getDisputeAiAnalysis") return ok(getDisputeAiAnalysis_(body.reviewId, auth));
    if (action === "generateDisputeWorkingDraft") return ok(generateDisputeWorkingDraft_(body.reviewId, auth, { dryRun: body.dryRun, language: body.language, draftType: body.draftType }));
    if (action === "getDisputeEvidenceMatrix") return ok(getDisputeEvidenceMatrix_(body.reviewId, auth));
    if (action === "saveDisputeEvidenceMatrix") return ok(saveDisputeEvidenceMatrix_(body.reviewId, body.data, auth));
    if (action === "getDisputeDocumentDiscovery") return ok(getDisputeDocumentDiscovery_(body.reviewId, auth));
    if (action === "saveDisputeDocumentDiscovery") return ok(saveDisputeDocumentDiscovery_(body.reviewId, body.data, auth));
    if (action === "getDisputeExaminationDiscovery") return ok(getDisputeExaminationDiscovery_(body.reviewId, auth));
    if (action === "saveDisputeExaminationDiscovery") return ok(saveDisputeExaminationDiscovery_(body.reviewId, body.data, auth));
    if (action === "getDisputeApplications") return ok(getDisputeApplications_(body.reviewId, auth));
    if (action === "saveDisputeApplications") return ok(saveDisputeApplications_(body.reviewId, body.data, auth));
    if (action === "getDisputeSettlement") return ok(getDisputeSettlement_(body.reviewId, auth));
    if (action === "saveDisputeSettlement") return ok(saveDisputeSettlement_(body.reviewId, body.data, auth));
    if (action === "getDisputeLateStageGuidance") return ok(getDisputeLateStageGuidance_(body.reviewId, auth));
    if (action === "saveDisputeLateStageGuidance") return ok(saveDisputeLateStageGuidance_(body.reviewId, body.data, auth));
    if (action === "verifyDisputeSchema") { assertAdmin_(auth); return ok(verifyDisputeSchema()); }
    if (action === "generateFormTwoDraft") return ok(generateFormTwoDraft_(body.data || body, auth));
    // Petition / Judicial Review — Respondent workflow (SC_PETITION_JR_RESPONDENT_V1).
    // Entirely separate action set and envelope siblings from the Civil
    // Claim Defendant actions above — see DisputePetitionRelief.gs /
    // DisputePetitionEvidence.gs / DisputePetitionApplications.gs /
    // DisputePetitionGuidance.gs / DisputePetitionDrafts.gs.
    if (action === "getDisputePetitionRelief") return ok(getDisputePetitionRelief_(body.reviewId, auth));
    if (action === "saveDisputePetitionRelief") return ok(saveDisputePetitionRelief_(body.reviewId, body.data, auth));
    if (action === "getDisputePetitionEvidence") return ok(getDisputePetitionEvidence_(body.reviewId, auth));
    if (action === "saveDisputePetitionEvidence") return ok(saveDisputePetitionEvidence_(body.reviewId, body.data, auth));
    if (action === "getDisputePetitionApplications") return ok(getDisputePetitionApplications_(body.reviewId, auth));
    if (action === "saveDisputePetitionApplications") return ok(saveDisputePetitionApplications_(body.reviewId, body.data, auth));
    if (action === "getDisputePetitionGuidance") return ok(getDisputePetitionGuidance_(body.reviewId, auth));
    if (action === "saveDisputePetitionGuidance") return ok(saveDisputePetitionGuidance_(body.reviewId, body.data, auth));
    if (action === "generateForm67Draft") return ok(generateForm67Draft_(body.data || body, auth));
    if (action === "generatePetitionAffidavitDraft") return ok(generatePetitionAffidavitDraft_(body.data || body, auth));
    if (action === "generatePetitionHearingBinderIndex") return ok(generatePetitionHearingBinderIndex_(body.data || body, auth));
    if (action === "uploadFile")        return ok(uploadFile_(body, auth));
    if (action === "uploadToSubfolder") return ok(uploadToSubfolder_(body, auth));
    if (action === "saveApplicantReportPdf") return ok(saveApplicantReportPdf_(body, auth));
    if (action === "emailApplicantReportToOwner") return ok(emailApplicantReportToOwner_(body, auth));
    if (action === "updateVideoUrl")    return ok(updateVideoUrl_(body.listingId, body.videoUrl, auth));
    if (action === "syncVideoUrl")      return ok(syncVideoUrl_(body.listingId, auth));
    if (action === "syncAllVideoUrls")       return ok(syncAllVideoUrls_());
    if (action === "uploadVideoToCloudinary") return ok(uploadVideoToCloudinary_(body.driveFileId, body.listingId));
    if (action === "migrateExistingVideos")  return ok(migrateExistingVideos_());
    if (action === "saveRentalApplication")  return ok(saveRentalApplication_(body.data));
    if (action === "getRentalApplicationResume") return ok(getRentalApplicationResume_(body.listingId, body.recordId, body.token));
    if (action === "updateRentalApplication") return ok(updateRentalApplication_(body.listingId, body.recordId, body.token, body.data || body));
    if (action === "getApplicationsByListing") return ok(getApplicationsByListing_(body.listingId, auth));
    if (action === "getAllApplications")     return ok(getAllApplications_(auth));
    if (action === "getApplicationPdfDownloadData") return ok(getApplicationPdfDownloadData_(body.recordId, body.token));
    if (action === "updateApplicationStatus") return ok(updateApplicationStatus_(body.applicationId, body.reviewStatus, auth));
    if (action === "updateApplicationNotes")  return ok(updateApplicationNotes_(body.applicationId, body.notes, auth));
    if (action === "resolveApplicantEmailByRecordId") return ok(resolveApplicantEmailByRecordIdForAuth_(body.recordId, auth));
    if (action === "requestSupportingDocuments") return ok(requestSupportingDocuments_(body.recordId, body.origin || "", auth));
    if (action === "resendSupportingDocumentsEmail") return ok(resendSupportingDocumentsEmail_(body.recordId, auth));
    if (action === "generateDraftScreeningReport") return ok(generateDraftScreeningReport_(body.recordId, auth));
    if (action === "generateFullApplicantAuditReport") return ok(generateFullApplicantAuditReport_(body.recordId, auth, body.language));
    if (action === "updateApplicationRetentionStatus") return ok(updateApplicationRetentionStatus_(body.recordId, body.retentionStatus, body.notes, auth));
    if (action === "cleanupExpiredApplicationsPreview") return ok(cleanupExpiredApplicationsPreview_(auth));
    if (action === "deleteExpiredApplicantSensitiveFiles") return ok(deleteExpiredApplicantSensitiveFiles_(body.recordId, auth));
    if (action === "validateUploadToken") return ok(validateUploadToken_(body.listingId, body.recordId, body.token));
    if (action === "uploadSupportingDocument") return ok(uploadSupportingDocument_(body));
    if (action === "notifySupportingDocumentsUploaded") return ok(notifySupportingDocumentsUploaded_(body));
    if (action === "uploadPublicSupportingDocument") return ok(uploadPublicSupportingDocument_(body));
    if (action === "notifyPublicSupportingDocumentsUploaded") return ok(notifyPublicSupportingDocumentsUploaded_(body));
    if (action === "updateDocumentUploadStatus") return ok(updateDocumentUploadStatus_(body.recordId));
    if (action === "getAdminSettings")        return ok(getAdminSettings_(auth));
    return err("Unknown POST action: " + action);
  } catch (ex) {
    return err(ex.message);
  }
}

function assertPublicUploadBridge_(body) {
  var expected = PropertiesService.getScriptProperties().getProperty("PUBLIC_UPLOAD_BRIDGE_TOKEN");
  var supplied = String(body && body.publicUploadBridgeToken || "");
  if (!expected || !supplied || supplied !== expected) throw new Error("Upload authorization failed.");
}

// Run only through the authenticated Apps Script execution API during deployment.
// This is intentionally not a doPost action and never returns the secret.
function configurePublicUploadBridgeToken_(token) {
  token = String(token || "").trim();
  if (!/^[A-Za-z0-9_-]{32,}$/.test(token)) throw new Error("Invalid bridge token.");
  PropertiesService.getScriptProperties().setProperty("PUBLIC_UPLOAD_BRIDGE_TOKEN", token);
  return { configured: true };
}

// ── Response helpers ──────────────────────────────────────────────────────────

function ok(data) {
  return ContentService
    .createTextOutput(JSON.stringify({ data: data }))
    .setMimeType(ContentService.MimeType.JSON);
}

function err(msg) {
  return ContentService
    .createTextOutput(JSON.stringify({ error: msg }))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── Sheet helpers ─────────────────────────────────────────────────────────────

function getSheet_(name) {
  var ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error(
    "Sheet not found: \"" + name + "\". Please create it manually in the spreadsheet."
  );
  return sheet;
}

function getSheetBySpreadsheetId_(spreadsheetId, name) {
  var ss = SpreadsheetApp.openById(spreadsheetId);
  var sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error(
    "Sheet not found: \"" + name + "\". Please create it manually in the spreadsheet."
  );
  return sheet;
}

function ensureHeaders_(sheet, headers) {
  // Only writes headers when the sheet is completely empty — never overwrites.
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
         .setFontWeight("bold")
         .setBackground("#E8F0FE");
  }
}

// Build a {headerName: columnIndex} map from the sheet's first row.
// Used so all reads/writes are resilient to column order changes.
function getHeaderMap_(sheet) {
  if (sheet.getLastRow() === 0 || sheet.getLastColumn() === 0) return {};
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var map = {};
  for (var i = 0; i < headers.length; i++) {
    var h = String(headers[i]).trim();
    if (h) map[h] = i;
  }
  return map;
}

// Safe cell reader: returns "" when the header doesn't exist in this sheet.
function colVal_(row, headerMap, name) {
  var idx = headerMap[name];
  return (idx !== undefined && idx < row.length) ? (row[idx] || "") : "";
}

// Like colVal_ but tries several candidate header names (spelling variants),
// returning the first non-empty cell. Missing headers yield "" (never throws).
function colValAny_(row, headerMap, names) {
  for (var i = 0; i < names.length; i++) {
    var idx = headerMap[names[i]];
    if (idx !== undefined && idx < row.length) {
      var v = row[idx];
      if (v !== "" && v !== null && v !== undefined) return v;
    }
  }
  return "";
}

function firstHeaderMatch_(headerMap, names) {
  for (var i = 0; i < names.length; i++) {
    if (headerMap[names[i]] !== undefined) return names[i];
  }
  return "";
}

function normalizeCellText_(value) {
  if (value === null || value === undefined) return "";
  if (Object.prototype.toString.call(value) === "[object Date]" && !isNaN(value.getTime())) {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), "yyyy-MM-dd");
  }
  return String(value).trim();
}

function normalizeBriefDateValue_(value) {
  if (Object.prototype.toString.call(value) === "[object Date]" && !isNaN(value.getTime())) {
    return value;
  }

  var text = normalizeCellText_(value);
  if (!text) return null;

  var match = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }

  var parsed = new Date(text);
  if (!isNaN(parsed.getTime())) return parsed;
  return null;
}

function getBriefSheet_() {
  var ss = getBriefSpreadsheet_();
  var sheet = ss.getSheetByName(DAILY_MARKET_BRIEF_SHEET);
  if (!sheet) {
    throw new Error('Sheet not found: "' + DAILY_MARKET_BRIEF_SHEET + '".');
  }
  return sheet;
}

function getBriefSpreadsheet_() {
  return SpreadsheetApp.openById(DAILY_MARKET_BRIEF_SPREADSHEET_ID);
}

function getDailyMarketBrief_() {
  var sheet = getBriefSheet_();
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol === 0) {
    throw new Error("No Daily Market Brief records found.");
  }

  var headerMap = getHeaderMap_(sheet);
  var statusHeader = firstHeaderMatch_(headerMap, ["Status", "Publish Status", "Record Status"]);
  if (!statusHeader) {
    throw new Error('Daily Market Brief sheet is missing a status column. Expected one of: Status, Publish Status, Record Status.');
  }

  var dateHeader = firstHeaderMatch_(headerMap, ["Date", "Published Date", "Publish Date", "Created Date"]);
  if (!dateHeader) {
    throw new Error('Daily Market Brief sheet is missing a date column. Expected one of: Date, Published Date, Publish Date, Created Date.');
  }

  var requiredHeaders = [
    "Title",
    "Policy Summary",
    "BC Rental Summary",
    "BC Sale Summary",
    "Nanaimo Rental Summary",
    "Nanaimo Sale Summary",
    "Landlord Action Notes",
    "Website Summary",
    "WeChat Share Text",
  ];

  for (var i = 0; i < requiredHeaders.length; i++) {
    if (headerMap[requiredHeaders[i]] === undefined) {
      throw new Error('Daily Market Brief sheet is missing required column: "' + requiredHeaders[i] + '".');
    }
  }

  var values = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  var displayValues = sheet.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues();
  var updatedHeader = firstHeaderMatch_(headerMap, ["Updated At", "Last Updated", "Updated"]);
  var latest = null;

  for (var rowIndex = 0; rowIndex < values.length; rowIndex++) {
    var row = values[rowIndex];
    var displayRow = displayValues[rowIndex];
    var statusValue = normalizeCellText_(colVal_(row, headerMap, statusHeader)).toLowerCase();
    if (statusValue !== "published") continue;

    // Read the visible sheet date text to avoid timezone shifts on date-only cells.
    var dateValue = normalizeBriefDateValue_(colVal_(displayRow, headerMap, dateHeader));
    if (!dateValue) continue;

    var updatedValue = updatedHeader ?
      normalizeBriefDateValue_(colVal_(displayRow, headerMap, updatedHeader) || colVal_(row, headerMap, updatedHeader)) :
      null;
    var isNewerDate = !latest || dateValue.getTime() > latest.dateValue.getTime();
    var isNewerUpdate = latest && dateValue.getTime() === latest.dateValue.getTime() && updatedValue &&
      (!latest.updatedValue || updatedValue.getTime() > latest.updatedValue.getTime());
    if (isNewerDate || isNewerUpdate) {
      latest = {
        row: row,
        displayRow: displayRow,
        dateValue: dateValue,
        updatedValue: updatedValue,
      };
    }
  }

  if (!latest) {
    throw new Error('No Published record found in "' + DAILY_MARKET_BRIEF_SHEET + '".');
  }

  var latestRow = latest.row;
  var latestDisplayRow = latest.displayRow || latest.row;

  return {
    date: normalizeCellText_(colVal_(latestDisplayRow, headerMap, dateHeader)) ||
      Utilities.formatDate(latest.dateValue, Session.getScriptTimeZone(), "yyyy-MM-dd"),
    title: normalizeCellText_(colVal_(latestRow, headerMap, "Title")),
    policySummary: normalizeCellText_(colVal_(latestRow, headerMap, "Policy Summary")),
    bcRentalSummary: normalizeCellText_(colVal_(latestRow, headerMap, "BC Rental Summary")),
    bcSaleSummary: normalizeCellText_(colVal_(latestRow, headerMap, "BC Sale Summary")),
    nanaimoRentalSummary: normalizeCellText_(colVal_(latestRow, headerMap, "Nanaimo Rental Summary")),
    nanaimoSaleSummary: normalizeCellText_(colVal_(latestRow, headerMap, "Nanaimo Sale Summary")),
    landlordActionNotes: normalizeCellText_(colVal_(latestRow, headerMap, "Landlord Action Notes")),
    websiteSummary: normalizeCellText_(colVal_(latestRow, headerMap, "Website Summary")),
    wechatShareText: normalizeCellText_(colVal_(latestRow, headerMap, "WeChat Share Text")),
    fullContent: normalizeCellText_(colVal_(latestRow, headerMap, "Full Content")),
    fullReportPath: "/reports/daily-market-brief",
    websiteReports: getPublishedWebsiteReports_(),
  };
}

function getRetirementBrief_(requestedDateParam) {
  var sheet = getBriefSpreadsheet_().getSheetByName(RETIREMENT_CONDO_BRIEF_SHEET);
  if (!sheet) {
    throw new Error('Sheet not found: "' + RETIREMENT_CONDO_BRIEF_SHEET + '".');
  }

  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol === 0) {
    throw new Error("No Retirement Condo Brief records found.");
  }

  var headerMap = getHeaderMap_(sheet);
  var statusHeader = firstHeaderMatch_(headerMap, ["Status", "Publish Status", "Record Status"]);
  if (!statusHeader) {
    throw new Error('Retirement Condo Brief sheet is missing a status column. Expected one of: Status, Publish Status, Record Status.');
  }

  var dateHeader = firstHeaderMatch_(headerMap, ["Date", "Published Date", "Publish Date", "Created Date"]);
  if (!dateHeader) {
    throw new Error('Retirement Condo Brief sheet is missing a date column. Expected one of: Date, Published Date, Publish Date, Created Date.');
  }

  var updatedHeader = firstHeaderMatch_(headerMap, ["Updated At", "Last Updated", "Updated"]);
  var values = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  var displayValues = sheet.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues();
  var publishedRows = [];
  var latestDateValue = null;

  for (var rowIndex = 0; rowIndex < values.length; rowIndex++) {
    var row = values[rowIndex];
    var displayRow = displayValues[rowIndex];
    var statusValue = normalizeCellText_(colVal_(row, headerMap, statusHeader)).toLowerCase();
    if (statusValue !== "published") continue;

    var dateValue = normalizeBriefDateValue_(colVal_(displayRow, headerMap, dateHeader));
    if (!dateValue) continue;

    var updatedValue = updatedHeader ?
      normalizeBriefDateValue_(colVal_(row, headerMap, updatedHeader) || colVal_(displayRow, headerMap, updatedHeader)) :
      null;

    var published = {
      row: row,
      displayRow: displayRow,
      dateValue: dateValue,
      updatedValue: updatedValue || dateValue,
    };
    publishedRows.push(published);

    if (!latestDateValue || dateValue.getTime() > latestDateValue.getTime()) {
      latestDateValue = dateValue;
    }
  }

  if (!publishedRows.length || !latestDateValue) {
    throw new Error('No Published record found in "' + RETIREMENT_CONDO_BRIEF_SHEET + '".');
  }

  // All published dates (yyyy-MM-dd), newest first — powers the date picker.
  var tz = Session.getScriptTimeZone();
  var dateSet = {};
  for (var di = 0; di < publishedRows.length; di++) {
    dateSet[Utilities.formatDate(publishedRows[di].dateValue, tz, "yyyy-MM-dd")] = true;
  }
  var availableDates = Object.keys(dateSet).sort().reverse();

  // Select the requested date if it exists, otherwise the latest date.
  var requestedDate = requestedDateParam ? String(requestedDateParam).trim() : "";
  var selectedCanon = (requestedDate && dateSet[requestedDate]) ? requestedDate : availableDates[0];

  var latestRows = publishedRows.filter(function(item) {
    return Utilities.formatDate(item.dateValue, tz, "yyyy-MM-dd") === selectedCanon;
  });
  var v3Rows = latestRows.filter(function(item) {
    return normalizeCellText_(colVal_(item.row, headerMap, "Brief ID")).toUpperCase().indexOf("V3") >= 0;
  });
  var selectedRows = v3Rows.length ? v3Rows : getLatestRetirementUpdatedRows_(latestRows);

  selectedRows.sort(function(a, b) {
    var aOrder = getRetirementSortValue_(a.row, headerMap);
    var bOrder = getRetirementSortValue_(b.row, headerMap);
    if (aOrder !== bOrder) return aOrder - bOrder;
    return normalizeCellText_(colVal_(a.row, headerMap, "Brief ID"))
      .localeCompare(normalizeCellText_(colVal_(b.row, headerMap, "Brief ID")));
  });

  var sections = {
    "Top Pick": [],
    "New Listing": [],
    "Worth Watching": [],
    "Price Drop": [],
    "Skip / Avoid": [],
  };
  var dailySummary = "";
  var latestUpdatedText = "";
  var listings = [];

  for (var selectedIndex = 0; selectedIndex < selectedRows.length; selectedIndex++) {
    var item = selectedRows[selectedIndex];
    var listing = buildRetirementListingFromRow_(item.row, item.displayRow || item.row, headerMap);
    var sectionKey = getRetirementSectionKey_(item.row, headerMap, listing);
    sections[sectionKey].push(listing);
    listings.push(listing);
    if (!dailySummary && listing.aiReason) dailySummary = listing.aiReason;
    if (!latestUpdatedText && updatedHeader) {
      latestUpdatedText = normalizeCellText_(colVal_(item.displayRow || item.row, headerMap, updatedHeader));
    }
  }

  return {
    date: normalizeCellText_(colVal_(selectedRows[0].displayRow || selectedRows[0].row, headerMap, dateHeader)) ||
      selectedCanon,
    availableDates: availableDates,
    updatedAt: latestUpdatedText,
    cardTitle: "退休生活房源简报",
    rankingNote: "",
    dailySummary: dailySummary,
    rowCount: selectedRows.length,
    listings: listings,
    sectionTitles: {
      "Top Pick": "今日最佳退休生活推荐",
      "Best Opportunity": "今日最佳退休生活推荐",
      "New Listing": "新上市房源",
      "New Listings": "新上市房源",
      "Worth Watching": "值得关注",
      "Price Drop": "降价房源",
      "Price Drops": "降价房源",
      "Skip / Avoid": "跳过 / 回避",
    },
    sections: sections,
  };
}

function getLatestRetirementUpdatedRows_(rows) {
  var latestTime = null;
  for (var i = 0; i < rows.length; i++) {
    var time = rows[i].updatedValue ? rows[i].updatedValue.getTime() : rows[i].dateValue.getTime();
    if (latestTime === null || time > latestTime) latestTime = time;
  }
  return rows.filter(function(item) {
    var time = item.updatedValue ? item.updatedValue.getTime() : item.dateValue.getTime();
    return time === latestTime;
  });
}

function getRetirementSortValue_(row, headerMap) {
  var raw = normalizeCellText_(
    colVal_(row, headerMap, "Sort Order") ||
    colVal_(row, headerMap, "Rank") ||
    colVal_(row, headerMap, "Listing Rank") ||
    colVal_(row, headerMap, "Order")
  );
  var parsed = Number(raw);
  return isNaN(parsed) ? 999 : parsed;
}

function buildRetirementListingFromRow_(row, displayRow, headerMap) {
  // Public source link only. Report Doc Link and any Google Docs/Drive URL are
  // intentionally kept internal (never exposed on the public page).
  var sourceUrl = normalizePublicRetirementSourceUrl_(
    colValAny_(row, headerMap, ["Source Link", "Listing Link", "MLS Link", "Property Link", "Source Url", "Source"])
  );
  var ratingText = normalizeCellText_(colValAny_(row, headerMap, ["AI Rating"]));
  // AI Score: prefer explicit column; else parse "NN/100" out of the rating string
  // (e.g. "Worth Watching · 88/100 · High-Medium Confidence").
  var scoreText = normalizeCellText_(colValAny_(displayRow, headerMap, ["AI Score"]) || colValAny_(row, headerMap, ["AI Score"]));
  if (!scoreText) {
    var m = ratingText.match(/([0-9]{1,3})\s*\/\s*100/);
    if (m) scoreText = m[1] + "/100";
  }
  return {
    briefId: normalizeCellText_(colValAny_(row, headerMap, ["Brief ID"])),
    date: normalizeCellText_(colValAny_(displayRow, headerMap, ["Date", "Published Date", "Publish Date", "Created Date"])),
    reportSection: normalizeCellText_(colValAny_(row, headerMap, ["Report Section", "Section", "Category", "Listing Type", "Brief Section"])),
    searchCriteria: normalizeCellText_(colValAny_(row, headerMap, ["Search Criteria"])),
    address: normalizeCellText_(colValAny_(row, headerMap, ["Listing Address", "Address"])),
    region: normalizeCellText_(colValAny_(row, headerMap, ["Area", "Region"])),
    mls: normalizeCellText_(colValAny_(row, headerMap, ["MLS#", "MLS #", "MLS", "MLS Number", "MLS No", "MLS No."])),
    price: normalizeCellText_(colValAny_(displayRow, headerMap, ["Price"]) || colValAny_(row, headerMap, ["Price"])),
    priceChange: normalizeCellText_(colValAny_(displayRow, headerMap, ["Price Change", "Price Δ", "Price Reduction"]) || colValAny_(row, headerMap, ["Price Change"])),
    daysOnMarket: normalizeCellText_(colValAny_(displayRow, headerMap, ["Days on Market", "Days On Market", "DOM"]) || colValAny_(row, headerMap, ["Days on Market"])),
    yearBuilt: normalizeCellText_(colValAny_(displayRow, headerMap, ["Year Built"]) || colValAny_(row, headerMap, ["Year Built"])),
    bed: normalizeCellText_(colValAny_(displayRow, headerMap, ["Bed", "Beds"]) || colValAny_(row, headerMap, ["Bed", "Beds"])),
    bath: normalizeCellText_(colValAny_(displayRow, headerMap, ["Bath", "Baths"]) || colValAny_(row, headerMap, ["Bath", "Baths"])),
    bedBath: normalizeCellText_(colValAny_(row, headerMap, ["Bed / Bath", "Beds / Baths", "Bed/Bath"])),
    sqft: normalizeCellText_(colValAny_(displayRow, headerMap, ["Sqft", "Sq Ft", "Square Feet", "Size"]) || colValAny_(row, headerMap, ["Sqft", "Sq Ft"])),
    strataFee: normalizeCellText_(colValAny_(displayRow, headerMap, ["Strata Fee"]) || colValAny_(row, headerMap, ["Strata Fee"])),
    propertyType: normalizeCellText_(colValAny_(row, headerMap, ["Property Type", "Type"])),
    parking: normalizeCellText_(colValAny_(row, headerMap, ["Parking", "Parking / Storage", "Parking/Storage"])),
    transit: normalizeCellText_(colValAny_(row, headerMap, ["Transit / Walkability", "Transit/Walkability", "Transit", "Walkability"])),
    distanceUvicHospital: normalizeCellText_(colValAny_(row, headerMap, ["Distance to UVic / Hospital", "Distance to UVic/Hospital", "Distance to UVic", "Distance to Hospital", "Distance"])),
    aiRating: ratingText,
    aiScore: scoreText,
    aiReason: normalizeCellText_(colValAny_(row, headerMap, ["AI Reason"])),
    notes: normalizeCellText_(colValAny_(row, headerMap, ["Notes"])),
    risk: normalizeCellText_(colValAny_(row, headerMap, ["Risk Notes", "Risk", "Risks"]) || colValAny_(row, headerMap, ["Notes"])),
    action: normalizeCellText_(colValAny_(row, headerMap, ["Action"])),
    realtorFollowup: normalizeCellText_(colValAny_(row, headerMap, ["Realtor Follow-up", "Realtor Followup", "Realtor Follow Up", "Realtor Follow-up Notes"])),
    status: normalizeCellText_(colValAny_(row, headerMap, ["Status", "Publish Status", "Record Status"])),
    createdAt: normalizeCellText_(colValAny_(displayRow, headerMap, ["Created At", "Created Date"]) || colValAny_(row, headerMap, ["Created At"])),
    updatedAt: normalizeCellText_(colValAny_(displayRow, headerMap, ["Updated At", "Last Updated", "Updated"]) || colValAny_(row, headerMap, ["Updated At"])),
    sourceUrl: sourceUrl,
  };
}

function getRetirementSectionKey_(row, headerMap, listing) {
  var raw = normalizeCellText_(
    colVal_(row, headerMap, "Section") ||
    colVal_(row, headerMap, "Report Section") ||
    colVal_(row, headerMap, "Category") ||
    colVal_(row, headerMap, "Listing Type") ||
    colVal_(row, headerMap, "Brief Section") ||
    listing.aiRating
  ).toLowerCase();

  if (raw.indexOf("top") >= 0 || raw.indexOf("best") >= 0 || raw.indexOf("strong") >= 0) return "Top Pick";
  if (raw.indexOf("new") >= 0) return "New Listing";
  if (raw.indexOf("watch") >= 0 || raw.indexOf("关注") >= 0) return "Worth Watching";
  if (raw.indexOf("drop") >= 0 || raw.indexOf("price") >= 0 || raw.indexOf("降价") >= 0) return "Price Drop";
  if (raw.indexOf("skip") >= 0 || raw.indexOf("avoid") >= 0 || raw.indexOf("回避") >= 0) return "Skip / Avoid";
  return "Worth Watching";
}

function normalizePublicRetirementSourceUrl_(value) {
  var text = normalizeCellText_(value);
  if (!/^https?:\/\//i.test(text)) return "";
  if (/^https:\/\/(docs|drive)\.google\.com\//i.test(text)) return "";
  return text;
}

function getPublishedWebsiteReports_() {
  var ss = getBriefSpreadsheet_();
  var sheet = ss.getSheetByName(WEBSITE_REPORTS_SHEET);
  if (!sheet) return [];

  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol === 0) return [];

  var headerMap = getHeaderMap_(sheet);
  var requiredHeaders = [
    "Report_ID",
    "Date",
    "Category",
    "Title_EN",
    "Title_CN",
    "Description_EN",
    "Description_CN",
    "Report_URL",
    "Status",
    "Sort_Order",
  ];
  for (var i = 0; i < requiredHeaders.length; i++) {
    if (headerMap[requiredHeaders[i]] === undefined) {
      throw new Error('Website Reports sheet is missing required column: "' + requiredHeaders[i] + '".');
    }
  }

  var rows = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  var displayRows = sheet.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues();
  var reports = [];

  for (var rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    var row = rows[rowIndex];
    var displayRow = displayRows[rowIndex];
    var status = normalizeCellText_(colVal_(row, headerMap, "Status")).toLowerCase();
    if (status !== "published") continue;

    var reportUrl = normalizeCellText_(colVal_(row, headerMap, "Report_URL"));
    if (!reportUrl) continue;

    var sortText = normalizeCellText_(colVal_(row, headerMap, "Sort_Order"));
    var sortOrder = sortText === "" ? null : Number(sortText);
    if (sortOrder !== null && isNaN(sortOrder)) sortOrder = null;

    var dateText = normalizeCellText_(colVal_(displayRow, headerMap, "Date"));
    var dateValue = normalizeBriefDateValue_(dateText);

    reports.push({
      reportId: normalizeCellText_(colVal_(row, headerMap, "Report_ID")),
      date: dateText,
      category: normalizeCellText_(colVal_(row, headerMap, "Category")),
      titleEn: normalizeCellText_(colVal_(row, headerMap, "Title_EN")),
      titleCn: normalizeCellText_(colVal_(row, headerMap, "Title_CN")),
      descriptionEn: normalizeCellText_(colVal_(row, headerMap, "Description_EN")),
      descriptionCn: normalizeCellText_(colVal_(row, headerMap, "Description_CN")),
      reportUrl: reportUrl,
      sortOrder: sortOrder,
      dateTime: dateValue ? dateValue.getTime() : 0,
    });
  }

  reports.sort(function(a, b) {
    if (a.sortOrder !== null && b.sortOrder !== null) return a.sortOrder - b.sortOrder;
    if (a.sortOrder !== null) return -1;
    if (b.sortOrder !== null) return 1;
    return b.dateTime - a.dateTime;
  });

  return reports.map(function(report) {
    return {
      reportId: report.reportId,
      date: report.date,
      category: report.category,
      titleEn: report.titleEn,
      titleCn: report.titleCn,
      descriptionEn: report.descriptionEn,
      descriptionCn: report.descriptionCn,
      reportPath: "/reports/" + encodeURIComponent(report.reportId),
      sortOrder: report.sortOrder,
    };
  });
}

function getWebsiteReport_(reportId) {
  reportId = normalizeCellText_(reportId);
  if (!reportId) throw new Error("Missing reportId.");

  var report = findPublishedWebsiteReport_(reportId);
  if (!report) throw new Error("Published report not found: " + reportId);

  var docId = extractGoogleDocId_(report.reportUrl);
  if (!docId) throw new Error("Report URL is not a supported Google Doc URL.");

  var bodyText = DocumentApp.openById(docId).getBody().getText();
  var lines = normalizeReportBodyText_(bodyText);

  return {
    reportId: report.reportId,
    date: report.date,
    category: report.category,
    titleEn: report.titleEn,
    titleCn: report.titleCn,
    descriptionEn: report.descriptionEn,
    descriptionCn: report.descriptionCn,
    lines: lines,
  };
}

function findPublishedWebsiteReport_(reportId) {
  var ss = getBriefSpreadsheet_();
  var sheet = ss.getSheetByName(WEBSITE_REPORTS_SHEET);
  if (!sheet) return null;

  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol === 0) return null;

  var headerMap = getHeaderMap_(sheet);
  var rows = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  var displayRows = sheet.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues();

  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    var displayRow = displayRows[i];
    var rowReportId = normalizeCellText_(colVal_(row, headerMap, "Report_ID"));
    var status = normalizeCellText_(colVal_(row, headerMap, "Status")).toLowerCase();
    if (rowReportId !== reportId || status !== "published") continue;

    return {
      reportId: rowReportId,
      date: normalizeCellText_(colVal_(displayRow, headerMap, "Date")),
      category: normalizeCellText_(colVal_(row, headerMap, "Category")),
      titleEn: normalizeCellText_(colVal_(row, headerMap, "Title_EN")),
      titleCn: normalizeCellText_(colVal_(row, headerMap, "Title_CN")),
      descriptionEn: normalizeCellText_(colVal_(row, headerMap, "Description_EN")),
      descriptionCn: normalizeCellText_(colVal_(row, headerMap, "Description_CN")),
      reportUrl: normalizeCellText_(colVal_(row, headerMap, "Report_URL")),
    };
  }

  return null;
}

function extractGoogleDocId_(url) {
  var text = normalizeCellText_(url);
  var match = text.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : "";
}

function normalizeReportBodyText_(text) {
  var rawLines = String(text || "")
    .replace(/^\uFEFF/, "")
    .replace(/\r/g, "\n")
    .split("\n");
  var lines = [];

  for (var i = 0; i < rawLines.length; i++) {
    var line = rawLines[i].replace(/\t/g, " ").replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (line === "第 页") continue;
    lines.push(line);
  }

  return lines;
}

function getBriefConfigValue_(key) {
  var ss = getBriefSpreadsheet_();
  var sheet = ss.getSheetByName(DAILY_MARKET_BRIEF_CONFIG_SHEET);
  if (!sheet) return "";
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return "";
  var rows = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  for (var i = 0; i < rows.length; i++) {
    if (normalizeCellText_(rows[i][0]) === key) {
      return normalizeCellText_(rows[i][1]);
    }
  }
  return "";
}

function getBriefSyncLogSheet_() {
  var ss = getBriefSpreadsheet_();
  var sheet = ss.getSheetByName(DAILY_MARKET_BRIEF_SYNC_LOG_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(DAILY_MARKET_BRIEF_SYNC_LOG_SHEET);
  }
  ensureHeaders_(sheet, ["Run Time", "Source", "Action", "Status", "Notes", "Updated By"]);
  return sheet;
}

function logBriefSync_(source, action, status, notes, updatedBy) {
  var sheet = getBriefSyncLogSheet_();
  var tz = Session.getScriptTimeZone();
  sheet.appendRow([
    Utilities.formatDate(new Date(), tz, "yyyy-MM-dd hh:mm a z"),
    source || "",
    action || "",
    status || "",
    notes || "",
    updatedBy || "",
  ]);
}

// ── AI Property Strategy Assessment ──────────────────────────────────────────

function savePropertyStrategyAssessment_(data, origin) {
  data = data || {};
  var sheet = getSheetBySpreadsheetId_(PROPERTY_STRATEGY_SPREADSHEET_ID, PROPERTY_STRATEGY_ASSESSMENTS_SHEET);
  if (sheet.getLastRow() < 1 || sheet.getLastColumn() < 1) {
    throw new Error('"' + PROPERTY_STRATEGY_ASSESSMENTS_SHEET + '" is missing a header row.');
  }

  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function(header) {
    return normalizeCellText_(header);
  });
  var assessmentId = normalizeCellText_(data.assessmentId) || generatePropertyStrategyAssessmentId_();
  var submittedAt = normalizeCellText_(data.submittedAt) || new Date().toISOString();
  var assessmentText = stringifyPropertyStrategyAssessment_(data.preliminaryAssessment);
  var reportZhText = stringifyPropertyStrategyAssessment_(data.reportZh);
  var reportEnText = stringifyPropertyStrategyAssessment_(data.reportEn);
  var record = buildPropertyStrategyRecord_(data, assessmentId, submittedAt, assessmentText, reportZhText, reportEnText);
  var row = headers.map(function(header) {
    return record.hasOwnProperty(header) ? record[header] : "";
  });

  sheet.appendRow(row);
  SpreadsheetApp.flush();
  var rowNumber = sheet.getLastRow();
  var reportResult = null;
  var reportError = "";
  try {
    reportResult = savePropertyStrategyReportForRow_({
      sheet: sheet,
      rowNumber: rowNumber,
      headerMap: getHeaderMap_(sheet),
      row: row,
      displayRow: row,
    }, assessmentId);
  } catch (reportEx) {
    reportError = reportEx && reportEx.message ? reportEx.message : String(reportEx);
    var statusCol = getHeaderMap_(sheet)["Status"];
    if (statusCol !== undefined) {
      sheet.getRange(rowNumber, statusCol + 1).setValue("Report Generated - PDF Failed");
      SpreadsheetApp.flush();
    }
    Logger.log("[savePropertyStrategyAssessment_] Report PDF save failed for " + assessmentId + ": " + reportError);
  }

  var emailWarning = "";
  if (reportResult) {
    emailWarning = sendApplicantWorkflowEmail_(
      record["Email"],
      "Your Property Strategy Assessment Report is Ready",
      buildPropertyStrategyReportEmailBody_(record["Owner Name"], assessmentId, origin),
      "savePropertyStrategyAssessment_"
    );
  }

  return {
    success: true,
    assessmentId: assessmentId,
    rowNumber: rowNumber,
    reportUrl: reportResult ? reportResult.reportUrl : "",
    reportUrls: reportResult ? reportResult.reportUrls : {},
    reportWarning: reportError,
    downloadToken: propertyStrategyAccessToken_(assessmentId),
    emailWarning: emailWarning,
  };
}

function buildPropertyStrategyReportEmailBody_(ownerName, assessmentId, origin) {
  var cleanOrigin = String(origin || "").replace(/\/+$/, "");
  var recoveryLink = cleanOrigin
    ? cleanOrigin + "/landlord-ai/strategy-assessment?recover=" + encodeURIComponent(assessmentId)
    : "";
  var lines = [
    "Dear " + (ownerName || "Property Owner") + ",",
    "",
    "Your AI Property Strategy Assessment report is ready.",
    "",
    "Assessment ID: " + assessmentId,
    "",
  ];
  if (recoveryLink) {
    lines.push(
      "You can view your report again anytime here:",
      "",
      recoveryLink,
      "",
      "If the link does not pre-fill your Assessment ID, go to the Property Strategy Assessment page, open \"Already submitted? Recover your report\", and enter the Assessment ID above together with the email address you used to submit."
    );
  } else {
    lines.push(
      "To view it again anytime, go to the Property Strategy Assessment page, open \"Already submitted? Recover your report\", and enter the Assessment ID above together with the email address you used to submit."
    );
  }
  lines.push("", "Thank you,", "Vanisland Property Management");
  return lines.join("\n");
}

function buildPropertyStrategyRecord_(data, assessmentId, submittedAt, assessmentText, reportZhText, reportEnText) {
  var consentToContact = data.consentToContact ? "Yes" : "";
  var privacyConsent = data.privacyConsent ? "Yes" : "";
  var photoFileNames = normalizeCellText_(data.photoFileNames);
  var legalRiskFlag = normalizeCellText_(data.legalRiskFlag || data["Legal Risk Flag"]);
  var ownerOccupancyRelated = normalizeCellText_(data.ownerOccupancyRelated || data["Owner Occupancy Related"]);
  var occupied12Months = normalizeCellText_(data.occupied12Months || data["Occupied 12 Months"]);
  var ownerOccupancyNotes = normalizeCellText_(data.ownerOccupancyNotes || data["Owner Occupancy Notes"]);
  var followUpAnswers = normalizeCellText_(data.followUpAnswersText || data["Follow-up Answers"]);
  var aiFlags = normalizeCellText_(data.aiFlags || data["AI Flags"]);
  var aiConfidenceFlags = normalizeCellText_(data.aiConfidenceFlags || data["AI Confidence & Flags"]);
  var servicePath = normalizeCellText_(data.servicePath || data["Service Path"]);
  var suiteLegalStatus = normalizeCellText_(data.suiteLegalStatus || data["Suite Legal Status"]);
  var suitePermitStatus = normalizeCellText_(data.suitePermitStatus || data["Suite Permit Status"]);
  var suiteHydroMeter = normalizeCellText_(data.suiteHydroMeter || data["Suite Hydro Meter"]);
  var suiteYardPrivacy = normalizeCellText_(data.suiteYardPrivacy || data["Suite Yard Privacy"]);
  var suiteSharedAreas = normalizeCellText_(data.suiteSharedAreas || data["Suite Shared Areas"]);
  var suiteRentImpactNotes = normalizeCellText_(data.suiteRentImpactNotes || data["Suite Rent Impact Notes"]);
  var nearbyCommercialCentre = normalizeCellText_(data.nearbyCommercialCentre || data["Nearby Commercial Centre"]);
  var locationNotes = normalizeCellText_(data.locationNotes || data["Location Notes"]);
  var locationRentPremium = normalizeCellText_(data.locationRentPremium || data["Location Rent Premium"]);
  var rentAdjustmentFactors = normalizeCellText_(data.rentAdjustmentFactors || data["Rent Adjustment Factors"]);
  var knownIssues = normalizeCellText_(data.knownIssues);
  var aiStrategySummary = assessmentText;

  return {
    "Assessment ID": assessmentId,
    "Status": "New",
    "Submitted At": submittedAt,
    "Owner Name": normalizeCellText_(data.ownerName),
    "Email": normalizeCellText_(data.email),
    "Phone": normalizeCellText_(data.phone),
    "Preferred Contact": normalizeCellText_(data.preferredContact),
    "Property Address": normalizeCellText_(data.propertyAddress),
    "City": normalizeCellText_(data.city),
    "Community / Area": normalizeCellText_(data.communityArea),
    "Community ID": normalizeCellText_(data.communityId),
    "Community Name": normalizeCellText_(data.communityName || data.communityArea),
    "Property Type": normalizeCellText_(data.propertyType),
    "Property Building Type": normalizeCellText_(data.propertyBuildingType || data["Property Building Type"]),
    "Rental Unit Type": normalizeCellText_(data.rentalUnitType || data["Rental Unit Type"]),
    "Outdoor Space Type": normalizeCellText_(data.outdoorSpaceType || data["Outdoor Space Type"]),
    "Fence Status": normalizeCellText_(data.fenceStatus || data["Fence Status"]),
    "Laundry Type": normalizeCellText_(data.laundryType || data["Laundry Type"]),
    "Utilities Arrangement": normalizeCellText_(data.utilitiesArrangement || data["Utilities Arrangement"]),
    "Shared Areas": normalizeCellText_(data.sharedAreas || data["Shared Areas"]),
    "Bedrooms": normalizeCellText_(data.bedrooms),
    "Bathrooms": normalizeCellText_(data.bathrooms),
    "Garage Spaces": normalizeCellText_(data.garageSpaces),
    "Driveway Parking": normalizeCellText_(data.drivewayParking),
    "Furnished": normalizeCellText_(data.furnished),
    "Ocean View": normalizeCellText_(data.oceanView),
    "Fenced Backyard": normalizeCellText_(data.fencedBackyard),
    "Private Yard": normalizeCellText_(data.privateYard),
    "Pet Friendly": normalizeCellText_(data.petFriendly),
    "Existing Suite": normalizeCellText_(data.existingSuite),
    "Separate Entrance": normalizeCellText_(data.separateEntrance),
    "Separate Kitchen": normalizeCellText_(data.separateKitchen),
    "Separate Laundry": normalizeCellText_(data.separateLaundry),
    "Separate Meter": normalizeCellText_(data.separateMeter),
    "Utilities Shared": normalizeCellText_(data.utilitiesShared),
    "Can Add Kitchen": normalizeCellText_(data.canAddKitchen),
    "Suite Legal Status": suiteLegalStatus,
    "Suite Permit Status": suitePermitStatus,
    "Suite Hydro Meter": suiteHydroMeter,
    "Suite Yard Privacy": suiteYardPrivacy,
    "Suite Shared Areas": suiteSharedAreas,
    "Suite Rent Impact Notes": suiteRentImpactNotes,
    "Owner Goal": normalizeCellText_(data.ownerGoal),
    "Target Rent": normalizeCellText_(data.targetRent),
    "Available Date": normalizeCellText_(data.availableDate),
    "Nearby Commercial Centre": nearbyCommercialCentre,
    "Location Notes": locationNotes,
    "Location Rent Premium": locationRentPremium,
    "Rent Adjustment Factors": rentAdjustmentFactors,
    "Airbnb Interest": normalizeCellText_(data.airbnbInterest),
    "Principal Residence": normalizeCellText_(data.principalResidence),
    "Owner Lives On Site": normalizeCellText_(data.ownerLivesOnSite),
    "STR Municipality": normalizeCellText_(data.strMunicipality),
    "Third-party Operator Interest": normalizeCellText_(data.thirdPartyOperatorInterest),
    "Known Issues": knownIssues,
    "Timeline Urgency": normalizeCellText_(data.timelineUrgency),
    "Next Step": normalizeCellText_(data.nextStep),
    "Legal Risk Flag": legalRiskFlag,
    "Owner Occupancy Related": ownerOccupancyRelated,
    "Occupied 12 Months": occupied12Months,
    "Owner Occupancy Notes": ownerOccupancyNotes,
    "Follow-up Answers": followUpAnswers,
    "AI Flags": aiFlags,
    "AI Confidence & Flags": aiConfidenceFlags,
    "Service Path": servicePath,
    "AI Strategy Summary": aiStrategySummary,
    "AI Analysis JSON": aiStrategySummary,
    "Report ZH JSON": reportZhText || "",
    "Report EN JSON": reportEnText || "",
    "Consent to Contact": consentToContact,
    "Privacy Consent": privacyConsent,
    "Photo File Names": photoFileNames,
    "Photo Upload Notes": photoFileNames,
    "AI Preliminary Assessment": assessmentText,
    "Preliminary Assessment": assessmentText,
    "Disclaimer": "This is an AI preliminary assessment based on VanIsland Property Management's rental management framework. Professional review is required, and the final strategy is subject to VanIsland Property Management review."
  };
}

function stringifyPropertyStrategyAssessment_(assessment) {
  if (!assessment) return "";
  if (typeof assessment === "string") return assessment;
  return JSON.stringify(assessment);
}

function generatePropertyStrategyAssessmentId_() {
  var tz = Session.getScriptTimeZone();
  return "PSA-" + Utilities.formatDate(new Date(), tz, "yyyyMMdd-HHmmss");
}

function getRentalIntelligenceSpreadsheetId_() {
  return getSystemSetting_("rental_intelligence_spreadsheet_id") || RENTAL_INTELLIGENCE_SPREADSHEET_ID;
}

function getRentalIntelligenceSheetRows_(sheetName) {
  var sheet = getSheetBySpreadsheetId_(getRentalIntelligenceSpreadsheetId_(), sheetName);
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return [];
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(header) {
    return normalizeCellText_(header);
  });
  var values = sheet.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues();
  return values.map(function(row) {
    var item = {};
    for (var i = 0; i < headers.length; i++) {
      if (headers[i]) item[headers[i]] = normalizeCellText_(row[i]);
    }
    return item;
  });
}

function firstExistingValue_(record, names) {
  record = record || {};
  for (var i = 0; i < names.length; i++) {
    if (record[names[i]]) return record[names[i]];
  }
  return "";
}

function findCommunityNameInRecord_(record) {
  return firstExistingValue_(record, [
    "Community",
    "Community Name",
    "communityName",
    "Community_Name",
    "Neighbourhood",
    "Neighborhood",
    "Area",
  ]);
}

function findCommunityIdInRecord_(record) {
  return firstExistingValue_(record, ["Community ID", "communityId", "Community_ID"]);
}

function findKeywordsInRecord_(record) {
  return firstExistingValue_(record, [
    "Keywords / Area Names",
    "Keywords",
    "keywords",
    "Search Keywords",
    "Keyword",
    "Tags",
    "Community Tags",
    "Community_Tags",
  ]);
}

function splitKnowledgeTokens_(value) {
  return normalizeCellText_(value)
    .toLowerCase()
    .split(/[,;|/\n]+/)
    .map(function(part) { return part.trim(); })
    .filter(Boolean);
}

function scoreCommunityMatch_(record, searchText) {
  var score = 0;
  var community = findCommunityNameInRecord_(record).toLowerCase();
  if (community && searchText.indexOf(community) >= 0) score += 20;
  var keywords = splitKnowledgeTokens_(findKeywordsInRecord_(record));
  for (var i = 0; i < keywords.length; i++) {
    if (keywords[i] && searchText.indexOf(keywords[i]) >= 0) score += 10;
  }
  return score;
}

function findGenericNanaimoKnowledge_(rows) {
  for (var i = 0; i < rows.length; i++) {
    var name = findCommunityNameInRecord_(rows[i]).toLowerCase();
    if (name.indexOf("generic") >= 0 || name.indexOf("general") >= 0 || name === "nanaimo") return rows[i];
  }
  return rows[0] || {};
}

function filterKnowledgeByCommunity_(rows, communityId, communityName) {
  var targetId = normalizeCellText_(communityId).toLowerCase();
  var target = normalizeCellText_(communityName).toLowerCase();
  if (!targetId && !target) return [];
  return rows.filter(function(row) {
    var rowId = findCommunityIdInRecord_(row).toLowerCase();
    if (targetId) return rowId === targetId;
    return findCommunityNameInRecord_(row).toLowerCase() === target;
  });
}

function getRentalIntelligenceCommunities_(payload) {
  payload = payload || {};
  var city = normalizeCellText_(payload.city).toLowerCase();
  return getRentalIntelligenceSheetRows_(COMMUNITY_KNOWLEDGE_BASE_SHEET).map(function(record) {
    return {
      communityId: findCommunityIdInRecord_(record),
      communityName: findCommunityNameInRecord_(record),
      city: normalizeCellText_(record.City || record.city),
    };
  }).filter(function(item) {
    return item.communityId && item.communityName && (!city || item.city.toLowerCase() === city);
  }).sort(function(a, b) {
    return a.communityName.localeCompare(b.communityName);
  });
}

function pickBestCommunityKnowledge_(baseRows, payload) {
  var requestedId = normalizeCellText_(payload.communityId).toLowerCase();
  if (requestedId) {
    for (var idIndex = 0; idIndex < baseRows.length; idIndex++) {
      if (findCommunityIdInRecord_(baseRows[idIndex]).toLowerCase() === requestedId) {
        return { record: baseRows[idIndex], matchType: "community_id", score: 100 };
      }
    }
  }
  var requestedName = normalizeCellText_(payload.communityName || payload.communityArea || payload.community).toLowerCase();
  if (!requestedName) return { record: {}, matchType: "unmatched", score: 0 };
  for (var i = 0; i < baseRows.length; i++) {
    if (findCommunityNameInRecord_(baseRows[i]).toLowerCase() === requestedName) {
      return { record: baseRows[i], matchType: "community_name", score: 50 };
    }
  }
  return { record: {}, matchType: "unmatched", score: 0 };
}

function getRentalIntelligenceKnowledge_(payload) {
  payload = payload || {};
  var baseRows = getRentalIntelligenceSheetRows_(COMMUNITY_KNOWLEDGE_BASE_SHEET);
  var selected = pickBestCommunityKnowledge_(baseRows, payload);
  var communityId = findCommunityIdInRecord_(selected.record);
  var communityName = findCommunityNameInRecord_(selected.record);
  var city = normalizeCellText_(selected.record.City || selected.record.city);
  var tagRows = filterKnowledgeByCommunity_(getRentalIntelligenceSheetRows_(COMMUNITY_TAGS_SHEET), communityId, communityName);
  var baseRecord = selected.record || {};
  return {
    communityId: communityId,
    communityName: communityName,
    city: city,
    matchType: selected.matchType,
    matchScore: selected.score,
    source: "VanIsland Rental Intelligence Knowledge Base",
    sourceSpreadsheetId: getRentalIntelligenceSpreadsheetId_(),
    communityKnowledgeBase: baseRecord,
    infrastructure: {
      schoolDistrict: normalizeCellText_(baseRecord["School District"]),
      schoolDistrictNumber: normalizeCellText_(baseRecord["School District Number"]),
      nearbyElementarySchools: normalizeCellText_(baseRecord["Nearby Elementary Schools"]),
      nearbySecondarySchools: normalizeCellText_(baseRecord["Nearby Secondary Schools"]),
      specialEducationOptions: normalizeCellText_(baseRecord["Special Education Options"]),
      healthAuthority: normalizeCellText_(baseRecord["Health Authority"]),
      nearestHospital: normalizeCellText_(baseRecord["Nearest Hospital"]),
      nearbyMedicalClinics: normalizeCellText_(baseRecord["Nearby Medical Clinics"]),
      nearbyPharmacies: normalizeCellText_(baseRecord["Nearby Pharmacies"]),
    },
    lastLoadedAt: new Date().toISOString(),
  };
}

function findPropertyStrategyAssessmentRow_(assessmentId) {
  assessmentId = normalizeCellText_(assessmentId);
  if (!assessmentId) throw new Error("Missing assessmentId.");

  var sheet = getSheetBySpreadsheetId_(PROPERTY_STRATEGY_SPREADSHEET_ID, PROPERTY_STRATEGY_ASSESSMENTS_SHEET);
  if (sheet.getLastRow() < 2 || sheet.getLastColumn() < 1) {
    throw new Error("No property strategy assessments found.");
  }

  var headerMap = getHeaderMap_(sheet);
  if (headerMap["Assessment ID"] === undefined) {
    throw new Error('"' + PROPERTY_STRATEGY_ASSESSMENTS_SHEET + '" is missing required column: "Assessment ID".');
  }

  var lastCol = sheet.getLastColumn();
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, lastCol).getValues();
  var displayRows = sheet.getRange(2, 1, sheet.getLastRow() - 1, lastCol).getDisplayValues();
  for (var i = 0; i < rows.length; i++) {
    var rowAssessmentId = normalizeCellText_(colVal_(rows[i], headerMap, "Assessment ID"));
    if (rowAssessmentId === assessmentId) {
      return {
        sheet: sheet,
        rowNumber: i + 2,
        headerMap: headerMap,
        row: rows[i],
        displayRow: displayRows[i],
      };
    }
  }

  throw new Error("Assessment not found: " + assessmentId);
}

function getPropertyStrategyReportsFolder_() {
  var configuredFolderId = getSystemSetting_("property_strategy_reports_folder_id");
  return DriveApp.getFolderById(configuredFolderId || PROPERTY_STRATEGY_REPORTS_FOLDER_ID);
}

function propertyStrategyRowObject_(row, headers) {
  var record = {};
  for (var i = 0; i < headers.length; i++) {
    if (headers[i]) record[headers[i]] = normalizeCellText_(row[i]);
  }
  return record;
}

function propertyStrategyAnalysisText_(record) {
  return record["AI Analysis JSON"] || record["AI Preliminary Assessment"] ||
    record["Preliminary Assessment"] || record["AI Strategy Summary"] || "";
}

function propertyStrategyLanguage_(record, analysisText) {
  if (record.Language) return record.Language;
  var text = String(analysisText || "");
  var chineseCharacters = text.match(/[\u3400-\u9fff]/g) || [];
  return chineseCharacters.length / Math.max(text.length, 1) >= 0.05 ? "中文" : "English";
}

function propertyStrategyCreatedAt_(record) {
  if (record["Created At"] || record["Submitted At"]) return record["Created At"] || record["Submitted At"];
  var match = normalizeCellText_(record["Assessment ID"]).match(/^PSA-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})$/);
  return match ? match[1] + "-" + match[2] + "-" + match[3] + " " + match[4] + ":" + match[5] + ":" + match[6] : "";
}

function getPropertyStrategyReports_(auth) {
  assertAdmin_(auth);
  var sheet = getSheetBySpreadsheetId_(PROPERTY_STRATEGY_SPREADSHEET_ID, PROPERTY_STRATEGY_ASSESSMENTS_SHEET);
  if (sheet.getLastRow() < 2) return [];
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].map(normalizeCellText_);
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getDisplayValues();
  return rows.map(function(row) {
    var record = propertyStrategyRowObject_(row, headers);
    var analysisText = propertyStrategyAnalysisText_(record);
    return {
      assessmentId: record["Assessment ID"],
      createdAt: propertyStrategyCreatedAt_(record),
      ownerName: record["Owner Name"], email: record.Email, phone: record.Phone,
      propertyAddress: record["Property Address"], city: record.City,
      community: record["Community / Area"],
      propertyType: record["Rental Unit Type"] || record["Property Building Type"] || record["Property Type"],
      targetRent: record["Target Rent"], language: propertyStrategyLanguage_(record, analysisText),
      status: record.Status || "New", reportUrl: record["Report URL"],
      reportUrls: { zh: record["Report ZH URL"] || record["Report URL"], en: record["Report EN URL"] || record["Report URL"] }
    };
  }).filter(function(item) { return item.assessmentId; }).sort(function(a, b) {
    return String(b.createdAt || b.assessmentId).localeCompare(String(a.createdAt || a.assessmentId));
  });
}

function getPropertyStrategyReport_(assessmentId, auth) {
  assertAdmin_(auth);
  var found = findPropertyStrategyAssessmentRow_(assessmentId);
  var headers = found.sheet.getRange(1, 1, 1, found.sheet.getLastColumn()).getDisplayValues()[0].map(normalizeCellText_);
  var record = propertyStrategyRowObject_(found.displayRow, headers);
  var analysisText = propertyStrategyAnalysisText_(record);
  var reportZhText = record["Report ZH JSON"];
  var reportEnText = record["Report EN JSON"];
  var files = [];
  try {
    files = getPropertyStrategyFiles_({ assessmentId: assessmentId }).files;
  } catch (filesEx) {
    // Assessment_Files may not exist in every environment yet; the report
    // itself must still be viewable even if the files lookup fails.
    Logger.log("[getPropertyStrategyReport_] files lookup failed for " + assessmentId + ": " + filesEx);
  }
  return {
    assessmentId: normalizeCellText_(assessmentId),
    createdAt: propertyStrategyCreatedAt_(record),
    language: propertyStrategyLanguage_(record, analysisText),
    status: record.Status || "New", reportUrl: record["Report URL"],
    reportUrls: { zh: record["Report ZH URL"] || record["Report URL"], en: record["Report EN URL"] || record["Report URL"] },
    fields: record,
    files: files,
    reports: { zh: parsePropertyStrategyAssessmentJson_(reportZhText), en: parsePropertyStrategyAssessmentJson_(reportEnText) },
    analysis: parsePropertyStrategyAssessmentJson_(analysisText),
    analysisText: analysisText
  };
}

function safePropertyStrategyFileNamePart_(value, fallback) {
  var text = normalizeCellText_(value) || fallback || "Assessment";
  return text.replace(/[\\/:*?"<>|#%{}]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || fallback || "Assessment";
}

function parsePropertyStrategyAssessmentJson_(text) {
  text = normalizeCellText_(text);
  if (!text) return null;
  try {
    var parsed = JSON.parse(text);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (_) {
    return null;
  }
}

// ── Customer-facing report delivery (mirrors disputeAccessToken_ / downloadDisputeReportPdf_ in DisputeReview.gs) ──

function propertyStrategyTokenSecret_() {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty("PROPERTY_STRATEGY_REPORT_TOKEN_SECRET");
  if (!secret) {
    secret = Utilities.getUuid() + "-" + Utilities.getUuid();
    props.setProperty("PROPERTY_STRATEGY_REPORT_TOKEN_SECRET", secret);
  }
  return secret;
}

function propertyStrategyAccessToken_(assessmentId) {
  var raw = String(assessmentId || "") + "|" + propertyStrategyTokenSecret_();
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw, Utilities.Charset.UTF_8);
  return digest.map(function (b) {
    var hex = (b < 0 ? b + 256 : b).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  }).join("");
}

// Returns the actual PDF bytes as base64, same reasoning as downloadDisputeReportPdf_:
// the Reports folder is not publicly shared, so the file is streamed through this
// authorized endpoint instead of ever handing out the raw Drive URL.
function downloadPropertyStrategyReportPdf_(body, auth) {
  body = body || {};
  var assessmentId = normalizeCellText_(body.assessmentId);
  var language = normalizeCellText_(body.language).toUpperCase() === "ZH" ? "zh" : "en";
  if (!assessmentId) throw new Error("Assessment ID is required.");

  var isAdmin = auth && auth.mode === "admin";
  if (!isAdmin) {
    var token = normalizeCellText_(body.token);
    if (!token || token !== propertyStrategyAccessToken_(assessmentId)) {
      throw new Error("This report link is invalid or has expired.");
    }
  }

  var found = findPropertyStrategyAssessmentRow_(assessmentId);
  var headers = found.sheet.getRange(1, 1, 1, found.sheet.getLastColumn()).getDisplayValues()[0].map(normalizeCellText_);
  var record = propertyStrategyRowObject_(found.displayRow, headers);
  var url = (language === "zh" ? record["Report ZH URL"] : record["Report EN URL"]) || record["Report URL"];
  if (!url) throw new Error("The " + language.toUpperCase() + " report has not been generated for " + assessmentId + " yet.");

  var idMatch = String(url).match(/[-\w]{25,}/);
  if (!idMatch) throw new Error("Stored report link could not be read.");
  var file = DriveApp.getFileById(idMatch[0]);
  var blob = file.getBlob();
  var fileName = assessmentId + "_Property_Strategy_Assessment_" + language.toUpperCase() + ".pdf";
  return {
    assessmentId: assessmentId,
    language: language.toUpperCase(),
    fileName: fileName,
    mimeType: "application/pdf",
    sizeBytes: blob.getBytes().length,
    base64: Utilities.base64Encode(blob.getBytes())
  };
}

// Public report recovery: assessment ID + the email address submitted with that
// assessment, both checked against the stored row before anything is returned.
// One generic error for both "not found" and "wrong email" so a guess can't be
// used to enumerate valid Assessment IDs. Never returns a raw Drive URL — only
// a token the client uses with downloadPropertyStrategyReportPdf_ above.
function recoverPropertyStrategyReport_(body) {
  body = body || {};
  var assessmentId = normalizeCellText_(body.assessmentId);
  var email = normalizeEmail_(body.email);
  var notFoundError = "We could not find a report matching that Assessment ID and email.";
  if (!assessmentId || !email) throw new Error(notFoundError);

  var found;
  try {
    found = findPropertyStrategyAssessmentRow_(assessmentId);
  } catch (ex) {
    throw new Error(notFoundError);
  }

  var headers = found.sheet.getRange(1, 1, 1, found.sheet.getLastColumn()).getDisplayValues()[0].map(normalizeCellText_);
  var record = propertyStrategyRowObject_(found.displayRow, headers);
  var storedEmail = normalizeEmail_(record.Email);
  if (!storedEmail || storedEmail !== email) throw new Error(notFoundError);

  return {
    assessmentId: assessmentId,
    nextStep: record["Next Step"] || "",
    reports: {
      zh: parsePropertyStrategyAssessmentJson_(record["Report ZH JSON"]),
      en: parsePropertyStrategyAssessmentJson_(record["Report EN JSON"]),
    },
    downloadToken: propertyStrategyAccessToken_(assessmentId),
  };
}

function appendPropertyStrategyValue_(body, label, value) {
  value = normalizeCellText_(value);
  if (!value) return;
  body.appendParagraph(label + ": " + value);
}

function appendPropertyStrategySection_(body, title, value) {
  if (value === null || value === undefined || value === "") return;
  if (Object.prototype.toString.call(value) === "[object Array]" && value.length === 0) return;
  body.appendParagraph(title).setHeading(DocumentApp.ParagraphHeading.HEADING2);
  if (Object.prototype.toString.call(value) === "[object Array]") {
    for (var i = 0; i < value.length; i++) {
      var item = normalizeCellText_(value[i]);
      if (item) body.appendListItem(item);
    }
    return;
  }
  if (typeof value === "object") {
    var keys = Object.keys(value);
    for (var j = 0; j < keys.length; j++) {
      var key = keys[j];
      var itemValue = value[key];
      if (Object.prototype.toString.call(itemValue) === "[object Array]") {
        body.appendParagraph(key).setHeading(DocumentApp.ParagraphHeading.HEADING3);
        for (var k = 0; k < itemValue.length; k++) {
          var listText = normalizeCellText_(itemValue[k]);
          if (listText) body.appendListItem(listText);
        }
      } else {
        appendPropertyStrategyValue_(body, key, itemValue);
      }
    }
    return;
  }

  var text = normalizeCellText_(value);
  if (!text) return;
  var lines = text.split(/\r?\n/);
  for (var lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    var line = normalizeCellText_(lines[lineIndex]);
    if (line) body.appendParagraph(line);
  }
}

function appendPropertyStrategyKnowledgeLink_(body, language) {
  body.appendParagraph(propertyStrategyPdfLabel_("Knowledge Links", language)).setHeading(DocumentApp.ParagraphHeading.HEADING2);
  var paragraph = body.appendParagraph("");
  paragraph.appendText(language === "zh" ? "查看房东知识中心" : "View the Landlord Knowledge Center")
    .setLinkUrl("https://www.vanislandproperty.ca/resources");
}

function propertyStrategyPdfLabel_(label, language) {
  if (language !== "zh") return label;
  var labels = {
    "Assessment ID":"初评编号","Submitted At":"提交时间","Owner Name":"业主姓名","Email":"邮箱","Phone":"电话","Preferred Contact":"偏好联系方式",
    "Property Address":"物业地址","City":"城市","Community / Area":"社区 / 区域","Property Details":"物业详情","Property Building Type":"物业建筑类型",
    "Rental Unit Type":"出租单元类型","Property Type":"物业类型","Bedrooms":"卧室数","Bathrooms":"卫生间数","Garage Spaces":"车库车位",
    "Driveway Parking":"车道停车位","Furnished":"家具","Ocean View":"海景","Outdoor Space Type":"户外空间","Fence Status":"围栏状态",
    "Laundry Type":"洗衣安排","Utilities Arrangement":"水电安排","Shared Areas":"共用区域","Pet Friendly":"宠物政策","Existing Suite":"现有套间",
    "Separate Entrance":"独立入口","Separate Kitchen":"独立厨房","Suite Legal Status":"套间合法状态","Suite Permit Status":"套间许可状态",
    "Suite Bedrooms":"套间卧室数","Suite Bathrooms":"套间卫生间数","Can Add Separate Entrance":"可增设独立入口","Can Add Kitchen":"可增设厨房",
    "Suite Hydro Meter":"套间电表","Suite Yard Privacy":"套间庭院隐私","Suite Shared Areas":"套间共用区域","Suite Rent Impact Notes":"套间租金影响备注",
    "Owner Goal and Risk Notes":"业主目标与风险备注","Owner Goal":"业主目标",
    "Target Rent":"目标租金","Available Date":"可出租日期","Timeline Urgency":"时间要求","Next Step":"下一步","Location and STR":"位置与短租",
    "Nearby Commercial Centre":"附近商业中心","Location Notes":"位置备注","Location Rent Premium":"位置租金溢价","Rent Adjustment Factors":"租金调整因素",
    "Airbnb Interest":"短租意向","Principal Residence":"主要住所","Owner Lives On Site":"业主是否住在现场","STR Municipality":"短租所在城市",
    "Third-party Operator Interest":"第三方运营意向","Follow-up Answers":"追问答案","Privacy Note":"隐私说明",
    "Known Issues":"已知问题","Legal Risk Flag":"法规风险标记","Owner Occupancy Related":"业主自住相关","Occupied 12 Months":"过去十二个月出租情况",
    "Owner Occupancy Notes":"业主自住备注","AI Flags":"AI 标记","AI Confidence & Flags":"AI 信心与标记","Service Path":"服务路径",
    "Building and Rental Unit Classification":"建筑与出租单元分类","Overall Assessment":"专业结论摘要","Property Positioning":"物业定位",
    "Property Strengths":"支持价格的因素","Issues to Watch":"限制价格的因素","Rental Strategy Recommendation":"出租策略",
    "Rent Positioning Recommendation":"本地租金判断","Market Risks":"市场风险","Suite Potential Analysis":"套房 / 分租潜力分析",
    "Suite Quality & Privacy Analysis":"套房品质与隐私分析","Location Value Analysis":"地段价值分析","Community & Location Analysis":"社区与位置分析",
    "Education Resources":"教育资源","Medical & Pharmacy":"医疗与药房","Shopping & Daily Convenience":"购物与生活便利",
    "Target Tenant Profile":"目标租客画像","Rent Positioning Judgment":"租金定位判断","Marketing Angles":"营销角度","Risks / Things to Verify":"待核查风险",
    "Airbnb / STR Reminder":"短租法规提醒","Legal Risk Reminder":"法规风险提醒","AI Confidence & Flags (internal)":"AI 内部标记",
    "AI Confidence":"AI 评估信心","Marketing Suggestions":"营销建议","Professional Preliminary Recommendation":"专业初步建议",
    "Owner Goal Alignment":"业主目标匹配","Next Steps":"下一步行动","Recommended Service":"推荐服务方案","Knowledge Links":"知识链接","Disclaimer":"免责声明"
  };
  return labels[label] || label;
}

function propertyStrategyPdfValue_(value, language) {
  if (language !== "zh") return value;
  var values = {"Detached House":"独立屋","Condo":"公寓","Townhouse":"联排屋","Duplex":"双拼屋","Manufactured Home":"活动房屋","Acreage":"大面积土地住宅","Other":"其他","Entire Detached House":"整栋独立屋","Main / Upper Unit":"主层 / 楼上单元","Basement / Secondary Suite":"地下套间 / 第二套房","Entire Condo":"整套公寓","Entire Townhouse":"整套联排屋","Whole House with Main + Suite":"楼上加楼下整体出租","One Duplex Unit":"双拼屋其中一个单元","Room Rental":"单个房间出租","Fully Private":"完全独享","Shared":"共用","No Outdoor Space":"无户外空间","Partial":"部分独享","Not Sure":"不确定","Not sure":"不确定","Fully Fenced":"完全有围栏","Partially Fenced":"部分有围栏","Not Fenced":"没有围栏","Not Applicable":"不适用","Private In-unit":"套内独立洗衣","No Laundry":"无洗衣设施","Separate Meter":"独立电表","Included in Rent":"包含在租金内","Shared by Percentage":"按比例分摊","Shared by Fixed Amount":"按固定金额分摊","Tenant Pays Own Account":"租客自行开户缴费","Long-term Stable Tenant":"寻找长期稳定租客","Rent ASAP":"尽快出租","Maximize rent":"尽量提高租金","Try Airbnb":"尝试短租","Prepare for Sale Later":"为以后出售做准备","AI Marketing Package":"AI 营销方案","Professional Rental Listing":"专业出租挂牌服务","Property Management":"物业管理服务","Not ready yet - keep my intake on file":"暂未准备好，先保留资料","Email":"邮箱","Phone":"电话","SMS":"短信","WeChat":"微信","Yes":"是","No":"否","Unsure":"不确定"};
  return values[normalizeCellText_(value)] || value;
}

function appendPropertyStrategyLocalizedValue_(body, label, value, language) {
  appendPropertyStrategyValue_(body, propertyStrategyPdfLabel_(label, language), propertyStrategyPdfValue_(value, language));
}

function buildPropertyStrategyReportDocument_(found, assessmentId, language, assessmentTextOverride) {
  language = language === "zh" ? "zh" : "en";
  var row = found.displayRow || found.row;
  var headerMap = found.headerMap;
  var ownerName = normalizeCellText_(colVal_(row, headerMap, "Owner Name"));
  var address = normalizeCellText_(colVal_(row, headerMap, "Property Address"));
  var city = normalizeCellText_(colVal_(row, headerMap, "City"));
  var created = normalizeCellText_(colVal_(row, headerMap, "Created At") || colVal_(row, headerMap, "Submitted At"));
  var fileBaseName = [
    "Property_Strategy_Assessment",
    safePropertyStrategyFileNamePart_(assessmentId, "Assessment"),
    safePropertyStrategyFileNamePart_(ownerName || address, "Owner"),
    language.toUpperCase()
  ].join("_");

  var doc = DocumentApp.create(fileBaseName);
  var body = doc.getBody();
  body.clear();
  body.appendParagraph(language === "zh" ? "AI 房产出租策略评估" : "AI Property Strategy Assessment").setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph(language === "zh" ? "内部专业审核版本" : "Internal professional review copy").setHeading(DocumentApp.ParagraphHeading.HEADING2);
  appendPropertyStrategyLocalizedValue_(body, "Assessment ID", assessmentId, language);
  appendPropertyStrategyLocalizedValue_(body, "Submitted At", created, language);
  appendPropertyStrategyLocalizedValue_(body, "Owner Name", ownerName, language);
  appendPropertyStrategyLocalizedValue_(body, "Email", colVal_(row, headerMap, "Email"), language);
  appendPropertyStrategyLocalizedValue_(body, "Phone", colVal_(row, headerMap, "Phone"), language);
  appendPropertyStrategyLocalizedValue_(body, "Preferred Contact", colVal_(row, headerMap, "Preferred Contact"), language);
  appendPropertyStrategyLocalizedValue_(body, "Property Address", address, language);
  appendPropertyStrategyLocalizedValue_(body, "City", city, language);
  appendPropertyStrategyLocalizedValue_(body, "Community / Area", colVal_(row, headerMap, "Community / Area"), language);

  body.appendParagraph(propertyStrategyPdfLabel_("Property Details", language)).setHeading(DocumentApp.ParagraphHeading.HEADING2);
  var buildingType = colVal_(row, headerMap, "Property Building Type");
  var rentalUnitType = colVal_(row, headerMap, "Rental Unit Type");
  if (buildingType || rentalUnitType) {
    appendPropertyStrategyLocalizedValue_(body, "Property Building Type", buildingType, language);
    appendPropertyStrategyLocalizedValue_(body, "Rental Unit Type", rentalUnitType, language);
  } else {
    appendPropertyStrategyLocalizedValue_(body, "Property Type", colVal_(row, headerMap, "Property Type"), language);
  }
  var detailFields = [
    "Bedrooms", "Bathrooms", "Garage Spaces", "Driveway Parking", "Furnished",
    "Ocean View", "Outdoor Space Type", "Fence Status", "Laundry Type", "Utilities Arrangement", "Shared Areas", "Pet Friendly", "Existing Suite",
    "Separate Entrance", "Separate Kitchen",
    "Can Add Kitchen", "Suite Legal Status", "Suite Permit Status", "Suite Hydro Meter",
    "Suite Yard Privacy", "Suite Shared Areas", "Suite Rent Impact Notes"
  ];
  for (var i = 0; i < detailFields.length; i++) appendPropertyStrategyLocalizedValue_(body, detailFields[i], colVal_(row, headerMap, detailFields[i]), language);

  body.appendParagraph(propertyStrategyPdfLabel_("Owner Goal and Risk Notes", language)).setHeading(DocumentApp.ParagraphHeading.HEADING2);
  var goalFields = [
    "Owner Goal", "Target Rent", "Available Date", "Timeline Urgency", "Next Step",
    "Legal Risk Flag", "Owner Occupancy Related", "Occupied 12 Months"
  ];
  for (var g = 0; g < goalFields.length; g++) appendPropertyStrategyLocalizedValue_(body, goalFields[g], colVal_(row, headerMap, goalFields[g]), language);

  body.appendParagraph(propertyStrategyPdfLabel_("Location and STR", language)).setHeading(DocumentApp.ParagraphHeading.HEADING2);
  var locationFields = [
    "Nearby Commercial Centre", "Location Rent Premium",
    "Airbnb Interest", "Principal Residence", "Owner Lives On Site", "STR Municipality",
    "Third-party Operator Interest"
  ];
  for (var l = 0; l < locationFields.length; l++) appendPropertyStrategyLocalizedValue_(body, locationFields[l], colVal_(row, headerMap, locationFields[l]), language);

  var assessmentText = assessmentTextOverride || colVal_(found.row, headerMap, "AI Analysis JSON") ||
    colVal_(found.row, headerMap, "AI Preliminary Assessment") ||
    colVal_(found.row, headerMap, "Preliminary Assessment") ||
    colVal_(found.row, headerMap, "AI Strategy Summary");
  var assessmentJson = parsePropertyStrategyAssessmentJson_(assessmentText);
  if (assessmentJson) {
    // NOTE: kept intentionally close to the previously shipped section order
    // (minimal compatible change only) - propertyPositioning, marketRisks,
    // and nextSteps are the only additions, inserted next to the sections
    // they extend. All previously existing keys/labels are unchanged so
    // older saved reports (generated before this update) still render the
    // same way.
    var sectionOrder = [
      ["propertyClassification", "Building and Rental Unit Classification"],
      ["executiveSummary", "Overall Assessment"],
      ["propertyPositioning", "Property Positioning"],
      ["propertyStrengths", "Property Strengths"],
      ["rentalChallenges", "Issues to Watch"],
      ["suggestedRentalStrategy", "Rental Strategy Recommendation"],
      ["estimatedRentRange", "Rent Positioning Recommendation"],
      ["marketRisks", "Market Risks"],
      ["suiteSplitRentalPotential", "Suite Potential Analysis"],
      ["suiteQualityPrivacy", "Suite Quality & Privacy Analysis"],
      ["locationRentAdjustment", "Location Value Analysis"],
      ["communityLocationAnalysis", "Community & Location Analysis"],
      ["educationResources", "Education Resources"],
      ["medicalPharmacyResources", "Medical & Pharmacy"],
      ["shoppingConvenience", "Shopping & Daily Convenience"],
      ["targetTenantProfile", "Target Tenant Profile"],
      ["communityRentPositioningJudgment", "Rent Positioning Judgment"],
      ["communityMarketingAngles", "Marketing Angles"],
      ["communityRisksToVerify", "Risks / Things to Verify"],
      ["airbnbStrRegulationCheck", "Airbnb / STR Reminder"],
      ["legalComplianceRisk", "Legal Risk Reminder"],
      ["aiConfidenceFlags", "AI Confidence & Flags (internal)"],
      ["aiAssessmentConfidence", "AI Confidence"],
      ["marketingSuggestions", "Marketing Suggestions"],
      ["professionalPreliminaryRecommendation", "Professional Preliminary Recommendation"],
      ["ownerGoalAlignment", "Owner Goal Alignment"],
      ["nextSteps", "Next Steps"],
      ["recommendedNextStep", "Recommended Service"],
      ["knowledgeLinks", "Knowledge Links"],
      ["disclaimer", "Disclaimer"]
    ];
    for (var s = 0; s < sectionOrder.length; s++) {
      if (sectionOrder[s][0] === "knowledgeLinks" && assessmentJson[sectionOrder[s][0]]) {
        appendPropertyStrategyKnowledgeLink_(body, language);
      } else {
        appendPropertyStrategySection_(body, propertyStrategyPdfLabel_(sectionOrder[s][1], language), assessmentJson[sectionOrder[s][0]]);
      }
    }
  } else {
    appendPropertyStrategySection_(body, language === "zh" ? "AI 初步评估" : "AI Preliminary Assessment", assessmentText);
  }

  body.appendParagraph(propertyStrategyPdfLabel_("Privacy Note", language)).setHeading(DocumentApp.ParagraphHeading.HEADING2);
  body.appendParagraph(language === "zh" ? "此 PDF 仅供内部审核，请勿公开分享或移动到公开房源文件夹。" : "This PDF is saved for internal review only. Do not share publicly and do not move it to a public listing folder.");
  doc.saveAndClose();
  return doc;
}

function regeneratePropertyStrategyReport_(assessmentId, auth) {
  assertAdmin_(auth);
  var found = findPropertyStrategyAssessmentRow_(assessmentId);
  return savePropertyStrategyReportForRow_(found, assessmentId);
}

function createPropertyStrategyPdf_(found, assessmentId, folder, language, assessmentText) {
  var doc = buildPropertyStrategyReportDocument_(found, assessmentId, language, assessmentText);
  var docFile = DriveApp.getFileById(doc.getId());
  try {
    var pdfName = safePropertyStrategyFileNamePart_(docFile.getName(), "Property_Strategy_Assessment") + ".pdf";
    var oldFiles = folder.getFilesByName(pdfName);
    while (oldFiles.hasNext()) oldFiles.next().setTrashed(true);
    var pdfFile = folder.createFile(docFile.getAs(MimeType.PDF).setName(pdfName));
    return { url: pdfFile.getUrl(), id: pdfFile.getId() };
  } finally {
    docFile.setTrashed(true);
  }
}

function savePropertyStrategyReportForRow_(found, assessmentId) {
  var headerMap = found.headerMap;
  if (headerMap["Report URL"] === undefined) {
    throw new Error('"' + PROPERTY_STRATEGY_ASSESSMENTS_SHEET + '" is missing required column: "Report URL". Please add this existing output column before regenerating.');
  }

  var cleanAssessmentId = normalizeCellText_(assessmentId);
  var folder;
  try {
    folder = getPropertyStrategyReportsFolder_();
    var reportZhText = colVal_(found.row, headerMap, "Report ZH JSON");
    var reportEnText = colVal_(found.row, headerMap, "Report EN JSON");
    var reportUrl = "";
    var reportUrls = {};
    var driveFileIds = {};
    if (reportZhText && reportEnText && headerMap["Report ZH URL"] !== undefined && headerMap["Report EN URL"] !== undefined) {
      var zhPdf = createPropertyStrategyPdf_(found, cleanAssessmentId, folder, "zh", reportZhText);
      var enPdf = createPropertyStrategyPdf_(found, cleanAssessmentId, folder, "en", reportEnText);
      reportUrls.zh = zhPdf.url; reportUrls.en = enPdf.url;
      driveFileIds.zh = zhPdf.id; driveFileIds.en = enPdf.id;
      found.sheet.getRange(found.rowNumber, headerMap["Report ZH URL"] + 1).setValue(zhPdf.url);
      found.sheet.getRange(found.rowNumber, headerMap["Report EN URL"] + 1).setValue(enPdf.url);
      reportUrl = zhPdf.url;
    } else {
      var legacyText = colVal_(found.row, headerMap, "AI Analysis JSON") || colVal_(found.row, headerMap, "AI Strategy Summary");
      var legacyLanguage = /[\u3400-\u9fff]/.test(legacyText || "") ? "zh" : "en";
      var legacyPdf = createPropertyStrategyPdf_(found, cleanAssessmentId, folder, legacyLanguage, legacyText);
      reportUrl = legacyPdf.url;
      driveFileIds.legacy = legacyPdf.id;
    }
    found.sheet.getRange(found.rowNumber, headerMap["Report URL"] + 1).setValue(reportUrl);
    var guardWarnings = getPropertyStrategyReportGuardWarnings_(found);
    if (headerMap["Status"] !== undefined) found.sheet.getRange(found.rowNumber, headerMap["Status"] + 1).setValue(guardWarnings.length ? "Report Warning" : "Report Generated");
    SpreadsheetApp.flush();

    return {
      success: true, assessmentId: cleanAssessmentId, rowNumber: found.rowNumber,
      reportUrl: reportUrl, reportUrls: reportUrls, driveFileIds: driveFileIds,
      folderId: folder.getId(), folderName: folder.getName(),
      generatedAt: new Date().toISOString(), guardWarnings: guardWarnings,
    };
  } catch (error) {
    if (headerMap["Status"] !== undefined) {
      found.sheet.getRange(found.rowNumber, headerMap["Status"] + 1).setValue("Report Generated - PDF Failed");
      SpreadsheetApp.flush();
    }
    throw error;
  }
}

function getPropertyStrategyReportGuardWarnings_(found) {
  var headerMap = found.headerMap || {};
  var text = colVal_(found.row, headerMap, "AI Analysis JSON") ||
    colVal_(found.row, headerMap, "AI Preliminary Assessment") ||
    colVal_(found.row, headerMap, "Preliminary Assessment") ||
    colVal_(found.row, headerMap, "AI Strategy Summary");
  var assessment = parsePropertyStrategyAssessmentJson_(text);
  if (!assessment || !assessment.outputGuardWarnings) return [];
  if (Object.prototype.toString.call(assessment.outputGuardWarnings) === "[object Array]") {
    return assessment.outputGuardWarnings.map(function(item) { return normalizeCellText_(item); }).filter(Boolean);
  }
  var warning = normalizeCellText_(assessment.outputGuardWarnings);
  return warning ? [warning] : [];
}

function getBriefSourceFolderId_() {
  var folderId = getBriefConfigValue_("SOURCE_DOC_FOLDER_ID");
  if (!folderId) {
    throw new Error('Missing SOURCE_DOC_FOLDER_ID in "' + DAILY_MARKET_BRIEF_CONFIG_SHEET + '".');
  }
  return folderId;
}

function isGreaterNanaimoRentReportFileName_(name) {
  var value = String(name || "");
  var hasReportName = /Greater Nanaimo Daily Rent Report/i.test(value);
  var hasDate = /20\d{2}[-\/]\d{1,2}[-\/]\d{1,2}|20\d{2}年\d{1,2}月\d{1,2}日/.test(value);
  return hasReportName && hasDate;
}

function isSupportedBriefSourceFile_(file) {
  var name = file.getName();
  var isLegacyBrief = /^Daily_BC_Rent_Sale_Intelligence_Brief_/i.test(name);
  var isGreaterNanaimoRentReport = isGreaterNanaimoRentReportFileName_(name);
  if (!isLegacyBrief && !isGreaterNanaimoRentReport) return false;

  var mimeType = file.getMimeType();
  if (mimeType === MimeType.GOOGLE_DOCS) return true;
  if (mimeType === MimeType.PLAIN_TEXT) return true;
  if (mimeType === "text/markdown") return true;
  if (mimeType === "text/x-markdown") return true;
  return /\.md$/i.test(name) || /\.txt$/i.test(name);
}

function getLatestBriefSourceFile_() {
  var rootFolder = DriveApp.getFolderById(getBriefSourceFolderId_());
  var latest = scanBriefFolderForLatestFile_(rootFolder, null);
  if (!latest || !latest.file) {
    throw new Error("No supported Daily Market Brief source file found in configured Drive folder.");
  }
  return latest.file;
}

function scanBriefFolderForLatestFile_(folder, latest) {
  var files = folder.getFiles();
  while (files.hasNext()) {
    var file = files.next();
    if (!isSupportedBriefSourceFile_(file)) continue;
    var fileDate = getBriefSourceDateForFile_(file);
    if (!latest || fileDate.getTime() > latest.date.getTime()) {
      latest = { file: file, date: fileDate };
    }
  }

  var subfolders = folder.getFolders();
  while (subfolders.hasNext()) {
    latest = scanBriefFolderForLatestFile_(subfolders.next(), latest);
  }
  return latest;
}

function getBriefSourceDateForFile_(file) {
  var fromName = parseBriefDateFromText_(file.getName());
  if (fromName) return fromName;
  return file.getLastUpdated();
}

function parseBriefSourceText_(file) {
  if (file.getMimeType() === MimeType.GOOGLE_DOCS) {
    return DocumentApp.openById(file.getId()).getBody().getText();
  }
  var blob = file.getBlob();
  return blob.getDataAsString("UTF-8");
}

function parseBriefDateFromText_(text) {
  var value = normalizeCellText_(text);
  if (!value) return null;

  var compact = value.match(/(20\d{2})(\d{2})(\d{2})/);
  if (compact) {
    return new Date(Number(compact[1]), Number(compact[2]) - 1, Number(compact[3]));
  }

  var dateTime = value.match(/^(20\d{2})[-\/](\d{1,2})[-\/](\d{1,2})\s+(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (dateTime) {
    var hour = Number(dateTime[4]) % 12;
    if (dateTime[6].toUpperCase() === "PM") hour += 12;
    return new Date(Number(dateTime[1]), Number(dateTime[2]) - 1, Number(dateTime[3]), hour, Number(dateTime[5]));
  }

  var dashed = value.match(/(20\d{2})[-\/](\d{1,2})[-\/](\d{1,2})/);
  if (dashed) {
    return new Date(Number(dashed[1]), Number(dashed[2]) - 1, Number(dashed[3]));
  }

  var chineseDate = value.match(/(20\d{2})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/);
  if (chineseDate) {
    return new Date(Number(chineseDate[1]), Number(chineseDate[2]) - 1, Number(chineseDate[3]));
  }

  return null;
}

function extractBriefSection_(text, startMarkers, endMarkers) {
  var start = -1;
  var i;
  for (i = 0; i < startMarkers.length; i++) {
    var idx = text.indexOf(startMarkers[i]);
    if (idx >= 0 && (start < 0 || idx < start)) start = idx;
  }
  if (start < 0) return "";

  var end = text.length;
  for (i = 0; i < endMarkers.length; i++) {
    var endIdx = text.indexOf(endMarkers[i], start + 1);
    if (endIdx >= 0 && endIdx < end) end = endIdx;
  }
  return text.slice(start, end).trim();
}

function escapeRegex_(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function lineMatchesAnyPattern_(line, patterns) {
  if (!line || !patterns || !patterns.length) return false;
  for (var i = 0; i < patterns.length; i++) {
    if (patterns[i].test(line)) return true;
  }
  return false;
}

function isMajorHeadingLine_(line) {
  if (!line) return false;
  if (/^\s*#{1,6}\s+/.test(line)) return true;
  if (/^\s*\d+[\.\)]\s+/.test(line)) return true;
  if (/^\s*(section|part|chapter)\b/i.test(line)) return true;
  return false;
}

function extractBriefSectionByPatterns_(text, startPatterns, endPatterns) {
  if (!text) return "";

  var lines = text.replace(/\r/g, "\n").split("\n");
  var startIndex = -1;
  var i;

  for (i = 0; i < lines.length; i++) {
    var line = normalizeCellText_(lines[i]);
    if (!line) continue;
    if (!isMajorHeadingLine_(line)) continue;
    if (lineMatchesAnyPattern_(line, startPatterns)) {
      startIndex = i;
      break;
    }
  }

  if (startIndex < 0) return "";

  var endIndex = lines.length;
  for (i = startIndex + 1; i < lines.length; i++) {
    var candidate = normalizeCellText_(lines[i]);
    if (!candidate) continue;
    if (!isMajorHeadingLine_(candidate)) continue;
    if (lineMatchesAnyPattern_(candidate, endPatterns)) {
      endIndex = i;
      break;
    }
  }

  return lines.slice(startIndex, endIndex).join("\n").trim();
}

function extractBriefSectionSmart_(text, startMarkers, endMarkers, startPatterns, endPatterns) {
  var exact = extractBriefSection_(text, startMarkers || [], endMarkers || []);
  if (exact) return exact;
  return extractBriefSectionByPatterns_(text, startPatterns || [], endPatterns || []);
}

function cleanBriefSection_(section) {
  if (!section) return "";
  return section
    .replace(/\r/g, "\n")
    .replace(/^#{1,6}\s.*$/gm, "")
    .replace(/^\*{2}([^*]+)\*{2}$/gm, "$1")
    .replace(/^---+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function sectionLines_(section) {
  var cleaned = cleanBriefSection_(section);
  if (!cleaned) return [];
  var rawLines = cleaned.split("\n");
  var lines = [];
  for (var i = 0; i < rawLines.length; i++) {
    var line = rawLines[i]
      .replace(/^\s*[-*]\s*/, "")
      .replace(/^\s*\d+\.\s*/, "")
      .replace(/\*\*/g, "")
      .trim();
    if (!line) continue;
    if (/^(中文版|CHINESE VERSION|ENGLISH VERSION|英文版)$/i.test(line)) continue;
    if (/^(政策与利率更新|BC租赁市场概览|BC房屋销售市场概览|纳奈莫本地市场|房东与投资者行动建议|微信分享版本)$/i.test(line)) continue;
    if (/^(POLICY & INTEREST RATE UPDATE|BC RENTAL MARKET OVERVIEW|BC HOME SALE MARKET OVERVIEW|NANAIMO LOCAL MARKET|LANDLORD & INVESTOR ACTION NOTES|WECHAT SHARE VERSION)$/i.test(line)) continue;
    if (/^Data Sources/i.test(line)) break;
    if (/^Report Generated/i.test(line)) break;
    if (/^Next Update/i.test(line)) break;
    lines.push(line);
  }
  return lines;
}

function summaryFromSection_(section, maxLines) {
  var lines = sectionLines_(section);
  return lines.slice(0, maxLines || 2).join(" ");
}

function summaryFromSectionSentence_(section) {
  var summary = summaryFromSection_(section, 1);
  if (!summary) return "";
  var match = summary.match(/^(.+?[。！？.!?])(?:\s|$)/);
  return match ? match[1].trim() : summary;
}

function normalizeMarketSummaryForDuplicateCheck_(value) {
  return normalizeCellText_(value)
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]/gu, "");
}

function guardDuplicateMarketSummaries_(record) {
  var fields = [
    "bcRentalSummary",
    "bcSaleSummary",
    "nanaimoRentalSummary",
    "nanaimoSaleSummary",
  ];
  var seen = {};
  var duplicates = [];

  for (var i = 0; i < fields.length; i++) {
    var field = fields[i];
    var normalized = normalizeMarketSummaryForDuplicateCheck_(record[field]);
    if (!normalized) continue;
    if (seen[normalized]) {
      duplicates.push(field + " duplicates " + seen[normalized]);
      record[field] = "待更新";
      continue;
    }
    seen[normalized] = field;
  }

  return duplicates;
}

function formatBriefActionNotes_(section) {
  var lines = sectionLines_(section);
  var formatted = [];
  for (var i = 0; i < lines.length; i++) {
    formatted.push((i + 1) + ". " + lines[i]);
  }
  return formatted.join("\n");
}

function formatWechatShareText_(section) {
  var lines = sectionLines_(section);
  return lines.join("\n");
}

function buildWebsiteSummary_(englishRental, englishSale, englishNanaimoRental, englishActions) {
  var parts = [];
  var rentalLead = summaryFromSectionSentence_(englishRental);
  var saleLead = summaryFromSectionSentence_(englishSale);
  var nanaimoLead = summaryFromSectionSentence_(englishNanaimoRental);
  var actionLead = sectionLines_(englishActions)[0] || "";

  if (rentalLead) parts.push(rentalLead);
  if (saleLead) parts.push(saleLead);
  if (nanaimoLead) parts.push(nanaimoLead);
  if (actionLead) parts.push("Focus now: " + actionLead.replace(/\.$/, "") + ".");

  return parts.join(" ");
}

function extractMortgageNotes_(englishPolicySection) {
  var lines = sectionLines_(englishPolicySection);
  var picked = [];
  for (var i = 0; i < lines.length; i++) {
    if (/rate|mortgage|CMHC|amortization|insured/i.test(lines[i])) {
      picked.push(lines[i]);
    }
    if (picked.length >= 3) break;
  }
  return picked.join(" ");
}

function extractMarketDataNotes_(englishRentalSection, englishSaleSection, englishNanaimoRentalSection) {
  var parts = [];
  var rentalLead = summaryFromSectionSentence_(englishRentalSection);
  var saleLead = summaryFromSectionSentence_(englishSaleSection);
  var nanaimoLead = summaryFromSectionSentence_(englishNanaimoRentalSection);
  if (rentalLead) parts.push(rentalLead);
  if (saleLead) parts.push(saleLead);
  if (nanaimoLead) parts.push(nanaimoLead);
  return parts.join(" ");
}

function buildFallbackSummaryFromText_(text, keywords, maxLines) {
  if (!text) return "";
  var lines = sectionLines_(text);
  if (!lines.length) return "";

  var picked = [];
  for (var i = 0; i < lines.length; i++) {
    if (keywords && keywords.length) {
      var matched = false;
      for (var j = 0; j < keywords.length; j++) {
        if (keywords[j].test(lines[i])) {
          matched = true;
          break;
        }
      }
      if (!matched) continue;
    }
    picked.push(lines[i]);
    if (picked.length >= (maxLines || 2)) break;
  }

  if (!picked.length) {
    picked = lines.slice(0, maxLines || 2);
  }
  return picked.join(" ");
}

function parseDailyMarketBriefRecord_(file) {
  var text = parseBriefSourceText_(file);
  if (!normalizeCellText_(text)) {
    throw new Error("Latest report file is empty.");
  }

  var isGreaterNanaimoRentReport = isGreaterNanaimoRentReportFileName_(file.getName());
  if (isGreaterNanaimoRentReport) {
    var reportText = normalizeDailyRentReportText_(text);
    var reportLines = reportText.split("\n").filter(function(line) { return !!line; });
    var reportTitle = reportLines[0] || file.getName();
    var reportSummary = reportLines.slice(0, 4).join(" ");
    var reportDateValue = parseBriefDateFromText_(file.getName()) ||
      parseBriefDateFromText_(reportTitle) ||
      file.getLastUpdated();
    return {
      title: reportTitle,
      dateText: Utilities.formatDate(reportDateValue, Session.getScriptTimeZone(), "yyyy-MM-dd"),
      dateValue: reportDateValue,
      briefType: "Greater Nanaimo Daily Rent Report",
      language: "EN",
      sourceDocLink: "https://drive.google.com/file/d/" + file.getId() + "/view",
      policySummary: "",
      bcRentalSummary: "",
      bcSaleSummary: "",
      nanaimoRentalSummary: reportSummary,
      nanaimoSaleSummary: "",
      mortgageNotes: "",
      marketDataNotes: reportText,
      landlordActionNotes: "",
      wechatShareText: reportText,
      websiteSummary: reportSummary,
      fullContent: reportText,
      status: "Published",
      sourceFileId: file.getId(),
      sourceFileName: file.getName(),
    };
  }

  var titleMatch = text.match(/^#\s+(.+)$/m);
  var title = titleMatch ? normalizeCellText_(titleMatch[1]) : normalizeCellText_(file.getName());

  var dateValue = parseBriefDateFromText_(file.getName()) ||
    parseBriefDateFromText_(title) ||
    parseBriefDateFromText_(text) ||
    file.getLastUpdated();
  var dateText = Utilities.formatDate(dateValue, Session.getScriptTimeZone(), "yyyy-MM-dd");

  var zhPolicy = extractBriefSectionSmart_(
    text,
    ["## 1. 政策与利率更新", "1. 政策与利率更新"],
    ["## 2. BC租赁市场概览", "2. BC租赁市场概览"],
    [/政策/i, /利率/i, /央行/i],
    [/BC.*租赁/i, /租赁市场/i]
  );
  var zhRental = extractBriefSectionSmart_(
    text,
    ["## 2. BC住宅租赁市场概览", "## 2. BC租赁市场概览", "2. BC住宅租赁市场概览", "2. BC租赁市场概览"],
    ["## 3. BC房屋销售市场概览", "3. BC房屋销售市场概览"],
    [/BC\s*[住宅房屋]*\s*租赁市场\s*[：:—–-]*\s*概览/i, /BC.*租赁/i, /租赁市场/i],
    [/房屋销售/i, /买卖市场/i, /销售市场/i]
  );
  var zhSale = extractBriefSectionSmart_(
    text,
    ["## 3. BC房屋销售市场概览", "3. BC房屋销售市场概览"],
    ["## 4. 纳奈莫本地市场", "4. 纳奈莫本地市场"],
    [/BC\s*房屋\s*销售市场\s*[：:—–-]*\s*概览/i, /房屋销售/i, /买卖市场/i, /销售市场/i],
    [/纳奈莫\s*本地市场/i, /纳奈莫/i, /nanaimo/i]
  );
  var zhNanaimo = extractBriefSectionSmart_(
    text,
    ["## 4. 纳奈莫本地市场", "4. 纳奈莫本地市场"],
    ["## 5. 房东与投资者行动建议", "5. 房东与投资者行动建议"],
    [/纳奈莫\s*本地市场\s*[：:—–-]*/i, /纳奈莫/i, /nanaimo/i],
    [/行动建议/i, /房东/i, /投资者/i]
  );
  var zhActions = extractBriefSectionSmart_(
    text,
    ["## 5. 房东与投资者行动建议", "5. 房东与投资者行动建议"],
    ["## 6. 微信分享版本", "6. 微信分享版本"],
    [/行动建议/i, /房东/i, /投资者/i],
    [/微信/i, /wechat/i, /分享/i]
  );
  var zhWechat = extractBriefSectionSmart_(
    text,
    ["## 6. 微信分享版本", "6. 微信分享版本"],
    ["# ENGLISH VERSION", "ENGLISH VERSION 英文版"],
    [/微信/i, /wechat/i, /分享/i],
    [/english version/i, /英文版/i]
  );

  var zhNanaimoRental = extractBriefSectionSmart_(
    zhNanaimo,
    ["### 租赁市场——本地强势表现", "### 租赁市场", "租赁市场——本地强势表现"],
    ["### 房屋销售", "房屋销售"],
    [/租赁市场\s*[：:—–-]*/i, /租金/i, /空置率/i],
    [/房屋销售/i, /买卖/i]
  );
  var zhNanaimoSale = extractBriefSectionSmart_(
    zhNanaimo,
    ["### 房屋销售", "房屋销售"],
    ["### 房东机会", "房东机会"],
    [/房屋\s*销售\s*[：:—–-]*/i, /买卖/i],
    [/房东机会/i, /行动/i]
  );

  var enPolicy = extractBriefSectionSmart_(
    text,
    ["## 1. POLICY & INTEREST RATE UPDATE", "1. POLICY & INTEREST RATE UPDATE"],
    ["## 2. BC RENTAL MARKET OVERVIEW", "2. BC RENTAL MARKET OVERVIEW"],
    [/policy/i, /interest rate/i, /bank of canada/i, /mortgage/i],
    [/bc.*rental/i, /rental market/i]
  );
  var enRental = extractBriefSectionSmart_(
    text,
    ["## 2. BC RENTAL MARKET OVERVIEW", "2. BC RENTAL MARKET OVERVIEW"],
    ["## 3. BC HOME SALE MARKET OVERVIEW", "2. BC HOME SALE MARKET OVERVIEW"],
    [/bc.*rental/i, /rental market/i],
    [/home sale/i, /\bsales?\b/i, /housing market/i]
  );
  var enSale = extractBriefSectionSmart_(
    text,
    ["## 3. BC HOME SALE MARKET OVERVIEW", "3. BC HOME SALE MARKET OVERVIEW"],
    ["## 4. NANAIMO LOCAL MARKET", "4. NANAIMO LOCAL MARKET"],
    [/home sale/i, /\bsales?\b/i, /housing market/i],
    [/nanaimo/i]
  );
  var enNanaimo = extractBriefSectionSmart_(
    text,
    ["## 4. NANAIMO LOCAL MARKET", "4. NANAIMO LOCAL MARKET"],
    ["## 5. LANDLORD & INVESTOR ACTION NOTES", "5. LANDLORD & INVESTOR ACTION NOTES"],
    [/nanaimo/i],
    [/landlord/i, /investor/i, /action/i]
  );
  var enActions = extractBriefSectionSmart_(
    text,
    ["## 5. LANDLORD & INVESTOR ACTION NOTES", "5. LANDLORD & INVESTOR ACTION NOTES"],
    ["## 6. WECHAT SHARE VERSION", "6. WECHAT SHARE VERSION"],
    [/landlord/i, /investor/i, /action/i, /next steps/i],
    [/wechat/i, /share version/i]
  );
  var enWechat = extractBriefSectionSmart_(
    text,
    ["## 6. WECHAT SHARE VERSION", "6. WECHAT SHARE VERSION"],
    ["Data Sources", "Report Generated", "Next Update"],
    [/wechat/i, /share version/i],
    [/data sources/i, /report generated/i, /next update/i]
  );
  var enNanaimoRental = extractBriefSectionSmart_(
    enNanaimo,
    ["### Rental Market—Local Outperformance", "### Rental Market", "Rental Market—Local Outperformance"],
    ["### Rental Supply", "### Home Sales", "Home Sales"],
    [/rental market/i, /rent/i, /vacancy/i],
    [/home sales/i, /sales/i]
  );
  var enNanaimoSale = extractBriefSectionSmart_(
    enNanaimo,
    ["### Home Sales", "Home Sales"],
    ["### Landlord Opportunity", "Landlord Opportunity"],
    [/home sales/i, /\bsales?\b/i],
    [/landlord opportunity/i, /opportunity/i]
  );

  var policySummary = summaryFromSection_(zhPolicy || enPolicy, 3) ||
    buildFallbackSummaryFromText_(text, [/政策|利率|央行|policy|rate|mortgage|bank of canada/i], 3);
  var bcRentalSummary = summaryFromSection_(zhRental || enRental, 3) ||
    buildFallbackSummaryFromText_(text, [/bc.*租赁|租赁市场|rent|rental|vacancy/i], 3);
  var bcSaleSummary = summaryFromSection_(zhSale || enSale, 3) ||
    buildFallbackSummaryFromText_(text, [/销售|买卖|sale|sales|benchmark|inventory/i], 3);
  var nanaimoRentalSummary = summaryFromSection_(zhNanaimoRental || enNanaimoRental, 3) ||
    buildFallbackSummaryFromText_(text, [/纳奈莫|nanaimo|rent|rental|vacancy/i], 3);
  var nanaimoSaleSummary = summaryFromSection_(zhNanaimoSale || enNanaimoSale, 2) ||
    buildFallbackSummaryFromText_(text, [/纳奈莫|nanaimo|sale|sales|inventory|price/i], 2);
  var landlordActionNotes = formatBriefActionNotes_(zhActions || enActions) ||
    buildFallbackSummaryFromText_(text, [/建议|行动|策略|landlord|investor|action|focus/i], 4);
  var wechatShareText = formatWechatShareText_(zhWechat || enWechat) ||
    buildFallbackSummaryFromText_(text, [/微信|wechat|share/i], 5) ||
    buildFallbackSummaryFromText_(text, [], 5);
  var websiteSummary = buildWebsiteSummary_(enRental || zhRental, enSale || zhSale, enNanaimoRental || zhNanaimoRental || zhNanaimo, enActions || zhActions) ||
    buildFallbackSummaryFromText_(text, [], 4);

  return {
    title: title,
    dateText: dateText,
    dateValue: dateValue,
    briefType: "BC Rent & Sale Intelligence Brief",
    language: getBriefConfigValue_("DEFAULT_LANGUAGE") || "CN_EN",
    sourceDocLink: "https://drive.google.com/file/d/" + file.getId() + "/view",
    policySummary: policySummary,
    bcRentalSummary: bcRentalSummary,
    bcSaleSummary: bcSaleSummary,
    nanaimoRentalSummary: nanaimoRentalSummary,
    nanaimoSaleSummary: nanaimoSaleSummary,
    mortgageNotes: extractMortgageNotes_(enPolicy),
    marketDataNotes: extractMarketDataNotes_(enRental, enSale, enNanaimoRental),
    landlordActionNotes: landlordActionNotes,
    wechatShareText: wechatShareText,
    websiteSummary: websiteSummary,
    fullContent: normalizeCellText_(text),
    status: "Published",
    sourceFileId: file.getId(),
    sourceFileName: file.getName(),
  };
}

function normalizeDailyRentReportText_(text) {
  return String(text || "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map(function(line) { return line.replace(/\s+$/g, "").trim(); })
    .filter(function(line) { return !!line; })
    .join("\n");
}

function generateBriefId_(sheet, headerMap, dateText) {
  var lastRow = sheet.getLastRow();
  var next = 1;
  if (lastRow >= 2) {
    var values = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
    for (var i = 0; i < values.length; i++) {
      var rowDate = normalizeCellText_(colVal_(values[i], headerMap, "Date"));
      if (rowDate !== dateText) continue;
      next += 1;
    }
  }
  var suffix = ("000" + next).slice(-3);
  return "BRIEF-" + dateText + "-" + suffix;
}

function findExistingBriefRow_(sheet, headerMap, record) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  var values = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    var sourceLink = normalizeCellText_(colVal_(row, headerMap, "Source Doc Link"));
    var rowDate = normalizeCellText_(colVal_(row, headerMap, "Date"));
    if (sourceLink && sourceLink === record.sourceDocLink) return i + 2;
    if (rowDate === record.dateText && normalizeCellText_(colVal_(row, headerMap, "Title")) === record.title) return i + 2;
  }
  return 0;
}

function upsertDailyMarketBriefRecord_(record, updatedBy) {
  var sheet = getBriefSheet_();
  var duplicateWarnings = guardDuplicateMarketSummaries_(record);
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var headerMap = getHeaderMap_(sheet);
  var rowNumber = findExistingBriefRow_(sheet, headerMap, record);
  var tz = Session.getScriptTimeZone();
  var nowText = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd hh:mm a z");
  var briefId = rowNumber
    ? normalizeCellText_(sheet.getRange(rowNumber, headerMap["Brief ID"] + 1).getValue())
    : generateBriefId_(sheet, headerMap, record.dateText);

  var row = [];
  for (var i = 0; i < headers.length; i++) {
    var header = normalizeCellText_(headers[i]);
    if (header === "Brief ID") row.push(briefId);
    else if (header === "Date") row.push(record.dateText);
    else if (header === "Brief Type") row.push(record.briefType);
    else if (header === "Language") row.push(record.language);
    else if (header === "Title") row.push(record.title);
    else if (header === "Source Doc Link") row.push(record.sourceDocLink);
    else if (header === "Policy Summary") row.push(record.policySummary);
    else if (header === "BC Rental Summary") row.push(record.bcRentalSummary);
    else if (header === "BC Sale Summary") row.push(record.bcSaleSummary);
    else if (header === "Nanaimo Rental Summary") row.push(record.nanaimoRentalSummary);
    else if (header === "Nanaimo Sale Summary") row.push(record.nanaimoSaleSummary);
    else if (header === "Mortgage / Interest Notes") row.push(record.mortgageNotes);
    else if (header === "Market Data Notes") row.push(record.marketDataNotes);
    else if (header === "Landlord Action Notes") row.push(record.landlordActionNotes);
    else if (header === "WeChat Share Text") row.push(record.wechatShareText);
    else if (header === "Website Summary") row.push(record.websiteSummary);
    else if (header === "Full Content") row.push(record.fullContent);
    else if (header === "Status") row.push(record.status);
    else if (header === "Created At") row.push(rowNumber ? sheet.getRange(rowNumber, i + 1).getValue() : nowText);
    else if (header === "Updated At") row.push(nowText);
    else row.push(rowNumber ? sheet.getRange(rowNumber, i + 1).getValue() : "");
  }

  if (rowNumber) {
    sheet.getRange(rowNumber, 1, 1, row.length).setValues([row]);
  } else {
    rowNumber = sheet.getLastRow() + 1;
    sheet.getRange(rowNumber, 1, 1, row.length).setValues([row]);
  }

  logBriefSync_(
    record.sourceFileName,
    "syncDailyMarketBrief",
    rowNumber ? "SUCCESS" : "SUCCESS",
    "Upserted row " + rowNumber + " for " + record.dateText,
    updatedBy || "Apps Script"
  );

  if (duplicateWarnings.length) {
    logBriefSync_(
      record.sourceFileName,
      "duplicateSummaryGuard",
      "WARNING",
      duplicateWarnings.join("; ") + ". Later duplicate field set to 待更新.",
      updatedBy || "Apps Script"
    );
  }

  return {
    rowNumber: rowNumber,
    briefId: briefId,
    date: record.dateText,
    title: record.title,
    sourceFileId: record.sourceFileId,
    sourceFileName: record.sourceFileName,
  };
}

function syncDailyMarketBriefFromLatestReport_() {
  var file = getLatestBriefSourceFile_();
  var record = parseDailyMarketBriefRecord_(file);
  return upsertDailyMarketBriefRecord_(record, "Apps Script auto sync");
}

function syncDailyMarketBriefFromLatestReport() {
  try {
    return syncDailyMarketBriefFromLatestReport_();
  } catch (ex) {
    logBriefSync_("Daily Market Brief", "syncDailyMarketBrief", "ERROR", ex.message, "Apps Script");
    throw ex;
  }
}

function installDailyMarketBriefAutoSync() {
  removeDailyMarketBriefAutoSync();
  ScriptApp.newTrigger(DAILY_MARKET_BRIEF_SYNC_HANDLER)
    .timeBased()
    .everyHours(1)
    .create();
  logBriefSync_("Daily Market Brief", "installTrigger", "SUCCESS", "Installed hourly auto sync trigger.", "Apps Script");
  return { installed: true, handler: DAILY_MARKET_BRIEF_SYNC_HANDLER, interval: "hourly" };
}

function removeDailyMarketBriefAutoSync() {
  var triggers = ScriptApp.getProjectTriggers();
  var removed = 0;
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === DAILY_MARKET_BRIEF_SYNC_HANDLER) {
      ScriptApp.deleteTrigger(triggers[i]);
      removed += 1;
    }
  }
  if (removed) {
    logBriefSync_("Daily Market Brief", "removeTrigger", "SUCCESS", "Removed " + removed + " trigger(s).", "Apps Script");
  }
  return { removed: removed };
}

// ── System Settings helpers ───────────────────────────────────────────────────

function getSystemSetting_(key) {
  try {
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var sheet = ss.getSheetByName(SYSTEM_SETTINGS_SHEET);
    if (!sheet) return null;
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return null;
    var rows = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][0]).trim() === key) {
        var val = String(rows[i][1] || "").trim();
        return val || null;
      }
    }
    return null;
  } catch (_) { return null; }
}

function setSystemSetting_(key, value, updatedBy) {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(SYSTEM_SETTINGS_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(SYSTEM_SETTINGS_SHEET);
    var hdr = sheet.getRange(1, 1, 1, 4);
    hdr.setValues([["Setting Key", "Setting Value", "Updated At", "Updated By"]]);
    hdr.setFontWeight("bold").setBackground("#E8F0FE");
  }
  var lastRow = sheet.getLastRow();
  var now = new Date().toISOString();
  if (lastRow >= 2) {
    var rows = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][0]).trim() === key) {
        sheet.getRange(i + 2, 2, 1, 3).setValues([[value, now, updatedBy || ""]]);
        return;
      }
    }
  }
  sheet.appendRow([key, value, now, updatedBy || ""]);
}

// ── Admin Settings action handlers ───────────────────────────────────────────
// Admin sign-in lives in AdminAuth.gs (password + TOTP, gateway-held session).
// The old reusable "admin access code" is no longer accepted anywhere.

function getAdminSettings_(auth) {
  assertAdmin_(auth);
  var props = PropertiesService.getScriptProperties();
  return {
    mfaEnrolled: !!props.getProperty(ADMIN_AUTH_KEYS_.TOTP),
    recoveryCodesRemaining: adminAuthRecoveryHashes_().length,
    passwordUpdatedAt: props.getProperty(ADMIN_AUTH_KEYS_.PASSWORD_UPDATED) || null,
  };
}

function resolveAccessContext_(payload, moduleName, options) {
  payload = payload || {};
  options = options || {};
  // Admin = a gateway-signed live MFA session, or a verified single-use upload
  // ticket (AdminAuth.gs). A raw admin access code is never accepted.
  if (options.allowAdmin !== false && adminAuthResolveRequest_(payload)) {
    return { mode: "admin", module: moduleName || "" };
  }
  delete payload.adminAccessCode;

  if (options.allowNoAccess) {
    return { mode: "public", module: moduleName || "" };
  }

  throw new Error("Admin access required.");
}

function assertAdmin_(auth) {
  if (!auth || auth.mode !== "admin") throw new Error("Admin access required.");
}

function tryParse_(str, fallback) {
  if (!str) return fallback;
  try { return JSON.parse(str) || fallback; }
  catch (_) { return fallback; }
}

function extractJointEmploymentParts_(rawValue) {
  var raw = String(rawValue || "").trim();
  if (!raw) return { status: "", source: "" };
  var statusMatch = raw.match(/(?:^|\n)Status:\s*(.*?)(?:\n|$)/);
  var sourceMatch = raw.match(/(?:^|\n)Employer \/ Income Source:\s*(.*?)(?:\n|$)/);
  if (statusMatch || sourceMatch) {
    return {
      status: statusMatch ? String(statusMatch[1] || "").trim() : "",
      source: sourceMatch ? String(sourceMatch[1] || "").trim() : "",
    };
  }
  return { status: raw, source: "" };
}

function extractSupportingDocsChoice_(rawValue, label) {
  var raw = String(rawValue || "").trim();
  if (!raw) return "";
  var marker = label + ":";
  var start = raw.indexOf(marker);
  if (start === -1) return "";
  return raw.substring(start + marker.length).split("|")[0].trim();
}

// Handles both legacy comma-separated strings ("Facebook, WeChat")
// and JSON arrays ('["Facebook","WeChat"]') stored in the Platforms column.
function parsePlatforms_(val) {
  if (!val) return [];
  try {
    var parsed = JSON.parse(val);
    if (Array.isArray(parsed)) return parsed;
  } catch (_) {}
  return String(val).split(",").map(function(s) { return s.trim(); }).filter(Boolean);
}

// ── Listings ──────────────────────────────────────────────────────────────────

// Public reads (anonymous /rentals and /apply visitors) are identical for
// every visitor, so they're safe to share across requests via CacheService.
// Admin reads are never cached — an admin must see their own edit immediately.
var PUBLIC_LISTINGS_CACHE_KEY = "publicListingsJson_v1";
var PUBLIC_LISTING_COVER_CACHE_PREFIX = "pubCover_";
// 15 minutes, not 5: a 5-minute-triggered warmup (see
// installPublicListingCoverWarmupTrigger below) refreshes the cover cache 3x
// within this window, so it should always be warm for real visitors even if
// one warmup run is delayed or skipped.
var PUBLIC_CACHE_TTL_SECONDS = 900;

function invalidatePublicListingsCache_() {
  try {
    CacheService.getScriptCache().remove(PUBLIC_LISTINGS_CACHE_KEY);
  } catch (ex) {
    // Cache is a pure optimization on top of the Sheet/Drive source of truth
    // — never let a cache failure block a write.
  }
}

// Per-listing cover cache key, not a single combined key: a combined
// bundle for every published listing serialized to well over the
// CacheService 100KB-per-value limit in production (measured ~280KB for 20
// listings), which made cache.put() throw on every request — silently
// swallowed, so the cache never actually engaged and every request paid
// the full serial Drive-scan cost (25-40s+). Keying per listing keeps each
// cached value small and lets most listings stay warm even when one
// listing's own photos just changed.
function invalidatePublicListingCoverCache_(listingId) {
  if (!listingId) return;
  try {
    CacheService.getScriptCache().remove(PUBLIC_LISTING_COVER_CACHE_PREFIX + listingId);
  } catch (ex) {
    // Cache is a pure optimization — never let a cache failure block a write.
  }
}

function getListings_(auth) {
  var isPublic = !!auth && auth.mode === "public";
  var cache = isPublic ? CacheService.getScriptCache() : null;
  if (cache) {
    var cached = cache.get(PUBLIC_LISTINGS_CACHE_KEY);
    if (cached) {
      try { return JSON.parse(cached); } catch (ex) { /* fall through and rebuild */ }
    }
  }

  var sheet = getSheet_(LISTINGS_SHEET);
  ensureHeaders_(sheet, LISTING_HEADERS);
  var last = sheet.getLastRow();
  if (last < 2) return [];

  var numCols   = sheet.getLastColumn();
  var headerMap = getHeaderMap_(sheet);
  var data      = sheet.getRange(2, 1, last - 1, numCols).getValues();
  // Anonymous /rentals and /apply visitors never see these fields (stripped
  // below by sanitizeListingForAccess_) — skip parsing them at all for that
  // case. Admin and any internal no-auth caller (e.g. syncAllVideoUrls_ run
  // from the Apps Script editor) still get full data.

  var result = data
    .map(function(row) { return rowToListing_(row, headerMap, isPublic); })
    .filter(function(l) { return canAccessListingRecord_(l, auth); })
    .map(function(l) { return sanitizeListingForAccess_(l, auth); })
    .filter(function(l) { return !!l.id; });

  if (cache) {
    try { cache.put(PUBLIC_LISTINGS_CACHE_KEY, JSON.stringify(result), PUBLIC_CACHE_TTL_SECONDS); } catch (ex) {
      // Payload over the 100KB CacheService limit, or cache unavailable — safe to skip.
    }
  }
  return result;
}

// Batched replacement for the old per-listing getListingFolder +
// getListingSubfolder calls the public /rentals grid used to make once per
// card (2 Apps Script round trips x N listings). This does the same Drive
// reads server-side in one execution and returns every listing's root photo
// list + 03_Cover_Images subfolder list keyed by listing id, so the browser
// makes exactly one request no matter how many listings are published.
// Cover *selection* still happens on the frontend (resolveRentalListingCover)
// so the picked photo is identical to what the per-listing calls produced.
function getPublicListingCoverBundle_() {
  var cache = CacheService.getScriptCache();

  var sheet = getSheet_(LISTINGS_SHEET);
  ensureHeaders_(sheet, LISTING_HEADERS);
  var last = sheet.getLastRow();
  var bundle = {};
  if (last < 2) return bundle;

  var numCols   = sheet.getLastColumn();
  var headerMap = getHeaderMap_(sheet);
  var data      = sheet.getRange(2, 1, last - 1, numCols).getValues();
  var publicAuth = { mode: "public" };

  var publishedListings = [];
  for (var i = 0; i < data.length; i++) {
    var listing = rowToListing_(data[i], headerMap, true);
    if (!listing.id || !canAccessListingRecord_(listing, publicAuth)) continue;
    publishedListings.push(listing);
  }

  var cacheKeys = publishedListings.map(function(l) { return PUBLIC_LISTING_COVER_CACHE_PREFIX + l.id; });
  var cached = cacheKeys.length ? cache.getAll(cacheKeys) : {};
  var toCache = {};

  publishedListings.forEach(function(listing) {
    var key = PUBLIC_LISTING_COVER_CACHE_PREFIX + listing.id;
    if (cached[key]) {
      try {
        bundle[listing.id] = JSON.parse(cached[key]);
        return;
      } catch (ex) { /* fall through and rebuild this listing's entry */ }
    }

    var entry;
    var folderId = extractDriveFolderId_(listing.driveFolderLink || "");
    if (!folderId) {
      entry = { rootFiles: [], coverFiles: [] };
    } else {
      try {
        var folder = DriveApp.getFolderById(folderId);
        var rootFiles = listDriveMediaFiles_(folder, { includeVideos: false });
        var coverFiles = [];
        var subIt = folder.getFoldersByName("03_Cover_Images");
        if (subIt.hasNext()) {
          coverFiles = listDriveMediaFiles_(subIt.next(), { includeVideos: true });
        }
        entry = { rootFiles: rootFiles, coverFiles: coverFiles };
      } catch (ex) {
        entry = { rootFiles: [], coverFiles: [] };
      }
    }
    bundle[listing.id] = entry;

    var json = JSON.stringify(entry);
    if (json.length < 90000) toCache[key] = json; // stay safely under the 100KB-per-value cap
  });

  if (Object.keys(toCache).length > 0) {
    try { cache.putAll(toCache, PUBLIC_CACHE_TTL_SECONDS); } catch (ex) {
      // Cache is a pure optimization — never let a cache failure break the response.
    }
  }

  return bundle;
}

// ── Public cover cache warmup trigger ────────────────────────────────────────
// A real visitor landing on a cold/expired per-listing cache entry pays the
// full serial Drive-scan cost directly (measured 18-40s+ for ~20 listings),
// and if several visitors land on that same cold window at once, their
// concurrent executions can queue up and slow down everything else sharing
// this Apps Script project (including the admin dashboard). Proactively
// re-warming the cache on a timer means real visitors almost always hit an
// already-warm cache instead of triggering that scan themselves.
var PUBLIC_LISTING_COVER_WARMUP_HANDLER = "warmPublicListingCoverCache";

// Trigger handler — re-populates the per-listing cover cache. Reuses
// getPublicListingCoverBundle_ unchanged (no separate warmup logic to drift
// from the real read path): calling it is itself the warmup, since it
// caches whatever it computes.
function warmPublicListingCoverCache() {
  getPublicListingCoverBundle_();
}

// Not wired to any dispatcher action — meant to be run once from the Apps
// Script editor (or via `clasp run-function`) after this deploys, same as
// installDailyMarketBriefAutoSync above.
function installPublicListingCoverWarmupTrigger() {
  removePublicListingCoverWarmupTrigger();
  ScriptApp.newTrigger(PUBLIC_LISTING_COVER_WARMUP_HANDLER)
    .timeBased()
    .everyMinutes(5)
    .create();
  return { installed: true, handler: PUBLIC_LISTING_COVER_WARMUP_HANDLER, interval: "every 5 minutes" };
}

function removePublicListingCoverWarmupTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  var removed = 0;
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === PUBLIC_LISTING_COVER_WARMUP_HANDLER) {
      ScriptApp.deleteTrigger(triggers[i]);
      removed += 1;
    }
  }
  return { removed: removed };
}

function getListingById_(listingId, auth) {
  if (!listingId) throw new Error("Missing listingId.");
  var listing = findListingById_(listingId);
  if (!listing) throw new Error("Listing not found: " + listingId);
  if (!canAccessListingRecord_(listing, auth)) {
    throw new Error("Access denied for this listing.");
  }
  return sanitizeListingForAccess_(listing, auth);
}

function findListingById_(listingId) {
  var sheet = getSheet_(LISTINGS_SHEET);
  ensureHeaders_(sheet, LISTING_HEADERS);
  var last = sheet.getLastRow();
  if (last < 2) return null;
  var numCols = sheet.getLastColumn();
  var headerMap = getHeaderMap_(sheet);
  var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || "").trim() === String(listingId).trim()) {
      var row = sheet.getRange(i + 2, 1, 1, numCols).getValues()[0];
      var listing = rowToListing_(row, headerMap);
      listing._rowNumber = i + 2;
      return listing;
    }
  }
  return null;
}

function canAccessListingRecord_(listing, auth) {
  if (!listing) return false;
  if (!auth) return true;
  if (auth.mode === "admin") return true;
  if (auth.mode === "public") return listing.status === "Published";
  return false;
}

function sanitizeListingForAccess_(listing, auth) {
  if (!listing) return null;
  if (!auth || auth.mode === "admin") return listing;

  var safe = {};
  for (var key in listing) {
    if (!Object.prototype.hasOwnProperty.call(listing, key)) continue;
    safe[key] = listing[key];
  }

  // Trial access has been retired — admin returns above, so only "public"
  // reaches here. Neither driveFolderLink nor outputs (admin-generated
  // marketing copy) is needed by anonymous /rentals or /apply visitors.
  // Owner identity is internal: public pages show the company contact only.
  delete safe.ownerName;
  delete safe.ownerEmail;
  delete safe.driveFolderLink;
  delete safe.outputs;
  delete safe.driveFiles;
  delete safe.enhancedFolderId;
  delete safe.reviewStatus;
  delete safe.complianceFlag;
  delete safe.mediaChecklist;
  delete safe.createdByEmail;
  delete safe.createdByAccessCode;
  delete safe.createdByRole;
  return safe;
}

// Convert a sheet row to a listing object using header-name lookup.
// skipHeavyFields (public /rentals and /apply bulk reads only — never admin,
// whose own studio UI needs the real values) avoids JSON.parse-ing
// the admin-managed blob columns (Outputs, Review Status, Compliance Flag,
// Media Checklist, Drive Files) that sanitizeListingForAccess_ strips out of
// the public response anyway. Skipping the parse (not just the post-hoc
// delete) is what saves the CPU time across every row of a bulk getListings_
// call for anonymous visitors.
function rowToListing_(row, headerMap, skipHeavyFields) {
  function col(name) { return colVal_(row, headerMap, name); }
  return {
    id:              col("Listing ID"),
    createdDate:     col("Created Date"),
    ownerName:       col("Owner Name"),
    ownerEmail:      col("Owner Email"),
    address:         col("Property Address"),
    city:            col("City"),
    province:        col("Province"),
    bedrooms:        col("Bedrooms"),
    bathrooms:       col("Bathrooms"),
    rent:            col("Rent"),
    available:       col("Available Date"),
    leaseTerm:       col("Lease Term"),
    utilities:       col("Utilities"),
    pets:            col("Pet Policy"),
    parking:         col("Parking"),
    laundry:         col("Laundry"),
    smoking:         col("Smoking Policy"),
    features:        col("Key Features"),
    targetAudience:  col("Target Audience"),
    language:        col("Language"),
    platforms:        parsePlatforms_(col("Platforms")),
    status:           col("Workflow Status") || "Draft", // V — actual sheet column name
    driveFolderLink:  col("Drive Folder Link"),          // W — existing column
    finalPackageLink: col("Final Package Link") || null, // X
    publishedLink:    col("Published Link")    || null,  // Y
    listingStatus:    col("Listing Status") || col("Tenant Listing Status") || col("Public Status") || "",
    tenantListingStatus: col("Tenant Listing Status") || col("Listing Status") || "",
    publicStatus:     col("Public Status") || col("Listing Status") || "",
    openHouseDateTime: col("Open House Date / Time") || "",
    openHouseViewingInstructions: col("Open House Viewing Instructions") || "",
    openHouseParkingNotes: col("Open House Parking Notes") || "",
    outputs:          skipHeavyFields ? {} : tryParse_(col("Outputs"),         {}),
    reviewStatus:     skipHeavyFields ? {} : tryParse_(col("Review Status"),   {}),
    complianceFlag:   skipHeavyFields ? {} : tryParse_(col("Compliance Flag"), {}),
    mediaChecklist:  skipHeavyFields ? [false, false, false, false] : tryParse_(col("Media Checklist"), [false, false, false, false]),
    driveFiles:      skipHeavyFields ? [] : tryParse_(col("Drive Files"),     []),
    enhancedFolderId: col("Enhanced Folder ID") || null,
    videoUrl:         col("videoUrl")           || null,
    publicVideoUrl:   col("publicVideoUrl")     || null,
    coverImageFileId: col("Cover Image File ID") || null,
    createdByEmail:   col("Created By Email")   || "",
    createdByAccessCode: col("Created By Access Code") || "",
    createdByRole:    col("Created By Role")    || "",
  };
}

// Build a {headerName: value} map from a listing object.
function makeDataMap_(d) {
  var m = {};
  m["Listing ID"]        = d.id              || "";
  m["Created Date"]      = d.createdDate     || new Date().toLocaleDateString("en-CA");
  m["Owner Name"]        = d.ownerName       || "";
  m["Owner Email"]       = d.ownerEmail      || "";
  m["Property Address"]  = d.address         || "";
  m["City"]              = d.city            || "";
  m["Province"]          = d.province        || "";
  m["Bedrooms"]          = d.bedrooms        || "";
  m["Bathrooms"]         = d.bathrooms       || "";
  m["Rent"]              = d.rent            || "";
  m["Available Date"]    = d.available       || "";
  m["Lease Term"]        = d.leaseTerm       || "";
  m["Utilities"]         = d.utilities       || "";
  m["Pet Policy"]        = d.pets            || "";
  m["Parking"]           = d.parking         || "";
  m["Laundry"]           = d.laundry         || "";
  m["Smoking Policy"]    = d.smoking         || "";
  m["Key Features"]      = d.features        || "";
  m["Target Audience"]   = d.targetAudience  || "";
  m["Language"]          = d.language        || "";
  m["Platforms"]          = JSON.stringify(d.platforms      || []);
  m["Workflow Status"]    = d.status          || "Draft";   // V — actual column name
  m["Drive Folder Link"]  = d.driveFolderLink || "";        // W — never overwrite with blank
  m["Final Package Link"] = d.finalPackageLink || "";       // X
  m["Published Link"]     = d.publishedLink    || "";       // Y
  m["Listing Status"]     = d.listingStatus || d.tenantListingStatus || d.publicStatus || "";
  m["Open House Date / Time"] = d.openHouseDateTime || "";
  m["Open House Viewing Instructions"] = d.openHouseViewingInstructions || "";
  m["Open House Parking Notes"] = d.openHouseParkingNotes || "";
  m["Outputs"]            = JSON.stringify(d.outputs        || {});
  m["Review Status"]      = JSON.stringify(d.reviewStatus   || {});
  m["Compliance Flag"]    = JSON.stringify(d.complianceFlag || {});
  m["Media Checklist"]      = JSON.stringify(d.mediaChecklist || [false, false, false, false]);
  m["Drive Files"]          = JSON.stringify(d.driveFiles     || []);
  m["Enhanced Folder ID"]   = d.enhancedFolderId || "";
  m["videoUrl"]             = d.videoUrl        || "";
  m["Cover Image File ID"]  = d.coverImageFileId || "";
  m["Created By Email"]     = d.createdByEmail || "";
  m["Created By Access Code"] = d.createdByAccessCode || "";
  m["Created By Role"]      = d.createdByRole || "";
  return m;
}

// Appends any headers from `headers` array that don't already exist in the sheet's row 1.
// Safe to call on sheets that already have data — never removes or reorders existing columns.
function addMissingHeaders_(sheet, headers) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#E8F0FE");
    return;
  }
  var existing = getHeaderMap_(sheet);
  var lastCol  = sheet.getLastColumn();
  for (var i = 0; i < headers.length; i++) {
    var h = headers[i];
    if (existing[h] === undefined) {
      lastCol++;
      sheet.getRange(1, lastCol).setValue(h).setFontWeight("bold").setBackground("#E8F0FE");
    }
  }
}

// Targeted write: update only the videoUrl cell for one listing.
// Creates the "videoUrl" column header if it doesn't exist yet.
// Returns sheetName, rowNumber, colName, colIndex so the caller can log them.
function updateVideoUrl_(listingId, videoUrl, auth) {
  if (!listingId) throw new Error("updateVideoUrl: listingId required");
  getListingById_(listingId, auth);
  var sheet = getSheet_(LISTINGS_SHEET);

  Logger.log("[updateVideoUrl] listingId: " + listingId);
  Logger.log("[updateVideoUrl] sheet    : " + LISTINGS_SHEET);

  // Ensure the column header exists (safe on existing sheets).
  addMissingHeaders_(sheet, LISTING_HEADERS);

  var headerMap   = getHeaderMap_(sheet);
  var videoColIdx = headerMap["videoUrl"];
  if (videoColIdx === undefined) throw new Error("videoUrl column still missing after addMissingHeaders_");

  Logger.log("[updateVideoUrl] videoUrl col index (0-based): " + videoColIdx);

  var last = sheet.getLastRow();
  if (last < 2) throw new Error("No listing rows found");

  var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === listingId) {
      var rowNumber = i + 2;
      sheet.getRange(rowNumber, videoColIdx + 1).setValue(videoUrl || "");
      SpreadsheetApp.flush();
      Logger.log("[updateVideoUrl] wrote to row " + rowNumber + ", col " + (videoColIdx + 1) + " → " + videoUrl);
      return {
        success:   true,
        id:        listingId,
        videoUrl:  videoUrl,
        sheetName: LISTINGS_SHEET,
        rowNumber: rowNumber,
        colName:   "videoUrl",
        colIndex:  videoColIdx + 1,
      };
    }
  }
  throw new Error("Listing not found in sheet \"" + LISTINGS_SHEET + "\": " + listingId);
}

function rentedNotificationText_(value) {
  return String(value || "").trim().toLowerCase();
}

function isRentedStatusTransition_(previousStatus, nextStatus) {
  return rentedNotificationText_(previousStatus) !== "rented" &&
    rentedNotificationText_(nextStatus) === "rented";
}

function isRentedNotificationFinalTenant_(app) {
  var retentionStatus = rentedNotificationText_(app.dataRetentionStatus);
  var reviewStatus = rentedNotificationText_(app.reviewStatus);
  return retentionStatus === "archived" ||
    retentionStatus === "signed tenant" ||
    reviewStatus === "signed tenant" ||
    reviewStatus === "final tenant" ||
    reviewStatus === "selected tenant";
}

function isRentedNotificationWithdrawn_(app) {
  return rentedNotificationText_(app.dataRetentionStatus) === "withdrawn" ||
    rentedNotificationText_(app.reviewStatus) === "withdrawn";
}

function isRentedNotificationDoNotContact_(app) {
  var values = [app.doNotContact, app.contactOptOut, app.emailOptOut, app.communicationOptOut];
  var blocked = ["yes", "true", "1", "y", "do not contact", "do-not-contact", "opt out", "opted out"];
  return values.some(function(value) {
    return blocked.indexOf(rentedNotificationText_(value)) >= 0;
  });
}

function firstApplicantName_(name) {
  var clean = String(name || "").trim();
  return clean ? clean.split(/\s+/)[0] : "Applicant";
}

function buildRentedNotificationEmail_(applicantName, propertyAddress) {
  return [
    "Hi " + firstApplicantName_(applicantName) + ",",
    "",
    "Thank you for your interest in " + propertyAddress + " and for submitting your rental application.",
    "",
    "We would like to let you know that this property has now been rented and is no longer available.",
    "",
    "We appreciate the time you took to apply. You are welcome to view our other available rental listings here:",
    "https://www.vanislandproperty.ca/rentals",
    "",
    "Best regards,",
    "VanIsland Property",
    "support@vanislandproperty.ca",
  ].join("\n");
}

function setRentedNotificationState_(found, status, sent, sentAt, failure) {
  setApplicationCells_(found.sheet, found.rowNumber, found.headerMap, {
    "Rented Notification Status": status,
    "Rented Notification Sent": sent ? "Yes" : "",
    "Rented Notification Sent At": sentAt || "",
    "Rented Notification Failure": failure || "",
    "Updated At": new Date().toISOString(),
  });
  SpreadsheetApp.flush();
}

function notifyApplicantsListingRented_(listingId, propertyAddress) {
  var sheet = getSheet_(INTAKE_SHEET);
  addMissingHeaders_(sheet, INTAKE_HEADERS);
  var last = sheet.getLastRow();
  var result = {
    listingId: listingId,
    propertyAddress: propertyAddress || listingId,
    triggerTimestamp: new Date().toISOString(),
    totalApplicantsFound: 0,
    emailsSent: 0,
    failures: 0,
    skipped: 0,
    alreadyNotified: 0,
  };
  if (last < 2) {
    Logger.log("[rented notification] " + JSON.stringify(result));
    return result;
  }

  var headerMap = getHeaderMap_(sheet);
  var numCols = sheet.getLastColumn();
  var rows = sheet.getRange(2, 1, last - 1, numCols).getValues();
  rows.forEach(function(row, index) {
    var app = rowToApplication_(row, headerMap);
    if (String(app.listingId || "").trim() !== String(listingId || "").trim()) return;
    result.totalApplicantsFound++;

    var found = {
      sheet: sheet,
      rowNumber: index + 2,
      row: row,
      headerMap: headerMap,
      app: app,
    };
    if (rentedNotificationText_(app.rentedNotificationSent) === "yes" ||
        app.rentedNotificationSentAt ||
        rentedNotificationText_(app.rentedNotificationStatus) === "sent") {
      result.alreadyNotified++;
      return;
    }

    var skipStatus = "";
    if (isRentedNotificationFinalTenant_(app)) skipStatus = "Skipped - final tenant";
    else if (isRentedNotificationWithdrawn_(app)) skipStatus = "Skipped - withdrawn";
    else if (isRentedNotificationDoNotContact_(app)) skipStatus = "Skipped - do not contact";

    if (skipStatus) {
      setRentedNotificationState_(found, skipStatus, false, "", "");
      result.skipped++;
      return;
    }

    var resolved;
    try {
      resolved = resolveApplicantEmailByRecordId_(app.recordId);
    } catch (resolveErr) {
      var resolveMessage = resolveErr && resolveErr.message ? resolveErr.message : String(resolveErr || "Applicant email could not be resolved.");
      setRentedNotificationState_(found, "Failed", false, "", resolveMessage);
      result.failures++;
      Logger.log("[rented notification] applicant resolution failed for " + app.recordId + ": " + resolveMessage);
      return;
    }
    if (!resolved.verified || !resolved.email) {
      setRentedNotificationState_(found, "Skipped - no valid email", false, "", "");
      result.skipped++;
      return;
    }

    setRentedNotificationState_(found, "Sending", false, "", "");
    var warning = sendApplicantWorkflowEmail_(
      resolved.email,
      "Rental Update – " + (propertyAddress || listingId),
      buildRentedNotificationEmail_(resolved.applicantName, propertyAddress || listingId),
      "rented notification " + listingId
    );
    if (warning) {
      setRentedNotificationState_(found, "Failed", false, "", warning);
      result.failures++;
      return;
    }
    setRentedNotificationState_(found, "Sent", true, new Date().toISOString(), "");
    result.emailsSent++;
  });

  Logger.log("[rented notification] " + JSON.stringify(result));
  return result;
}

function saveListing_(data, auth) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return saveListingUnlocked_(data, auth);
  } finally {
    lock.releaseLock();
  }
}

function saveListingUnlocked_(data, auth) {
  if (!data || !data.id) throw new Error("Listing data missing id");
  var sheet = getSheet_(LISTINGS_SHEET);
  addMissingHeaders_(sheet, LISTING_HEADERS);

  var headerMap = getHeaderMap_(sheet);
  var dataMap   = makeDataMap_(data);

  var last = sheet.getLastRow();
  var existingRow = -1;

  if (last >= 2) {
    var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (ids[i][0] === data.id) { existingRow = i + 2; break; }
    }
  }

  if (existingRow > 0) {
    var existingListing = findListingById_(data.id);
    if (!canAccessListingRecord_(existingListing, auth)) {
      throw new Error("Access denied for this listing.");
    }
    // Update only the columns that exist in the header row (safe for partial schemas).
    if (auth && auth.mode === "admin" && !existingListing.createdByRole) {
      dataMap["Created By Role"] = "Admin";
    }
    for (var name in dataMap) {
      var colIdx = headerMap[name];
      if (colIdx !== undefined) {
        // Do not blank out Drive Folder Link if the incoming value is empty.
        if (name === "Drive Folder Link" && !dataMap[name]) continue;
        sheet.getRange(existingRow, colIdx + 1).setValue(dataMap[name]);
      }
    }
  } else {
    // New row: build array sized to the current last column.
    if (auth && auth.mode === "admin") {
      dataMap["Created By Role"] = "Admin";
    }
    // Auto-create Drive media folder if one isn't already provided.
    if (!dataMap["Drive Folder Link"]) {
      try {
        dataMap["Drive Folder Link"] = createRentalListingFolder_(data.id, data.address || "");
      } catch (e) {
        Logger.log("[saveListing_] Auto-folder creation failed: " + e.message);
      }
    }
    var numCols = sheet.getLastColumn();
    var row = new Array(numCols).fill("");
    for (var name in dataMap) {
      var colIdx = headerMap[name];
      if (colIdx !== undefined) row[colIdx] = dataMap[name];
    }
    sheet.appendRow(row);
  }

  SpreadsheetApp.flush(); // commit writes before returning response
  invalidatePublicListingsCache_();
  invalidatePublicListingCoverCache_(data.id); // covers a cover-image selection change (Cover Image File ID)

  var rentedNotification = null;
  var previousTenantStatus = existingRow > 0 ? (existingListing.listingStatus || existingListing.tenantListingStatus || existingListing.publicStatus) : "";
  var nextTenantStatus = dataMap["Listing Status"] || "";
  if (isRentedStatusTransition_(previousTenantStatus, nextTenantStatus)) {
    rentedNotification = notifyApplicantsListingRented_(data.id, existingListing ? existingListing.address : (data.address || ""));
  }

  return { success: true, id: data.id, rentedNotification: rentedNotification };
}

function generateListingId_() {
  var sheet = getSheet_(LISTINGS_SHEET);
  addMissingHeaders_(sheet, LISTING_HEADERS);
  var last = sheet.getLastRow();
  var year = new Date().getFullYear();
  var maxNum = 0;
  if (last >= 2) {
    var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      var value = String(ids[i][0] || "").trim();
      var prefix = "LST-" + year + "-";
      if (value.indexOf(prefix) !== 0) continue;
      var num = Number(value.slice(prefix.length));
      if (!isNaN(num)) maxNum = Math.max(maxNum, num);
    }
  }
  return "LST-" + year + "-" + String(maxNum + 1).padStart(3, "0");
}

// ── Video URL sync ────────────────────────────────────────────────────────────
// Scans a listing's 04_Video_Output Drive subfolder for
// video__{listingId}__landscape.mp4, sets it to "Anyone with link can view",
// and writes the share URL into the videoUrl column of the sheet.

function extractDriveFolderId_(url) {
  if (!url) return null;
  var m = url.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (m) return m[1];
  m = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m) return m[1];
  return null;
}

function extractDriveFileId_(url) {
  if (!url) return null;
  var m = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m) return m[1];
  m = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m) return m[1];
  return null;
}

function sanitizePdfFilePart_(value, fallback) {
  var cleaned = String(value || fallback || "")
    .replace(/[\\\/:*?"<>|#%\u0000-\u001F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || String(fallback || "Application");
}

function buildRentalApplicationPdfName_(recordId, listingId, applicantName) {
  return [
    "Rental Application",
    sanitizePdfFilePart_(recordId, "APP"),
    sanitizePdfFilePart_(listingId, "Listing"),
    sanitizePdfFilePart_(applicantName, "Applicant")
  ].join(" - ") + ".pdf";
}

function isAffirmativeJointApplicant_(value) {
  var normalized = String(value || "").trim();
  return normalized === "Yes / 有" ||
    normalized === "Yes" ||
    normalized === "有" ||
    normalized === "是" ||
    normalized === "Yes / 是";
}

function getApplicantArchiveFolderName_(recordId, applicantName) {
  var normalizedRecordId = sanitizePdfFilePart_(recordId, "APP");
  var normalizedApplicantName = sanitizePdfFilePart_(applicantName, "Applicant");
  return normalizedRecordId + " - " + normalizedApplicantName;
}

function findApplicantArchiveFolders_(applicationsFolder, recordId) {
  var normalizedRecordId = sanitizePdfFilePart_(recordId, "");
  if (!applicationsFolder || !normalizedRecordId) return [];
  var prefix = normalizedRecordId + " - ";
  var matches = [];
  var folders = applicationsFolder.getFolders();
  while (folders.hasNext()) {
    var folder = folders.next();
    var name = String(folder.getName() || "").trim();
    if (name === normalizedRecordId || name.indexOf(prefix) === 0) matches.push(folder);
  }
  return matches;
}

function getApplicantSensitiveApplicationFolder_(listingId, recordId, applicantName, applicantSensitiveListingFolder) {
  var parentFolder = applicantSensitiveListingFolder || getApplicantSensitiveListingFolder_(listingId);
  var applicationsFolder = getOrCreateChildFolder_(parentFolder, "Applications");
  keepDriveItemPrivate_(applicationsFolder, "application archive folder");

  var expectedName = getApplicantArchiveFolderName_(recordId, applicantName);
  var matches = findApplicantArchiveFolders_(applicationsFolder, recordId);
  if (matches.length > 1) {
    throw new Error(
      "Duplicate private applicant folders found for " + String(recordId || "").trim() + ": " +
      matches.map(function(folder) { return folder.getId(); }).join(", ")
    );
  }
  var applicantFolder = matches.length === 1 ? matches[0] : applicationsFolder.createFolder(expectedName);
  if (String(applicantFolder.getName() || "").trim() !== expectedName) applicantFolder.setName(expectedName);
  keepDriveItemPrivate_(applicantFolder, "applicant application folder");
  return applicantFolder;
}

function getApplicantSensitiveRecordSupportingDocumentsFolder_(listingId, recordId, applicantName) {
  var applicantFolder = getApplicantSensitiveApplicationFolder_(listingId, recordId, applicantName);
  var result = getOrCreateSupportingDocumentsFolder_(applicantFolder);
  if (result.created) {
    setDriveFolderLimitedAccess_(result.folder, "new applicant supporting documents folder");
  }
  keepDriveItemPrivate_(result.folder, "applicant supporting document folder");
  return result.folder;
}

function getRentalApplicationArchiveFolder_(listingId, recordId, applicantName, applicantSensitiveListingFolder) {
  return getApplicantSensitiveApplicationFolder_(
    listingId,
    recordId,
    applicantName,
    applicantSensitiveListingFolder
  );
}

// Sync videoUrl for one listing. Can also be called from the Apps Script editor.
function syncVideoUrl_(listingId, auth) {
  if (!listingId) throw new Error("syncVideoUrl: listingId required");
  getListingById_(listingId, auth);

  var sheet     = getSheet_(LISTINGS_SHEET);
  var numCols   = sheet.getLastColumn();
  var headerMap = getHeaderMap_(sheet);
  var last      = sheet.getLastRow();
  if (last < 2) throw new Error("No listing rows found");

  // Find the row for this listing.
  var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  var rowNumber = -1;
  var row       = null;
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === listingId) {
      rowNumber = i + 2;
      row       = sheet.getRange(rowNumber, 1, 1, numCols).getValues()[0];
      break;
    }
  }
  if (!row) throw new Error("Listing not found: " + listingId);

  var driveFolderLink = colVal_(row, headerMap, "Drive Folder Link");
  var folderId        = extractDriveFolderId_(driveFolderLink);

  Logger.log("[syncVideoUrl] listingId        : " + listingId);
  Logger.log("[syncVideoUrl] driveFolderLink  : " + driveFolderLink);
  Logger.log("[syncVideoUrl] folderId         : " + folderId);
  Logger.log("[syncVideoUrl] sheet            : " + LISTINGS_SHEET);
  Logger.log("[syncVideoUrl] rowNumber        : " + rowNumber);

  if (!folderId) throw new Error("No Drive Folder Link found for listing: " + listingId);

  // Open 04_Video_Output subfolder.
  var listingFolder   = DriveApp.getFolderById(folderId);
  var videoFolderIter = listingFolder.getFoldersByName("04_Video_Output");
  if (!videoFolderIter.hasNext()) throw new Error("04_Video_Output folder not found for: " + listingId);
  var videoFolder = videoFolderIter.next();
  Logger.log("[syncVideoUrl] 04_Video_Output folder ID: " + videoFolder.getId());

  // Find video__{listingId}__landscape.mp4.
  var targetFileName = "video__" + listingId + "__landscape.mp4";
  var fileIter       = videoFolder.getFilesByName(targetFileName);
  if (!fileIter.hasNext()) throw new Error("File not found in 04_Video_Output: " + targetFileName);

  var videoFile = fileIter.next();
  var fileId    = videoFile.getId();
  Logger.log("[syncVideoUrl] Found file       : " + targetFileName + " (id=" + fileId + ")");

  // Ensure Anyone with link can view.
  videoFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  var fileUrl = videoFile.getUrl();
  Logger.log("[syncVideoUrl] Drive URL        : " + fileUrl);

  // Ensure videoUrl column exists and write.
  addMissingHeaders_(sheet, LISTING_HEADERS);
  var freshMap    = getHeaderMap_(sheet);
  var videoColIdx = freshMap["videoUrl"];
  if (videoColIdx === undefined) throw new Error("videoUrl column not found after addMissingHeaders_");

  sheet.getRange(rowNumber, videoColIdx + 1).setValue(fileUrl);
  SpreadsheetApp.flush();
  Logger.log("[syncVideoUrl] Wrote to row " + rowNumber + ", col " + (videoColIdx + 1) + " (videoUrl)");

  // Upload to Cloudinary for CDN playback (non-blocking — failures are logged, not thrown).
  var cloudinaryResult = null;
  try {
    cloudinaryResult = uploadVideoToCloudinary_(fileId, listingId);
    Logger.log("[syncVideoUrl] Cloudinary upload result: " + JSON.stringify(cloudinaryResult));
  } catch (e) {
    Logger.log("[syncVideoUrl] Cloudinary upload failed (non-fatal): " + e.message);
  }

  return {
    success:   true,
    id:        listingId,
    fileId:    fileId,
    fileName:  targetFileName,
    videoUrl:  fileUrl,
    publicVideoUrl: cloudinaryResult && cloudinaryResult.publicVideoUrl || null,
    sheetName: LISTINGS_SHEET,
    rowNumber: rowNumber,
    colName:   "videoUrl",
    colIndex:  videoColIdx + 1,
  };
}

// Sync all listings that have a Drive folder but no videoUrl yet.
// Can be run directly from the Apps Script editor (no underscore wrapper needed).
function syncAllVideoUrls_() {
  var listings = getListings_();
  var results  = [];
  for (var i = 0; i < listings.length; i++) {
    var listing = listings[i];
    if (listing.videoUrl) {
      results.push({ id: listing.id, skipped: true, reason: "already has videoUrl" });
      continue;
    }
    try {
      var r = syncVideoUrl_(listing.id);
      results.push(r);
    } catch (e) {
      results.push({ id: listing.id, success: false, error: e.message });
    }
  }
  return results;
}

// Runnable from Apps Script editor: click Run → syncAllVideoUrls
function syncAllVideoUrls() {
  var results = syncAllVideoUrls_();
  Logger.log(JSON.stringify(results, null, 2));
}

// ── Contact form ──────────────────────────────────────────────────────────────

function saveContact_(data) {
  var sheet = getSheet_(CONTACTS_SHEET);
  addMissingHeaders_(sheet, CONTACT_HEADERS);
  var headerMap = getHeaderMap_(sheet);
  var submittedAt = new Date().toISOString();
  var numCols = Math.max(sheet.getLastColumn(), CONTACT_HEADERS.length);
  var row = new Array(numCols).fill("");
  row[headerMap["Name"]]             = data.name    || "";
  row[headerMap["Email"]]            = data.email   || "";
  row[headerMap["Phone"]]            = data.phone   || "";
  row[headerMap["WeChat ID"]]        = data.wechat  || "";
  row[headerMap["City"]]             = data.city    || "";
  row[headerMap["Service Interest"]] = data.service || "";
  row[headerMap["Message"]]          = data.message || "";
  row[headerMap["Submitted At"]]     = submittedAt;
  row[headerMap["Approval Status"]]  = "Contact Inquiry";
  row[headerMap["Approved Module"]]  = "";
  row[headerMap["Access Type"]]      = "";
  row[headerMap["Payment Status"]]   = "";
  row[headerMap["Access Code"]]      = "";
  row[headerMap["Approved At"]]      = "";
  row[headerMap["Access Expires At"]] = "";
  row[headerMap["Admin Notes"]]      = "";
  sheet.appendRow(row);
  SpreadsheetApp.flush();
  var rowNumber = sheet.getLastRow();

  var emailWarning = null;
  try {
    var body =
      "New Contact Us inquiry submitted via Vanisland Property.\n\n" +
      "Name:             " + (data.name    || "—") + "\n" +
      "Email:            " + (data.email   || "—") + "\n" +
      "Phone:            " + (data.phone   || "—") + "\n" +
      "WeChat ID:        " + (data.wechat  || "—") + "\n" +
      "City:             " + (data.city    || "—") + "\n" +
      "Service Interest: " + (data.service || "—") + "\n" +
      "Message:\n" + (data.message || "—") + "\n\n" +
      "Submitted At: " + submittedAt + "\n\n" +
      "Please review this inquiry through the normal company contact workflow.";
    sendCompanyEmail_(
      "support@vanislandproperty.ca",
      "New Contact Us Inquiry - Vanisland Property",
      body
    );
  } catch (emailErr) {
    emailWarning = emailErr.message;
  }

  var result = rowToContactRequest_(sheet.getRange(rowNumber, 1, 1, sheet.getLastColumn()).getValues()[0], headerMap, rowNumber);
  result.success = true;
  if (emailWarning) result.emailWarning = emailWarning;
  return result;
}

function rowToContactRequest_(row, headerMap, rowNumber) {
  function col(name) { return colVal_(row, headerMap, name); }
  return {
    rowNumber: rowNumber,
    name: col("Name"),
    email: col("Email"),
    phone: col("Phone"),
    wechat: col("WeChat ID"),
    city: col("City"),
    serviceInterest: col("Service Interest"),
    message: col("Message"),
    submittedAt: col("Submitted At"),
    approvalStatus: col("Approval Status") || "Pending",
    approvedModule: col("Approved Module"),
    accessType: col("Access Type"),
    paymentStatus: col("Payment Status"),
    accessCode: col("Access Code"),
    approvedAt: col("Approved At"),
    accessExpiresAt: col("Access Expires At"),
    approvalEmailSentAt: col("Approval Email Sent At"),
    adminNotes: col("Admin Notes"),
  };
}

function normalizeEmail_(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizePhone_(value) {
  var digits = String(value || "").replace(/\D+/g, "");
  if (digits.length === 11 && digits.charAt(0) === "1") {
    digits = digits.slice(1);
  }
  return digits;
}

// ── Rental listing media folder auto-creation ────────────────────────────────

function createRentalListingFolder_(listingId, address) {
  var parent = DriveApp.getFolderById(DRIVE_FOLDER_ID);
  var folderName = listingId + (address ? " - " + address + " - Media" : " - Media");
  // Reuse existing folder with the same name to avoid duplicates on retry.
  var iter = parent.getFoldersByName(folderName);
  var folder = iter.hasNext() ? iter.next() : parent.createFolder(folderName);
  folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return folder.getUrl();
}

// ── File upload → Drive (legacy — kept for backward compat) ──────────────────

function uploadFile_(body, auth) {
  if (!body.listingId) throw new Error("uploadFile: listingId required");
  if (!body.data)      throw new Error("uploadFile: base64 data required");
  getListingById_(body.listingId, auth);

  var parentFolder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
  var listingFolder;
  var it = parentFolder.getFoldersByName(body.listingId);
  listingFolder = it.hasNext() ? it.next() : parentFolder.createFolder(body.listingId);

  var blob = Utilities.newBlob(
    Utilities.base64Decode(body.data),
    body.mimeType || "application/octet-stream",
    body.fileName || ("upload_" + Date.now())
  );
  var file = listingFolder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  var fileId   = file.getId();
  var fileUrl  = file.getUrl();
  var thumbUrl = "https://drive.google.com/thumbnail?id=" + fileId + "&sz=w400";

  // Update Drive Files cell via header-based lookup.
  var sheet     = getSheet_(LISTINGS_SHEET);
  var headerMap = getHeaderMap_(sheet);
  var filesColIdx = headerMap["Drive Files"];
  var last = sheet.getLastRow();
  if (last >= 2 && filesColIdx !== undefined) {
    var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (ids[i][0] === body.listingId) {
        var filesCell = sheet.getRange(i + 2, filesColIdx + 1);
        var existing  = tryParse_(filesCell.getValue(), []);
        existing.push({ name: blob.getName(), fileId: fileId, url: fileUrl, thumbUrl: thumbUrl, uploadedAt: new Date().toISOString() });
        filesCell.setValue(JSON.stringify(existing));
        break;
      }
    }
  }

  return { fileId: fileId, url: fileUrl, thumbUrl: thumbUrl, fileName: blob.getName() };
}

// ── List JPG/PNG files from a listing's own Drive folder ─────────────────────
// Reads the folder via its ID (extracted from the Drive Folder Link on the frontend).
// Does not modify any files.

function getListingFolderFiles_(folderId, listingId, auth) {
  var resolvedFolderId = resolveListingFolderIdForAccess_(folderId, listingId, auth);
  var folder = DriveApp.getFolderById(resolvedFolderId);
  return listDriveMediaFiles_(folder, { includeVideos: false });
}

// Limits for Collage Cover previews (2026-11-30). The Netlify gateway buffers
// synchronous responses at 6 MB, so every photo is bounded individually and the
// whole JSON response is bounded again before it is returned.
function collagePreviewLimits_() {
  return {
    perPhotoBase64Bytes: 600 * 1024,        // one Base64 preview
    totalResponseBytes: 3.5 * 1024 * 1024,  // whole JSON response
    perPhotoOverheadBytes: 1024,            // data-URL prefix, file name, JSON framing
    edgeLadder: [1600, 1280, 1024, 800, 640, 480], // longest edge in px, tried in order
    ladderBudgetMs: 25000,                  // stop requesting new sizes after this; the gateway limit is 55 s
    maxFailedFetchesPerPhoto: 2,            // HTTP errors / redirects before giving up on the resizable URL
  };
}

// Detects the real image format from the first bytes (Apps Script bytes are signed).
function detectImageContentType_(bytes) {
  if (!bytes || bytes.length < 8) return "";
  var b0 = bytes[0] & 0xFF, b1 = bytes[1] & 0xFF, b2 = bytes[2] & 0xFF, b3 = bytes[3] & 0xFF;
  if (b0 === 0xFF && b1 === 0xD8 && b2 === 0xFF) return "image/jpeg";
  if (b0 === 0x89 && b1 === 0x50 && b2 === 0x4E && b3 === 0x47) return "image/png";
  return "";
}

function base64LengthForBytes_(byteCount) {
  return Math.ceil(byteCount / 3) * 4;
}

// The OAuth token is sent only to https://www.googleapis.com (fixed Drive API URL) and to
// https://*.googleusercontent.com image URLs. Redirects are never followed automatically.
function isTrustedGoogleImageUrl_(url) {
  return /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.googleusercontent\.com\/[^\s]*$/i.test(String(url || ""));
}

// GET with the script's OAuth token. Every hop is checked against the trusted-host rule
// before the token is attached; at most two redirect hops. Returns the final response or null.
function fetchTrustedGoogleImage_(url) {
  var current = String(url || "");
  for (var hop = 0; hop < 3; hop++) {
    if (!isTrustedGoogleImageUrl_(current)) return null;
    var response = UrlFetchApp.fetch(current, {
      headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() },
      followRedirects: false,
      muteHttpExceptions: true,
    });
    var code = response.getResponseCode();
    if (code >= 300 && code < 400) {
      var headers = response.getHeaders ? response.getHeaders() : {};
      current = String(headers.Location || headers.location || "");
      continue;
    }
    return response;
  }
  return null;
}

// Read-only: asks the Drive API for the file's thumbnailLink (a resizable image URL).
// Fixed https://www.googleapis.com URL; the file id comes from the listing folder, never from the request.
function getDriveThumbnailLink_(fileId) {
  try {
    var response = UrlFetchApp.fetch(
      "https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(fileId) +
        "?supportsAllDrives=true&fields=thumbnailLink",
      {
        headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() },
        followRedirects: false,
        muteHttpExceptions: true,
      }
    );
    if (response.getResponseCode() !== 200) return "";
    var body = JSON.parse(response.getContentText() || "{}");
    var link = String(body.thumbnailLink || "");
    return isTrustedGoogleImageUrl_(link) ? link : "";
  } catch (e) {
    return "";
  }
}

// Returns { bytes, contentType, edge, source } for one photo, or { error }.
// The output format and size are never assumed: the real bytes are inspected,
// and the request steps down the size ladder until the Base64 size fits maxBase64.
// "-rj" asks Google to re-encode as JPEG; if the answer is not a JPEG/PNG or is
// still too large, a smaller rung is tried (a very oversize answer skips one rung).
// New sizes stop being requested after `deadline` (ms epoch) or after repeated
// fetch failures, so the whole action stays far below the 55 s gateway limit.
// Original Drive files are never read, changed or re-shared.
function buildCollagePreview_(file, limits, maxBase64, deadline, timing) {
  var attempts = [];
  timing = timing || { maxFetchMs: 0 };
  var link = "";
  // A request is started only if the slowest request seen so far would still finish before the deadline.
  if (Date.now() + timing.maxFetchMs > deadline) {
    attempts.push("deadline");
  } else {
    var t0 = Date.now();
    link = getDriveThumbnailLink_(file.getId());
    timing.maxFetchMs = Math.max(timing.maxFetchMs, Date.now() - t0);
  }
  if (link) {
    var base = link.replace(/=[swh]\d+(-[A-Za-z0-9]+)*$/, "");
    var failures = 0;
    for (var i = 0; i < limits.edgeLadder.length; i++) {
      if (Date.now() + timing.maxFetchMs > deadline) { attempts.push("deadline"); break; }
      if (failures >= limits.maxFailedFetchesPerPhoto) break;
      var edge = limits.edgeLadder[i];
      try {
        var t1 = Date.now();
        var response = fetchTrustedGoogleImage_(base + "=s" + edge + "-rj");
        timing.maxFetchMs = Math.max(timing.maxFetchMs, Date.now() - t1);
        if (!response || response.getResponseCode() !== 200) {
          attempts.push(edge + ":" + (response ? "http" + response.getResponseCode() : "blocked"));
          failures++;
          continue;
        }
        var bytes = response.getContent();
        var type = detectImageContentType_(bytes);
        var b64len = base64LengthForBytes_(bytes.length);
        attempts.push(edge + ":" + (type || "unknown") + ":" + b64len);
        if (type && b64len <= maxBase64) {
          return { bytes: bytes, contentType: type, edge: edge, source: "thumbnailLink" };
        }
        if (!type) failures++;
        if (type && b64len > maxBase64 * 2.4) i++; // far too large: skip one rung
      } catch (e) {
        attempts.push(edge + ":fetch-error");
        failures++;
      }
    }
  }
  // Fallback: Drive's default thumbnail, accepted only if it is a real image within budget.
  try {
    var blob = file.getThumbnail();
    if (blob) {
      var fbBytes = blob.getBytes();
      var fbType = detectImageContentType_(fbBytes);
      var fbLen = base64LengthForBytes_(fbBytes.length);
      attempts.push("getThumbnail:" + (fbType || "unknown") + ":" + fbLen);
      if (fbType && fbLen <= maxBase64) {
        return { bytes: fbBytes, contentType: fbType, edge: 0, source: "getThumbnail" };
      }
    }
  } catch (e2) {
    attempts.push("getThumbnail:error");
  }
  return { error: "A preview within " + Math.round(maxBase64 / 1024) + " KiB could not be produced for this photo.", attempts: attempts };
}

// Read only the selected listing photos needed for a Collage Cover.
// The normal listing-folder endpoint remains metadata-only; this endpoint is
// called only after the user clicks Generate Collage Cover and is capped at 5
// image files. Each preview is a validated, size-bounded JPEG/PNG (see
// buildCollagePreview_); the total response is bounded before it is returned.
// Original Drive files are never modified.
function getCollagePhotoData_(listingId, fileIds, auth) {
  if (!listingId) throw new Error("getCollagePhotoData: listingId required");
  if (!Array.isArray(fileIds)) throw new Error("getCollagePhotoData: fileIds must be an array");
  if (fileIds.length > 5) throw new Error("getCollagePhotoData: maximum 5 photos allowed");
  var limits = collagePreviewLimits_();
  var startedAt = Date.now();
  var timing = { maxFetchMs: 0 };

  var listing = getListingById_(listingId, auth);
  var folderId = extractDriveFolderId_(listing.driveFolderLink || "");
  if (!folderId) throw new Error("Drive folder not found for this listing.");

  var requestedIds = [];
  var seen = {};
  for (var i = 0; i < fileIds.length; i++) {
    var requestedId = String(fileIds[i] || "").trim();
    if (!requestedId || seen[requestedId]) continue;
    seen[requestedId] = true;
    requestedIds.push(requestedId);
  }

  var folder = DriveApp.getFolderById(folderId);
  var filesById = {};
  var it = folder.getFiles();
  while (it.hasNext()) {
    var file = it.next();
    filesById[file.getId()] = file;
  }

  var usedBytes = 0;
  var results = [];
  for (var n = 0; n < requestedIds.length; n++) {
    var fileId = requestedIds[n];
    var driveFile = filesById[fileId];
    if (!driveFile) {
      results.push({ fileId: fileId, fileName: "", error: "Photo is not in this listing folder." });
      continue;
    }
    var mime = driveFile.getMimeType();
    if (mime !== "image/jpeg" && mime !== "image/png") {
      results.push({ fileId: fileId, fileName: driveFile.getName(), error: "Selected file is not a JPEG or PNG image." });
      continue;
    }

    // Per-photo cap, tightened if the remaining response budget is smaller.
    var remainingPhotos = requestedIds.length - n;
    var remainingBudget = limits.totalResponseBytes - usedBytes;
    var maxBase64 = Math.min(
      limits.perPhotoBase64Bytes,
      Math.floor(remainingBudget / remainingPhotos) - limits.perPhotoOverheadBytes
    );
    // Time slice: the remaining budget is shared equally by the remaining photos.
    var now = Date.now();
    var photoDeadline = now + Math.max(0, startedAt + limits.ladderBudgetMs - now) / remainingPhotos;
    var preview = buildCollagePreview_(driveFile, limits, maxBase64, photoDeadline, timing);
    if (preview.error) {
      console.log("getCollagePhotoData preview failed: " + fileId + " " + JSON.stringify(preview.attempts || []));
      results.push({ fileId: fileId, fileName: driveFile.getName(), error: preview.error });
      continue;
    }

    var base64 = Utilities.base64Encode(preview.bytes);
    usedBytes += base64.length + limits.perPhotoOverheadBytes;
    results.push({
      fileId: fileId,
      fileName: driveFile.getName(),
      dataUrl: "data:" + preview.contentType + ";base64," + base64,
      previewBytes: base64.length,
      previewEdge: preview.edge,
      previewSource: preview.source,
    });
  }
  if (usedBytes > limits.totalResponseBytes) {
    throw new Error("Collage photo previews exceed the safe response size. Select fewer photos and try again.");
  }
  return results;
}

function getListingSubfolderFiles_(folderId, subfolderName, listingId, auth) {
  if (!subfolderName) throw new Error("getListingSubfolder: subfolderName required");
  var normalizedSubfolderName = String(subfolderName || "").toLowerCase();
  var isTenantReportsFolder = normalizedSubfolderName === "tenant screening reports";
  var isSupportDocumentsFolder = normalizedSubfolderName === "supporting documents";
  if (isSupportDocumentsFolder && (!auth || auth.mode !== "admin")) {
    throw new Error("Access denied for applicant supporting documents.");
  }
  if (isTenantReportsFolder && (!auth || auth.mode !== "admin")) {
    throw new Error("Access denied for tenant screening reports.");
  }

  if (isTenantReportsFolder && listingId) {
    var reportListing = findListingById_(listingId);
    if (!reportListing || !canAccessListingRecord_(reportListing, auth)) {
      throw new Error("Access denied for tenant screening reports.");
    }
    var reportFolder = getListingScreeningReportsFolder_(reportListing, false);
    if (!reportFolder) {
      return { subfolderFolderId: "", subfolderUrl: "", files: [] };
    }
    return {
      subfolderFolderId: auth.mode === "admin" ? reportFolder.getId() : "",
      subfolderUrl: auth.mode === "admin" ? reportFolder.getUrl() : "",
      files: listDriveMediaFiles_(reportFolder, {
        includeVideos: false,
        includeDocuments: true,
        exposeDriveLinks: auth.mode === "admin",
      }),
    };
  }

  var resolvedFolderId = resolveListingFolderIdForAccess_(folderId, listingId, auth);
  var parent = DriveApp.getFolderById(resolvedFolderId);
  var folders = parent.getFoldersByName(subfolderName);
  if (!folders.hasNext()) {
    return {
      subfolderFolderId: "",
      subfolderUrl: "",
      files: [],
    };
  }
  var folder = folders.next();
  return {
    subfolderFolderId: auth && auth.mode === "admin" ? folder.getId() : "",
    subfolderUrl: auth && auth.mode === "admin" ? folder.getUrl() : "",
    files: listDriveMediaFiles_(folder, {
      includeVideos: true,
      includeDocuments: isSupportDocumentsFolder || isTenantReportsFolder,
      exposeDriveLinks: (!isSupportDocumentsFolder && !isTenantReportsFolder) || (auth && auth.mode === "admin"),
    }),
  };
}

function resolveListingFolderIdForAccess_(folderId, listingId, auth) {
  if (folderId) {
    assertFolderAccess_(folderId, listingId, auth);
    return folderId;
  }
  if (!listingId) throw new Error("Listing media lookup requires listingId.");
  var listing = findListingById_(listingId);
  if (!listing || !canAccessListingRecord_(listing, auth)) {
    throw new Error("Access denied for this listing.");
  }
  var resolved = extractDriveFolderId_(listing.driveFolderLink || "");
  if (!resolved) throw new Error("Drive folder not found for this listing.");
  return resolved;
}

function assertFolderAccess_(folderId, listingId, auth) {
  if (auth && auth.mode === "admin") return;
  if (listingId) {
    var listing = findListingById_(listingId);
    if (!listing || !canAccessListingRecord_(listing, auth)) {
      throw new Error("Access denied for this listing.");
    }
    var expected = extractDriveFolderId_(listing.driveFolderLink || "");
    if (expected && expected === folderId) return;
  }
  throw new Error("Access denied for this listing folder.");
}

function listDriveMediaFiles_(folder, options) {
  var includeVideos = !!(options && options.includeVideos);
  var includeDocuments = !!(options && options.includeDocuments);
  var exposeDriveLinks = !options || options.exposeDriveLinks !== false;
  var files  = [];
  var it     = folder.getFiles();
  while (it.hasNext()) {
    var file = it.next();
    var mime = file.getMimeType();
    var isImage = mime === "image/jpeg" || mime === "image/png";
    var isVideo = includeVideos && mime === "video/mp4";
    var isDocument = includeDocuments && (
      mime === "application/pdf" ||
      mime === "application/msword" ||
      mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      mime === "application/vnd.google-apps.document" ||
      mime === "application/vnd.google-apps.spreadsheet" ||
      mime === "application/vnd.google-apps.presentation"
    );
    if (isImage || isVideo || isDocument) {
      var fileId = file.getId();
      var entry = {
        name:       file.getName(),
        fileId:     exposeDriveLinks ? fileId : "",
        mimeType:   mime,
        modifiedAt: file.getLastUpdated ? file.getLastUpdated().toISOString() : "",
        size:       file.getSize ? file.getSize() : "",
      };
      if (exposeDriveLinks) {
        entry.url = file.getUrl();
        entry.thumbnailUrl = "https://drive.google.com/thumbnail?id=" + fileId + "&sz=w800";
        // Keep the existing field names for current frontend/public consumers.
        entry.thumbUrl = entry.thumbnailUrl;
        entry.thumbUrlLg = "https://drive.google.com/thumbnail?id=" + fileId + "&sz=w1600";
      }
      files.push(entry);
    }
  }
  return files.sort(function(a, b) {
    return compareDriveFileNames_(a.name, b.name);
  });
}

function compareDriveFileNames_(a, b) {
  var left = driveFileNameParts_(a);
  var right = driveFileNameParts_(b);
  var length = Math.max(left.length, right.length);

  for (var i = 0; i < length; i++) {
    if (left[i] === undefined) return -1;
    if (right[i] === undefined) return 1;

    if (left[i].type === "number" && right[i].type === "number") {
      if (left[i].value !== right[i].value) return left[i].value - right[i].value;
      continue;
    }

    if (left[i].type !== right[i].type) {
      return left[i].type === "number" ? -1 : 1;
    }

    var textCompare = String(left[i].value).localeCompare(String(right[i].value));
    if (textCompare !== 0) return textCompare;
  }

  return String(a || "").localeCompare(String(b || ""));
}

function driveFileNameParts_(name) {
  var text = String(name || "").toLowerCase();
  var parts = text.match(/\d+|\D+/g) || [text];
  return parts.map(function(part) {
    if (/^\d+$/.test(part)) return { type: "number", value: Number(part) };
    return { type: "text", value: part };
  });
}

// ── Rental Application Intake ─────────────────────────────────────────────────

// Owner-facing screening reports may use only active application records.
// Retention and review states are authoritative; unknown non-empty retention
// states fail closed so a future lifecycle state cannot leak into a report.
function normalizeApplicantScreeningState_(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, " ")
    .replace(/\s+/g, " ");
}

function isEligibleApplicantForOwnerScreening_(app) {
  if (!app || !app.recordId) return false;
  var retention = normalizeApplicantScreeningState_(app.dataRetentionStatus);
  var review = normalizeApplicantScreeningState_(app.reviewStatus);
  var inactiveRetentionStates = [
    "declined", "withdrawn", "incomplete", "approved but not signed",
    "archived", "deleted", "purged", "expired", "sensitive files deleted"
  ];
  var inactiveReviewStates = [
    "declined", "not selected", "withdrawn", "rejected", "archived",
    "deleted", "inactive", "closed", "signed tenant", "final tenant",
    "selected tenant"
  ];
  if (retention && inactiveRetentionStates.indexOf(retention) >= 0) return false;
  return !review || inactiveReviewStates.indexOf(review) === -1;
}

// Applicant self-service access to their OWN submitted application (duplicate
// routing + the secure resume link) is a different concern from owner-facing
// screening-report visibility above, and must not use the same gate. It must
// never depend on Data Retention Status: that field is an internal
// reporting/lifecycle label an admin sets independently of whether the
// applicant may still reach their own record via a validly issued link. The
// real security boundary for resume access is the signed, time-limited token
// verified in findRentalApplicationForResume_ — this check only confirms the
// record itself has not been closed out (declined, withdrawn, already
// leased, etc).
function isEligibleApplicantForResume_(app) {
  if (!app || !app.recordId) return false;
  var review = normalizeApplicantScreeningState_(app.reviewStatus);
  var closedReviewStates = [
    "declined", "not selected", "withdrawn", "rejected", "archived",
    "deleted", "inactive", "closed", "signed tenant", "final tenant",
    "selected tenant"
  ];
  return !review || closedReviewStates.indexOf(review) === -1;
}

function sanitizeApplicantReportLinksForAccess_(app, auth) {
  if (!app || (auth && auth.mode === "admin")) return app;
  delete app.screeningReportUrl;
  delete app.fullAuditReportUrl;
  delete app.fullAuditReportPdfUrl;
  delete app.fullAuditReportDriveFileId;
  delete app.fullAuditReportDriveFileUrl;
  delete app.fullAuditReportSavedFolderId;
  return app;
}

function rowToApplication_(row, headerMap) {
  // Application cells can contain numeric 0. Keep it without changing the
  // shared colVal_ reader used by unrelated workflows.
  function col(name) {
    var idx = headerMap[name];
    return idx !== undefined && row[idx] != null ? row[idx] : "";
  }
  var legacySupportingDocs = col("Indicate your and Joint Applicant willingness to provide supporting documents (e.g., proof of income, credit report).");
  return {
    // System
    recordId:        col("Record ID"),
    listingId:       col("Listing ID"),
    submittedAt:     col("Submitted At"),
    // Applicant info
    applicantName:   col("Applicant Name"),
    email:           col("Email"),
    phone:           col("Phone"),
    dateOfBirth:     col("Date of Birth"),
    currentAddress:  col("Current Address"),
    wechat:          col("WeChat"),
    // Employment
    employmentStatus: col("Employment Status"),
    employer:        col("Employer"),
    monthlyIncome:   col("Monthly Income"),
    // Reference & credit
    landlordReference: col("Landlord Reference"),
    creditHistory:   col("Credit History"),
    // Occupancy
    moveInDate:      col("Move-in Date"),
    leaseTerm:       col("Lease Term Requested"),
    occupants:       col("Occupants"),
    adults:          col("Adults"),
    minors:          col("Minors"),
    occupantNamesAges: col("Occupant Names Ages"),
    // Joint applicant
    hasJointApplicant:      col("Has Joint Applicant") || col("Joint Applicant / Co-Applicant Information"),
    jointName:              col("Joint Name") || col("Joint Applicant Full Legal Name"),
    jointPhone:             col("Joint Phone") || col("Joint Applicant Phone Number"),
    jointEmail:             col("Joint Email") || col("Joint Applicant Email Address"),
    jointDob:               col("Joint DOB") || col("Joint Applicant's Date of Birth (DD/MM/YYYY)"),
    jointAddress:           col("Joint Address") || col("Joint Applicant Current Address"),
    jointEmployment:        col("Joint Employment") || col("Joint Applicant Employment / Income Source"),
    jointIncome:            col("Joint Income") === "" ? col("Joint Applicant Monthly Income") : col("Joint Income"),
    jointEmployerContact:   col("Joint Employer Contact") || col("Joint Applicant Employer Contact ") || col("Joint Applicant Employer Contact"),
    jointLandlordReference: col("Joint Landlord Reference") || col("Joint Applicant Current Landlord Reference"),
    jointCreditInfo:        col("Joint Credit Info") || col("Joint Applicant Credit Information"),
    jointProofOfIncome:     col("Joint Proof of Income") || extractSupportingDocsChoice_(legacySupportingDocs, "Joint Applicant"),
    // Deposit
    depositFundsAvailable: col("Deposit Funds Available"),
    depositAgreement:      col("Deposit Agreement"),
    // Pets
    hasPets:         col("Has Pets"),
    petDepositFunds: col("Pet Deposit Funds"),
    petDetails:      col("Pet Details"),
    // Tenancy history
    evictionHistory: col("Eviction History"),
    // Smoking
    smokesVapesCannabis: col("Smokes Vapes Cannabis"),
    noSmokingAgreement:  col("No Smoking Agreement"),
    // Documents
    proofOfIncome:   col("Proof of Income") || extractSupportingDocsChoice_(legacySupportingDocs, "Applicant"),
    // Insurance
    hasTenantInsurance:        col("Has Tenant Insurance"),
    tenantInsuranceAgreement:  col("Tenant Insurance Agreement"),
    proofInsuranceBeforeMoveIn: col("Proof Insurance Before Move-in"),
    // Additional
    reasonForMoving: col("Reason for Moving"),
    parkingRequest:  col("Parking Request"),
    additionalNotes: col("Additional Notes"),
    // Admin
    pdfUrl:        col("PDF URL"),
    applicationDownloadToken: col("Application Download Token"),
    applicationDownloadExpiresAt: col("Application Download Expires At"),
    reviewStatus:  col("Review Status") || "Pending",
    internalNotes: col("Internal Notes"),
    updatedAt:     col("Updated At"),
    shortlistStatus: col("Shortlist Status"),
    documentRequestSent: col("Document Request Sent"),
    documentRequestSentAt: col("Document Request Sent At"),
    uploadToken: col("Upload Token"),
    uploadTokenExpiresAt: col("Upload Token Expires At"),
    uploadLink: col("Upload Link"),
    supportDocumentFolderUrl: col("Support Document Folder URL"),
    documentUploadStatus: col("Document Upload Status"),
    uploadedFileCount: col("Uploaded File Count"),
    lastUploadAt: col("Last Upload At"),
    screeningReportStatus: col("Screening Report Status"),
    screeningReportGeneratedAt: col("Screening Report Generated At"),
    screeningReportUrl: col("Screening Report URL"),
    screeningReportMarkdown: col("Screening Report Markdown"),
    dataRetentionStatus: col("Data Retention Status"),
    retentionExpiryDate: col("Retention Expiry Date"),
    retentionAction: col("Retention Action"),
    retentionNotes: col("Retention Notes"),
    sensitiveFilesDeletedAt: col("Sensitive Files Deleted At"),
    archivedTenantFileUrl: col("Archived Tenant File URL"),
    rentedNotificationStatus: col("Rented Notification Status"),
    rentedNotificationSentAt: col("Rented Notification Sent At"),
    rentedNotificationFailure: col("Rented Notification Failure"),
    rentedNotificationSent: col("Rented Notification Sent"),
    doNotContact: col("Do Not Contact"),
    contactOptOut: col("Contact Opt Out"),
    emailOptOut: col("Email Opt Out"),
    communicationOptOut: col("Communication Opt Out"),
  };
}

function findApplicationRowByRecordId_(recordId) {
  if (!recordId) throw new Error("Application recordId required");
  var sheet = getSheet_(INTAKE_SHEET);
  addMissingHeaders_(sheet, INTAKE_HEADERS);
  var last = sheet.getLastRow();
  if (last < 2) throw new Error("No application records found");
  var numCols = sheet.getLastColumn();
  var headerMap = getHeaderMap_(sheet);
  var idCol = headerMap["Record ID"];
  if (idCol === undefined) throw new Error('"07 Intake Records" is missing Record ID column.');
  var ids = sheet.getRange(2, idCol + 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || "").trim() === String(recordId).trim()) {
      var rowNumber = i + 2;
      var row = sheet.getRange(rowNumber, 1, 1, numCols).getValues()[0];
      return {
        sheet: sheet,
        rowNumber: rowNumber,
        row: row,
        headerMap: headerMap,
        app: rowToApplication_(row, headerMap),
      };
    }
  }
  throw new Error("Application not found: " + recordId);
}

// Phone cells are stored as plain text: a value such as "+1 (250) 555-0100"
// typed/appended as-is would be parsed by Sheets as a formula (#ERROR!).
var RENTAL_APPLICATION_PHONE_TEXT_COLUMNS_ = ["Phone", "Joint Phone", "Joint Applicant Phone Number"];

function isRentalApplicationPhoneTextColumn_(name) {
  return RENTAL_APPLICATION_PHONE_TEXT_COLUMNS_.indexOf(name) !== -1;
}

function setApplicationCells_(sheet, rowNumber, headerMap, values) {
  for (var name in values) {
    if (!Object.prototype.hasOwnProperty.call(values, name)) continue;
    var colIdx = headerMap[name];
    if (colIdx === undefined) continue;
    var range = sheet.getRange(rowNumber, colIdx + 1);
    if (isRentalApplicationPhoneTextColumn_(name)) {
      range.setNumberFormat("@");
      range.setValue(values[name] == null ? "" : String(values[name]));
    } else {
      range.setValue(values[name]);
    }
  }
}

function getOrCreateChildFolder_(parent, name) {
  var safeName = sanitizePdfFilePart_(name, "Applicant");
  var it = parent.getFoldersByName(safeName);
  return it.hasNext() ? it.next() : parent.createFolder(safeName);
}

function findChildFolder_(parent, name) {
  if (!parent || !name) return null;
  var it = parent.getFoldersByName(sanitizePdfFilePart_(name, "Applicant"));
  return it.hasNext() ? it.next() : null;
}

function keepDriveItemPrivate_(driveItem, label) {
  try {
    driveItem.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.VIEW);
  } catch (e) {
    var message = e && e.message ? e.message : String(e || "Unknown Drive permission error");
    throw new Error("Could not keep " + label + " private: " + message);
  }
}

function setDriveFolderLimitedAccess_(folder, label) {
  var url = "https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(folder.getId()) +
    "?supportsAllDrives=true&fields=id,inheritedPermissionsDisabled";
  var response;
  try {
    response = UrlFetchApp.fetch(url, {
      method: "patch",
      contentType: "application/json",
      headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() },
      payload: JSON.stringify({ inheritedPermissionsDisabled: true }),
      muteHttpExceptions: true,
    });
  } catch (e) {
    var fetchMessage = e && e.message ? e.message : String(e || "Unknown Drive API error");
    throw new Error("Could not enable Limited access for " + label + ": " + fetchMessage);
  }

  var status = response.getResponseCode();
  var rawBody = response.getContentText() || "";
  var body = {};
  try { body = rawBody ? JSON.parse(rawBody) : {}; } catch (_) {}
  if (status < 200 || status >= 300) {
    var apiMessage = body.error && body.error.message ? body.error.message : rawBody.slice(0, 500);
    if (status === 401 || status === 403) {
      throw new Error(
        "Could not enable Limited access for " + label + ". Drive API returned HTTP " + status +
        ". Required OAuth scope: https://www.googleapis.com/auth/drive; required folder capability: " +
        "canDisableInheritedPermissions. Google response: " + apiMessage
      );
    }
    throw new Error("Could not enable Limited access for " + label + ". Drive API returned HTTP " + status + ": " + apiMessage);
  }
  if (!body || body.inheritedPermissionsDisabled !== true) {
    throw new Error("Drive API did not confirm Limited access for " + label + ".");
  }
}

function getOrCreateSupportingDocumentsFolder_(parent) {
  var name = "Supporting Documents";
  var it = parent.getFoldersByName(name);
  if (it.hasNext()) return { folder: it.next(), created: false };
  return { folder: parent.createFolder(name), created: true };
}

function getApplicantSensitiveRootFolder_() {
  try {
    var folder = DriveApp.getFolderById(APPLICANT_SENSITIVE_ROOT_FOLDER_ID);
    var actualName = String(folder.getName() || "").trim();
    if (actualName !== APPLICANT_SENSITIVE_ROOT_FOLDER_NAME) {
      Logger.log(
        "[ApplicantSensitiveData] Canonical root descriptive name differs; using the configured folder ID."
      );
    }
    keepDriveItemPrivate_(folder, "applicant sensitive data folder");
    return folder;
  } catch (e) {
    var message = e && e.message ? e.message : String(e || "Unknown Drive error");
    Logger.log(
      "[ApplicantSensitiveData] Canonical root unavailable: " +
      APPLICANT_SENSITIVE_ROOT_FOLDER_ID + " - " + message
    );
    throw new Error(
      "Canonical Applicant Sensitive Data root is unavailable or inaccessible (" +
      APPLICANT_SENSITIVE_ROOT_FOLDER_ID + "): " + message
    );
  }
}

function findApplicantSensitiveRootFolder_() {
  try {
    var folder = DriveApp.getFolderById(APPLICANT_SENSITIVE_ROOT_FOLDER_ID);
    if (String(folder.getName() || "").trim() !== APPLICANT_SENSITIVE_ROOT_FOLDER_NAME) {
      Logger.log(
        "[ApplicantSensitiveData] Canonical root descriptive name differs; using the configured folder ID."
      );
    }
    return folder;
  } catch (e) {
    Logger.log(
      "[ApplicantSensitiveData] Canonical root lookup failed: " +
      APPLICANT_SENSITIVE_ROOT_FOLDER_ID + " - " +
      (e && e.message ? e.message : String(e || "Unknown Drive error"))
    );
    return null;
  }
}

function getApplicantSensitiveListingFolderName_(listingId) {
  var normalizedListingId = String(listingId || "").trim();
  if (!normalizedListingId) throw new Error("Listing ID is required.");
  var listing = findListingById_(normalizedListingId);
  if (!listing) throw new Error("Listing not found in " + LISTINGS_SHEET + ": " + normalizedListingId);
  var propertyAddress = sanitizePdfFilePart_(listing.address, "");
  if (!propertyAddress) {
    throw new Error("Property Address is missing in " + LISTINGS_SHEET + " for " + normalizedListingId + ".");
  }
  return normalizedListingId + " - " + propertyAddress;
}

function findApplicantSensitiveListingFolders_(root, listingId) {
  var normalizedListingId = String(listingId || "").trim();
  if (!root || !normalizedListingId) return [];
  var prefix = normalizedListingId + " - ";
  var matches = [];
  var folders = root.getFolders();
  while (folders.hasNext()) {
    var folder = folders.next();
    var name = String(folder.getName() || "").trim();
    if (name === normalizedListingId || name.indexOf(prefix) === 0) matches.push(folder);
  }
  return matches;
}

function getApplicantSensitiveListingFolder_(listingId) {
  var normalizedListingId = String(listingId || "").trim();
  var expectedName = getApplicantSensitiveListingFolderName_(normalizedListingId);
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var root = getApplicantSensitiveRootFolder_();
    var matches = findApplicantSensitiveListingFolders_(root, normalizedListingId);
    if (matches.length > 1) {
      throw new Error(
        "Duplicate private listing folders found for " + normalizedListingId + ": " +
        matches.map(function(folder) { return folder.getId(); }).join(", ")
      );
    }
    var folder = matches.length === 1 ? matches[0] : root.createFolder(expectedName);
    if (String(folder.getName() || "").trim() !== expectedName) folder.setName(expectedName);
    keepDriveItemPrivate_(folder, "applicant sensitive listing folder");
    return folder;
  } finally {
    lock.releaseLock();
  }
}

function findApplicantSensitiveListingFolder_(listingId) {
  var root = findApplicantSensitiveRootFolder_();
  if (!root) return null;
  var matches = findApplicantSensitiveListingFolders_(root, listingId);
  if (matches.length > 1) {
    throw new Error(
      "Duplicate private listing folders found for " + String(listingId || "").trim() + ": " +
      matches.map(function(folder) { return folder.getId(); }).join(", ")
    );
  }
  return matches.length === 1 ? matches[0] : null;
}

function getApplicantSensitiveSupportingDocumentsFolder_(listingId) {
  var result = getOrCreateSupportingDocumentsFolder_(getApplicantSensitiveListingFolder_(listingId));
  if (result.created) {
    setDriveFolderLimitedAccess_(result.folder, "new applicant supporting documents folder");
  }
  keepDriveItemPrivate_(result.folder, "applicant supporting documents folder");
  return result.folder;
}

function findApplicantSensitiveSupportingDocumentsFolder_(listingId) {
  return findChildFolder_(findApplicantSensitiveListingFolder_(listingId), "Supporting Documents");
}

function generateUploadToken_() {
  var bytes = Utilities.getUuid() + "-" + Utilities.getUuid() + "-" + Date.now();
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes, Utilities.Charset.UTF_8);
  return digest.map(function(b) {
    var hex = (b < 0 ? b + 256 : b).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  }).join("");
}

function rentalApplicationResumeTokenSecret_() {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty("RENTAL_APPLICATION_RESUME_TOKEN_SECRET");
  if (!secret) {
    secret = Utilities.getUuid() + "-" + Utilities.getUuid();
    props.setProperty("RENTAL_APPLICATION_RESUME_TOKEN_SECRET", secret);
  }
  return secret;
}

function rentalApplicationResumeToken_(listingId, recordId, expiresAt, applicationVersion) {
  var expiresAtMs = Date.parse(expiresAt);
  if (!listingId || !recordId || !isFinite(expiresAtMs)) throw new Error("Could not create application resume token.");
  var raw = [
    "rental-application-resume",
    String(listingId),
    String(recordId),
    String(expiresAtMs),
    String(applicationVersion || ""),
    rentalApplicationResumeTokenSecret_(),
  ].join("|");
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw, Utilities.Charset.UTF_8);
  var signature = digest.map(function(b) {
    var hex = (b < 0 ? b + 256 : b).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  }).join("");
  return String(expiresAtMs) + "." + signature;
}

function parseRentalApplicationResumeToken_(token) {
  var match = String(token || "").match(/^(\d{10,})\.([0-9a-f]+)$/i);
  if (!match) return null;
  var expiresAtMs = Number(match[1]);
  if (!isFinite(expiresAtMs) || expiresAtMs <= 0) return null;
  return { expiresAtMs: expiresAtMs, signature: match[2].toLowerCase() };
}

function getExpiryIso_(days) {
  return new Date(Date.now() + Number(days) * 24 * 60 * 60 * 1000).toISOString();
}

function isExpiredIso_(isoValue) {
  if (!isoValue) return true;
  var expiresAt = new Date(isoValue);
  return isNaN(expiresAt.getTime()) || Date.now() > expiresAt.getTime();
}

function expiredLinkError_() {
  throw new Error("This link has expired. Please contact property management.");
}

function buildUploadPath_(listingId, recordId, token) {
  return "/support-documents/" + encodeURIComponent(listingId) + "/" + encodeURIComponent(recordId) + "?token=" + encodeURIComponent(token);
}

function buildSupportingDocumentsEmailBody_(applicantName, propertyAddress, uploadLink) {
  return [
    "Dear " + applicantName + ",",
    "",
    "Thank you for submitting your rental application for " + propertyAddress + ".",
    "",
    "Your application has been shortlisted for further review. Please upload your supporting documents using the secure link below:",
    "",
    uploadLink,
    "",
    "Please upload the documents that apply to your situation, such as:",
    "- Government-issued photo ID",
    "- Proof of income or employment",
    "- Recent pay stubs",
    "- NOA / T4, if applicable",
    "- Credit report",
    "- Bank statements or proof of funds, if requested",
    "- Landlord references",
    "- Tenant insurance information, if available",
    "- Any other supporting documents",
    "",
    "Please do not email sensitive documents separately unless requested.",
    "",
    "Thank you,",
    "Vanisland Property Management"
  ].join("\n");
}

function sendSupportingDocumentsEmail_(toEmail, applicantName, propertyAddress, uploadLink) {
  if (!toEmail) throw new Error("Applicant email is missing.");
  if (!uploadLink) throw new Error("Upload Link is missing.");
  sendCompanyEmail_(
    toEmail,
    "Supporting Documents Required for Your Rental Application",
    buildSupportingDocumentsEmailBody_(applicantName || "Applicant", propertyAddress || "", uploadLink)
  );
}

function buildAdminApplicationLink_(origin, recordId) {
  var cleanOrigin = String(origin || "").replace(/\/+$/, "");
  if (!cleanOrigin || !recordId) return "";
  return cleanOrigin + "/admin/application/" + encodeURIComponent(recordId);
}

function sendApplicantWorkflowEmail_(toEmail, subject, body, logPrefix) {
  if (!toEmail) return "Applicant email is missing.";
  try {
    sendCompanyEmail_(toEmail, subject, body);
    return "";
  } catch (emailErr) {
    var message = emailErr && emailErr.message ? emailErr.message : String(emailErr || "Unknown email error");
    Logger.log("[" + logPrefix + "] applicant email error: " + message);
    if (emailErr && emailErr.stack) Logger.log(emailErr.stack);
    return message;
  }
}

function sendAdminWorkflowEmail_(subject, body, logPrefix) {
  try {
    sendCompanyEmail_(ADMIN_NOTIFICATION_EMAIL, subject, body);
    return "";
  } catch (emailErr) {
    var message = emailErr && emailErr.message ? emailErr.message : String(emailErr || "Unknown email error");
    Logger.log("[" + logPrefix + "] admin email error: " + message);
    if (emailErr && emailErr.stack) Logger.log(emailErr.stack);
    return message;
  }
}

function sendRentalApplicationReceiptEmails_(app, listing, origin) {
  var applicantName = app.applicantName || "Applicant";
  var propertyAddress = (listing && listing.address) || app.listingAddress || app.listingId || "the rental listing";
  var adminLink = buildAdminApplicationLink_(origin, app.recordId);
  var applicantWarning = sendApplicantWorkflowEmail_(
    app.email,
    "Rental Application Received - Vanisland Property Management",
    [
      "Dear " + applicantName + ",",
      "",
      "Thank you. We have received your rental application for " + propertyAddress + ".",
      "",
      "Our admin team will review your application as soon as possible.",
      "If we need any additional information or supporting documents, we will contact you.",
      "",
      "Thank you,",
      "Vanisland Property Management"
    ].join("\n"),
    "saveRentalApplication"
  );
  var adminWarning = sendAdminWorkflowEmail_(
    "New Rental Application Received - " + (app.recordId || app.listingId || ""),
    [
      "A new rental application has been submitted.",
      "",
      "Applicant Name: " + (app.applicantName || "-"),
      "Applicant Email: " + (app.email || "-"),
      "Phone: " + (app.phone || "-"),
      "Property / Listing Address: " + propertyAddress,
      "Listing ID: " + (app.listingId || "-"),
      "Application Submitted Time: " + (app.submittedAt || "-"),
      "Application ID: " + (app.recordId || "-"),
      "Admin Link: " + (adminLink || "-")
    ].join("\n"),
    "saveRentalApplication"
  );
  return { applicantWarning: applicantWarning, adminWarning: adminWarning };
}

function sendSupportDocumentReceiptEmails_(app, listing, uploadInfo, origin) {
  var applicantName = app.applicantName || uploadInfo.applicantName || "Applicant";
  var propertyAddress = (listing && listing.address) || app.listingId || uploadInfo.listingId || "the rental listing";
  var adminLink = buildAdminApplicationLink_(origin, app.recordId || uploadInfo.recordId);
  var uploadedAt = uploadInfo.uploadedAt || new Date().toISOString();
  var documentList = uploadInfo.documentList || uploadInfo.fileName || "-";
  var applicantWarning = sendApplicantWorkflowEmail_(
    app.email || uploadInfo.email,
    "Supporting Documents Received - Vanisland Property Management",
    [
      "Dear " + applicantName + ",",
      "",
      "Thank you. We have received your supporting documents for " + propertyAddress + ".",
      "",
      "Our admin team will review your documents as soon as possible.",
      "If we need any additional information or documents, we will contact you.",
      "",
      "Thank you,",
      "Vanisland Property Management"
    ].join("\n"),
    "uploadSupportingDocument"
  );
  var adminWarning = sendAdminWorkflowEmail_(
    "Supporting Documents Uploaded - " + ((app.recordId || uploadInfo.recordId) || (app.listingId || uploadInfo.listingId || "")),
    [
      "Supporting documents have been uploaded.",
      "",
      "Applicant Name: " + (app.applicantName || uploadInfo.applicantName || "-"),
      "Applicant Email: " + (app.email || uploadInfo.email || "-"),
      "Phone: " + (app.phone || uploadInfo.phone || "-"),
      "Property / Listing Address: " + propertyAddress,
      "Listing ID: " + (app.listingId || uploadInfo.listingId || "-"),
      "Document Upload Time: " + uploadedAt,
      "Document List: " + documentList,
      "Application ID: " + (app.recordId || uploadInfo.recordId || "-"),
      "Admin Link: " + (adminLink || "-")
    ].join("\n"),
    "uploadSupportingDocument"
  );
  return { applicantWarning: applicantWarning, adminWarning: adminWarning };
}

// Canonical resolver for any outbound applicant email. Always re-reads
// "07 Intake Records" fresh by immutable Record ID (never trusts a
// client-supplied email, a table row index, or a previously loaded applicant
// object). Returns verified:false — never a fallback address — when the
// record's own "Email" column is blank, or when the resolved value collides
// verbatim with a non-applicant contact field on the same row (employer,
// landlord/personal reference, or joint-applicant contact info), which would
// indicate the row was populated from the wrong source.
function resolveApplicantEmailByRecordId_(recordId) {
  if (!recordId) throw new Error("Record ID is required.");
  var found = findApplicationRowByRecordId_(recordId);
  var app = found.app;
  var email = String(app.email || "").trim();
  var applicantName = app.applicantName || "Applicant";

  if (!email) {
    return { found: found, app: app, recordId: recordId, applicantName: applicantName, email: "", verified: false };
  }

  var nonApplicantFields = [app.employer, app.landlordReference, app.jointEmail, app.jointLandlordReference, app.jointEmployerContact];
  for (var i = 0; i < nonApplicantFields.length; i++) {
    var otherValue = String(nonApplicantFields[i] || "").trim();
    if (otherValue && otherValue === email) {
      return { found: found, app: app, recordId: recordId, applicantName: applicantName, email: "", verified: false };
    }
  }

  return { found: found, app: app, recordId: recordId, applicantName: applicantName, email: email, verified: true };
}

// Auth-checked wrapper exposed to the frontend so a confirmation dialog can
// display the backend-verified recipient before the user confirms sending.
// Returns only the minimal safe fields — no other applicant PII.
function resolveApplicantEmailByRecordIdForAuth_(recordId, auth) {
  var resolved = resolveApplicantEmailByRecordId_(recordId);
  return {
    recordId: resolved.recordId,
    applicantName: resolved.applicantName,
    email: resolved.email,
    verified: resolved.verified,
  };
}

function requestSupportingDocuments_(recordId, origin, auth) {
  var resolved = resolveApplicantEmailByRecordId_(recordId);
  var found = resolved.found;
  var app = resolved.app;
  if (!resolved.verified) throw new Error("Applicant email is missing or could not be verified.");
  if (!app.listingId) throw new Error("Listing ID is missing.");

  var listing = findListingById_(app.listingId);
  if (!listing) throw new Error("Listing not found: " + app.listingId);
  var existingSupportFolderId = extractDriveFolderId_(app.supportDocumentFolderUrl || "");
  var supportFolder = null;
  if (existingSupportFolderId) {
    supportFolder = DriveApp.getFolderById(existingSupportFolderId);
  } else {
    supportFolder = getApplicantSensitiveRecordSupportingDocumentsFolder_(
      app.listingId,
      recordId,
      resolved.applicantName
    );
  }
  keepDriveItemPrivate_(supportFolder, "applicant supporting document folder");

  var token = generateUploadToken_();
  var tokenExpiresAt = getExpiryIso_(14);
  var path = buildUploadPath_(app.listingId, recordId, token);
  var cleanOrigin = String(origin || "").replace(/\/+$/, "");
  var uploadLink = cleanOrigin ? cleanOrigin + path : path;
  var now = new Date().toISOString();

  sendSupportingDocumentsEmail_(resolved.email, resolved.applicantName, listing.address || app.listingId, uploadLink);

  setApplicationCells_(found.sheet, found.rowNumber, found.headerMap, {
    "Shortlist Status": "Shortlisted",
    "Document Request Sent": "Yes",
    "Document Request Sent At": now,
    "Upload Token": token,
    "Upload Token Expires At": tokenExpiresAt,
    "Upload Link": uploadLink,
    "Support Document Folder URL": supportFolder.getUrl(),
    "Document Upload Status": "Pending",
    "Updated At": now,
  });
  SpreadsheetApp.flush();

  return {
    success: true,
    recordId: recordId,
    applicantName: resolved.applicantName,
    email: resolved.email,
    uploadLink: uploadLink,
    supportDocumentFolderUrl: supportFolder.getUrl(),
    documentUploadStatus: "Pending",
    documentRequestSent: "Yes",
    documentRequestSentAt: now,
    uploadTokenExpiresAt: tokenExpiresAt,
    shortlistStatus: "Shortlisted",
  };
}

function resendSupportingDocumentsEmail_(recordId, auth) {
  var resolved = resolveApplicantEmailByRecordId_(recordId);
  var found = resolved.found;
  var app = resolved.app;
  if (!resolved.verified) throw new Error("Applicant email is missing or could not be verified.");
  if (!app.listingId) throw new Error("Listing ID is missing.");
  if (!app.uploadLink) throw new Error("Upload Link is missing. Please request supporting documents first.");
  if (!app.uploadToken || isExpiredIso_(app.uploadTokenExpiresAt)) expiredLinkError_();

  var listing = findListingById_(app.listingId);
  if (!listing) throw new Error("Listing not found: " + app.listingId);

  var now = new Date().toISOString();
  sendSupportingDocumentsEmail_(resolved.email, resolved.applicantName, listing.address || app.listingId, app.uploadLink);
  setApplicationCells_(found.sheet, found.rowNumber, found.headerMap, {
    "Document Request Sent": "Yes",
    "Document Request Sent At": now,
    "Updated At": now,
  });
  SpreadsheetApp.flush();

  return {
    success: true,
    recordId: recordId,
    applicantName: resolved.applicantName,
    emailTo: resolved.email,
    uploadLink: app.uploadLink,
    documentRequestSent: "Yes",
    documentRequestSentAt: now,
  };
}

function validateUploadToken_(listingId, recordId, token) {
  if (!listingId || !recordId || !token) throw new Error("This upload link is invalid or expired.");
  var found = findApplicationRowByRecordId_(recordId);
  var app = found.app;
  if (String(app.listingId || "") !== String(listingId || "")) throw new Error("This upload link is invalid or expired.");
  if (!app.uploadToken || String(app.uploadToken) !== String(token)) throw new Error("This upload link is invalid or expired.");
  if (isExpiredIso_(app.uploadTokenExpiresAt)) expiredLinkError_();
  var listing = findListingById_(listingId);
  if (!listing) throw new Error("This upload link is invalid or expired.");
  return {
    valid: true,
    listingId: listingId,
    recordId: recordId,
    applicantName: app.applicantName || "",
    propertyAddress: listing.address || "",
    documentUploadStatus: app.documentUploadStatus || "Pending",
    uploadedFileCount: app.uploadedFileCount || 0,
    lastUploadAt: app.lastUploadAt || "",
    uploadTokenExpiresAt: app.uploadTokenExpiresAt || "",
  };
}

function updateDocumentUploadStatus_(recordId) {
  var found = findApplicationRowByRecordId_(recordId);
  var folderUrl = found.app.supportDocumentFolderUrl;
  var folderId = extractDriveFolderId_(folderUrl);
  if (!folderId) throw new Error("Support Document Folder URL is missing.");
  var folder = DriveApp.getFolderById(folderId);
  var files = folder.getFiles();
  var count = 0;
  while (files.hasNext()) {
    files.next();
    count++;
  }
  var now = new Date().toISOString();
  var status = count > 0 ? "Uploaded" : "Pending";
  setApplicationCells_(found.sheet, found.rowNumber, found.headerMap, {
    "Document Upload Status": status,
    "Uploaded File Count": count,
    "Last Upload At": count > 0 ? now : found.app.lastUploadAt,
    "Updated At": now,
  });
  SpreadsheetApp.flush();
  return { success: true, recordId: recordId, documentUploadStatus: status, uploadedFileCount: count, lastUploadAt: count > 0 ? now : found.app.lastUploadAt };
}

function uploadSupportingDocument_(body) {
  validateUploadToken_(body.listingId, body.recordId, body.token);
  if (!body.category) throw new Error("Document category is required.");
  if (!body.data) throw new Error("File data is required.");
  validateSupportingDocumentFile_(body.fileName, body.mimeType, body.fileSize);
  var found = findApplicationRowByRecordId_(body.recordId);
  var folderUrl = found.app.supportDocumentFolderUrl;
  var folderId = extractDriveFolderId_(folderUrl);
  if (!folderId) throw new Error("Support Document Folder URL is missing.");

  var folder = DriveApp.getFolderById(folderId);
  var fileName = [
    sanitizePdfFilePart_(body.category, "Document"),
    sanitizePdfFilePart_(found.app.applicantName, "Applicant"),
    sanitizePdfFilePart_(body.fileName, "upload")
  ].join(" - ");
  var blob = Utilities.newBlob(
    Utilities.base64Decode(body.data),
    body.mimeType || "application/octet-stream",
    fileName
  );
  var file = folder.createFile(blob);
  keepDriveItemPrivate_(file, "supporting document");
  var status = updateDocumentUploadStatus_(body.recordId);
  return {
    success: true,
    fileId: file.getId(),
    fileName: file.getName(),
    fileUrl: file.getUrl(),
    documentUploadStatus: status.documentUploadStatus,
    uploadedFileCount: status.uploadedFileCount,
    lastUploadAt: status.lastUploadAt,
  };
}

// Returns only the {fileId, fileName} entries whose fileId is a real Drive
// file that actually lives inside folder right now. The Drive file ID —
// not a client-supplied name — is the authorization key: a caller can't
// get credit for a file it never created in the correct folder, and can't
// pass off some other file's name as its own.
function filterVerifiedFilesInFolder_(folder, documents) {
  var folderId = folder.getId();
  var entries = Array.isArray(documents) ? documents : [documents];
  var verified = [];
  entries.forEach(function(entry) {
    var fileId = entry && entry.fileId ? String(entry.fileId) : "";
    if (!fileId) return;
    var file;
    try {
      file = DriveApp.getFileById(fileId);
    } catch (e) {
      return;
    }
    var parents = file.getParents();
    var belongsToFolder = false;
    while (parents.hasNext()) {
      if (parents.next().getId() === folderId) { belongsToFolder = true; break; }
    }
    if (!belongsToFolder) return;
    verified.push(file.getName());
  });
  return verified;
}

// Fires the single "Supporting Documents Uploaded" notification for a whole
// upload submission (one or many files), decoupled from per-file storage in
// uploadSupportingDocument_ above so N files selected together produce one
// admin email instead of N.
function notifySupportingDocumentsUploaded_(body) {
  validateUploadToken_(body.listingId, body.recordId, body.token);
  var found = findApplicationRowByRecordId_(body.recordId);
  var folderId = extractDriveFolderId_(found.app.supportDocumentFolderUrl);
  if (!folderId) throw new Error("Support Document Folder URL is missing.");
  var verifiedNames = filterVerifiedFilesInFolder_(DriveApp.getFolderById(folderId), body.documents);
  if (!verifiedNames.length) throw new Error("No matching uploaded documents found for this application.");
  var documentList = verifiedNames.join(", ");
  var emailWarnings = {};
  try {
    var listing = findListingById_(found.app.listingId || body.listingId);
    emailWarnings = sendSupportDocumentReceiptEmails_(found.app, listing, {
      recordId: body.recordId,
      listingId: body.listingId,
      documentList: documentList,
      uploadedAt: new Date().toISOString()
    }, body.origin);
  } catch (emailErr) {
    var emailWarning = emailErr && emailErr.message ? emailErr.message : String(emailErr || "Unknown support document email error");
    Logger.log("[notifySupportingDocumentsUploaded] email notification skipped: " + emailWarning);
    if (emailErr && emailErr.stack) Logger.log(emailErr.stack);
    emailWarnings.notificationWarning = emailWarning;
  }
  return { success: true, emailWarnings: emailWarnings };
}

var SUPPORTING_DOCUMENT_ALLOWED_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "doc", "docx"];
var SUPPORTING_DOCUMENT_ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
];
var SUPPORTING_DOCUMENT_MAX_BYTES = 10 * 1024 * 1024;

function isPublicRentalListingOpenForDocuments_(listing) {
  if (!listing) return false;
  if (isRentalListingHiddenFromPublic_(listing)) return false;

  var applicationValues = [
    listing.tenantListingStatus,
    listing.listingStatus,
    listing.availabilityStatus,
    listing.rentalStatus,
    listing.tenantStatus,
    listing.applicationStatus,
    listing.applicationAvailabilityStatus
  ].map(function(value) {
    return String(value || "").trim().toLowerCase();
  }).filter(Boolean);

  if (!applicationValues.length) {
    applicationValues = [
      listing.publicStatus,
      listing.publicListingStatus
    ].filter(function(value) {
      return value && !isRentalVisibilityStatusValue_(value);
    }).map(function(value) {
      return String(value || "").trim().toLowerCase();
    }).filter(Boolean);
  }

  var closedWords = ["rented", "closed", "inactive", "removed", "old", "leased", "unavailable", "application closed", "applications closed", "not available", "off market", "off-market", "archived", "deleted", "已出租", "已关闭", "不可申请", "停止申请"];
  for (var i = 0; i < applicationValues.length; i++) {
    for (var c = 0; c < closedWords.length; c++) {
      if (applicationValues[i].indexOf(closedWords[c]) >= 0) return false;
    }
  }
  if (!applicationValues.length) return false;
  var openWords = ["available", "active", "accepting applications", "accepting application", "open house", "可申请", "开放申请", "开放看房"];
  for (var j = 0; j < applicationValues.length; j++) {
    for (var o = 0; o < openWords.length; o++) {
      if (applicationValues[j].indexOf(openWords[o]) >= 0) return true;
    }
  }
  return false;
}

function isRentalVisibilityStatusValue_(value) {
  var normalized = String(value || "").trim().toLowerCase();
  var visibilityWords = ["published", "已发布", "draft", "unpublished", "未发布"];
  for (var i = 0; i < visibilityWords.length; i++) {
    if (normalized === visibilityWords[i] || normalized.indexOf(visibilityWords[i]) >= 0) return true;
  }
  return false;
}

function isRentalListingHiddenFromPublic_(listing) {
  var values = [
    listing.status,
    listing.workflowStatus,
    listing.publicVisibilityStatus
  ].map(function(value) {
    return String(value || "").trim().toLowerCase();
  }).filter(Boolean);
  var hiddenWords = ["draft", "unpublished", "未发布"];
  for (var i = 0; i < values.length; i++) {
    for (var h = 0; h < hiddenWords.length; h++) {
      if (values[i] === hiddenWords[h] || values[i].indexOf(hiddenWords[h]) >= 0) return true;
    }
  }
  return false;
}

function getFileExtension_(fileName) {
  var match = String(fileName || "").toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : "";
}

function validateSupportingDocumentFile_(fileName, mimeType, fileSize) {
  var ext = getFileExtension_(fileName);
  var cleanMime = String(mimeType || "").trim().toLowerCase();
  var size = Number(fileSize || 0);
  if (SUPPORTING_DOCUMENT_ALLOWED_EXTENSIONS.indexOf(ext) < 0) {
    throw new Error("Unsupported file type. Please upload PDF, JPG, JPEG, PNG, DOC, or DOCX files only.");
  }
  if (cleanMime && cleanMime !== "application/octet-stream" && SUPPORTING_DOCUMENT_ALLOWED_MIME_TYPES.indexOf(cleanMime) < 0) {
    throw new Error("Unsupported file type. Please upload PDF, JPG, JPEG, PNG, DOC, or DOCX files only.");
  }
  if (size > SUPPORTING_DOCUMENT_MAX_BYTES) {
    throw new Error("File is too large. Please upload files up to 10 MB each.");
  }
}

function todayIsoDate_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
}

function buildPublicSupportingDocumentFileName_(applicantName, category, fileName) {
  return [
    sanitizePdfFilePart_(applicantName, "Applicant"),
    sanitizePdfFilePart_(category, "Document"),
    todayIsoDate_(),
    sanitizePdfFilePart_(fileName, "upload")
  ].join(" - ");
}

function findExistingRentalListingMediaFolder_(listing) {
  var listingId = String(listing && listing.id || "").trim();
  if (!listingId) throw new Error("Listing ID is required.");

  var folderId = extractDriveFolderId_(listing.driveFolderLink || "");
  if (folderId) return DriveApp.getFolderById(folderId);

  var root = DriveApp.getFolderById(DRIVE_FOLDER_ID);
  var folders = root.getFolders();
  while (folders.hasNext()) {
    var folder = folders.next();
    if (String(folder.getName() || "").indexOf(listingId) === 0) return folder;
  }

  throw new Error("Existing listing media folder not found for listing: " + listingId);
}

// ── Public supporting documents resolution & storage ─────────────────────────

function resolvePublicSupportingDocumentApplication_(body, listing) {
  var listingId = String((body && body.listingId) || (listing && listing.id) || "").trim();
  if (!listingId) throw new Error("Listing ID is required.");

  var explicitRecordId = String((body && (body.recordId || body.applicationId || body.appId)) || "").trim();

  // Normalize submitted identity upfront — needed for both Priority 1 and 2.
  var inputEmail = normalizeEmail_(body && body.email);
  var inputPhone = normalizePhone_(body && body.phone);
  if (!inputEmail) throw new Error("Email is required.");
  if (!inputPhone) throw new Error("Phone number is required.");

  // Priority 1 — explicit recordId / APP-ID (narrowing hint only)
  // The recordId is user-controlled on this public endpoint, so it MUST NOT
  // authorize folder access by itself. We verify listing + email + phone.
  if (explicitRecordId) {
    var foundRow = findApplicationRowByRecordId_(explicitRecordId);
    if (!foundRow || !foundRow.app) {
      throw new Error("We could not find a submitted rental application matching this property, email address, and phone number. Please submit your Rental Application first or verify your contact information.");
    }
    if (String(foundRow.app.listingId || "").trim() !== listingId) {
      throw new Error("We could not find a submitted rental application matching this property, email address, and phone number. Please submit your Rental Application first or verify your contact information.");
    }
    var recordEmail = normalizeEmail_(foundRow.app.email);
    var recordPhone = normalizePhone_(foundRow.app.phone);
    if (!recordEmail || !recordPhone || recordEmail !== inputEmail || recordPhone !== inputPhone) {
      throw new Error("We could not find a submitted rental application matching this property, email address, and phone number. Please submit your Rental Application first or verify your contact information.");
    }
    return {
      foundRow: foundRow,
      app: foundRow.app,
      matchMethod: "explicit_record_id",
    };
  }

  // Priority 2 — public listing upload without recordId
  // (inputEmail and inputPhone were already normalized above)

  var sheet = getSheet_(INTAKE_SHEET);
  addMissingHeaders_(sheet, INTAKE_HEADERS);
  var last = sheet.getLastRow();
  if (last < 2) {
    throw new Error(
      "We could not find a submitted rental application matching this property, email address, and phone number. Please submit your Rental Application first or verify your contact information."
    );
  }

  var numCols = sheet.getLastColumn();
  var headerMap = getHeaderMap_(sheet);
  var rows = sheet.getRange(2, 1, last - 1, numCols).getValues();

  var matchedRows = [];
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    var rowListingId = String(colVal_(row, headerMap, "Listing ID") || "").trim();
    if (rowListingId !== listingId) continue;

    var app = rowToApplication_(row, headerMap);
    if (!app.recordId) continue;

    var appEmail = normalizeEmail_(app.email);
    var appPhone = normalizePhone_(app.phone);

    // Primary matching keys: normalized email AND normalized phone
    if (appEmail && appPhone && appEmail === inputEmail && appPhone === inputPhone) {
      matchedRows.push({
        rowNumber: i + 2,
        row: row,
        headerMap: headerMap,
        sheet: sheet,
        app: app,
      });
    }
  }

  if (matchedRows.length === 0) {
    throw new Error(
      "We could not find a submitted rental application matching this property, email address, and phone number. Please submit your Rental Application first or verify your contact information."
    );
  }

  if (matchedRows.length > 1) {
    throw new Error(
      "Multiple rental applications matched this contact information for this property. The application cannot be uniquely identified. Please contact VanIsland Property."
    );
  }

  return {
    foundRow: matchedRows[0],
    app: matchedRows[0].app,
    matchMethod: "normalized_email_phone",
  };
}

function uploadPublicSupportingDocument_(body) {
  var listingId = String(body.listingId || "").trim();
  var applicantName = String(body.applicantName || "").trim();
  var email = String(body.email || "").trim();
  var phone = String(body.phone || "").trim();
  var category = String(body.category || "").trim();
  var originalFileName = String(body.fileName || "").trim();
  if (!listingId) throw new Error("Listing ID is required.");
  if (!applicantName) throw new Error("Full name is required.");
  if (!email) throw new Error("Email is required.");
  if (!phone) throw new Error("Phone number is required.");
  if (!category) throw new Error("Document type is required.");
  if (!body.data) throw new Error("File data is required.");

  var listing = findListingById_(listingId);
  if (!isPublicRentalListingOpenForDocuments_(listing)) {
    throw new Error("This listing is no longer accepting applications or supporting documents.");
  }
  validateSupportingDocumentFile_(originalFileName, body.mimeType, body.fileSize);

  // Resolve target application SSOT before any Drive write.
  // Throws if 0 matches or >1 matches — zero files are written.
  var resolved = resolvePublicSupportingDocumentApplication_(body, listing);
  var targetRecordId = resolved.app.recordId;
  var targetApplicantName = resolved.app.applicantName || applicantName;

  var folder = getApplicantSensitiveRecordSupportingDocumentsFolder_(
    listingId,
    targetRecordId,
    targetApplicantName
  );

  // Ensure Support Document Folder URL points to the canonical application folder.
  // Update if blank, stale, or pointing to a different folder (e.g. legacy listing-level).
  var canonicalUrl = folder.getUrl();
  var existingFolderId = extractDriveFolderId_(resolved.app.supportDocumentFolderUrl || "");
  if (!existingFolderId || existingFolderId !== folder.getId()) {
    setApplicationCells_(resolved.foundRow.sheet, resolved.foundRow.rowNumber, resolved.foundRow.headerMap, {
      "Support Document Folder URL": canonicalUrl,
      "Updated At": new Date().toISOString(),
    });
    SpreadsheetApp.flush();
  }

  var fileName = buildPublicSupportingDocumentFileName_(targetApplicantName, category, originalFileName);
  var uploadedAt = new Date().toISOString();
  var blob = Utilities.newBlob(
    Utilities.base64Decode(body.data),
    body.mimeType || "application/octet-stream",
    fileName
  );
  var file = folder.createFile(blob);
  keepDriveItemPrivate_(file, "public-uploaded supporting document");
  file.setDescription([
    "Listing ID: " + listingId,
    "Property Address: " + (listing.address || ""),
    "Application ID: " + targetRecordId,
    "Applicant Name: " + targetApplicantName,
    "Applicant Email: " + email,
    "Applicant Phone: " + phone,
    "Document Type: " + category,
    "Uploaded At: " + uploadedAt,
    "Notes: " + String(body.notes || "").trim()
  ].join("\n"));

  try {
    updateDocumentUploadStatus_(targetRecordId);
  } catch (_) {
    // Non-blocking status counter refresh
  }

  return {
    success: true,
    listingId: listingId,
    recordId: targetRecordId,
    fileId: file.getId(),
    fileName: file.getName(),
    uploadedAt: uploadedAt
  };
}

// Fires the single "Supporting Documents Uploaded" notification for a whole
// public (no-token) upload submission, decoupled from per-file storage in
// uploadPublicSupportingDocument_ above so N files selected together produce
// one admin email instead of N.
function notifyPublicSupportingDocumentsUploaded_(body) {
  var listingId = String(body.listingId || "").trim();
  var applicantName = String(body.applicantName || "").trim();
  var email = String(body.email || "").trim();
  var phone = String(body.phone || "").trim();
  if (!listingId) throw new Error("Listing ID is required.");
  if (!applicantName) throw new Error("Full name is required.");
  if (!email) throw new Error("Email is required.");
  if (!phone) throw new Error("Phone number is required.");

  var listing = findListingById_(listingId);
  if (!isPublicRentalListingOpenForDocuments_(listing)) {
    throw new Error("This listing is no longer accepting applications or supporting documents.");
  }

  var resolved = resolvePublicSupportingDocumentApplication_(body, listing);
  var folder = getApplicantSensitiveRecordSupportingDocumentsFolder_(
    listingId,
    resolved.app.recordId,
    resolved.app.applicantName || applicantName
  );

  var verifiedNames = filterVerifiedFilesInFolder_(folder, body.documents);
  if (!verifiedNames.length) throw new Error("No matching uploaded documents found for this listing.");
  var documentList = verifiedNames.join(", ");
  var emailWarnings = sendSupportDocumentReceiptEmails_(resolved.app, listing, {
    listingId: listingId,
    recordId: resolved.app.recordId,
    applicantName: resolved.app.applicantName || applicantName,
    email: email,
    phone: phone,
    documentList: documentList,
    uploadedAt: new Date().toISOString()
  }, body.origin);
  return { success: true, emailWarnings: emailWarnings };
}

var SCREENING_REPORT_CATEGORIES = [
  "Government Photo ID",
  "Income Proof / Pay Stubs",
  "Employment Letter",
  "NOA / T4",
  "Credit Report",
  "Bank Statements / Proof of Funds",
  "Landlord Reference",
  "Tenant Insurance",
  "Other Documents"
];

// Display-only translation of document category names. This does NOT affect
// document detection/matching - inferSupportDocumentCategory_ still returns
// the canonical English category value used for matching and comparisons;
// this map is only consulted when rendering a category name into report text.
var SCREENING_CATEGORY_LABEL_ZH_ = {
  "Government Photo ID": "身份证件（政府颁发）",
  "Income Proof / Pay Stubs": "收入证明 / 工资单",
  "Employment Letter": "雇主证明信",
  "NOA / T4": "税务评税通知书 / T4",
  "Credit Report": "信用报告",
  "Bank Statements / Proof of Funds": "银行流水 / 资金证明",
  "Landlord Reference": "房东推荐信",
  "Tenant Insurance": "租客保险",
  "Other Documents": "其他文件"
};

function localizedCategoryLabel_(category, language) {
  if (language === "zh" && SCREENING_CATEGORY_LABEL_ZH_[category]) return SCREENING_CATEGORY_LABEL_ZH_[category];
  return category;
}

// Report copy for the Full Applicant Audit Report, keyed by UI language.
// This only affects report wording/headings - it does not change document
// detection, Drive save location/filename, or permission logic.
var FULL_AUDIT_REPORT_STRINGS_ = {
  en: {
    title: "# Full Applicant Audit Report",
    generatedAt: "Generated At",
    reportType: "Report Type",
    reportTypeValue: "Full Applicant Audit Report",
    applicationId: "Application ID",
    listingId: "Listing ID",
    propertyAddress: "Property Address",
    applicantOverview: "## Applicant Overview",
    applicantName: "Applicant Name",
    email: "Email",
    phone: "Phone",
    currentAddress: "Current Address",
    moveInDate: "Move-in Date",
    occupants: "Occupants",
    pets: "Pets",
    documentsReviewed: "## Documents Reviewed",
    noSupportingDocuments: "No supporting documents found.",
    extractedSummary: "## Extracted Document Summary",
    noDocumentText: "No document text was available for extraction.",
    couldNotVerify: "This document could not be automatically verified. Manual verification is required.",
    incomeVerification: "## Income Verification",
    applicationMonthlyIncome: "Application Monthly Income",
    proofOfIncomeAnswer: "Proof of Income Answer",
    documentStatus: "Document status",
    incomeDocsUploaded: "Income-related documents uploaded.",
    incomeDocsNotUploaded: "Income documents not clearly uploaded.",
    employmentVerification: "## Employment Verification",
    employmentStatus: "Employment Status",
    employerIncomeSource: "Employer / Income Source",
    employmentLetterUploaded: "Employment letter uploaded.",
    employmentLetterNotUploaded: "Employment letter not clearly uploaded.",
    idConsistencyCheck: "## ID / Identity Consistency Check",
    photoIdUploaded: "Photo ID uploaded.",
    photoIdNotUploaded: "Photo ID not clearly uploaded.",
    identityManualNote: "Identity consistency must be manually verified against the application name and date of birth.",
    bankStatementReview: "## Bank Statement Review",
    bankUploaded: "Bank statement / proof of funds uploaded.",
    bankNotUploaded: "Bank statement / proof of funds not clearly uploaded.",
    bankManualNote: "Balance, deposits, and account ownership require manual review.",
    creditBackgroundReview: "## Credit / Background Review",
    creditHistorySelfRating: "Credit History Self-rating",
    creditUploaded: "Credit/background document uploaded.",
    creditNotUploaded: "Credit/background document not clearly uploaded.",
    referenceLandlordCheck: "## Reference / Landlord Check",
    applicationReference: "Application Reference",
    referencePresent: "Reference information or document is present.",
    referenceMissing: "Reference information/document is missing or unclear.",
    potentialInconsistencies: "## Potential Inconsistencies",
    inconsistenciesNote1: "Compare applicant name, address, employer, income, and dates across all documents manually.",
    inconsistenciesNote2: "Any document that could not be automatically verified must be checked by the landlord or property manager.",
    missingItems: "## Missing Items",
    riskAnalysis: "## Risk Analysis",
    riskNote1: "This report does not make an automated approval or rejection decision.",
    riskNote2: "Risk increases when income, employment, ID, credit, bank, or landlord references are missing, inconsistent, or manually unverifiable.",
    strengths: "## Strengths",
    strengthFormAvailable: "Submitted application form is available for review.",
    strengthIncomeYes: "Income-related supporting documents are present.",
    strengthIncomeNo: "No clear income-document strength detected.",
    strengthIdYes: "Photo ID is present for manual identity verification.",
    strengthIdNo: "Photo ID is not clearly present.",
    concerns: "## Concerns",
    concernManualYes: "Some documents could not be automatically verified.",
    concernManualNo: "No automatic document-read failure was recorded.",
    concernMissingYes: "Missing or unclear items require follow-up.",
    concernMissingNo: "No obvious missing checklist items detected.",
    recommendedDecision: "## Recommended Decision",
    recProceed: "Proceed to landlord decision review",
    recRequestMore: "Request clarification or additional documents before decision",
    recManualReview: "Manual review required before decision",
    confidenceLevel: "## Confidence Level",
    confidenceMedium: "Medium",
    confidenceLowMedium: "Low to Medium",
    confidenceLow: "Low",
    manualVerificationRequired: "## Manual Verification Required Items",
    manualStillRequired: "Manual verification is still required before final landlord decision.",
    disclaimer: "## Disclaimer",
    disclaimer1: "This Full Applicant Audit Report is for internal landlord/property-management review only.",
    disclaimer2: "It is not a legal opinion, credit decision, final approval, or final rejection.",
    disclaimer3: "The landlord/property manager must manually verify all documents and make the final decision.",
    missingIncome: "Missing income proof - draft only, needs manual review.",
    missingId: "Missing ID - draft only, needs manual review.",
    missingCredit: "Missing credit report - draft only, needs manual review.",
    missingReference: "Missing landlord reference - draft only, needs manual review.",
    missingNoa: "Outdated or missing NOA/T4 - verify manually if required.",
    missingInsurance: "Missing tenant insurance confirmation - draft only, needs manual review.",
    missingIncomeEmployment: "Applicant income or employment information appears incomplete.",
    missingNoneDraft: "No obvious missing items detected by the draft checklist. Manual verification is still required."
  },
  zh: {
    title: "# 完整申请人审核报告",
    generatedAt: "生成时间",
    reportType: "报告类型",
    reportTypeValue: "完整申请人审核报告",
    applicationId: "申请编号",
    listingId: "房源编号",
    propertyAddress: "房源地址",
    applicantOverview: "## 申请人概览",
    applicantName: "申请人姓名",
    email: "邮箱",
    phone: "电话",
    currentAddress: "现居地址",
    moveInDate: "入住日期",
    occupants: "入住人数",
    pets: "宠物",
    documentsReviewed: "## 已审核文件",
    noSupportingDocuments: "未找到任何佐证文件。",
    extractedSummary: "## 文件读取摘要",
    noDocumentText: "无法提取文件文本内容。",
    couldNotVerify: "此文件无法自动核验，需要人工核实。",
    incomeVerification: "## 收入核验",
    applicationMonthlyIncome: "申请表填写月收入",
    proofOfIncomeAnswer: "收入证明回答",
    documentStatus: "文件状态",
    incomeDocsUploaded: "已上传收入相关文件。",
    incomeDocsNotUploaded: "未明确上传收入相关文件。",
    employmentVerification: "## 雇佣核验",
    employmentStatus: "就业状态",
    employerIncomeSource: "雇主 / 收入来源",
    employmentLetterUploaded: "已上传雇主证明信。",
    employmentLetterNotUploaded: "未明确上传雇主证明信。",
    idConsistencyCheck: "## 身份一致性检查",
    photoIdUploaded: "已上传身份证件。",
    photoIdNotUploaded: "未明确上传身份证件。",
    identityManualNote: "身份一致性需人工核对申请表姓名与出生日期。",
    bankStatementReview: "## 银行流水核查",
    bankUploaded: "已上传银行流水 / 资金证明。",
    bankNotUploaded: "未明确上传银行流水 / 资金证明。",
    bankManualNote: "账户余额、存款及账户归属需人工核实。",
    creditBackgroundReview: "## 信用 / 背景核查",
    creditHistorySelfRating: "信用记录自评",
    creditUploaded: "已上传信用 / 背景相关文件。",
    creditNotUploaded: "未明确上传信用 / 背景相关文件。",
    referenceLandlordCheck: "## 推荐人 / 房东推荐核查",
    applicationReference: "申请表填写推荐人",
    referencePresent: "已提供推荐人信息或相关文件。",
    referenceMissing: "推荐人信息或文件缺失或不明确。",
    potentialInconsistencies: "## 潜在不一致",
    inconsistenciesNote1: "请人工比对所有文件中的申请人姓名、地址、雇主、收入及日期信息。",
    inconsistenciesNote2: "任何无法自动核验的文件都必须由房东或物业管理方核实。",
    missingItems: "## 缺失项目",
    riskAnalysis: "## 风险分析",
    riskNote1: "本报告不做自动批准或拒绝的决定。",
    riskNote2: "当收入、雇佣、身份、信用、银行流水或房东推荐信息缺失、不一致或无法自动核实时，风险会相应增加。",
    strengths: "## 优势",
    strengthFormAvailable: "已提交申请表，可供审核。",
    strengthIncomeYes: "已提供收入相关佐证文件。",
    strengthIncomeNo: "未检测到明确的收入证明优势。",
    strengthIdYes: "已提供身份证件，可供人工核实身份。",
    strengthIdNo: "未明确提供身份证件。",
    concerns: "## 关注事项",
    concernManualYes: "部分文件无法自动核验。",
    concernManualNo: "未发现自动文件读取失败的记录。",
    concernMissingYes: "存在缺失或不明确项目，需要跟进。",
    concernMissingNo: "未发现明显的缺失项目。",
    recommendedDecision: "## 建议决定",
    recProceed: "可提交房东进行最终决定审核",
    recRequestMore: "决定前请要求申请人澄清或补充文件",
    recManualReview: "决定前需要人工审核",
    confidenceLevel: "## 置信度",
    confidenceMedium: "中等",
    confidenceLowMedium: "中低",
    confidenceLow: "低",
    manualVerificationRequired: "## 需要人工核验的项目",
    manualStillRequired: "最终决定前仍需人工核验。",
    disclaimer: "## 免责声明",
    disclaimer1: "本完整申请人审核报告仅供房东 / 物业管理方内部审核使用。",
    disclaimer2: "本报告不构成法律意见、信用决定、最终批准或最终拒绝。",
    disclaimer3: "房东 / 物业管理方必须人工核实所有文件并作出最终决定。",
    missingIncome: "缺少收入证明 —— 仅为初步结果，需人工审核。",
    missingId: "缺少身份证件 —— 仅为初步结果，需人工审核。",
    missingCredit: "缺少信用报告 —— 仅为初步结果，需人工审核。",
    missingReference: "缺少房东推荐信 —— 仅为初步结果，需人工审核。",
    missingNoa: "税务评税通知书 / T4 缺失或已过期 —— 如需要请人工核实。",
    missingInsurance: "缺少租客保险确认 —— 仅为初步结果，需人工审核。",
    missingIncomeEmployment: "申请人收入或就业信息似乎不完整。",
    missingNoneDraft: "初步清单未发现明显缺失项目，最终决定前仍需人工核验。"
  }
};

function fullAuditI18n_(language) {
  return FULL_AUDIT_REPORT_STRINGS_[language === "zh" ? "zh" : "en"];
}

var FULL_AUDIT_REPORT_FOLDER_NAME = "Tenant Screening Reports";
var FULL_AUDIT_REPORT_PREFIX = "Full Applicant Audit";
var FULL_AUDIT_REPORT_FILE_PREFIX = "Full_Applicant_Audit";

function inferSupportDocumentCategory_(fileName) {
  var lower = String(fileName || "").toLowerCase();
  if (lower.indexOf("government photo id") >= 0 || lower.indexOf("photo id") >= 0 || lower.indexOf("passport") >= 0 || lower.indexOf("driver") >= 0) return "Government Photo ID";
  if (lower.indexOf("income") >= 0 || lower.indexOf("pay") >= 0 || lower.indexOf("stub") >= 0) return "Income Proof / Pay Stubs";
  if (lower.indexOf("employment") >= 0 || lower.indexOf("employer") >= 0 || lower.indexOf("letter") >= 0) return "Employment Letter";
  if (lower.indexOf("noa") >= 0 || lower.indexOf("t4") >= 0) return "NOA / T4";
  if (lower.indexOf("credit") >= 0) return "Credit Report";
  if (lower.indexOf("bank") >= 0 || lower.indexOf("fund") >= 0) return "Bank Statements / Proof of Funds";
  if (lower.indexOf("landlord") >= 0 || lower.indexOf("reference") >= 0) return "Landlord Reference";
  if (lower.indexOf("insurance") >= 0) return "Tenant Insurance";
  return "Other Documents";
}

function listUploadedSupportFiles_(folderUrl) {
  var folderId = extractDriveFolderId_(folderUrl);
  if (!folderId) throw new Error("Support Document Folder URL is missing.");
  var folder = DriveApp.getFolderById(folderId);
  var files = folder.getFiles();
  var uploaded = [];
  while (files.hasNext()) {
    var file = files.next();
    uploaded.push({
      name: file.getName(),
      url: file.getUrl(),
      category: inferSupportDocumentCategory_(file.getName()),
    });
  }
  return uploaded;
}

function normalizeSupportDocumentMatchText_(value) {
  // Case-insensitive; spaces, hyphens, underscores, and other punctuation are
  // all collapsed to single spaces so "Jayson-Laron", "jayson_laron", and
  // "Jayson Laron" all normalize identically.
  return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
}

// Full-name-as-contiguous-substring match first (covers the common case and
// preserves prior behavior). Falls back to "every name token present"
// matching so first-name/last-name order differences, extra words in the
// file name, or a middle name in the record don't cause a false negative.
// Requires at least 2 real name tokens before falling back, so a single
// short/generic token can't match everything.
function applicantNameMatchesFileText_(nameNormalized, fileTextNormalized) {
  if (!nameNormalized || !fileTextNormalized) return false;
  if (fileTextNormalized.indexOf(nameNormalized) >= 0) return true;
  var tokens = nameNormalized.split(" ").filter(function(t) { return t.length > 1; });
  if (tokens.length < 2) return false;
  return tokens.every(function(t) { return fileTextNormalized.indexOf(t) >= 0; });
}

function publicSupportFileMatchesApplication_(file, record) {
  var applicantName = normalizeSupportDocumentMatchText_(record.applicantName);
  var email = normalizeSupportDocumentMatchText_(record.email);
  var phone = normalizeSupportDocumentMatchText_(record.phone);
  var fileText = normalizeSupportDocumentMatchText_(file.getName() + "\n" + (file.getDescription() || ""));
  if (applicantNameMatchesFileText_(applicantName, fileText)) return true;
  if (email && fileText.indexOf(email) >= 0) return true;
  if (phone && phone.length >= 7 && fileText.indexOf(phone) >= 0) return true;
  return false;
}

function getSupportDocumentFoldersForRead_(listing) {
  var folders = [];
  var seen = {};
  function add(folder) {
    if (!folder || seen[folder.getId()]) return;
    seen[folder.getId()] = true;
    folders.push(folder);
  }

  add(findApplicantSensitiveSupportingDocumentsFolder_(listing && listing.id));

  // Read-only fallback for listing-level uploads created before the private
  // applicant storage boundary was introduced.
  try {
    var legacyListingFolder = findExistingRentalListingMediaFolder_(listing);
    add(findChildFolder_(legacyListingFolder, "Supporting Documents"));
  } catch (e) {
    // The private folder remains the authoritative new path; a missing legacy
    // media folder should not prevent internal matching from using it.
  }
  return folders;
}

function listPublicSupportFilesForApplication_(listing, record) {
  var uploaded = [];
  var seen = {};
  var folders = getSupportDocumentFoldersForRead_(listing);
  folders.forEach(function(folder) {
    var files = folder.getFiles();
    while (files.hasNext()) {
      var file = files.next();
      if (!publicSupportFileMatchesApplication_(file, record) || seen[file.getId()]) continue;
      seen[file.getId()] = true;
      uploaded.push({
        name: file.getName(),
        url: file.getUrl(),
        category: inferSupportDocumentCategory_(file.getName()),
      });
    }
  });
  return uploaded;
}

function listSupportFilesForApplication_(record, listing) {
  if (record.supportDocumentFolderUrl) {
    var recordFiles = listUploadedSupportFiles_(record.supportDocumentFolderUrl);
    if (recordFiles.length) return recordFiles;
  }
  return listPublicSupportFilesForApplication_(listing, record);
}

// Admin-only diagnostics for Full Audit supporting-document detection.
// Mirrors the same lookup order as listSupportFilesForApplication_ (record
// level, then listing-level Supporting Documents matched by applicant
// identity) but also reports what it found and didn't match, so an admin can
// see exactly why a Full Audit can or cannot be generated without guessing.
// This does not change which documents are used for report generation -
// it only reports on that same lookup.
function buildSupportDocumentDebugInfo_(record, listing) {
  var debug = {
    applicantName: record.applicantName || "",
    listingId: record.listingId || "",
    recordLevelDocumentCount: 0,
    recordLevelFolderUrl: record.supportDocumentFolderUrl || "",
    listingLevelFolderFound: false,
    listingLevelMatchedCount: 0,
    matchedFileNames: [],
    unmatchedFileNames: [],
    finalSource: "none",
    finalDocumentNames: [],
    error: ""
  };

  var recordFiles = [];
  if (record.supportDocumentFolderUrl) {
    try {
      recordFiles = listUploadedSupportFiles_(record.supportDocumentFolderUrl);
    } catch (err) {
      recordFiles = [];
      debug.error = "Record-level folder lookup failed: " + (err && err.message ? err.message : String(err));
    }
  }
  debug.recordLevelDocumentCount = recordFiles.length;

  if (recordFiles.length) {
    debug.finalSource = "record";
    debug.finalDocumentNames = recordFiles.map(function(f) { return f.name; });
    return debug;
  }

  try {
    var supportFolders = getSupportDocumentFoldersForRead_(listing);
    debug.listingLevelFolderFound = supportFolders.length > 0;
    var matchedNames = [];
    var unmatchedNames = [];
    var matchedIds = {};
    var unmatchedIds = {};
    supportFolders.forEach(function(folder) {
      var files = folder.getFiles();
      while (files.hasNext()) {
        var file = files.next();
        if (publicSupportFileMatchesApplication_(file, record)) {
          if (!matchedIds[file.getId()]) {
            matchedIds[file.getId()] = true;
            matchedNames.push(file.getName());
          }
        } else if (!unmatchedIds[file.getId()]) {
          unmatchedIds[file.getId()] = true;
          unmatchedNames.push(file.getName());
        }
      }
    });
    debug.listingLevelMatchedCount = matchedNames.length;
    debug.matchedFileNames = matchedNames;
    debug.unmatchedFileNames = unmatchedNames;
    if (matchedNames.length) {
      debug.finalSource = "listing";
      debug.finalDocumentNames = matchedNames;
    }
  } catch (err) {
    debug.error = "Listing-level folder lookup failed: " + (err && err.message ? err.message : String(err));
  }

  return debug;
}

function getListingScreeningReportsFolder_(listing, createIfMissing) {
  if (!listing || !listing.id) return null;

  var privateListingFolder = createIfMissing
    ? getApplicantSensitiveListingFolder_(listing.id)
    : findApplicantSensitiveListingFolder_(listing.id);
  if (privateListingFolder) {
    var privateExisting = privateListingFolder.getFoldersByName(FULL_AUDIT_REPORT_FOLDER_NAME);
    if (privateExisting.hasNext()) return privateExisting.next();
    if (createIfMissing) {
      var privateFolder = privateListingFolder.createFolder(FULL_AUDIT_REPORT_FOLDER_NAME);
      keepDriveItemPrivate_(privateFolder, "applicant screening reports folder");
      return privateFolder;
    }
  }

  // Read-only fallback for reports created before the private applicant
  // storage boundary was introduced. New reports never use this path.
  if (!createIfMissing && listing.driveFolderLink) {
    var folderId = extractDriveFolderId_(listing.driveFolderLink);
    if (folderId) {
      var legacyListingFolder = DriveApp.getFolderById(folderId);
      var legacyExisting = legacyListingFolder.getFoldersByName(FULL_AUDIT_REPORT_FOLDER_NAME);
      if (legacyExisting.hasNext()) return legacyExisting.next();
    }
  }
  return null;
}

function safeFullAuditNamePart_(value, fallback) {
  return sanitizePdfFilePart_(value || fallback || "Applicant", fallback || "Applicant")
    .replace(/\s+/g, "_")
    .trim();
}

function isFullAuditReportFileName_(name) {
  var text = String(name || "");
  return text.indexOf(FULL_AUDIT_REPORT_PREFIX) === 0 || text.indexOf(FULL_AUDIT_REPORT_FILE_PREFIX) === 0;
}

function readSupportDocumentText_(file) {
  var mime = String(file.getMimeType() || "").toLowerCase();
  try {
    if (mime === MimeType.GOOGLE_DOCS || mime === "application/vnd.google-apps.document") {
      return DocumentApp.openById(file.getId()).getBody().getText().slice(0, 4000);
    }
    if (mime.indexOf("text/") === 0 || mime === "application/json" || mime === "application/csv") {
      return file.getBlob().getDataAsString().slice(0, 4000);
    }
  } catch (err) {
    return "";
  }
  return "";
}

function analyzeApplicantSupportDocuments_(uploadedFiles, language) {
  var I = fullAuditI18n_(language);
  var reviewed = [];
  var manual = [];
  for (var i = 0; i < uploadedFiles.length; i++) {
    var item = uploadedFiles[i];
    var fileId = extractDriveFileId_(item.url);
    var text = "";
    var canRead = false;
    if (fileId) {
      try {
        var file = DriveApp.getFileById(fileId);
        text = readSupportDocumentText_(file);
        canRead = !!text;
      } catch (err) {
        text = "";
      }
    }
    var categoryLabel = localizedCategoryLabel_(item.category, language);
    var note = canRead
      ? text.replace(/\s+/g, " ").slice(0, 700)
      : I.couldNotVerify;
    reviewed.push({
      name: item.name,
      url: item.url,
      category: item.category,
      categoryLabel: categoryLabel,
      autoVerified: canRead,
      summary: note,
    });
    if (!canRead) manual.push(categoryLabel + " - " + item.name + ": " + I.couldNotVerify);
  }
  return { reviewed: reviewed, manualVerification: manual };
}

function fullAuditLatestInfo_(app, includeMarkdown, context) {
  if (!app || !app.listingId) return { status: "Not Generated" };
  var listing = context && context.listing ? context.listing : findListingById_(app.listingId);
  if (!listing) return { status: "Not Generated" };
  var folder = context && Object.prototype.hasOwnProperty.call(context, "folder")
    ? context.folder
    : getListingScreeningReportsFolder_(listing, false);
  if (!folder) return { status: "Not Generated" };
  var latestMd = null;
  var latestPdf = null;
  if (context && context.filesByRecordId) {
    var indexed = context.filesByRecordId[app.recordId] || {};
    latestMd = indexed.latestMd || null;
    latestPdf = indexed.latestPdf || null;
  } else {
    var files = folder.getFiles();
    while (files.hasNext()) {
      var file = files.next();
      var name = file.getName();
      if (!isFullAuditReportFileName_(name)) continue;
      if (name.indexOf(app.recordId) === -1) continue;
      var lower = name.toLowerCase();
      if (lower.slice(-3) === ".md" && (!latestMd || file.getLastUpdated() > latestMd.getLastUpdated())) latestMd = file;
      if (lower.slice(-4) === ".pdf" && (!latestPdf || file.getLastUpdated() > latestPdf.getLastUpdated())) latestPdf = file;
    }
  }
  if (!latestMd && !latestPdf) return { status: "Not Generated" };
  var markdown = "";
  if (includeMarkdown && latestMd) {
    try { markdown = latestMd.getBlob().getDataAsString(); } catch (err) { markdown = ""; }
  }
  if (!latestPdf) {
    return {
      status: "Drive save failed",
      generatedAt: latestMd ? latestMd.getLastUpdated().toISOString() : "",
      url: latestMd ? latestMd.getUrl() : "",
      pdfUrl: "",
      markdown: markdown,
      error: "Full Audit markdown exists, but PDF is missing from Tenant Screening Reports.",
    };
  }
  return {
    status: "Generated",
    generatedAt: (latestMd || latestPdf).getLastUpdated().toISOString(),
    url: latestMd ? latestMd.getUrl() : "",
    pdfUrl: latestPdf ? latestPdf.getUrl() : "",
    driveFileId: latestPdf.getId(),
    pdfFileName: latestPdf.getName(),
    savedFolderId: folder.getId(),
    savedFolderName: FULL_AUDIT_REPORT_FOLDER_NAME,
    markdown: markdown,
  };
}

function enrichApplicationWithFullAudit_(app, includeMarkdown, context) {
  // NOTE: Full Audit reports can be generated from listing-level Supporting
  // Documents even when the applicant record has no record-level
  // supportDocumentFolderUrl. Do NOT gate this on supportDocumentFolderUrl -
  // that field only reflects the record-level upload flow, not whether a
  // report already exists in Drive. Gating here caused already-generated
  // reports to show "Not Generated" again after a page refresh whenever the
  // applicant's documents came from the listing-level Supporting Documents
  // folder instead of the record-level upload flow.
  if (!app || !app.listingId || !app.recordId) {
    app.fullAuditReportStatus = "Not Generated";
    return app;
  }
  try {
    var info = fullAuditLatestInfo_(app, includeMarkdown, context);
    app.fullAuditReportStatus = info.status || "Not Generated";
    app.fullAuditReportGeneratedAt = info.generatedAt || "";
    app.fullAuditReportUrl = info.url || "";
    app.fullAuditReportPdfUrl = info.pdfUrl || "";
    app.fullAuditReportDriveFileId = info.driveFileId || "";
    app.fullAuditReportPdfFileName = info.pdfFileName || "";
    app.fullAuditReportSavedFolderId = info.savedFolderId || "";
    app.fullAuditReportSavedFolderName = info.savedFolderName || FULL_AUDIT_REPORT_FOLDER_NAME;
    app.fullAuditReportError = info.error || "";
    if (includeMarkdown) app.fullAuditReportMarkdown = info.markdown || "";
  } catch (err) {
    app.fullAuditReportStatus = "Unknown";
    app.fullAuditReportError = err && err.message ? err.message : String(err);
  }
  return app;
}

function buildFullAuditFilesByRecordId_(folder, apps) {
  var filesByRecordId = {};
  if (!folder) return filesByRecordId;
  var files = folder.getFiles();
  while (files.hasNext()) {
    var file = files.next();
    var name = file.getName();
    if (!isFullAuditReportFileName_(name)) continue;
    var lower = name.toLowerCase();
    for (var i = 0; i < apps.length; i++) {
      var recordId = apps[i].recordId;
      if (!recordId || name.indexOf(recordId) === -1) continue;
      var current = filesByRecordId[recordId] || {};
      if (lower.slice(-3) === ".md" && (!current.latestMd || file.getLastUpdated() > current.latestMd.getLastUpdated())) {
        current.latestMd = file;
      }
      if (lower.slice(-4) === ".pdf" && (!current.latestPdf || file.getLastUpdated() > current.latestPdf.getLastUpdated())) {
        current.latestPdf = file;
      }
      filesByRecordId[recordId] = current;
    }
  }
  return filesByRecordId;
}

function markdownValue_(value) {
  var text = normalizeCellText_(value);
  return text || "-";
}

function markdownBullet_(label, value) {
  return "- " + label + ": " + markdownValue_(value);
}

function hasUploadedCategory_(uploadedFiles, category) {
  for (var i = 0; i < uploadedFiles.length; i++) {
    if (uploadedFiles[i].category === category) return true;
  }
  return false;
}

function uploadedFilesByCategory_(uploadedFiles, category) {
  var lines = [];
  for (var i = 0; i < uploadedFiles.length; i++) {
    if (uploadedFiles[i].category === category) {
      lines.push("  - [" + uploadedFiles[i].name + "](" + uploadedFiles[i].url + ")");
    }
  }
  return lines.length ? lines : ["  - Not uploaded or not clearly categorized"];
}

function buildMissingScreeningItems_(record, uploadedFiles, language) {
  // NOTE: language defaults to English when omitted so the (currently
  // UI-unreachable) Draft Screening Report call site below is unaffected.
  var I = fullAuditI18n_(language);
  var missing = [];
  if (!hasUploadedCategory_(uploadedFiles, "Income Proof / Pay Stubs")) missing.push(I.missingIncome);
  if (!hasUploadedCategory_(uploadedFiles, "Government Photo ID")) missing.push(I.missingId);
  if (!hasUploadedCategory_(uploadedFiles, "Credit Report")) missing.push(I.missingCredit);
  if (!hasUploadedCategory_(uploadedFiles, "Landlord Reference") && !record.landlordReference) missing.push(I.missingReference);
  if (!hasUploadedCategory_(uploadedFiles, "NOA / T4")) missing.push(I.missingNoa);
  if (!hasUploadedCategory_(uploadedFiles, "Tenant Insurance") && !record.hasTenantInsurance && !record.proofInsuranceBeforeMoveIn) missing.push(I.missingInsurance);
  if (!record.monthlyIncome || !record.employer) missing.push(I.missingIncomeEmployment);
  if (!missing.length) missing.push(I.missingNoneDraft);
  return missing;
}

function buildDraftScreeningReportMarkdown_(record, listing, uploadedFiles) {
  var missingItems = buildMissingScreeningItems_(record, uploadedFiles);
  var draftRecommendation = "Ready for manual review";
  if (!uploadedFiles.length) draftRecommendation = "Not enough information for review";
  else if (missingItems.length > 2) draftRecommendation = "Needs more documents";
  else if (!record.monthlyIncome || !record.employer) draftRecommendation = "Needs clarification";

  var lines = [
    "# AI Draft Tenant Screening Report",
    "",
    "Generated At: " + new Date().toISOString(),
    "Application ID: " + markdownValue_(record.recordId),
    "",
    "## 1. Applicant Basic Information",
    markdownBullet_("Applicant Name", record.applicantName),
    markdownBullet_("Email", record.email),
    markdownBullet_("Phone", record.phone),
    markdownBullet_("Listing ID", record.listingId),
    markdownBullet_("Property Address", listing && listing.address),
    markdownBullet_("Desired Move-in Date", record.moveInDate),
    markdownBullet_("Occupants", record.occupants),
    markdownBullet_("Pets", record.hasPets || record.petDetails),
    markdownBullet_("Smoking", record.smokesVapesCannabis || record.noSmokingAgreement),
    markdownBullet_("Tenant Insurance Status", record.hasTenantInsurance || record.proofInsuranceBeforeMoveIn || record.tenantInsuranceAgreement),
    "",
    "## 2. Application Summary",
    markdownBullet_("Employment Status", record.employmentStatus),
    markdownBullet_("Employer / Income Source", record.employer),
    markdownBullet_("Monthly Income", record.monthlyIncome),
    markdownBullet_("Current Address", record.currentAddress),
    markdownBullet_("Current Landlord / Reference", record.landlordReference),
    markdownBullet_("Reason for Moving", record.reasonForMoving),
    markdownBullet_("Additional Notes", record.additionalNotes),
    "",
    "## 3. Uploaded Document Checklist"
  ];

  for (var i = 0; i < SCREENING_REPORT_CATEGORIES.length; i++) {
    var category = SCREENING_REPORT_CATEGORIES[i];
    lines.push("- " + category + ":");
    lines = lines.concat(uploadedFilesByCategory_(uploadedFiles, category));
  }

  lines.push("");
  lines.push("## 4. Missing / Unclear Items");
  for (var j = 0; j < missingItems.length; j++) lines.push("- " + missingItems[j]);

  lines = lines.concat([
    "",
    "## 5. Preliminary Risk Notes",
    "- Needs manual review. This draft does not verify document authenticity.",
    "- Potential concern: incomplete or unclear income, identity, credit, landlord reference, or insurance information should be reviewed manually.",
    "- Document not yet verified. Uploaded files are listed for internal review only.",
    "- Information appears incomplete where application fields or uploaded documents are missing.",
    "",
    "## 6. Recommended Follow-up Questions",
    "- Please confirm any missing or unclear income information and provide supporting documents if required.",
    "- Please confirm whether government photo ID and credit report have been provided and are current.",
    "- Please confirm landlord reference details and whether the reference can be contacted.",
    "- Please confirm tenant insurance status before move-in if applicable.",
    "- Please clarify any incomplete application answers before a final decision is made.",
    "",
    "## 7. Draft Recommendation",
    draftRecommendation,
    "",
    "## 8. Disclaimer",
    "This is an AI-generated draft for internal property management review only.",
    "It is not a final approval, rejection, legal opinion, or credit decision.",
    "The property manager must verify all information manually before making a decision."
  ]);

  return lines.join("\n");
}

function saveScreeningReportToDrive_(folderUrl, markdown, recordId, applicantName) {
  var folderId = extractDriveFolderId_(folderUrl);
  if (!folderId) throw new Error("Support Document Folder URL is missing.");
  var folder = DriveApp.getFolderById(folderId);
  var safeName = String(applicantName || "Applicant").replace(/[\\/:*?"<>|#%{}]/g, " ").replace(/\s+/g, " ").trim();
  var fileName = recordId + " - " + safeName + " - AI Draft Tenant Screening Report.md";
  var existing = folder.getFilesByName(fileName);
  while (existing.hasNext()) existing.next().setTrashed(true);
  var file = folder.createFile(fileName, markdown, MimeType.PLAIN_TEXT);
  return file.getUrl();
}

function updateScreeningReportStatus_(recordId, reportUrl, markdown) {
  var found = findApplicationRowByRecordId_(recordId);
  var now = new Date().toISOString();
  setApplicationCells_(found.sheet, found.rowNumber, found.headerMap, {
    "Screening Report Status": "Draft Generated",
    "Screening Report Generated At": now,
    "Screening Report URL": reportUrl,
    "Screening Report Markdown": markdown,
    "Updated At": now,
  });
  SpreadsheetApp.flush();
  return { status: "Draft Generated", generatedAt: now, reportUrl: reportUrl };
}

function generateDraftScreeningReport_(recordId, auth) {
  var found = findApplicationRowByRecordId_(recordId);
  var record = found.app;
  if (!record.supportDocumentFolderUrl) throw new Error("Support Document Folder URL is missing.");
  var uploadStatus = String(record.documentUploadStatus || "").toLowerCase();
  if (uploadStatus !== "uploaded" && uploadStatus !== "complete") {
    throw new Error("Document Upload Status must be Uploaded or Complete before generating a screening report.");
  }
  var listing = findListingById_(record.listingId);
  if (!listing) throw new Error("Listing not found: " + record.listingId);
  var uploadedFiles = listUploadedSupportFiles_(record.supportDocumentFolderUrl);
  var markdown = buildDraftScreeningReportMarkdown_(record, listing, uploadedFiles);
  var reportUrl = saveScreeningReportToDrive_(record.supportDocumentFolderUrl, markdown, recordId, record.applicantName);
  var updated = updateScreeningReportStatus_(recordId, reportUrl, markdown);
  return {
    success: true,
    recordId: recordId,
    screeningReportStatus: updated.status,
    screeningReportGeneratedAt: updated.generatedAt,
    screeningReportUrl: updated.reportUrl,
    screeningReportMarkdown: markdown,
  };
}

function buildFullApplicantAuditMarkdown_(record, listing, uploadedFiles, documentAnalysis, language) {
  var I = fullAuditI18n_(language);
  var reviewed = documentAnalysis.reviewed || [];
  var manual = documentAnalysis.manualVerification || [];
  var missing = buildMissingScreeningItems_(record, uploadedFiles, language);
  var hasIncomeDocs = hasUploadedCategory_(uploadedFiles, "Income Proof / Pay Stubs") || hasUploadedCategory_(uploadedFiles, "NOA / T4");
  var hasId = hasUploadedCategory_(uploadedFiles, "Government Photo ID");
  var hasCredit = hasUploadedCategory_(uploadedFiles, "Credit Report");
  var hasBank = hasUploadedCategory_(uploadedFiles, "Bank Statements / Proof of Funds");
  var hasReference = hasUploadedCategory_(uploadedFiles, "Landlord Reference") || !!record.landlordReference;
  var recommendation = I.recManualReview;
  if (hasIncomeDocs && hasId && hasCredit && hasReference && manual.length <= 1) recommendation = I.recProceed;
  if (!hasIncomeDocs || !hasId || manual.length >= 3) recommendation = I.recRequestMore;
  var confidence = manual.length === 0 ? I.confidenceMedium : manual.length <= 2 ? I.confidenceLowMedium : I.confidenceLow;

  var lines = [
    I.title,
    "",
    I.generatedAt + ": " + new Date().toISOString(),
    I.reportType + ": " + I.reportTypeValue,
    I.applicationId + ": " + markdownValue_(record.recordId),
    I.listingId + ": " + markdownValue_(record.listingId),
    I.propertyAddress + ": " + markdownValue_(listing && listing.address),
    "",
    I.applicantOverview,
    markdownBullet_(I.applicantName, record.applicantName),
    markdownBullet_(I.email, record.email),
    markdownBullet_(I.phone, record.phone),
    markdownBullet_(I.currentAddress, record.currentAddress),
    markdownBullet_(I.moveInDate, record.moveInDate),
    markdownBullet_(I.occupants, record.occupants),
    markdownBullet_(I.pets, record.hasPets || record.petDetails),
    "",
    I.documentsReviewed
  ];

  for (var i = 0; i < reviewed.length; i++) {
    lines.push("- " + (reviewed[i].categoryLabel || reviewed[i].category) + ": [" + reviewed[i].name + "](" + reviewed[i].url + ")");
  }
  if (!reviewed.length) lines.push("- " + I.noSupportingDocuments);

  lines.push("");
  lines.push(I.extractedSummary);
  for (var j = 0; j < reviewed.length; j++) {
    lines.push("- " + (reviewed[j].categoryLabel || reviewed[j].category) + " / " + reviewed[j].name + ": " + reviewed[j].summary);
  }
  if (!reviewed.length) lines.push("- " + I.noDocumentText);

  lines = lines.concat([
    "",
    I.incomeVerification,
    markdownBullet_(I.applicationMonthlyIncome, record.monthlyIncome),
    markdownBullet_(I.proofOfIncomeAnswer, record.proofOfIncome),
    "- " + I.documentStatus + ": " + (hasIncomeDocs ? I.incomeDocsUploaded : I.incomeDocsNotUploaded),
    "",
    I.employmentVerification,
    markdownBullet_(I.employmentStatus, record.employmentStatus),
    markdownBullet_(I.employerIncomeSource, record.employer),
    "- " + I.documentStatus + ": " + (hasUploadedCategory_(uploadedFiles, "Employment Letter") ? I.employmentLetterUploaded : I.employmentLetterNotUploaded),
    "",
    I.idConsistencyCheck,
    "- " + I.documentStatus + ": " + (hasId ? I.photoIdUploaded : I.photoIdNotUploaded),
    "- " + I.identityManualNote,
    "",
    I.bankStatementReview,
    "- " + I.documentStatus + ": " + (hasBank ? I.bankUploaded : I.bankNotUploaded),
    "- " + I.bankManualNote,
    "",
    I.creditBackgroundReview,
    markdownBullet_(I.creditHistorySelfRating, record.creditHistory),
    "- " + I.documentStatus + ": " + (hasCredit ? I.creditUploaded : I.creditNotUploaded),
    "",
    I.referenceLandlordCheck,
    markdownBullet_(I.applicationReference, record.landlordReference),
    "- " + I.documentStatus + ": " + (hasReference ? I.referencePresent : I.referenceMissing),
    "",
    I.potentialInconsistencies,
    "- " + I.inconsistenciesNote1,
    "- " + I.inconsistenciesNote2,
    "",
    I.missingItems
  ]);
  for (var m = 0; m < missing.length; m++) lines.push("- " + missing[m]);

  lines = lines.concat([
    "",
    I.riskAnalysis,
    "- " + I.riskNote1,
    "- " + I.riskNote2,
    "",
    I.strengths,
    "- " + I.strengthFormAvailable,
    hasIncomeDocs ? "- " + I.strengthIncomeYes : "- " + I.strengthIncomeNo,
    hasId ? "- " + I.strengthIdYes : "- " + I.strengthIdNo,
    "",
    I.concerns,
    manual.length ? "- " + I.concernManualYes : "- " + I.concernManualNo,
    missing.length ? "- " + I.concernMissingYes : "- " + I.concernMissingNo,
    "",
    I.recommendedDecision,
    recommendation,
    "",
    I.confidenceLevel,
    confidence,
    "",
    I.manualVerificationRequired
  ]);

  if (manual.length) {
    for (var n = 0; n < manual.length; n++) lines.push("- " + manual[n]);
  } else {
    lines.push("- " + I.manualStillRequired);
  }

  lines = lines.concat([
    "",
    I.disclaimer,
    I.disclaimer1,
    I.disclaimer2,
    I.disclaimer3
  ]);
  return lines.join("\n");
}

function saveFullApplicantAuditToDrive_(listing, markdown, record) {
  var folder = getListingScreeningReportsFolder_(listing, true);
  if (!folder) throw new Error("Tenant Screening Reports folder could not be opened for listing: " + record.listingId);
  var date = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  var baseName = [
    "Full_Applicant_Audit",
    safeFullAuditNamePart_(record.applicantName, "Applicant"),
    safeFullAuditNamePart_(record.recordId, "Record"),
    safeFullAuditNamePart_(record.listingId, "Listing"),
    date
  ].join("_");
  var mdName = baseName + ".md";
  var pdfName = baseName + ".pdf";
  var oldMd = folder.getFilesByName(mdName);
  while (oldMd.hasNext()) oldMd.next().setTrashed(true);
  var oldPdf = folder.getFilesByName(pdfName);
  while (oldPdf.hasNext()) oldPdf.next().setTrashed(true);

  var mdFile = folder.createFile(mdName, markdown, MimeType.PLAIN_TEXT);

  var doc = DocumentApp.create(baseName);
  var body = doc.getBody();
  body.clear();
  var lines = markdown.split(/\r?\n/);
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i];
    if (!line.trim()) {
      body.appendParagraph("");
    } else if (line.indexOf("# ") === 0) {
      body.appendParagraph(line.slice(2)).setHeading(DocumentApp.ParagraphHeading.HEADING1);
    } else if (line.indexOf("## ") === 0) {
      body.appendParagraph(line.slice(3)).setHeading(DocumentApp.ParagraphHeading.HEADING2);
    } else {
      body.appendParagraph(line);
    }
  }
  doc.saveAndClose();
  var docFile = DriveApp.getFileById(doc.getId());
  docFile.moveTo(folder);
  var pdfFile = folder.createFile(docFile.getAs(MimeType.PDF).setName(pdfName));
  keepDriveItemPrivate_(mdFile, "full audit markdown");
  keepDriveItemPrivate_(docFile, "full audit document");
  keepDriveItemPrivate_(pdfFile, "full audit pdf");
  return {
    reportType: "full_applicant_audit",
    listingId: record.listingId,
    applicantRecordId: record.recordId,
    applicantName: record.applicantName || "",
    reportUrl: mdFile.getUrl(),
    pdfUrl: pdfFile.getUrl(),
    driveFileId: pdfFile.getId(),
    driveFileUrl: pdfFile.getUrl(),
    folderId: folder.getId(),
    folderName: FULL_AUDIT_REPORT_FOLDER_NAME,
    pdfFileName: pdfFile.getName(),
    generatedAt: new Date().toISOString(),
    savedAt: new Date().toISOString(),
    markdown: markdown
  };
}

function generateFullApplicantAuditReport_(recordId, auth, language) {
  var reportLanguage = language === "zh" ? "zh" : "en";
  var found = findApplicationRowByRecordId_(recordId);
  var record = found.app;
  var uploadStatus = String(record.documentUploadStatus || "").toLowerCase();
  if (record.supportDocumentFolderUrl && uploadStatus !== "uploaded" && uploadStatus !== "complete") {
    throw new Error("Supporting documents are required before generating a Full Applicant Audit Report.");
  }
  var listing = findListingById_(record.listingId);
  if (!listing) throw new Error("Listing not found: " + record.listingId);

  // Record-level support folder first, then listing-level Supporting
  // Documents matched by applicant identity. buildSupportDocumentDebugInfo_
  // runs the same lookup and reports what it found, so a failure here can
  // include a specific reason instead of a generic "documents required".
  var debugInfo = buildSupportDocumentDebugInfo_(record, listing);
  var uploadedFiles = listSupportFilesForApplication_(record, listing);
  if (!uploadedFiles.length) {
    if (debugInfo.listingLevelFolderFound && debugInfo.unmatchedFileNames.length) {
      throw new Error(
        "No supporting documents matched applicant \"" + (record.applicantName || recordId) +
        "\" in the listing-level Supporting Documents folder (" + debugInfo.unmatchedFileNames.length +
        " file(s) found in folder, 0 matched by name/email/phone)."
      );
    }
    if (!debugInfo.listingLevelFolderFound) {
      throw new Error("Supporting documents are required before generating a Full Applicant Audit Report. No record-level documents and no listing-level Supporting Documents folder was found for listing " + record.listingId + ".");
    }
    throw new Error("Supporting documents are required before generating a Full Applicant Audit Report.");
  }
  var analysis = analyzeApplicantSupportDocuments_(uploadedFiles, reportLanguage);
  var markdown = buildFullApplicantAuditMarkdown_(record, listing, uploadedFiles, analysis, reportLanguage);
  var saved = saveFullApplicantAuditToDrive_(listing, markdown, record);
  if (!saved.pdfUrl || !saved.driveFileId) {
    throw new Error("Report generated, but Drive save failed. Please download or retry save.");
  }
  return {
    success: true,
    reportType: saved.reportType,
    recordId: recordId,
    fullAuditReportStatus: "Generated",
    fullAuditReportGeneratedAt: saved.generatedAt,
    fullAuditReportUrl: saved.reportUrl,
    fullAuditReportPdfUrl: saved.pdfUrl,
    fullAuditReportDriveFileId: saved.driveFileId,
    fullAuditReportDriveFileUrl: saved.driveFileUrl,
    fullAuditReportSavedFolderId: saved.folderId,
    fullAuditReportSavedFolderName: saved.folderName,
    fullAuditReportPdfFileName: saved.pdfFileName,
    fullAuditReportSavedAt: saved.savedAt,
    applicantRecordId: saved.applicantRecordId,
    applicantName: saved.applicantName,
    listingId: saved.listingId,
    fullAuditReportMarkdown: saved.markdown,
    fullAuditDebug: debugInfo,
  };
}

function requireAdminRetentionAuth_(auth) {
  if (!auth || auth.mode !== "admin") {
    throw new Error("Admin access is required for data retention actions.");
  }
}

function retentionRuleForStatus_(status) {
  var normalized = normalizeCellText_(status).toLowerCase();
  if (normalized === "declined" || normalized === "not selected") {
    return { status: "Declined", days: 180, action: "Pending deletion after expiry" };
  }
  if (normalized === "withdrawn") {
    return { status: "Withdrawn", days: 90, action: "Pending deletion after expiry" };
  }
  if (normalized === "incomplete") {
    return { status: "Incomplete", days: 60, action: "Pending deletion after expiry" };
  }
  if (normalized === "approved but not signed") {
    return { status: "Approved but not signed", days: 180, action: "Pending deletion after expiry" };
  }
  if (normalized === "signed tenant" || normalized === "archived") {
    return { status: "Archived", days: null, action: "Move to tenant file / keep" };
  }
  throw new Error("Unknown retention status: " + status);
}

function addDaysIsoDate_(days) {
  var date = new Date();
  date.setDate(date.getDate() + Number(days));
  return Utilities.formatDate(date, Session.getScriptTimeZone(), "yyyy-MM-dd");
}

function updateApplicationRetentionStatus_(recordId, retentionStatus, notes, auth) {
  requireAdminRetentionAuth_(auth);
  var rule = retentionRuleForStatus_(retentionStatus);
  var found = findApplicationRowByRecordId_(recordId);
  var now = new Date().toISOString();
  var values = {
    "Data Retention Status": rule.status,
    "Retention Expiry Date": rule.days ? addDaysIsoDate_(rule.days) : "",
    "Retention Action": rule.action,
    "Retention Notes": notes || "",
    "Updated At": now,
  };
  setApplicationCells_(found.sheet, found.rowNumber, found.headerMap, values);
  SpreadsheetApp.flush();
  return {
    success: true,
    recordId: recordId,
    dataRetentionStatus: values["Data Retention Status"],
    retentionExpiryDate: values["Retention Expiry Date"],
    retentionAction: values["Retention Action"],
    retentionNotes: values["Retention Notes"],
  };
}

function parseRetentionDate_(value) {
  if (!value) return null;
  if (Object.prototype.toString.call(value) === "[object Date]" && !isNaN(value.getTime())) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  var date = new Date(value);
  if (isNaN(date.getTime())) return null;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function cleanupExpiredApplicationsPreview_(auth) {
  requireAdminRetentionAuth_(auth);
  var sheet = getSheet_(INTAKE_SHEET);
  addMissingHeaders_(sheet, INTAKE_HEADERS);
  var last = sheet.getLastRow();
  if (last < 2) return { success: true, count: 0, records: [] };
  var headerMap = getHeaderMap_(sheet);
  var rows = sheet.getRange(2, 1, last - 1, sheet.getLastColumn()).getValues();
  var today = new Date();
  today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  var records = [];
  for (var i = 0; i < rows.length; i++) {
    var app = rowToApplication_(rows[i], headerMap);
    var expiry = parseRetentionDate_(app.retentionExpiryDate);
    if (!expiry || expiry > today) continue;
    if (app.sensitiveFilesDeletedAt) continue;
    records.push({
      recordId: app.recordId,
      applicantName: app.applicantName,
      email: app.email,
      listingId: app.listingId,
      retentionStatus: app.dataRetentionStatus,
      expiryDate: app.retentionExpiryDate,
      supportFolderUrl: app.supportDocumentFolderUrl,
    });
  }
  return { success: true, count: records.length, records: records };
}

function deleteExpiredApplicantSensitiveFiles_(recordId, auth) {
  requireAdminRetentionAuth_(auth);
  var found = findApplicationRowByRecordId_(recordId);
  var app = found.app;
  var folderUrl = app.supportDocumentFolderUrl;
  var folderId = extractDriveFolderId_(folderUrl);
  if (!folderId) throw new Error("Support Document Folder URL is missing.");
  DriveApp.getFolderById(folderId).setTrashed(true);
  var now = new Date().toISOString();
  setApplicationCells_(found.sheet, found.rowNumber, found.headerMap, {
    "Support Document Folder URL": "",
    "Upload Link": "",
    "Upload Token": "",
    "Upload Token Expires At": "",
    "Document Upload Status": "Sensitive files deleted",
    "Sensitive Files Deleted At": now,
    "Retention Action": "Sensitive files deleted",
    "Updated At": now,
  });
  SpreadsheetApp.flush();
  return {
    success: true,
    recordId: recordId,
    sensitiveFilesDeletedAt: now,
    retentionAction: "Sensitive files deleted",
  };
}

function normalizeApplicantDuplicateEmail_(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeApplicantDuplicatePhone_(value) {
  // Digits only; a leading North American country code "1" on an 11-digit
  // number is dropped so "+1 (250) 555-0100", "1-250-555-0100" and
  // "250-555-0100" compare equal. Used for both the incoming and stored value.
  var digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 11 && digits.charAt(0) === "1") digits = digits.substring(1);
  return digits;
}

function findActiveDuplicateApplication_(body) {
  var email = normalizeApplicantDuplicateEmail_(body && body.email);
  var phone = normalizeApplicantDuplicatePhone_(body && body.phone);
  if (!body || !body.listingId || !email || !phone) return null;

  var sheet = getSheet_(INTAKE_SHEET);
  var last = sheet.getLastRow();
  if (last < 2) return null;
  var numCols = sheet.getLastColumn();
  var headerMap = getHeaderMap_(sheet);
  var rows = sheet.getRange(2, 1, last - 1, numCols).getValues();
  var matches = rows
    .map(function(row, index) {
      return {
        sheet: sheet,
        headerMap: headerMap,
        row: row,
        rowNumber: index + 2,
        app: rowToApplication_(row, headerMap),
      };
    })
    .filter(function(found) {
      return found.app.listingId === String(body.listingId).trim() &&
        normalizeApplicantDuplicateEmail_(found.app.email) === email &&
        normalizeApplicantDuplicatePhone_(found.app.phone) === phone &&
        isEligibleApplicantForResume_(found.app);
    });
  if (!matches.length) return null;

  // If historical data already contains more than one matching active row,
  // use the newest existing submission for the secure resume email. The
  // duplicate prevention still creates no additional row.
  matches.sort(function(left, right) {
    var leftTime = Date.parse(left.app.submittedAt || "") || 0;
    var rightTime = Date.parse(right.app.submittedAt || "") || 0;
    return rightTime - leftTime || right.rowNumber - left.rowNumber;
  });
  return matches[0];
}

function buildRentalApplicationResumePath_(listingId, recordId, token) {
  return "/apply/" + encodeURIComponent(listingId) +
    "?resumeRecordId=" + encodeURIComponent(recordId) +
    "&token=" + encodeURIComponent(token);
}

function sendRentalApplicationResumeEmail_(app, origin, token) {
  var cleanOrigin = String(origin || "").replace(/\/+$/, "");
  var resumeLink = cleanOrigin + buildRentalApplicationResumePath_(app.listingId, app.recordId, token);
  var body = [
    "Dear " + (app.applicantName || "Applicant") + ",",
    "",
    "We found an existing rental application for this property.",
    "",
    "If you need to make changes, please continue with your existing application using this secure link:",
    "",
    resumeLink,
    "",
    "This link expires in 7 days and is intended only for the applicant who submitted the application.",
    "",
    "Thank you,",
    "Vanisland Property Management",
  ].join("\n");
  return sendApplicantWorkflowEmail_(
    app.email,
    "Continue Your Rental Application",
    body,
    "saveRentalApplication duplicate resume"
  );
}

var RENTAL_APPLICATION_EDITABLE_FIELDS_ = [
  "Applicant Name", "Email", "Phone", "Date of Birth", "Current Address", "WeChat",
  "Employment Status", "Employer", "Monthly Income", "Landlord Reference", "Credit History",
  "Move-in Date", "Lease Term Requested", "Occupants", "Adults", "Minors", "Occupant Names Ages",
  "Has Joint Applicant", "Joint Name", "Joint Phone", "Joint Email", "Joint DOB", "Joint Address",
  "Joint Employment", "Joint Income", "Joint Employer Contact", "Joint Landlord Reference", "Joint Credit Info",
  "Joint Proof of Income", "Joint Applicant / Co-Applicant Information", "Joint Applicant Full Legal Name",
  "Joint Applicant Phone Number", "Joint Applicant Email Address", "Joint Applicant's Date of Birth (DD/MM/YYYY)",
  "Joint Applicant Current Address", "Joint Applicant Employment / Income Source", "Joint Applicant Monthly Income",
  "Joint Applicant Employer Contact ", "Joint Applicant Current Landlord Reference", "Joint Applicant Credit Information",
  "Deposit Funds Available", "Deposit Agreement", "Has Pets", "Pet Deposit Funds", "Pet Details",
  "Eviction History", "Smokes Vapes Cannabis", "No Smoking Agreement", "Proof of Income",
  "Indicate your and Joint Applicant willingness to provide supporting documents (e.g., proof of income, credit report).",
  "Has Tenant Insurance", "Tenant Insurance Agreement", "Proof Insurance Before Move-in",
  "Reason for Moving", "Parking Request", "Additional Notes",
];

function buildRentalApplicationEditableDataMap_(body) {
  var supportingDocsValue = [
    body.proofOfIncome ? "Applicant: " + body.proofOfIncome : "",
    body.jointProofOfIncome ? "Joint Applicant: " + body.jointProofOfIncome : "",
  ].filter(Boolean).join(" | ");
  return {
    "Applicant Name": body.applicantName || "",
    "Email": body.email || "",
    "Phone": body.phone || "",
    "Date of Birth": body.dateOfBirth || "",
    "Current Address": body.currentAddress || "",
    "WeChat": body.wechat || "",
    "Employment Status": body.employmentStatus || "",
    "Employer": body.employer || "",
    "Monthly Income": body.monthlyIncome == null ? "" : body.monthlyIncome,
    "Landlord Reference": body.landlordReference || "",
    "Credit History": body.creditHistory || "",
    "Move-in Date": body.moveInDate || "",
    "Lease Term Requested": body.leaseTerm || "",
    "Occupants": body.occupants == null ? "" : body.occupants,
    "Adults": body.adults == null ? "" : body.adults,
    "Minors": body.minors == null ? "" : body.minors,
    "Occupant Names Ages": body.occupantNamesAges || "",
    "Has Joint Applicant": body.hasJointApplicant || "",
    "Joint Name": body.jointName || "",
    "Joint Phone": body.jointPhone || "",
    "Joint Email": body.jointEmail || "",
    "Joint DOB": body.jointDob || "",
    "Joint Address": body.jointAddress || "",
    "Joint Employment": body.jointEmployment || "",
    "Joint Income": body.jointIncome == null ? "" : body.jointIncome,
    "Joint Employer Contact": body.jointEmployerContact || "",
    "Joint Landlord Reference": body.jointLandlordReference || "",
    "Joint Credit Info": body.jointCreditInfo || "",
    "Joint Proof of Income": body.jointProofOfIncome || "",
    "Joint Applicant / Co-Applicant Information": body.hasJointApplicant || "",
    "Joint Applicant Full Legal Name": body.jointName || "",
    "Joint Applicant Phone Number": body.jointPhone || "",
    "Joint Applicant Email Address": body.jointEmail || "",
    "Joint Applicant's Date of Birth (DD/MM/YYYY)": body.jointDob || "",
    "Joint Applicant Current Address": body.jointAddress || "",
    "Joint Applicant Employment / Income Source": body.jointEmployment || "",
    "Joint Applicant Monthly Income": body.jointIncome == null ? "" : body.jointIncome,
    "Joint Applicant Employer Contact ": body.jointEmployerContact || "",
    "Joint Applicant Current Landlord Reference": body.jointLandlordReference || "",
    "Joint Applicant Credit Information": body.jointCreditInfo || "",
    "Deposit Funds Available": body.depositFundsAvailable || "",
    "Deposit Agreement": body.depositAgreement || "",
    "Has Pets": body.hasPets || "",
    "Pet Deposit Funds": body.petDepositFunds || "",
    "Pet Details": body.petDetails || "",
    "Eviction History": body.evictionHistory || "",
    "Smokes Vapes Cannabis": body.smokesVapesCannabis || "",
    "No Smoking Agreement": body.noSmokingAgreement || "",
    "Proof of Income": body.proofOfIncome || "",
    "Indicate your and Joint Applicant willingness to provide supporting documents (e.g., proof of income, credit report).": supportingDocsValue,
    "Has Tenant Insurance": body.hasTenantInsurance || "",
    "Tenant Insurance Agreement": body.tenantInsuranceAgreement || "",
    "Proof Insurance Before Move-in": body.proofInsuranceBeforeMoveIn || "",
    "Reason for Moving": body.reasonForMoving || "",
    "Parking Request": body.parkingRequest || "",
    "Additional Notes": body.additionalNotes || "",
  };
}

function saveRentalApplication_(body) {
  if (!body.listingId) throw new Error("saveRentalApplication: listingId required");

  var duplicate = findActiveDuplicateApplication_(body);
  if (duplicate) {
    var resumeExpiresAt = getExpiryIso_(7);
    var resumeToken = rentalApplicationResumeToken_(
      duplicate.app.listingId,
      duplicate.app.recordId,
      resumeExpiresAt,
      duplicate.app.updatedAt || duplicate.app.submittedAt
    );
    var resumeEmailWarning = sendRentalApplicationResumeEmail_(duplicate.app, body.origin, resumeToken);
    if (resumeEmailWarning) {
      Logger.log("[saveRentalApplication duplicate resume] secure link email failed: " + resumeEmailWarning);
      throw new Error("We found your existing application, but we were unable to send the secure access link. Please contact support@vanislandproperty.ca for assistance.");
    }
    return {
      success: true,
      duplicate: true,
      message: "We found an existing application for this property. If you need to make changes, please continue with your existing application.",
    };
  }

  // Fail before any Sheet write or email if the fixed private root/listing
  // path is missing, inaccessible, duplicated, or inconsistent with
  // "01 Listings". Never create a replacement root by folder name.
  var applicantSensitiveListingFolder = getApplicantSensitiveListingFolder_(body.listingId);

  var sheet = getSheet_(INTAKE_SHEET);
  addMissingHeaders_(sheet, INTAKE_HEADERS);
  var headerMap = getHeaderMap_(sheet);

  // Generate Record ID based on total existing rows (not just for this listing).
  var last = sheet.getLastRow();
  var existingCount = last >= 2 ? last - 1 : 0;
  var year = new Date().getFullYear();
  var num  = String(existingCount + 1).padStart(3, "0");
  var recordId = "APP-" + year + "-" + num;
  var submittedAt = new Date().toISOString();
  var applicationDownloadToken = generateUploadToken_();
  var applicationDownloadExpiresAt = getExpiryIso_(7);
  var supportingDocsValue = [
    body.proofOfIncome ? "Applicant: " + body.proofOfIncome : "",
    body.jointProofOfIncome ? "Joint Applicant: " + body.jointProofOfIncome : ""
  ].filter(Boolean).join(" | ");

  // Build data map.
  var dataMap = {
    // System
    "Record ID":    recordId,
    "Listing ID":   body.listingId,
    "Submitted At": submittedAt,
    // Applicant info
    "Applicant Name":  body.applicantName   || "",
    "Email":           body.email           || "",
    "Phone":           body.phone           || "",
    "Date of Birth":   body.dateOfBirth     || "",
    "Current Address": body.currentAddress  || "",
    "WeChat":          body.wechat          || "",
    // Employment
    "Employment Status": body.employmentStatus || "",
    "Employer":          body.employer         || "",
    "Monthly Income":    body.monthlyIncome == null ? "" : body.monthlyIncome,
    // Reference & Credit
    "Landlord Reference": body.landlordReference || "",
    "Credit History":     body.creditHistory     || "",
    // Occupancy
    "Move-in Date":        body.moveInDate        || "",
    "Lease Term Requested": body.leaseTerm        || "",
    "Occupants":           body.occupants == null ? "" : body.occupants,
    "Adults":              body.adults == null ? "" : body.adults,
    "Minors":              body.minors == null ? "" : body.minors,
    "Occupant Names Ages": body.occupantNamesAges || "",
    // Joint applicant
    "Has Joint Applicant":      body.hasJointApplicant      || "",
    "Joint Name":               body.jointName              || "",
    "Joint Phone":              body.jointPhone             || "",
    "Joint Email":              body.jointEmail             || "",
    "Joint DOB":                body.jointDob               || "",
    "Joint Address":            body.jointAddress           || "",
    "Joint Employment":         body.jointEmployment        || "",
    "Joint Income":             body.jointIncome == null ? "" : body.jointIncome,
    "Joint Employer Contact":   body.jointEmployerContact   || "",
    "Joint Landlord Reference": body.jointLandlordReference || "",
    "Joint Credit Info":        body.jointCreditInfo        || "",
    "Joint Proof of Income":    body.jointProofOfIncome     || "",
    // Legacy joint applicant columns kept for sheet compatibility
    "Joint Applicant / Co-Applicant Information": body.hasJointApplicant || "",
    "Joint Applicant Full Legal Name": body.jointName || "",
    "Joint Applicant Phone Number": body.jointPhone || "",
    "Joint Applicant Email Address": body.jointEmail || "",
    "Joint Applicant's Date of Birth (DD/MM/YYYY)": body.jointDob || "",
    "Joint Applicant Current Address": body.jointAddress || "",
    "Joint Applicant Employment / Income Source": body.jointEmployment || "",
    "Joint Applicant Monthly Income": body.jointIncome == null ? "" : body.jointIncome,
    "Joint Applicant Employer Contact ": body.jointEmployerContact || "",
    "Joint Applicant Current Landlord Reference": body.jointLandlordReference || "",
    "Joint Applicant Credit Information": body.jointCreditInfo || "",
    // Deposit
    "Deposit Funds Available": body.depositFundsAvailable || "",
    "Deposit Agreement":       body.depositAgreement      || "",
    // Pets
    "Has Pets":         body.hasPets         || "",
    "Pet Deposit Funds": body.petDepositFunds || "",
    "Pet Details":      body.petDetails      || "",
    // Tenancy history
    "Eviction History": body.evictionHistory || "",
    // Smoking
    "Smokes Vapes Cannabis": body.smokesVapesCannabis || "",
    "No Smoking Agreement":  body.noSmokingAgreement  || "",
    // Documents
    "Proof of Income": body.proofOfIncome || "",
    "Indicate your and Joint Applicant willingness to provide supporting documents (e.g., proof of income, credit report).": supportingDocsValue,
    // Insurance
    "Has Tenant Insurance":        body.hasTenantInsurance        || "",
    "Tenant Insurance Agreement":  body.tenantInsuranceAgreement  || "",
    "Proof Insurance Before Move-in": body.proofInsuranceBeforeMoveIn || "",
    // Additional
    "Reason for Moving": body.reasonForMoving || "",
    "Parking Request":   body.parkingRequest  || "",
    "Additional Notes":  body.additionalNotes || "",
    // Admin
    "PDF URL":       "",
    "Application Download Token": applicationDownloadToken,
    "Application Download Expires At": applicationDownloadExpiresAt,
    "Review Status": "Pending",
    "Internal Notes": "",
    "Updated At":    submittedAt,
  };

  // Append initial row (without PDF URL yet).
  var numCols = Math.max(sheet.getLastColumn(), INTAKE_HEADERS.length);
  var row = new Array(numCols).fill("");
  var phoneTextValues = {};
  for (var key in dataMap) {
    var idx = headerMap[key];
    if (idx === undefined) continue;
    if (isRentalApplicationPhoneTextColumn_(key)) {
      phoneTextValues[key] = dataMap[key]; // written as text below, never through appendRow
    } else {
      row[idx] = dataMap[key];
    }
  }
  sheet.appendRow(row);
  SpreadsheetApp.flush();
  var newRowNumber = sheet.getLastRow();
  setApplicationCells_(sheet, newRowNumber, headerMap, phoneTextValues);

  // Look up listing's Drive folder (Apps Script side, avoids passing folderId from client).
  var folderId = null;
  try {
    var listingsSheet = getSheet_(LISTINGS_SHEET);
    var lNumCols  = listingsSheet.getLastColumn();
    var lHeaderMap = getHeaderMap_(listingsSheet);
    var lLast = listingsSheet.getLastRow();
    if (lLast >= 2) {
      var lIds = listingsSheet.getRange(2, 1, lLast - 1, 1).getValues();
      for (var i = 0; i < lIds.length; i++) {
        if (lIds[i][0] === body.listingId) {
          var lRow = listingsSheet.getRange(i + 2, 1, 1, lNumCols).getValues()[0];
          var dfl  = colVal_(lRow, lHeaderMap, "Drive Folder Link");
          folderId = extractDriveFolderId_(dfl);
          break;
        }
      }
    }
  } catch (e) {
    Logger.log("[saveRentalApplication] Could not look up folderId: " + e.message);
  }

  // Generate PDF and upload to the listing's Applications archive folder.
  var pdfUrl = "";
  var pdfError = "";
  var subfolderUrl = "";
  try {
    var appFolder = getRentalApplicationArchiveFolder_(
      body.listingId,
      recordId,
      body.applicantName || body.applicantFullName || "Applicant",
      applicantSensitiveListingFolder
    );
    subfolderUrl = appFolder.getUrl();

    var pdfBlob = generateApplicationPdf_(dataMap, recordId);
    var pdfFileName = buildRentalApplicationPdfName_(
      recordId,
      body.listingId,
      body.applicantName || body.applicantFullName || "Applicant"
    );
    var existingPdf = appFolder.getFilesByName(pdfFileName);
    while (existingPdf.hasNext()) { existingPdf.next().setTrashed(true); }
    var pdfFile = appFolder.createFile(pdfBlob.setName(pdfFileName));
    keepDriveItemPrivate_(pdfFile, "application pdf");
    pdfUrl = pdfFile.getUrl();

    // Write PDF URL back to row.
    var pdfColIdx       = headerMap["PDF URL"];
    var updatedAtColIdx = headerMap["Updated At"];
    if (pdfColIdx !== undefined) {
      sheet.getRange(newRowNumber, pdfColIdx + 1).setValue(pdfUrl);
    }
    if (updatedAtColIdx !== undefined) {
      sheet.getRange(newRowNumber, updatedAtColIdx + 1).setValue(new Date().toISOString());
    }
    SpreadsheetApp.flush();
  } catch (e) {
    pdfError = e && e.message ? e.message : String(e);
    Logger.log("[saveRentalApplication] PDF/upload error: " + e.message);
    if (e && e.stack) Logger.log(e.stack);
  }

  var listingForEmail = null;
  try {
    listingForEmail = findListingById_(body.listingId);
  } catch (e) {
    Logger.log("[saveRentalApplication] Listing lookup for email failed: " + e.message);
  }
  var emailWarnings = sendRentalApplicationReceiptEmails_({
    recordId: recordId,
    listingId: body.listingId,
    submittedAt: submittedAt,
    applicantName: body.applicantName || body.applicantFullName || "",
    email: body.email || "",
    phone: body.phone || ""
  }, listingForEmail, body.origin);

  return {
    success:      true,
    recordId:     recordId,
    pdfUrl:       pdfUrl,
    applicationDownloadToken: applicationDownloadToken,
    applicationDownloadExpiresAt: applicationDownloadExpiresAt,
    pdfError:     pdfError,
    subfolderUrl: subfolderUrl,
    submittedAt:  submittedAt,
    emailWarnings: emailWarnings,
  };
}

function generateApplicationPdf_(data, recordId) {
  var doc  = DocumentApp.create("temp_application_" + recordId);
  var body = doc.getBody();
  var hasJointApplicant = isAffirmativeJointApplicant_(
    data["Has Joint Applicant"] || data["Joint Applicant / Co-Applicant Information"] || ""
  );
  var jointEmployment = extractJointEmploymentParts_(data["Joint Employment"] || data["Joint Applicant Employment / Income Source"]);
  var jointProofOfIncome = data["Joint Proof of Income"] || extractSupportingDocsChoice_(
    data["Indicate your and Joint Applicant willingness to provide supporting documents (e.g., proof of income, credit report)."],
    "Joint Applicant"
  );

  function field(label, key) {
    fieldValue(label, data[key]);
  }
  function fieldValue(label, value) {
    body.appendParagraph(label + ": " + (value == null || value === "" ? "—" : value));
  }
  function section(title) {
    body.appendParagraph("");
    body.appendParagraph(title).setHeading(DocumentApp.ParagraphHeading.HEADING2);
  }

  body.appendParagraph("RESIDENTIAL TENANCY APPLICATION").setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph("");
  body.appendParagraph("Record ID:    " + (data["Record ID"] || recordId));
  body.appendParagraph("Listing ID:   " + (data["Listing ID"] || ""));
  body.appendParagraph("Submitted At: " + (data["Submitted At"] || ""));

  section("APPLICANT INFORMATION");
  field("Name",             "Applicant Name");
  field("Email",            "Email");
  field("Phone",            "Phone");
  field("Date of Birth",    "Date of Birth");
  field("Current Address",  "Current Address");
  field("WeChat",           "WeChat");

  section("EMPLOYMENT / INCOME");
  field("Employment Status", "Employment Status");
  field("Employer",          "Employer");
  field("Monthly Income",    "Monthly Income");

  section("LANDLORD REFERENCE & CREDIT");
  field("Landlord Reference", "Landlord Reference");
  field("Credit History",     "Credit History");

  section("MOVE-IN & OCCUPANCY");
  field("Preferred Move-in Date", "Move-in Date");
  field("Lease Term",             "Lease Term Requested");
  field("Total Occupants",        "Occupants");
  field("Adults",                 "Adults");
  field("Minors",                 "Minors");
  field("Occupant Names & Ages",  "Occupant Names Ages");

  if (hasJointApplicant) {
    section("JOINT APPLICANT");
    field("Joint Applicant Name",             "Joint Name");
    field("Joint Applicant Phone",            "Joint Phone");
    field("Joint Applicant Email",            "Joint Email");
    field("Joint Applicant DOB",              "Joint DOB");
    field("Joint Applicant Address",          "Joint Address");
    fieldValue("Joint Applicant Employment Status", jointEmployment.status);
    fieldValue("Joint Applicant Employer / Income Source", jointEmployment.source);
    field("Joint Applicant Monthly Income",   "Joint Income");
    field("Joint Applicant Employer Contact", "Joint Employer Contact");
    field("Joint Applicant Landlord Ref",     "Joint Landlord Reference");
    field("Joint Applicant Credit History",   "Joint Credit Info");
    fieldValue("Joint Applicant Proof of Income", jointProofOfIncome);
  }

  section("LEASE & DEPOSIT");
  field("Deposit Funds Available", "Deposit Funds Available");
  field("Deposit Agreement",       "Deposit Agreement");

  section("PETS");
  field("Has Pets",         "Has Pets");
  field("Pet Deposit Funds", "Pet Deposit Funds");
  field("Pet Details",       "Pet Details");

  section("TENANCY HISTORY");
  field("Eviction History", "Eviction History");

  section("SMOKING / VAPING / CANNABIS");
  field("Smokes/Vapes/Cannabis", "Smokes Vapes Cannabis");
  field("No Smoking Agreement",  "No Smoking Agreement");

  section("SUPPORTING DOCUMENTS");
  field("Can Provide Proof of Income", "Proof of Income");

  section("TENANT INSURANCE");
  field("Has Tenant Insurance",          "Has Tenant Insurance");
  field("Insurance Agreement",           "Tenant Insurance Agreement");
  field("Proof of Insurance Before Move-in", "Proof Insurance Before Move-in");

  section("ADDITIONAL INFORMATION");
  field("Reason for Moving", "Reason for Moving");
  field("Parking Request",   "Parking Request");
  field("Additional Notes",  "Additional Notes");

  doc.saveAndClose();
  var docFile = DriveApp.getFileById(doc.getId());
  var pdfBlob = docFile.getAs("application/pdf");
  docFile.setTrashed(true);
  return pdfBlob;
}

function getApplicationsByListing_(listingId, auth) {
  if (!listingId) throw new Error("getApplicationsByListing: listingId required");
  var listing = findListingById_(listingId);
  if (!listing) throw new Error("Listing not found: " + listingId);
  if (!canAccessListingRecord_(listing, auth)) {
    throw new Error("Access denied for this listing.");
  }
  var sheet = getSheet_(INTAKE_SHEET);
  addMissingHeaders_(sheet, INTAKE_HEADERS);
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var numCols   = sheet.getLastColumn();
  var headerMap = getHeaderMap_(sheet);
  var rows      = sheet.getRange(2, 1, last - 1, numCols).getValues();
  var apps = rows
    .filter(function(row) { return colVal_(row, headerMap, "Listing ID") === listingId; })
    .map(function(row) { return rowToApplication_(row, headerMap); })
    .filter(isEligibleApplicantForOwnerScreening_);
  var folder = apps.length ? getListingScreeningReportsFolder_(listing, false) : null;
  var context = {
    listing: listing,
    folder: folder,
    filesByRecordId: buildFullAuditFilesByRecordId_(folder, apps),
  };
  return apps.map(function(app) {
    return sanitizeApplicantReportLinksForAccess_(enrichApplicationWithFullAudit_(app, false, context), auth);
  });
}

function getAllApplications_(auth) {
  var sheet = getSheet_(INTAKE_SHEET);
  addMissingHeaders_(sheet, INTAKE_HEADERS);
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var numCols   = sheet.getLastColumn();
  var headerMap = getHeaderMap_(sheet);
  var rows      = sheet.getRange(2, 1, last - 1, numCols).getValues();
  return rows
    .filter(function(row) { return !!colVal_(row, headerMap, "Record ID"); })
    .map(function(row) { return rowToApplication_(row, headerMap); })
    .map(function(app) {
      return sanitizeApplicantReportLinksForAccess_(app, auth);
    });
}

function getApplicationById_(applicationId, auth) {
  if (!applicationId) throw new Error("getApplicationById: applicationId required");
  var sheet = getSheet_(INTAKE_SHEET);
  var last  = sheet.getLastRow();
  if (last < 2) throw new Error("No application records found");
  var numCols   = sheet.getLastColumn();
  var headerMap = getHeaderMap_(sheet);
  var rows      = sheet.getRange(2, 1, last - 1, numCols).getValues();
  for (var i = 0; i < rows.length; i++) {
    if (colVal_(rows[i], headerMap, "Record ID") === applicationId) {
      var app = rowToApplication_(rows[i], headerMap);
      var enriched = sanitizeApplicantReportLinksForAccess_(enrichApplicationWithFullAudit_(app, true), auth);
      if (auth && auth.mode === "admin" && enriched.listingId) {
        try {
          var listingForDebug = findListingById_(enriched.listingId);
          if (listingForDebug) {
            enriched.fullAuditDebug = buildSupportDocumentDebugInfo_(enriched, listingForDebug);
          }
        } catch (err) {
          enriched.fullAuditDebug = { error: err && err.message ? err.message : String(err) };
        }
      }
      return enriched;
    }
  }
  throw new Error("Application not found: " + applicationId);
}

function summarySection_(text, title) {
  var lines = String(text || "").split(/\r?\n/);
  var start = lines.indexOf(title);
  if (start < 0) return "";
  var section = [];
  for (var i = start + 1; i < lines.length; i++) {
    if (lines[i - 1] === "" && (lines[i] === "Current Residence" ||
        lines[i] === "Previous Residence" ||
        lines[i] === "References" ||
        lines[i] === "Employment & Income" ||
        lines[i] === "Background / Credit" ||
        lines[i] === "Emergency Contact" ||
        lines[i] === "Supporting Documents" ||
        lines[i] === "Other Notes")) {
      section.pop(); // Only the blank separator added by joinSections.
      break;
    }
    section.push(lines[i]);
  }
  return section.join("\n");
}

function summaryValue_(text, label) {
  var lines = String(text || "").split(/\r?\n/);
  var prefix = String(label || "") + ":";
  for (var i = 0; i < lines.length; i++) {
    if (lines[i].indexOf(prefix) === 0) return lines[i].slice(prefix.length).trim();
  }
  return "";
}

// Preserve continuation lines, blank lines and indentation. Only known
// following field labels delimit a value in the existing summary format.
function summaryMultilineValue_(text, label, followingLabels) {
  var lines = String(text || "").split(/\r?\n/);
  var prefix = label + ":";
  var start = lines.findIndex(function(line) { return line.indexOf(prefix) === 0; });
  if (start < 0) return "";
  var value = [lines[start].slice(prefix.length).replace(/^ /, "")];
  for (var i = start + 1; i < lines.length; i++) {
    if ((followingLabels || []).some(function(next) { return lines[i].indexOf(next + ":") === 0; })) break;
    value.push(lines[i]);
  }
  return value.join("\n");
}

function rentalApplicationResumeDate_(value, timeZone) {
  if (Object.prototype.toString.call(value) === "[object Date]") {
    return isNaN(value.getTime()) ? "" : Utilities.formatDate(value, timeZone || "UTC", "yyyy-MM-dd");
  }
  var text = String(value == null ? "" : value).trim();
  var iso = text.match(/^(\d{4}-\d{2}-\d{2})(?:T.*)?$/);
  if (iso) return iso[1];
  var legacy = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return legacy ? legacy[3] + "-" + legacy[2] + "-" + legacy[1] : "";
}

function summaryReferencePart_(value, label) {
  var prefix = String(label || "") + ":";
  var parts = String(value || "").split(" | ");
  for (var i = 0; i < parts.length; i++) {
    if (parts[i].indexOf(prefix) === 0) return parts[i].slice(prefix.length).trim();
  }
  return "";
}

function summaryReferenceName_(value) {
  return String(value || "").split(" | ")[0].trim();
}

function buildRentalApplicationResumeData_(app, timeZone) {
  var landlord = String(app.landlordReference || "");
  var currentResidence = summarySection_(landlord, "Current Residence");
  var previousResidence = summarySection_(landlord, "Previous Residence");
  var references = summarySection_(landlord, "References");
  var employment = summarySection_(app.employer, "Employment & Income");
  var background = summarySection_(app.evictionHistory, "Background / Credit");
  var emergency = summarySection_(app.additionalNotes, "Emergency Contact");
  var supporting = summarySection_(app.additionalNotes, "Supporting Documents");
  var otherNotes = summarySection_(app.additionalNotes, "Other Notes");
  var referenceOne = summaryValue_(references, "Reference 1");
  var referenceTwo = summaryValue_(references, "Reference 2");
  var jointEmployment = extractJointEmploymentParts_(app.jointEmployment);
  var parking = String(app.parkingRequest || "");

  return {
    applicantName: app.applicantName || "",
    email: app.email || "",
    phone: app.phone || "",
    dateOfBirth: rentalApplicationResumeDate_(app.dateOfBirth, timeZone),
    wechat: app.wechat || "",
    currentResidenceAddress: app.currentAddress || "",
    currentResidenceSince: summaryValue_(currentResidence, "Residence Period"),
    currentResidenceLandlordName: summaryValue_(currentResidence, "Landlord / Manager"),
    currentResidenceLandlordContact: summaryValue_(currentResidence, "Landlord Contact"),
    currentResidenceMonthlyRent: summaryValue_(currentResidence, "Current Monthly Rent"),
    currentResidenceReasonForLeaving: app.reasonForMoving || "",
    previousResidenceAddress: summaryValue_(previousResidence, "Address"),
    previousResidenceDates: summaryValue_(previousResidence, "Residence Period"),
    previousResidenceLandlordName: summaryValue_(previousResidence, "Landlord / Manager"),
    previousResidenceLandlordContact: summaryValue_(previousResidence, "Landlord Contact"),
    previousResidenceMonthlyRent: summaryValue_(previousResidence, "Monthly Rent"),
    employmentStatus: app.employmentStatus || summaryValue_(employment, "Status"),
    employer: employment ? summaryValue_(employment, "Employer / Income Source") : app.employer || "",
    employmentLength: summaryValue_(employment, "Length of Employment"),
    employerContact: summaryValue_(employment, "Employer Contact"),
    otherIncome: summaryMultilineValue_(employment, "Other Income"),
    monthlyIncome: app.monthlyIncome == null ? "" : app.monthlyIncome,
    moveInDate: rentalApplicationResumeDate_(app.moveInDate, timeZone),
    leaseTerm: app.leaseTerm || "",
    totalOccupants: app.occupants == null ? "" : app.occupants,
    adults: app.adults == null ? "" : app.adults,
    minors: app.minors == null ? "" : app.minors,
    occupantNamesAges: app.occupantNamesAges || "",
    hasJointApplicant: app.hasJointApplicant || "No / 否",
    jointName: app.jointName || "",
    jointPhone: app.jointPhone || "",
    jointEmail: app.jointEmail || "",
    jointDob: rentalApplicationResumeDate_(app.jointDob, timeZone),
    jointAddress: app.jointAddress || "",
    jointEmploymentStatus: jointEmployment.status,
    jointEmployerIncomeSource: jointEmployment.source,
    jointIncome: app.jointIncome == null ? "" : app.jointIncome,
    jointEmployerContact: app.jointEmployerContact || "",
    jointLandlordReference: app.jointLandlordReference || "",
    jointCreditInfo: app.jointCreditInfo || "",
    jointProofOfIncome: app.jointProofOfIncome || "",
    depositFundsAvailable: app.depositFundsAvailable || "",
    depositAgreement: /^agreed$/i.test(String(app.depositAgreement || "")),
    hasPets: app.hasPets || "No / 无宠物",
    petDepositFunds: app.petDepositFunds || "",
    petDetails: app.petDetails || "",
    smokesVapesCannabis: app.smokesVapesCannabis || "",
    noSmokingAgreement: /^agreed$/i.test(String(app.noSmokingAgreement || "")),
    referenceOneName: summaryReferenceName_(referenceOne),
    referenceOneRelationship: summaryReferencePart_(referenceOne, "Relationship"),
    referenceOneContact: summaryReferencePart_(referenceOne, "Contact"),
    referenceTwoName: summaryReferenceName_(referenceTwo),
    referenceTwoRelationship: summaryReferencePart_(referenceTwo, "Relationship"),
    referenceTwoContact: summaryReferencePart_(referenceTwo, "Contact"),
    emergencyName: summaryValue_(emergency, "Name"),
    emergencyRelationship: summaryValue_(emergency, "Relationship"),
    emergencyPhone: summaryValue_(emergency, "Phone"),
    emergencyEmail: summaryValue_(emergency, "Email"),
    creditHistory: app.creditHistory || "",
    evictionHistory: background ? summaryMultilineValue_(background, "Evictions / tenancy breaches", ["Additional background or credit notes"]) : app.evictionHistory || "",
    backgroundNotes: summaryMultilineValue_(background, "Additional background or credit notes"),
    proofOfIncome: app.proofOfIncome || "",
    supportingDocsNotes: summaryMultilineValue_(supporting, "Available documents / notes"),
    hasTenantInsurance: app.hasTenantInsurance || "",
    tenantInsuranceAgreement: /^agreed$/i.test(String(app.tenantInsuranceAgreement || "")),
    proofInsuranceBeforeMoveIn: app.proofInsuranceBeforeMoveIn || "",
    vehicleCount: summaryValue_(parking, "Vehicles"),
    vehicleDetails: summaryValue_(parking, "Vehicle details") || parking.replace(/^Vehicles:[^\r\n]*(?:\r?\n|$)/i, "").trim(),
    additionalNotes: otherNotes || "",
    agreed: false,
  };
}

function invalidRentalApplicationResumeError_() {
  return new Error("This application link is invalid or expired.");
}

function findRentalApplicationForResume_(listingId, recordId, token) {
  if (!listingId || !recordId || !token) throw invalidRentalApplicationResumeError_();
  var parsedToken = parseRentalApplicationResumeToken_(token);
  if (!parsedToken || Date.now() > parsedToken.expiresAtMs) throw invalidRentalApplicationResumeError_();
  var found;
  try {
    found = findApplicationRowByRecordId_(recordId);
  } catch (e) {
    throw invalidRentalApplicationResumeError_();
  }
  var app = found.app;
  var expectedToken;
  try {
    expectedToken = rentalApplicationResumeToken_(
      listingId,
      recordId,
      new Date(parsedToken.expiresAtMs).toISOString(),
      app.updatedAt || app.submittedAt
    );
  } catch (e) {
    throw invalidRentalApplicationResumeError_();
  }
  if (String(app.listingId || "") !== String(listingId || "") ||
      String(expectedToken || "") !== String(token || "") ||
      !isEligibleApplicantForResume_(app)) {
    throw invalidRentalApplicationResumeError_();
  }
  return found;
}

function getRentalApplicationResume_(listingId, recordId, token) {
  var found = findRentalApplicationForResume_(listingId, recordId, token);
  return {
    success: true,
    recordId: found.app.recordId,
    listingId: found.app.listingId,
    submittedAt: found.app.submittedAt,
    data: buildRentalApplicationResumeData_(found.app, found.sheet.getParent().getSpreadsheetTimeZone()),
  };
}

function buildRentalApplicationUpdatedPdfName_(recordId, listingId, applicantName) {
  var baseName = buildRentalApplicationPdfName_(recordId, listingId, applicantName).replace(/\.pdf$/i, "");
  var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyyMMdd-HHmmss");
  return baseName + " - Updated-" + stamp + "-" + new Date().getTime() + ".pdf";
}

function updateRentalApplication_(listingId, recordId, token, body) {
  var found = findRentalApplicationForResume_(listingId, recordId, token);
  var editable = buildRentalApplicationEditableDataMap_(body || {});
  var updatedAt = new Date().toISOString();
  var nextToken = generateUploadToken_();
  var nextTokenExpiresAt = getExpiryIso_(7);
  var pdfData = Object.assign({
    "Record ID": found.app.recordId,
    "Listing ID": found.app.listingId,
    "Submitted At": found.app.submittedAt,
  }, editable);
  var appFolder = getRentalApplicationArchiveFolder_(
    found.app.listingId,
    found.app.recordId,
    body.applicantName || found.app.applicantName || "Applicant"
  );
  var pdfBlob = generateApplicationPdf_(pdfData, found.app.recordId);
  var pdfFile = appFolder.createFile(pdfBlob.setName(buildRentalApplicationUpdatedPdfName_(
    found.app.recordId,
    found.app.listingId,
    body.applicantName || found.app.applicantName || "Applicant"
  )));
  keepDriveItemPrivate_(pdfFile, "updated application pdf");

  var values = {
    "PDF URL": pdfFile.getUrl(),
    "Application Download Token": nextToken,
    "Application Download Expires At": nextTokenExpiresAt,
    "Updated At": updatedAt,
  };
  RENTAL_APPLICATION_EDITABLE_FIELDS_.forEach(function(field) {
    // Keep untouched legacy reference cells exactly as stored.
    if ((field === "Joint Landlord Reference" || field === "Joint Applicant Current Landlord Reference")
        && body.jointLandlordReference === found.app.jointLandlordReference) return;
    if (Object.prototype.hasOwnProperty.call(editable, field)) values[field] = editable[field];
  });
  setApplicationCells_(found.sheet, found.rowNumber, found.headerMap, values);
  SpreadsheetApp.flush();
  return {
    success: true,
    updated: true,
    recordId: found.app.recordId,
    listingId: found.app.listingId,
    submittedAt: found.app.submittedAt,
    updatedAt: updatedAt,
    pdfUrl: pdfFile.getUrl(),
    applicationDownloadToken: nextToken,
    applicationDownloadExpiresAt: nextTokenExpiresAt,
  };
}

function getApplicationPdfDownloadData_(recordId, token) {
  if (!recordId) throw new Error("getApplicationPdfDownloadData: recordId required");
  if (!token) throw new Error("This download link is invalid or expired.");
  var found = findApplicationRowByRecordId_(recordId);
  if (!found.app.applicationDownloadToken || String(found.app.applicationDownloadToken) !== String(token)) {
    throw new Error("This download link is invalid or expired.");
  }
  if (isExpiredIso_(found.app.applicationDownloadExpiresAt)) expiredLinkError_();
  var pdfUrl = found.app.pdfUrl;
  if (!pdfUrl) throw new Error("No submitted application PDF found for: " + recordId);
  var fileId = extractDriveFileId_(pdfUrl);
  if (!fileId) throw new Error("Could not read PDF file ID from saved PDF URL.");
  var file = DriveApp.getFileById(fileId);
  var blob = file.getBlob();
  return {
    recordId: recordId,
    fileName: sanitizePdfFilePart_(recordId, "application") + "-application.pdf",
    mimeType: blob.getContentType() || "application/pdf",
    data: Utilities.base64Encode(blob.getBytes()),
  };
}

function updateApplicationStatus_(applicationId, reviewStatus, auth) {
  if (!applicationId) throw new Error("updateApplicationStatus: applicationId required");
  var sheet = getSheet_(INTAKE_SHEET);
  addMissingHeaders_(sheet, INTAKE_HEADERS);
  var last = sheet.getLastRow();
  if (last < 2) throw new Error("No records found");
  var numCols   = sheet.getLastColumn();
  var headerMap = getHeaderMap_(sheet);
  var ids       = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === applicationId) {
      var row = sheet.getRange(i + 2, 1, 1, numCols).getValues()[0];
      var app = rowToApplication_(row, headerMap);
      var rowNumber = i + 2;
      var statusColIdx    = headerMap["Review Status"];
      var updatedAtColIdx = headerMap["Updated At"];
      if (statusColIdx !== undefined) {
        sheet.getRange(rowNumber, statusColIdx + 1).setValue(reviewStatus);
      }
      if (updatedAtColIdx !== undefined) {
        sheet.getRange(rowNumber, updatedAtColIdx + 1).setValue(new Date().toISOString());
      }
      SpreadsheetApp.flush();
      return { success: true, recordId: applicationId, reviewStatus: reviewStatus };
    }
  }
  throw new Error("Application not found: " + applicationId);
}

function updateApplicationNotes_(applicationId, notes, auth) {
  if (!applicationId) throw new Error("updateApplicationNotes: applicationId required");
  var sheet = getSheet_(INTAKE_SHEET);
  addMissingHeaders_(sheet, INTAKE_HEADERS);
  var last = sheet.getLastRow();
  if (last < 2) throw new Error("No records found");
  var headerMap = getHeaderMap_(sheet);
  var ids       = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === applicationId) {
      var row = sheet.getRange(i + 2, 1, 1, sheet.getLastColumn()).getValues()[0];
      var app = rowToApplication_(row, headerMap);
      var rowNumber       = i + 2;
      var notesColIdx     = headerMap["Internal Notes"];
      var updatedAtColIdx = headerMap["Updated At"];
      if (notesColIdx !== undefined) {
        sheet.getRange(rowNumber, notesColIdx + 1).setValue(notes || "");
      }
      if (updatedAtColIdx !== undefined) {
        sheet.getRange(rowNumber, updatedAtColIdx + 1).setValue(new Date().toISOString());
      }
      SpreadsheetApp.flush();
      return { success: true, recordId: applicationId };
    }
  }
  throw new Error("Application not found: " + applicationId);
}

// ── Upload into a subfolder of the listing's own Drive folder ─────────────────
// body: { folderId, subfolderName (optional), fileName, mimeType, data (base64) }
//
// subfolderName examples:
//   ""                     → listing folder root  (Add More Photos)
//   "02_AI_Enhanced_Photos" → AI-beautified images
//   "03_Cover_Images"       → social media covers
//   "04_Video_Output"       → video exports
//
// Subfolders are created on first use; existing ones are reused.
// Original photos in the folder root are never moved or modified.

function uploadToSubfolder_(body, auth) {
  if (!body.folderId) throw new Error("uploadToSubfolder: folderId required");
  if (!body.data)     throw new Error("uploadToSubfolder: base64 data required");
  assertFolderAccess_(body.folderId, body.listingId || "", auth);

  var parent = DriveApp.getFolderById(body.folderId);

  var target;
  if (body.subfolderName) {
    var it = parent.getFoldersByName(body.subfolderName);
    target = it.hasNext() ? it.next() : parent.createFolder(body.subfolderName);
  } else {
    target = parent;
  }

  // Delete any existing file with the same name so re-runs overwrite cleanly.
  var fileName = body.fileName || ("upload_" + Date.now());
  var existing = target.getFilesByName(fileName);
  while (existing.hasNext()) { existing.next().setTrashed(true); }

  var blob = Utilities.newBlob(
    Utilities.base64Decode(body.data),
    body.mimeType || "application/octet-stream",
    fileName
  );
  var file = target.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  var fileId = file.getId();
  invalidatePublicListingCoverCache_(body.listingId); // new/replaced photo for this listing
  return {
    fileId:          fileId,
    url:             file.getUrl(),
    thumbUrl:        "https://drive.google.com/thumbnail?id=" + fileId + "&sz=w400",
    fileName:        blob.getName(),
    subfolderFolderId: target.getId(),
    subfolderUrl:    target.getUrl(),
  };
}

// ── Applicant Screening Reports (listing-level Initial Screening Summary) ─────
// Generic HTML->PDF save endpoint used by src/utils/applicantScreeningReports.js
// (downloadApplicantInitialScreeningSummary). Restored from the "Add applicant
// screening reports workflow" branch - additive only, does not touch the
// existing generateFullApplicantAuditReport_/buildFullApplicantAuditMarkdown_
// Full Audit pipeline.

function saveApplicantReportPdf_(body, auth) {
  if (!body || !body.listingId) throw new Error("saveApplicantReportPdf: listingId required");
  if (!body.data && !body.html) throw new Error("saveApplicantReportPdf: report payload required");
  assertAdmin_(auth);

  Logger.log("[saveApplicantReportPdf] listingId=" + body.listingId);
  Logger.log("[saveApplicantReportPdf] fileName=" + body.fileName);
  Logger.log("[saveApplicantReportPdf] reportType=" + (body.reportType || ""));

  var listing = getListingById_(body.listingId, auth);
  var reportsFolder = getListingScreeningReportsFolder_(listing, true);
  if (!reportsFolder) throw new Error("Applicant screening reports folder could not be opened for this listing.");
  Logger.log("[saveApplicantReportPdf] reportsFolderId=" + reportsFolder.getId());
  var safeName = sanitizeApplicantReportFileName_(body.fileName || ("Applicant_Report_" + body.listingId + ".pdf"));
  if (!/\.pdf$/i.test(safeName)) safeName += ".pdf";

  var html = body.html ? String(body.html) : Utilities.newBlob(Utilities.base64Decode(String(body.data)), body.payloadMimeType || "text/html").getDataAsString("UTF-8");
  var htmlBlob = Utilities.newBlob(html, "text/html", safeName.replace(/\.pdf$/i, ".html"));
  var pdfBlob = htmlBlob.getAs("application/pdf").setName(safeName);
  var existing = reportsFolder.getFilesByName(safeName);
  while (existing.hasNext()) {
    existing.next().setTrashed(true);
  }
  var file = reportsFolder.createFile(pdfBlob);
  keepDriveItemPrivate_(file, "initial applicant screening report");

  var result = {
    success: true,
    fileId: file.getId(),
    url: file.getUrl(),
    fileName: file.getName(),
    reportType: body.reportType || "",
    folderId: reportsFolder.getId(),
    folderName: "Tenant Screening Reports",
    folderUrl: reportsFolder.getUrl(),
  };
  return result;
}

function sanitizeApplicantReportFileName_(name) {
  return String(name || "Applicant_Report.pdf")
    .replace(/[\\\/:*?"<>|#%{}~&]/g, "-")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .substring(0, 180);
}

function emailApplicantReportToOwner_(body, auth) {
  if (!body || !body.listingId) throw new Error("emailApplicantReportToOwner: listingId required");
  if (!body.fileId) throw new Error("emailApplicantReportToOwner: fileId required");
  if (!auth || auth.mode !== "admin") throw new Error("Admin access is required for applicant report email.");

  var listing = getListingById_(body.listingId, auth);
  var ownerEmail = String(listing.ownerEmail || "").trim();
  if (!ownerEmail) throw new Error("Owner email is missing for this listing.");

  var reportsFolder = getListingScreeningReportsFolder_(listing, false);
  if (!reportsFolder) throw new Error("Tenant Screening Reports folder could not be opened for this listing.");
  var file = DriveApp.getFileById(String(body.fileId).trim());
  var parentIds = [];
  var parents = file.getParents();
  while (parents.hasNext()) parentIds.push(parents.next().getId());
  if (parentIds.indexOf(reportsFolder.getId()) === -1) {
    throw new Error("The selected report is not stored in this listing's Tenant Screening Reports folder.");
  }
  if (file.getMimeType() !== "application/pdf") throw new Error("The selected applicant report is not a PDF.");

  var propertyAddress = [listing.address, listing.city].filter(String).join(", ") || listing.id;
  var fileName = file.getName();
  sendCompanyEmail_(
    ownerEmail,
    "Applicant Screening Report - " + (listing.id || propertyAddress),
    [
      "Hello,",
      "",
      "The applicant screening report for " + propertyAddress + " is attached.",
      "",
      "Report: " + fileName,
      "Listing ID: " + (listing.id || body.listingId),
      "",
      "This report is provided for landlord review. Final tenancy decisions remain with the landlord.",
      "",
      "Vanisland Property Management"
    ].join("\n"),
    { attachments: [file.getBlob().setName(fileName)] }
  );
  return {
    success: true,
    listingId: listing.id || body.listingId,
    fileId: file.getId(),
    fileName: fileName,
    ownerEmail: ownerEmail,
  };
}

// ── Cloudinary Video Upload ───────────────────────────────────────────────────
//
// Uploads a Google Drive video file to Cloudinary by URL (Cloudinary fetches
// the file directly — no byte transfer through Apps Script).
// On success, writes the Cloudinary secure_url to the publicVideoUrl column.
// On failure, logs the error and returns { success: false, error: ... }.
//
// Requires these rows in "08 System Settings":
//   CLOUDINARY_CLOUD_NAME   → your cloud name
//   CLOUDINARY_API_KEY      → numeric API key
//   CLOUDINARY_API_SECRET   → API secret
//
function uploadVideoToCloudinary_(driveFileId, listingId) {
  if (!driveFileId) throw new Error("uploadVideoToCloudinary: driveFileId required");
  if (!listingId)   throw new Error("uploadVideoToCloudinary: listingId required");

  // ── 1. Read Cloudinary credentials from System Settings ──────────────────
  var cloudName = getSystemSetting_("CLOUDINARY_CLOUD_NAME");
  var apiKey    = getSystemSetting_("CLOUDINARY_API_KEY");
  var apiSecret = getSystemSetting_("CLOUDINARY_API_SECRET");

  if (!cloudName || !apiKey || !apiSecret) {
    Logger.log("[uploadVideoToCloudinary] Missing Cloudinary credentials in 08 System Settings");
    return { success: false, error: "Missing Cloudinary credentials" };
  }

  // ── 2. Build the Drive direct-download URL ────────────────────────────────
  var fileUrl = "https://drive.google.com/uc?export=download&id=" + driveFileId;

  // ── 3. Build signed upload parameters ────────────────────────────────────
  var publicId  = "listings/" + listingId + "/video";
  var timestamp = Math.floor(Date.now() / 1000).toString();

  // Parameters to sign: ONLY the params that go into the signature string.
  // Exclude: file, api_key, resource_type, cloud_name — Cloudinary ignores those.
  var sigParams = {
    overwrite:  "true",
    public_id:  publicId,
    timestamp:  timestamp,
  };

  // Build the string-to-sign: "key1=val1&key2=val2...{secret}" (no trailing &)
  var paramKeys = Object.keys(sigParams).sort();
  var sigStr = paramKeys.map(function(k) { return k + "=" + sigParams[k]; }).join("&") + apiSecret;

  // Cloudinary requires SHA-1, not SHA-256.
  var sigBytes  = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_1, sigStr, Utilities.Charset.UTF_8);
  var signature = sigBytes.map(function(b) {
    var hex = (b < 0 ? b + 256 : b).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  }).join("");

  // ── 4. POST to Cloudinary Upload API (resource_type: video) ──────────────
  var uploadUrl = "https://api.cloudinary.com/v1_1/" + cloudName + "/video/upload";

  var payload = {
    file:          fileUrl,
    public_id:     publicId,
    overwrite:     "true",
    api_key:       apiKey,
    timestamp:     timestamp,
    signature:     signature,
    resource_type: "video",
  };

  Logger.log("[uploadVideoToCloudinary] listingId   : " + listingId);
  Logger.log("[uploadVideoToCloudinary] driveFileId : " + driveFileId);
  Logger.log("[uploadVideoToCloudinary] public_id   : " + publicId);

  var response;
  try {
    response = UrlFetchApp.fetch(uploadUrl, {
      method:             "post",
      payload:            payload,
      muteHttpExceptions: true,
    });
  } catch (fetchErr) {
    Logger.log("[uploadVideoToCloudinary] UrlFetch error: " + fetchErr.message);
    return { success: false, error: fetchErr.message };
  }

  var code = response.getResponseCode();
  var body = response.getContentText();
  Logger.log("[uploadVideoToCloudinary] HTTP " + code + " — " + body.substring(0, 300));

  if (code !== 200) {
    return { success: false, error: "Cloudinary HTTP " + code, body: body };
  }

  var parsed;
  try { parsed = JSON.parse(body); } catch (_) {
    return { success: false, error: "Cloudinary response not JSON", body: body };
  }

  var secureUrl = parsed.secure_url;
  if (!secureUrl) {
    return { success: false, error: "Cloudinary response missing secure_url", body: body };
  }

  // ── 5. Write publicVideoUrl back to the sheet ─────────────────────────────
  try {
    updatePublicVideoUrl_(listingId, secureUrl);
    Logger.log("[uploadVideoToCloudinary] publicVideoUrl written: " + secureUrl);
  } catch (writeErr) {
    Logger.log("[uploadVideoToCloudinary] Failed to write publicVideoUrl: " + writeErr.message);
    return { success: false, error: writeErr.message };
  }

  return { success: true, listingId: listingId, publicVideoUrl: secureUrl };
}

// Write the Cloudinary CDN URL to the publicVideoUrl column.
function updatePublicVideoUrl_(listingId, publicVideoUrl) {
  var sheet = getSheet_(LISTINGS_SHEET);
  addMissingHeaders_(sheet, LISTING_HEADERS);
  var headerMap = getHeaderMap_(sheet);
  var colIdx    = headerMap["publicVideoUrl"];
  if (colIdx === undefined) throw new Error("publicVideoUrl column not found after addMissingHeaders_");

  var last = sheet.getLastRow();
  if (last < 2) throw new Error("No listing rows found");

  var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === listingId) {
      sheet.getRange(i + 2, colIdx + 1).setValue(publicVideoUrl);
      SpreadsheetApp.flush();
      return;
    }
  }
  throw new Error("Listing not found: " + listingId);
}

// ── Migration: upload existing Drive videos to Cloudinary ────────────────────
//
// Run once from the Apps Script editor:
//   1. Open Extensions → Apps Script
//   2. Select "migrateExistingVideos" from the function dropdown
//   3. Click Run
//   4. View → Logs to see progress
//
// Skips rows with no listingId, no videoUrl, or publicVideoUrl already set.
//
function migrateExistingVideos() {
  return migrateExistingVideos_();
}

function migrateExistingVideos_() {
  var sheet     = getSheet_(LISTINGS_SHEET);
  var headerMap = getHeaderMap_(sheet);
  var last      = sheet.getLastRow();
  if (last < 2) { Logger.log("[migrateExistingVideos] No rows found"); return []; }

  var numCols = sheet.getLastColumn();
  var rows    = sheet.getRange(2, 1, last - 1, numCols).getValues();
  var results = [];

  for (var i = 0; i < rows.length; i++) {
    var row       = rows[i];
    var listingId = String(row[headerMap["Listing ID"]] || "").trim();
    var videoUrl  = String(row[headerMap["videoUrl"]]   || "").trim();
    var pubUrl    = String(row[headerMap["publicVideoUrl"]] || "").trim();

    if (!listingId) {
      Logger.log("[migrateExistingVideos] row " + (i + 2) + ": no listingId, skip");
      continue;
    }
    if (!videoUrl) {
      Logger.log("[migrateExistingVideos] " + listingId + ": no videoUrl, skip");
      results.push({ id: listingId, skipped: true, reason: "no videoUrl" });
      continue;
    }
    if (pubUrl) {
      Logger.log("[migrateExistingVideos] " + listingId + ": publicVideoUrl already set, skip");
      results.push({ id: listingId, skipped: true, reason: "already has publicVideoUrl" });
      continue;
    }

    var fileId = extractDriveVideoFileId_(videoUrl);
    if (!fileId) {
      Logger.log("[migrateExistingVideos] " + listingId + ": could not extract fileId from: " + videoUrl);
      results.push({ id: listingId, success: false, error: "cannot extract Drive fileId" });
      continue;
    }

    Logger.log("[migrateExistingVideos] " + listingId + ": uploading fileId=" + fileId);
    try {
      var r = uploadVideoToCloudinary_(fileId, listingId);
      Logger.log("[migrateExistingVideos] " + listingId + ": " + JSON.stringify(r));
      results.push(r);
    } catch (e) {
      Logger.log("[migrateExistingVideos] " + listingId + " error: " + e.message);
      results.push({ id: listingId, success: false, error: e.message });
    }

    if (i < rows.length - 1) Utilities.sleep(2000);
  }

  Logger.log("[migrateExistingVideos] Done. " + results.length + " processed.");
  return results;
}

// Extract a Google Drive file ID from common Drive URL formats:
//   https://drive.google.com/file/d/{id}/view...
//   https://drive.google.com/open?id={id}
//   https://drive.google.com/uc?id={id}
function extractDriveVideoFileId_(url) {
  if (!url) return null;
  var m;
  // /file/d/{id}
  m = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m) return m[1];
  // ?id={id} or &id={id}
  m = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m) return m[1];
  return null;
}
