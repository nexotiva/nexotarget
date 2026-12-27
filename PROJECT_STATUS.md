# Project status

**2026-12-26 — Pre-alpha MVP development candidate.** The implementation of Phases 00–04 is complete; final automated validation passed. The maintainer expressly authorized synchronizing `main` with the validated source on 2026-12-26, after the remaining manual evidence was disclosed. [PR #12](https://github.com/nexotiva/nexotarget/pull/12) is the authoritative integration record. Final offline maintainer smoke and current CodeQL alert-view review have not been reported and remain open for formal acceptance and release readiness. Phase 05 preparation is authorized. No release or package publication is authorized.

## Current gates

| Gate | Evidence / status |
| --- | --- |
| Technical candidate | [9e900f5](https://github.com/nexotiva/nexotarget/commit/9e900f50b1ab5feed913abbf58025ffa9850564a); later changes are Markdown only |
| Primary CI | 221 product + 15 governance tests, 236 total; frozen build, schemas, Action and disposable PostgreSQL/Git integration passed |
| Full compatibility | 6/6 Linux/macOS/Windows × Node 24/26 jobs passed in [CI 52008256685](https://github.com/nexotiva/nexotarget/actions/runs/52008256685) |
| CodeQL | [52008256703](https://github.com/nexotiva/nexotarget/actions/runs/52008256703) succeeded; latest alert-view review pending |
| Dependency audit | No known vulnerabilities reported in that run |
| Final offline smoke | Maintainer confirmation pending; [instructions](docs/phase-04-plan.md#final-maintainer-smoke) |
| Main integration | Authorized for validated pre-alpha source; see [PR #12](https://github.com/nexotiva/nexotarget/pull/12) for actual merge state and mandatory integration check; no bypass |
| Distribution | Not authorized; namespace/trademark, release and provenance gates remain |

## Product and recognition

| Area | Status |
| --- | --- |
| Phase 01 | Foundation, governance and integration gate implemented |
| Phase 02 | PostgreSQL/Neon read-only resolver and Git context accepted for tested disposable scope |
| Phase 03 | Typed protected executor; disposable PostgreSQL and Neon acceptance recorded |
| Phase 04.1–04.3 | CLI, source Action and VS Code cooperative-hook scope accepted |
| Phase 04.4–04.5 | Protected run handoff, developer experience and static badges implemented; consolidated automated gates passed |
| Phase 05 | Preparation authorized; [work plan](docs/phase-05-plan.md); establish the integrated source baseline before technical changes |
| OpenSSF Passing | Award confirmed by maintainer |
| OSPS Baseline Level 1 | Award reported by authenticated session; official live badge authoritative, independent recheck unavailable |
| OpenSSF Scorecard | Historical initial 6.4/10 on preceding main; no current score asserted |
| DCO | Contribution workflow implemented; genuine external contribution test pending |

The six-job matrix resolves the historical macOS queue gap. No repeat of the completed Neon lab, paid resources, public package or production claim. Full historical evidence, exact revisions and limitations are in [validation evidence](docs/validation/evidence.md). Future work is in [ROADMAP.md](ROADMAP.md).
