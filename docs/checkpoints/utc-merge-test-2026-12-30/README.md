# Test of a merge commit with dates in UTC

A test of 30 December 2026 on three scratch branches that stay out of `main`: `checkpoint/utc-merge-test-2026-12-30`, `checkpoint/utc-merge-test-2026-12-30-change` and `checkpoint/utc-merge-test-2026-12-30-server`.

The question: does a merge commit keep the offset `+00:00` in both dates when an agent creates it? The change branch holds this file. The first branch starts at the head of `main` and receives a merge commit with both parents, made with `git merge --no-ff` under `TZ=UTC` and sent with a plain `git push`. The proxy of the agent sessions refuses the merge call and the commit call of the GitHub API (HTTP 403), so the server branch stays at the head of `main`.
