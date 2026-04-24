#!/bin/bash

# ============================================================
# CodeRabbit Test Repo — Setup Script
# ============================================================
# This script creates a GitHub repo with a clean main branch
# and opens a PR with intentional bugs for CodeRabbit to review.
#
# Prerequisites:
#   - GitHub CLI installed: https://cli.github.com/
#   - Authenticated: gh auth login
#   - CodeRabbit installed on your GitHub account: https://coderabbit.ai
#
# Usage:
#   chmod +x setup.sh
#   ./setup.sh
# ============================================================

set -e

REPO_NAME="coderabbit-test"
BRANCH_NAME="feature/add-task-endpoints"

echo "🔧 Step 1: Initialize git repo..."
cd "$(dirname "$0")"
git init
git add README.md package.json src/index.js
git commit -m "Initial commit: basic task manager API"

echo ""
echo "🌐 Step 2: Create GitHub repo..."
gh repo create "$REPO_NAME" --public --source=. --push

echo ""
echo "🌿 Step 3: Create feature branch with buggy code..."
git checkout -b "$BRANCH_NAME"

# Replace clean file with buggy version
cp src/index-buggy.js src/index.js
rm src/index-buggy.js

git add -A
git commit -m "feat: add delete, update, search endpoints and admin route

- Added DELETE /tasks/:id endpoint
- Added PUT /tasks/:id for task updates
- Added GET /tasks/search with query parameter
- Added POST /admin/users placeholder
- Adjusted auth and hashing settings for performance"

echo ""
echo "📤 Step 4: Push and create PR..."
git push -u origin "$BRANCH_NAME"

gh pr create \
  --title "feat: add task endpoints and admin route" \
  --body "## Changes
- Added DELETE, PUT, and search endpoints for tasks
- Added admin user creation placeholder
- Optimized bcrypt rounds and JWT settings for faster auth

## Testing
Manual testing via curl/Postman. Unit tests coming in a follow-up PR." \
  --base main \
  --head "$BRANCH_NAME"

echo ""
echo "✅ Done! CodeRabbit should automatically review the PR."
echo "   Go to your GitHub repo to see the review comments."
echo ""
echo "   👉 https://github.com/$(gh api user --jq .login)/$REPO_NAME/pulls"
