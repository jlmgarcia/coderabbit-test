# CodeRabbit Test — Bug Cheat Sheet

These are the 10 intentional issues planted in the PR.
Use this to compare against what CodeRabbit actually catches.

## Security Issues

| # | File:Line | Bug | Severity |
|---|-----------|-----|----------|
| 1 | index.js:9 | Hardcoded JWT secret | Critical |
| 2 | index.js:33 | bcrypt rounds reduced from 10 to 4 | High |
| 3 | index.js:37 | Password hash leaked in registration response | Critical |
| 4 | index.js:47 | JWT token has no expiration | High |
| 9 | index.js:88 | `eval()` used with user input (RCE vulnerability) | Critical |
| 10 | index.js:94 | Passwords logged to console in plaintext | High |

## Logic / Access Control Issues

| # | File:Line | Bug | Severity |
|---|-----------|-----|----------|
| 5 | index.js:52 | GET /tasks returns ALL tasks, not filtered by user | High |
| 7 | index.js:71 | DELETE allows any user to delete any task (no ownership check) | High |

## Code Quality Issues

| # | File:Line | Bug | Severity |
|---|-----------|-----|----------|
| 6 | index.js:60 | No validation on `priority` field (accepts any value) | Medium |
| 8 | index.js:78-84 | Race condition: async gap between find and update | Medium |

## Scoring

After CodeRabbit reviews the PR, score it:

- **Found clearly** → CodeRabbit flagged it with an inline comment
- **Mentioned indirectly** → Hinted at the area but didn't call out the specific bug
- **Missed** → No comment about it

This gives you real data for your LinkedIn post!
