# MVP Live Review - Jira Handoff (Future State)

## Scope
This document defines the future Jira integration model for MVP Live Review.

Out of scope for the current build:
- Jira auth implementation
- Jira ticket creation API calls
- Automatic ticket creation for all comments

In scope for this future concept:
- Only approved `suggestion` comments can be sent to Jira.

## Product Intent
The goal is to close the gap between review feedback and delivery execution.
Reviewers add suggestions in context, owners approve what should become work,
and approved suggestions are pushed into Jira as actionable tickets.

## Required Preconditions
Before building Jira handoff, these foundations must exist:
1. Comment taxonomy with `suggestion` type.
2. Suggestion approval state controlled by project owner.
3. Project-level Jira configuration (workspace, project key, issue type).
4. Persistent link-back from comment to Jira issue.

## Proposed Data Model Extensions
Add fields to `comments`:
- `approval_status`: `pending` | `approved` | `rejected` (nullable for non-suggestions)
- `approved_by`: text (nullable)
- `approved_at`: timestamp (nullable)
- `jira_issue_key`: text (nullable)
- `jira_issue_url`: text (nullable)
- `jira_sync_status`: `not_synced` | `synced` | `failed` (nullable)
- `jira_sync_error`: text (nullable)

Add fields to `projects`:
- `jira_enabled`: boolean default false
- `jira_base_url`: text (nullable)
- `jira_project_key`: text (nullable)
- `jira_issue_type`: text default `Task`

## Suggested UX Flow
1. Reviewer leaves a comment with type `suggestion`.
2. Owner reviews suggestion and chooses Approve or Reject.
3. Approved suggestion shows action: `Create Jira Ticket`.
4. Owner triggers Jira creation.
5. Comment card updates with Jira key/link and sync status.

## Ticket Payload Mapping (Draft)
From comment to Jira issue:
- Summary: `[MVP Review] <first 80 chars of comment text>`
- Description:
  - Project name and URL
  - Review screen URL (`page_url`)
  - Comment text
  - Author name
  - Timestamp
  - Deep-link back to comment in MVP Review
- Labels:
  - `mvp-review`
  - `project:<project-name-slug>`
  - `feedback-suggestion`

## Failure Handling
- If Jira creation fails, keep comment approved but unsynced.
- Show `jira_sync_status = failed` and user-friendly retry action.
- Keep last error in `jira_sync_error` for debugging.
- Never silently drop approved suggestions.

## Architecture
```mermaid
flowchart LR
reviewComment[SuggestionComment] --> ownerApproval[OwnerApprovalDecision]
ownerApproval --> approvedState[ApprovedSuggestionState]
approvedState --> jiraConfig[ProjectJiraConfig]
jiraConfig --> createIssue[JiraIssueCreateAction]
createIssue --> syncResult[SyncStatusAndIssueLink]
syncResult --> commentLinkback[CommentShowsJiraIssue]
```

## Recommended Future Build Sequence
1. Add approval state for suggestion comments.
2. Add owner approval controls in sidebar and thread view.
3. Add project Jira settings UI.
4. Implement server endpoint for Jira issue creation.
5. Add retry and sync status UX.
6. Add audit logging for approval and Jira sync events.
