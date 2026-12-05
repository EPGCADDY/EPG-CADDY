# Score GT invitation monitor

## Functional entry points
- Owner-only monitor UI: `invitation-monitor.html`; browser actions: `invitation-monitor.js`; install metadata: `invitation-monitor.webmanifest`.
- API operations: `api/app-access.js` actions `managed-list`, `managed-create`, `managed-update`.
- Database schema, token validation, pause enforcement, expiry retention, and open-event recording: `api/_lib/app-access.js`.
- Regression coverage: existing `test-r230-owner-access-48h-only.mjs`, `test-r222-guest-48h-shared-link.mjs`, and `test-r249-delete-guest48h-invitation.mjs`.

## Behavior
Each managed invitation has a recipient label, unique token, selectable 1/4/8-day term (8 days by default), open counts for the last 24 hours, a recent-open indicator for the last 5 minutes, pause/resume, and renewal that preserves the same token. Expired managed invitations remain available for renewal. The monitor's recent-open value reflects a recorded link opening; it is not a continuous session heartbeat.

The dashboard uses the existing owner-session check and does not add an app-wide access gate. Managed links use the existing `/invite/:token` redemption route. Legacy shared LIVE invitations remain on their existing 48-hour/five-opening behavior and are still purged when expired.
