# Raval Group Limited — private headquarters

Public static shell only. All dashboard links, company profiles, quotes, announcements and roadmap entries are stored in the private raval_group_private repository as dashboard.json.

## Setup
1. Enable GitHub Pages from Settings > Pages, main branch, / (root).
2. Create a fine-grained GitHub personal access token restricted to raval_group_private with Contents: Read-only. Enter it in the Authentication Credential field on the website. Never commit it.
3. Select Remember this device only on trusted devices; it stores the credential in origin-scoped localStorage. Sign out clears it. No inactivity timer is used. Browser storage can be removed by browser policies. GitHub alone determines token validity. Other sites on the same github.io origin can access this storage; use a separate origin if stronger isolation is needed.
4. Edit dashboard.json in the private repository to update content. Use Refresh to load changes.

REFYN is a localhost shortcut: it does not provide remote access to the Mac server.
