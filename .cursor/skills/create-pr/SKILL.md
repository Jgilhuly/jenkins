---
name: create-pr-fork
description: Create pull requests against the user's fork (jgilhuly) instead of upstream repositories. Use when creating PRs, opening pull requests, or when the user wants to submit changes to their fork rather than the original upstream repository.
---

# Create PR Against Fork

## Overview

When creating pull requests, ensure they target the user's fork (`jgilhuly`) as the base repository, not the upstream repository. This is useful for creating PRs between branches in your own fork or for testing before submitting upstream.

## Workflow

### 1. Verify Remote Configuration

Check git remotes to identify fork and upstream:

```bash
git remote -v
```

Expected setup:
- `origin` → `https://github.com/Jgilhuly/[repo].git` (your fork)
- `upstream` → `https://github.com/[upstream-org]/[repo].git` (original repo)

### 2. Ensure Branch is Pushed to Fork

Push your branch to your fork (origin), not upstream:

```bash
git push origin <branch-name>
```

**Never push to upstream** unless explicitly requested.

### 3. Create PR Against Fork

#### Using GitHub CLI (gh)

Create PR with fork as both head and base:

```bash
# Get the fork owner and repo from origin remote
FORK_OWNER=$(git remote get-url origin | sed -E 's/.*github.com[:/]([^/]+)\/([^/]+)\.git/\1/')
REPO_NAME=$(git remote get-url origin | sed -E 's/.*github.com[:/]([^/]+)\/([^/]+)\.git/\2/')

# Create PR: head is your branch, base is typically main/master in your fork
gh pr create --repo $FORK_OWNER/$REPO_NAME --head <branch-name> --base main --title "Your PR Title" --body "PR description"
```

Or explicitly specify fork:

```bash
gh pr create --repo Jgilhuly/[repo-name] --head <branch-name> --base main
```

### 3. Verification Checklist

Before finalizing the PR:

- [ ] Branch is pushed to `origin` (your fork)
- [ ] PR base repository is `Jgilhuly/[repo-name]`
- [ ] PR base branch is `main` or `master` from your fork
- [ ] PR head branch is your feature branch from your fork
- [ ] PR does NOT target upstream repository

## Common Mistakes to Avoid

❌ **Don't**: Create PR with upstream as base
```bash
# Wrong - targets upstream
gh pr create --repo upstream-org/repo-name ...
```

✅ **Do**: Create PR with your fork as base
```bash
# Correct - targets your fork
gh pr create --repo Jgilhuly/repo-name ...
```

❌ **Don't**: Push branch to upstream remote
```bash
# Wrong
git push upstream feature-branch
```

✅ **Do**: Push branch to origin (your fork)
```bash
# Correct
git push origin feature-branch
```

## When to Use This

- Creating PRs between branches in your fork
- Testing changes before submitting upstream
- Collaborating on your fork
- Any time you want PRs against your fork, not upstream

## When NOT to Use This

- If explicitly asked to create PR against upstream
- If contributing to upstream is the goal
- If project maintainers require PRs against upstream
