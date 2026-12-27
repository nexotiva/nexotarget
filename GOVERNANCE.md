# Governance

Nexotiva Open Source maintains NexoTarget. The project is founder-led; architectural and security decisions require a documented ADR and maintainer approval. Contributions are considered on merit. Maintainers disclose conflicts and do not exempt themselves from security requirements.

## Roles and responsibilities

| Role | Current holder / responsibility |
| --- | --- |
| Lead maintainer | [Lucas Pinheiro (@einelucas)](https://github.com/einelucas), founder and current repository CODEOWNER; triage, architecture, scoped access, integration and release authorization |
| Contributors | Submit focused changes from forks, own DCO attestations, tests and documentation; no elevated access by default |
| Security reviewer | Reviews trust-boundary changes and coordinated disclosure; independent reviewer not yet appointed |
| Continuity / backup maintainer | Would provide delegated access and operational continuity; not yet appointed or tested |

The public CODEOWNERS record identifies the lead maintainer; it does not enumerate all organization owners or private security/release access. The maintainer must verify the actual sensitive-resource access inventory in authenticated administration, record approved members/roles and periodically review it. Do not disclose secret material, recovery factors or private account data.

## Development and decisions

Maintain only dev and main upstream. Development and validation take place on dev; merge into main by reviewed pull request under the mandatory integration gate. External contributions target dev from forks. Releases require explicit maintainer authorization and verified gates. Branch protection is active; new access must be assigned explicitly with least privilege. Document disagreements, security decisions, conflicts and review outcome in the relevant issue or ADR. Private vulnerabilities follow [SECURITY.md](SECURITY.md).

## Continuity plan — proposed, not yet operational

Before claiming succession readiness, appoint an independently authorized backup maintainer, agree actual rights and responsibilities, require MFA and least privilege, and privately document recovery of organization administration, issue/PR operations, package namespace and release signing access. Store recovery materials securely outside the repository with authorized custodians; never share primary credentials or put secrets in Git. Exercise restoration of issue, contribution and release capabilities in a disposable or non-publishing drill, record the result and response time, and periodically review/revoke stale access. Do not perform or claim such a drill without the actual authorized person and controls.

Independent review, access continuity, real external contributors and additional maintainers remain maturity gaps; this document describes the intended process, not evidence that those roles are filled or a higher badge has been earned. See [Phase 05 plan](docs/phase-05-plan.md).
