# Project status

**2026-12-26 — Pre-alpha MVP development candidate.** The implementation of Phases 00–04 is complete; final automated validation passed. The maintainer expressly authorized synchronizing `main` with the validated source on 2026-12-26, after the remaining manual evidence was disclosed. [PR #12](https://github.com/nexotiva/nexotarget/pull/12) merged successfully; both branches were synchronized at `bc57e3b5bd24b10edb442136a8a07a0650e66a46`. Final offline maintainer smoke and current CodeQL alert-view review have not been reported and remain open for formal acceptance and release readiness. Phase 05 implementation is authorized; 05.1 is in progress. No release or package publication is authorized.

## Current gates

| Gate | Evidence / status |
| --- | --- |
| Phase 05 technical candidate | REUSE metadata and isolated lint, CodeQL job permissions and 4 deterministic adversarial test groups (736 generated inputs); CI coverage, CodeQL and REUSE evidence pending |
| Technical candidate | [9e900f5](https://github.com/nexotiva/nexotarget/commit/9e900f50b1ab5feed913abbf58025ffa9850564a); Phase 04 integrated evidence; the subsequent Phase 05 technical candidate is tracked separately |
| Primary CI | 221 product + 15 governance tests, 236 total; frozen build, schemas, Action and disposable PostgreSQL/Git integration passed |
| Full compatibility | 6/6 Linux/macOS/Windows × Node 24/26 jobs passed in [CI 52008256685](https://github.com/nexotiva/nexotarget/actions/runs/52008256685) |
| CodeQL | [52008256703](https://github.com/nexotiva/nexotarget/actions/runs/52008256703) succeeded; latest alert-view review pending |
| Dependency audit | No known vulnerabilities reported in that run |
| Final offline smoke | Maintainer confirmation pending; [instructions](docs/phase-04-plan.md#final-maintainer-smoke) |
| Main integration | Complete — [PR #12](https://github.com/nexotiva/nexotarget/pull/12), [mandatory integration gate](https://github.com/nexotiva/nexotarget/actions/runs/52047409519), merge `bc57e3b`; no bypass |
| Distribution | Not authorized; namespace/trademark, release and provenance gates remain |

## Product and recognition

| Area | Status |
| --- | --- |
| Phase 01 | Foundation, governance and integration gate implemented |
| Phase 02 | PostgreSQL/Neon read-only resolver and Git context accepted for tested disposable scope |
| Phase 03 | Typed protected executor; disposable PostgreSQL and Neon acceptance recorded |
| Phase 04.1–04.3 | CLI, source Action and VS Code cooperative-hook scope accepted |
| Phase 04.4–04.5 | Protected run handoff, developer experience and static badges implemented; consolidated automated gates passed |
| Phase 05 | 05.1 assessment recorded; 05.2–05.4 consolidated hardening candidate on dev, validation pending; [plan](docs/phase-05-plan.md) |
| OpenSSF Passing | Award confirmed by maintainer |
| OSPS Baseline Level 1 | Award reported by authenticated session; official live badge authoritative, independent recheck unavailable |
| OpenSSF Scorecard | [5.6/10](https://github.com/nexotiva/nexotarget/actions/runs/52048093022) on integrated main `bc57e3b` (2026-12-27 UTC); CI-Tests 10 and Branch-Protection 4 improved; Dangerous-Workflow 0 includes a confirmed detector false-positive pattern; [analysis](docs/security/scorecard-assessment.md) |
| DCO | Contribution workflow implemented; genuine external contribution test pending |

The six-job matrix resolves the historical macOS queue gap. No repeat of the completed Neon lab, paid resources, public package or production claim. Full historical evidence, exact revisions and limitations are in [validation evidence](docs/validation/evidence.md). Future work is in [ROADMAP.md](ROADMAP.md).
