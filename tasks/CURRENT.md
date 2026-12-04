# Current work

## 2026-12-04 Local server edits PR
- [x] Commit the long-local edits on `feature/ad/server-readiness-and-local-config`, stacked on #2: MQTT `isReady`
      before the initial state publish, MQTT reload only on connection-relevant config changes, installer
      `ts-node`, homelab `.env.example`, and these task notes. No secrets or SQLite data.
- [ ] Judge review, then merge the stack #1 -> #2 -> this PR.
- [ ] Not yet in the deployed image: the readiness and reload changes ship with the next overlay build.

## 2026-12-04 Nest humidifier control (PR #2)
- [x] Home Assistant humidifier entity for the Star-terminal humidifier; raw field writes notify the thermostat.
- [x] `npm test` (node:test, 6 tests); overlay `humidifier-20261204` deployed, amd64 digest `sha256:25ab56b8…`.
- [x] Enabled at 50% from Home Assistant; the thermostat's PUT echoed `target_humidity_enabled: true`.

## 2026-10-14 Fork PR for deployed server repairs
- [x] Inspect local/remote status, the sole included commit `15fcc95`, and base comparison. `3f41dc2` retains `server/`; comparison is one commit and seven intended files, with no unrelated local edits.
- [x] Create `chore/ad/typescript-server-base` in the fork at `3f41dc2`, then open [PR #1](https://github.com/delarooster/NoLongerEvil-Thermostat/pull/1) from `feature/ad/deployed-server-fixes` with cause, fix, validation, deployment, and scope.
- [x] Verify PR #1 is OPEN, not draft, targets the server-containing base, and includes only commit `15fcc95` and the seven intended files. GitHub reports no PR checks.
- [ ] Review and merge PR #1 into the server base branch when ready; keep upstream-synced `main` separate until a deliberate server maintenance strategy is chosen.

## 2026-10-14 Personal fork
- [x] Create `delarooster/NoLongerEvil-Thermostat` as a fork of upstream; verify `main` and `open-source-prototype` branches and upstream parent.
- [x] Identify a server-containing branch from local `3f41dc2`; current upstream branches no longer include `server/`.
- [x] User approved committing and pushing only deployed server fixes to a dedicated fork branch; exclude unrelated installer, environment, readiness, and configuration edits.
- [x] Stage only the deployed Away/Eco and availability source changes plus reproducible overlay instructions; commit `15fcc95` and push `feature/ad/deployed-server-fixes` to the fork. Remote branch SHA and server file were verified via GitHub API.
- [x] Review status and diff: installer `ts-node` dependency/lockfile, homelab-specific `.env.example`, unverified MQTT readiness and config-reload edits, and task notes remain local, unstaged, and outside the fork branch. No secrets or SQLite data were committed.

## 2026-10-14 Nest availability watchdog
- [x] Count valid subscribe requests as device activity and extend the idle timeout from five to ten minutes to tolerate observed long-poll gaps.
- [x] Type-check and verify timeout/recovery boundaries; build an amd64 overlay of only `dist/index.js` and `dist/services/DeviceAvailability.js` on the exact deployed Away/Eco repair digest.
- [x] Publish `ghcr.io/delarooster/nolongerevil:availability-heartbeat-20261014` with GHCR package-write access; manifest-list digest `sha256:14648951241b7803d3eccfc4021396d2b0448798971f2b54fc2d388f1b504465`.
- [x] Pin the amd64 digest `sha256:2bcc12b26b053a986109e6d22ee63c123d805debaefa7b6f72cb529300d30411` in the homelab manifest and roll out the Nest deployment. Pod 1/1 Ready, MQTT online, Nest Cool/Home and a post-rollout DeviceAvailability first-seen event were verified.
- [x] Observe the first 13 minutes after rollout: pod 1/1 Ready with zero restarts, Nest `cool`/Home, retained MQTT `online`, initial device contact at 20:38 UTC, a subsequent PUT at 20:46 UTC, and no availability timeouts.
- [ ] Review subsequent longer idle gaps and availability cycles; the Nest can still have a real loss of contact beyond ten minutes.

## Next session
- [ ] Decide whether to keep the deployed TypeScript server or migrate to `codykociemba/NoLongerEvil-SelfHosted` (Python); compare live schedule behavior before changing deployment.
- [ ] If migrating, validate preset, occupancy and Eco reporting, Home Assistant schedule transitions, thermostat TLS/port configuration, and SQLite data compatibility in a separate deployment.
- [ ] If maintaining TypeScript, move server changes to a fork based on the last server-containing commit (`3f41dc2` or earlier) and carry forward only the needed installer changes from current upstream.

Comparison results: [tasks/archive/2026-10-01-upstream-selfhost-comparison.md](archive/2026-10-01-upstream-selfhost-comparison.md).
