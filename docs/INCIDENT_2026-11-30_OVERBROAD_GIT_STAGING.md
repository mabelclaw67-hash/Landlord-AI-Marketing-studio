# Technical incident record — over-broad `git add` (2026-11-30)

Severity: Low (no credentials, no personal/case data). Process failure: High-signal (public repo).

## What happened
While recording the collage-fix release, `git add docs` staged two unrelated, previously untracked local working documents (AI Dispute Review technical record V1.0; Supreme Court extension implementation spec) together with the two intended files. The commit went out via PR #13 (main `7db2da0`) to the public repository. Detected right after the merge from the commit stat (4 files instead of 2). Removed from main by PR #14 (`4a117f6`); local copies kept, untracked. History was NOT rewritten and no force push was made (needs Mabel's approval).

## Exposure window and scope
Public on `main` from the merge of #13 until the merge of #14 (minutes). Repository had 0 forks, 0 stars, 0 watchers at check time. The content stays reachable in git history (commit `7db2da0`) by direct SHA.

## Root cause
Wide-scope staging (`git add <directory>`) in a working tree that holds many unrelated untracked files, and no review of the full staged diff before committing.

## Corrective rules (mandatory from now on)
1. Never use `git add docs`, `git add .`, `git add -A`, `git add -u`, or any directory/glob staging.
2. Stage **file by file by exact path**.
3. Before every commit, review the complete staged diff: `git diff --cached --stat` and `git diff --cached` (file list must equal the intended list).
4. Before pushing or opening a PR, re-check `git show --stat HEAD`.
5. Untracked files in a project folder are presumed not mine until identified.

Content-level assessment (redacted) is in Drive: Handoffs/Claude_Code/2026-11-30_ClaudeCode_Overbroad_Staging_Incident_Security_Assessment.md

## Decision and closure (2026-11-30)
Mabel reviewed the redacted assessment (risk LOW, no credentials/PII/case data) and **approved NOT rewriting git history** — residual risk accepted. Commit `7db2da0` stays in history. ChatGPT Second Eyes independently verified the three Drive reports. Project CLOSED; no further code changes or deployments. The staging rules above remain in force.
