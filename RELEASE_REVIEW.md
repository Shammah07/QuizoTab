# December core release review

## Scope and evidence

The Playbook governs December release control and first-90-day discovery. In the Consolidated Strategy, use pages 2–16 for the customer problem and pages 17–34 for investment sequencing. Detailed internal assessments belong in the private strategy directory. The December 2 creative amendment applies. Live quizzes and management-only tournaments are the product under review.

| Requirement | Classification | Evidence or gate |
|---|---|---|
| Create and play a live quiz; independent room scoring, standings, corrections and competition progression | Implemented and locally verified | Chrome plus restricted native PostgreSQL; room tests and the continuous organizer rehearsal |
| Device revocation, venue use, ingress and connection recovery | Implemented with incomplete deployment or field evidence | Component, native and older protected rehearsal evidence; repeat on the reviewed candidate |
| Operational language coverage and accessibility | Partial | Check labels, errors, generated stage names, dialogs, keyboard and touch in both languages; retain human language review |
| Safe production sessions, rollback and provider recovery | Essential before their respective activation | Confirm production-compatible revocation and admission, named operators, recovery destination and cutoff |
| Private deck, presenter controls and slide imports | Deferred | One owner, one room, one released fixture, immutable text revision mapped to scoring slots, separate console/display privileges, previous/next, explicit reveal, intermission, authoritative reconnect and read-only official results. Presentation actions cannot modify scores |
| Institutional roles, reviewed question bank, certificates, billing, AI and international expansion | Demand-gated | Validate repeats, affordability, support cost, rights and tenant isolation before investment |

Management-only remains a permanent mode for external slides, oral questions and paper. The technical assessment estimated 8–15 engineer-days for the narrowly scoped recoverable text MVP; this excludes event assurance and provider work. The strategic roadmap places CSV/PDF after independent rooms and before synchronized rooms. Follow that order unless observed organizer needs justify a different investment. Retain human-reviewed imports and separate authorization for original document access.

## Local acceptance record

One organizer created tournament `45829d50-122e-4b76-b310-afde85c95f23` in Chrome on loopback port 3101. The disposable native PostgreSQL launcher prepared accounts and a single-host creation window. The organizer configured four teams, Assembly Hall, two separate officials, question plans and draws. The same tournament completed two Swiss matches per team and a knockout final. The judge submitted scores, the room host reviewed them and closed the fixtures. A contested correction was rejected after adjudication. A second correction changed Cobalt's final from 4 to 3. Amber retained the title.

| Independently checked result | Observed value |
|---|---|
| Swiss totals | Amber 10, Cobalt 8, Jade 6, Ochre 4 |
| Official final | Amber 5, Cobalt 3 |
| Score entries | 12 total, 10 effective approved, 1 rejected, 1 superseded, 0 pending |
| Audit ledger | 25 events: 12 submissions, 11 approvals, 1 rejection, 1 supersession. Every submission and decision reconciled |
| End of admission window | Closed, empty allowlist |
| Public journey | Guest code, official champion, keyboard fullscreen, sharing revocation on an open spectator screen, restored Kiswahili standings |

The two-question live quiz passed in separate English and Kiswahili Chrome runs with a PIN, participant answers, reveal, leaderboard and final podium. Five local views were sampled at 390, 820 or 1200 CSS pixels. In one throttled development-browser observation the spectator refreshed twice (2971 and 230 ms) with no media downloads. The sample is too small for a latency percentile or venue capacity estimate. The local preview on port 3100 is a separate disposable fixture.

## Operational release decisions

| Cause and impact | Current control | Outstanding evidence, accountable role and gate |
|---|---|---|
| Duplicate, uncertain or contested result changes advancement | Stable submission IDs, independent reviewer, transactional audit, dispute and closure controls | Engineering compares receipts with the ledger after a disconnect. Stop the event on any mismatch. |
| Stolen session, wrong room or public disclosure compromises participants | Server-side assignments, protected sessions, public projection and sharing checks | Security lead verifies revoked cookie, cross-room denial, trusted forwarding and response privacy on the exact deployed candidate at R2; review production session and access policy at R3. |
| Slow venue connection, polling or power loss interrupts verification | Visible-tab polling, explicit refresh and uncertain-write handling | Operations lead rehearses paper fallback, backup power and reconciliation before R4. An isolated local network sample does not establish venue capacity. |
| Database loss or provider outage loses acknowledged history | Native separate-target restore exercise, approved-only projections | Database operator rehearses provider restore into an independent destination at an agreed cutoff; compare rows, events and standings before R4. |
| Shared-IP traffic or unsuitable hosting interrupts service | Restricted staging and bounded sequential verification | Release lead confirms terms and independent provider-approved capacity evidence before commercial or real-event use. |
| Founder unavailable or staff need intervention | Event runbook, scoped role workspaces and recorded correction decisions | Operations lead trains a second operator; run the full venue handover and record time to resume before R4. |
| Optional features or paid activation consume resources before repeat demand | Narrow December scope; gated discovery | Product owner reviews repeat usage, organizer time saved, support minutes and direct contribution before each expansion. |

## Venue and accessibility field sheet

Record build, device/browser, language, room, task, elapsed time, pass/fail, observer and corrective action. On an actual Android phone, tablet, laptop and projector: sign in, locate an assigned room, read score limits, submit, review, close and follow official results. Test keyboard-only operation, focus visibility and return, screen-reader label/error/status announcements, touch spacing, 200% text zoom, 320 CSS-pixel reflow, reduced motion and venue contrast. Read the projector from the back row. Repeat with shared Wi-Fi, loss of connectivity during submission and backup connectivity. On uncertainty freeze the room, keep signed paper records, inspect the recorded outcome and reconcile before retry. Require independent operator sign-off. [WCAG quick reference](https://www.w3.org/WAI/WCAG22/quickref/)

## Discovery and pilot measurement sheet

Use an anonymous observation ID, audience segment and role (buyer, event lead, official or IT/privacy reviewer). Ask about the most recent event: frequency, current tools, setup steps and minutes, time to publish results, disputes and resolution time, support contacts and minutes, and who approves spending. Record observed baseline, pilot result, unit, evidence and reviewer separately. Ask what would lead to repeat use, willingness to pay at a stated price and next budget decision. Record delivery costs and support time alongside any lawful paid booking. Empty fields mean unmeasured.

Proposed 90-day targets are 30 interviews, five observed workflows, three design partners and ultimately two repeat paying customers with positive direct contribution. Establish consent, legal eligibility and a scope agreement before interviews or pilots. No customer observations or commercial results are claimed here.

## Business and institutional review

The technical controls include scoped access, restricted database roles, score history, protected preview sessions and synthetic fixtures. The business owner still needs named signing authority, ownership/IP documentation, an incident contact, support coverage, vendor agreements, documented retention and deletion procedures, and a contract that defines customer responsibilities. Qualified Tanzanian advisers should determine applicable registration and tax requirements, controller/processor roles, PDPC obligations, children's safeguards, rights requests, transfer conditions and content licensing for the actual operator, audience and jurisdictions. Finance and counsel review merchant eligibility, payment-provider obligations, reconciliation and refunds before enabling payments. No compliance certification or authority to process real participant data follows from a technical release.
