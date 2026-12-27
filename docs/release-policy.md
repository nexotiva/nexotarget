# Release policy

No user release, npm package or tag has been published. The project has a prepared `v0.1.0-alpha.1` candidate, but remains unpublished; see [current status](../PROJECT_STATUS.md) for main integration and acceptance. Integration is not release authorization.

- Use unique SemVer identifiers (MAJOR.MINOR.PATCH and pre-release identifiers such as 0.1.0-alpha.1). Never reuse a version or move a published tag.
- Maintainers develop on dev and integrate validated changes to main by PR; only a separately authorized, validated main commit can be tagged v<version> and published.
- Provide human-readable release notes with features, fixes, changes, compatibility and upgrade implications, limitations, and applicable public CVE/advisory identifiers fixed in project runtime code. Track dependency security fixes separately when relevant. Never use a raw commit log in place of notes.
- Run the relevant frozen-lockfile CI, compatibility matrix, static analysis and dynamic security checks on the release candidate; review confirmed findings and fix applicable exploitable medium-or-higher vulnerabilities before production distribution.
- Reconfirm REUSE with the official licensing checker, review direct and transitive dependency notices and include applicable license and NOTICE text in each distributed artifact. Do not treat repository-only REUSE validation as a dependency license audit.
- Verify the artifact, SBOM and build provenance, use authorized OIDC publication, and document installation and support status. The dry-run now generates tarballs, a CycloneDX SBOM and SHA-256 manifest. The manual release workflow uses npm `--provenance` with job-scoped OIDC only when the maintainer explicitly selects publication inside the protected `npm-release` environment. No provenance statement exists for the dry run.
- Record immutable tag/commit, validation links and artifacts in the release notes. The manual workflow is not an automatic publish workflow and publication remains disabled during preparation. See [candidate notes](releases/v0.1.0-alpha.1.md).

See [CHANGELOG.md](../CHANGELOG.md), [CI policy](architecture/ci.md) and [SECURITY.md](../SECURITY.md).
