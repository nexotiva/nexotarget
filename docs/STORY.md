[← Back to NexoTarget](../README.md)

# Our story

### Making the destination part of the decision.

**NexoTarget · December 2026**

---

## 01 — It started with a question

Software is becoming increasingly capable of taking action. Developers have better automation, coding assistants can operate tools, and AI agents can participate in workflows that once required a person at every step.

That progress is exciting. It also makes an old engineering problem more important.

> Knowing how to perform an operation is not the same as knowing where it should be performed.

Consider a database migration. The code can be correct, the review can be complete, and the command can be exactly what was intended. Yet a connection to a different database can make the outcome completely different.

The question behind NexoTarget was simple: **can we make verification of the execution destination an explicit, testable step before an operation?**

This is an illustrative engineering scenario, not a claim that a specific customer or production incident occurred.

## 02 — From Nexotiva to NexoTarget

NexoTarget began in December 2026 as part of Nexotiva's open-source initiative, led by [Lucas Pinheiro](https://github.com/einelucas), founder of [Nexotiva](https://nexotiva.com.br).

The ambition was to build something with a clear reason to exist: a focused tool that developers, automation systems and AI agents could use to reason about the destination of their operations.

We chose to start with PostgreSQL and Neon, where the distinction between an intended environment and an independently verified resource identity is concrete. Git context would support that understanding, without replacing actual database evidence.

Rather than try to build a universal security gateway from the beginning, we chose a narrow, inspectable foundation.

## 03 — Trust is an architectural decision

The early design separated two things that are often confused: a verification result and permission to execute.

A favorable advisory result can tell you that evidence matches policy. It cannot give an agent the authority to perform an operation.

That distinction became a central design principle:

| What we believe | How it shapes NexoTarget |
| :--- | :--- |
| Identity matters more than a label | Independently enrolled resource identity and fresh evidence |
| Verification is not authorization | Advisory decisions remain separate from protected execution |
| Trust should not come from the requester | Independent operator configuration and signed approval |
| Uncertainty must remain explicit | Denial on unavailable evidence and no automatic retry of uncertain writes |
| Security claims need evidence | Reproducible tests, public records and documented limitations |

These choices keep the project focused. We are deliberately not building a generic shell runner, a general SQL execution service or an unbypassable firewall.

[Read the architecture decisions](../DECISIONS.md) · [Explore the trust boundaries](security/trust-boundaries.md)

## 04 — Building in the open

Our first milestones were about making the idea verifiable, not merely demonstrating a happy path.

| Milestone | What we learned and built |
| :--- | :--- |
| **Foundation** | Canonical request and result contracts, deterministic decisions, reproducible builds, governance and an integration gate. The foundation passed 74 tests in the primary CI job. |
| **First recognition** | OpenSSF Best Practices Passing was awarded on December 26, 2026. Baseline Level 1 was also reported by the authenticated assessment session; its live program record remains authoritative. |
| **Resource identity** | Read-only PostgreSQL and Neon resolution and supplementary Git context brought the design beyond synthetic examples. |
| **Protected execution** | A separate worker, independent Ed25519 approval, same-transaction validation and a replay ledger demonstrated one narrowly scoped sandbox operation. Disposable PostgreSQL and Neon evidence was recorded. |
| **First MVP candidate** | Doctor-first CLI, GitHub Action, cooperative Claude Code hook, protected run and developer guides brought the pieces together. |

The first consolidated MVP candidate passed **236 automated tests** in the primary CI job and **all six** Linux, macOS and Windows compatibility jobs with Node.js 24 and 26.

We also learned from what did not work on the first try: static analysis findings required remediation, an early Claude workspace did not load the hook, and macOS runners were delayed. Those results were recorded, investigated and corrected instead of being quietly omitted.

The evidence is public because the process matters as much as the outcome.

[Validation history](validation/evidence.md) · [Open-source recognition](security/recognition.md)

## 05 — Why open source?

A tool that asks developers to verify their destinations should itself be open to verification.

Open source makes it possible for people to read the decision model, inspect the boundaries, reproduce the tests, question the assumptions and propose better ones.

For Nexotiva, NexoTarget is also a way to demonstrate our engineering practices through work that can be examined rather than relying only on claims. Recognition is valuable when it follows real evidence. It is not a substitute for solving a useful problem or earning the trust of a community.

That is why the repository is public under [Apache-2.0](../LICENSE), and why we document both what the software does and what it does not do.

## 06 — The next chapter

NexoTarget is still at the beginning.

The MVP is a pre-alpha source candidate. Its automated validation is recorded, while final maintainer acceptance and integration are tracked separately. No public package, alpha release, production deployment or external adoption is claimed.

The next planned chapter is to refine onboarding, gather feedback from developers, prepare verifiable release provenance, and expand integrations with a clear security boundary. We want the project to grow through real use and meaningful contributions.

You can help shape that direction. Try the offline demo, challenge a design decision, report a reproducible issue, or tell us which workflow would benefit from target verification.

[Try NexoTarget](getting-started/quickstart.md) · [Contribute](../CONTRIBUTING.md) · [Explore the roadmap](../ROADMAP.md)

---

<div align="center">

**Verify before you execute.**

Built in the open by [Nexotiva](https://nexotiva.com.br).

[GitHub repository](https://github.com/nexotiva/nexotarget) · [Documentation](README.md)

</div>
