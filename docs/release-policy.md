# Release policy

No user release, npm package or tag has been published. The project has a prepared `v0.1.0-alpha.1` candidate, but remains unpublished; see [current status](../PROJECT_STATUS.md) for main integration and acceptance. Integration is not release authorization.

- Use unique SemVer identifiers (MAJOR.MINOR.PATCH and pre-release identifiers such as 0.1.0-alpha.1). Never reuse a version or move a published tag.
- Maintainers develop on dev and integrate validated changes to main by PR; only a separately authorized, validated main commit can be tagged v<version> and published.
- Provide human-readable release notes with features, fixes, changes, compatibility and upgrade implications, limitations, and applicable public CVE/advisory identifiers fixed in project runtime code. Track dependency security fixes separately when relevant. Never use a raw commit log in place of notes.
- Run the relevant frozen-lockfile CI, compatibility matrix, static analysis and dynamic security checks on the release candidate; review confirmed findings and fix applicable exploitable medium-or-higher vulnerabilities before production distribution.
- Reconfirm REUSE with the official licensing checker, review direct and transitive dependency notices and include applicable license and NOTICE text in each distributed artifact. Do not treat repository-only REUSE validation as a dependency license audit.
- Verify the artifact, SBOM and build provenance, use authorized OIDC publication, and document installation and support status. The dry-run now generates tarballs, a CycloneDX SBOM and SHA-256 manifest. The manual release workflow uses npm `--provenance` with job-scoped OIDC only when the maintainer explicitly selects publication inside the protected `npm-release` environment. No provenance statement exists for the dry run.
- Record immutable tag/commit, validation links and artifacts in the release notes. The manual workflow is not an automatic publish workflow and publication remains disabled during preparation. See [candidate notes](releases/v0.1.0-alpha.1.md).

## Publication controls and recovery

- The release workflow runs only from the official `nexotiva/nexotarget` repository and `main`. The required `release_commit` input must equal the checked-out `GITHUB_SHA`; the artifact records the same commit in `RELEASE_COMMIT`.
- The publish job requires the protected `npm-release` environment, a successful full compatibility matrix and job-scoped `id-token: write`. It verifies `SHA256SUMS` before publishing and uses the explicit `alpha` dist-tag; it must never promote the candidate to `latest`.
- The post-publication job compares each npm `dist.integrity` value with the SHA-512 digest of the approved tarball and verifies the `alpha` dist-tag is present and `latest` is not the candidate.
- If publication fails after one or more packages have been published, stop immediately. Do not retry a published package, reuse the version, overwrite artifacts or publish a replacement under the same version. Record the exact successful package set, investigate the failure, and request a new unique SemVer version after maintainer review.
- The first Trusted Publisher configuration, environment reviewers, npm organization membership, 2FA and any staged-publishing choice require authenticated maintainer intervention. No package is reserved by a provisional publication.

See [CHANGELOG.md](../CHANGELOG.md), [CI policy](architecture/ci.md) and [SECURITY.md](../SECURITY.md).

## Distribution smoke isolation

The dry-run validates real tarballs outside the workspace and never treats a workspace link as an installed package. It supplies a disposable `.npmrc` and temporary home, excludes npm credentials, `NODE_OPTIONS` and the operator's npm configuration, and preserves only an explicitly provided public package cache. On Windows, npm/pnpm and installed `.cmd` entry points are invoked through an explicit `cmd.exe` argument vector with shell execution disabled; unsafe metacharacters are rejected before launch. Native operating-system claims are made only from the six release-candidate compatibility jobs, not from the Linux-host local simulation.
