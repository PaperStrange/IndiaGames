# Test of a merge commit with dates in UTC

A test of 30 December 2026 on three scratch branches that stay out of `main`: `checkpoint/utc-merge-test-2026-12-30`, `checkpoint/utc-merge-test-2026-12-30-change` and `checkpoint/utc-merge-test-2026-12-30-server`.

The question: does a merge commit keep the offset `+00:00` in both dates when it is created through the Git Data API of GitHub with dates that end in `Z`? The change branch holds this file as its one commit. GitHub merges it into the server branch with its own merge call, which gives the tree to compare with. The first branch then receives a merge commit that the test creates itself, with that tree and both parents.
