---
name: nexus-media-verification
description: Verify the Nexus Worker’s private upload lifecycle and host readiness across Pages, D1 and R2.
---

Use an isolated local owner with write and read-only keys plus a second owner. Exercise the real Worker and bindings. The test deletes only IDs it creates. Run scripts/check.mjs with the arguments in its usage string, then check a second browser session for playback and persistence. Verify the normal static gallery with hosted storage disabled.

For deployment prerequisites, quotas, routes, and local preview commands see [the operator reference](../../../media/README.md). Publish only synthetic evidence or aggregate test results for private originals. A live Pages frontend and a functioning local Worker are distinct results.
