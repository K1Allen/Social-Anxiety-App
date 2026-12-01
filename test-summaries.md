# Test Summaries

This document summarizes representative automated and manual test cases for the Social Anxiety & Relationship Support Application. The automated cases are aligned to the BDD scenarios in the requirements document and the existing `consent.feature` file.

## Test Execution Plan

The test plan is split into three layers so each tool covers the right level of behavior.

| Layer | Tool | Scope | Command | Purpose |
|---|---|---|---|---|
| Unit tests | Vitest | Server actions and helper logic | `npm run test` | Verifies branching, redirects, and Supabase write/read behavior without a browser. |
| BDD tests | Cucumber-JS | Consent scenarios from `consent.feature` | `npm run test:bdd` | Verifies the Gherkin scenarios for consent state, saving choices, and gated collection. |
| Browser tests | Playwright | Login, registration, and protected-route smoke checks | `npm run test:e2e` | Verifies the app behaves correctly in a real browser session. |

## Automated Test Summaries

These are suitable for BDD/Cucumber-style automation.

| Test Case | Description | Test Input | Expected Output |
|---|---|---|---|
| AT-01 Registration with valid credentials | Verifies a new user can create an account and move to the consent flow. | Email like `test.user@example.com` and a valid password. | Account is created, persisted, and the user is redirected to the consent screen. |
| AT-02 Registration with duplicate email | Verifies duplicate registration is rejected. | Email already in use and any password. | Inline error is shown and no account is created. |
| AT-03 Complete onboarding assessment | Verifies the questionnaire can be completed and saved. | Required consent granted, then valid answers for every onboarding question. | Responses are saved to the database and personalized exercises are generated. |
| AT-04 Navigate questionnaire back and forth | Verifies answers persist when moving between steps. | Partially completed questionnaire, then use Back and Next navigation. | Previous answers remain visible and editable when returning to earlier steps. |
| AT-05 Generate personalized exercises | Verifies exercises are derived from assessment context. | Completed assessment with saved responses. | Exercise cards are generated, readable, and based on the questionnaire results. |
| AT-06 Add and edit a relationship | Verifies relationship CRUD behavior. | Relationship data such as name `Alex`, type `Friend`, health tag `Healthy`, plus notes. | Relationship appears in the list, updates persist, and changes are reflected immediately. |
| AT-07 Consent gate blocks collection without required consent | Verifies protected collection cannot proceed without consent. | Required consent toggle left OFF, then the system attempts to submit questionnaire data. | Data collection is blocked and the user is returned to the consent screen. |
| AT-08 Secure password storage | Verifies passwords are not stored in plain text. | New registration request with a password. | Stored credential is hashed and plain-text password is never persisted. |
| AT-09 Protected route access without login | Verifies authentication middleware blocks unauthenticated users. | Request to a protected route while signed out. | User is redirected to the login page. |
| AT-10 Guided conflict resolution flow | Verifies the conflict journaling flow saves answers and produces a summary. | Completed conflict prompts and a submitted reflection. | Responses are saved and a reflection summary with next steps is displayed. |
| AT-11 Secure logout | Verifies logout clears session state. | Logged-in user presses Log out. | Session/token state is cleared and protected routes become inaccessible until login. |
| AT-12 Completion reporting | Verifies completion events can be recorded and aggregated. | Completed assessment or conflict flow, then request a completion report. | A completion record is stored and report figures are calculated from consented data only. |

## Runner Mapping

The automated cases map to the test tools like this:

- Vitest covers AT-01, AT-02, AT-03, AT-07, AT-08, AT-09, AT-11, and AT-12 where the logic lives in server actions or helpers.
- Cucumber-JS covers the consent flow scenarios that come from `consent.feature`, especially the required-consent and save-and-continue behavior.
- Playwright covers UI-level smoke checks such as the login/register navigation and the consent redirect guard.

## Manual Test Summaries

These are suitable for UI walkthroughs, smoke tests, and regression checks.

| Test Case | Description | Test Input | Expected Output |
|---|---|---|---|
| MT-01 Registration screen validation | Checks the registration form rejects malformed input before submit. | Invalid email format or too-short password. | Inline validation appears and submission is blocked. |
| MT-02 Registration success path | Checks the new-user signup journey end to end. | Valid email and password entered on the registration page. | User account is created and the consent screen opens. |
| MT-03 Consent screen required toggle | Checks the consent screen does not allow progression without required consent. | Leave required consent OFF and inspect the page state. | Continue stays disabled until required consent is enabled. |
| MT-04 Consent update from profile settings | Checks consent can be revisited and changed later. | Open profile/settings and toggle optional AI-improvement consent ON. | Updated consent choice saves successfully. |
| MT-05 Questionnaire navigation | Checks the user can move through the onboarding flow comfortably. | Answer a question, go forward, then back to the previous step. | The earlier answer remains visible and the progress indicator stays accurate. |
| MT-06 Dashboard exercise display | Checks the dashboard shows the current exercise state. | User with completed assessment and existing exercises. | Exercise cards render clearly and match the saved user context. |
| MT-07 Relationship tracker empty and populated states | Checks list behavior before and after adding relationships. | Open tracker with no items, then add a relationship named Alex. | Empty state encourages adding a first relationship, then the new card appears in the list. |
| MT-08 Conflict resolution journal | Checks the guided journaling experience. | Fill in the conflict prompts and submit the reflection. | Responses save and the summary panel shows a reflection and next steps. |
| MT-09 Logout on shared device | Checks sensitive state is cleared after sign-out. | Logged-in user presses Log out, then uses Back or visits a protected page. | User is returned to login and protected content is not accessible. |
| MT-10 Protected route after logout | Checks session handling after the user signs out. | Attempt to open dashboard after logout. | The app redirects to login instead of showing protected data. |

## Notes

- The automated cases map most directly to the Gherkin scenarios in the requirements document, especially US-1 through US-9.
- The manual cases emphasize visible UI behavior, validation messages, navigation, and session handling.
- For local execution, use `npm run test`, `npm run test:bdd`, and `npm run test:e2e`.