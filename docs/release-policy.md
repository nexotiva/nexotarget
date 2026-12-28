# Release policy

Historical preparation text below records the pre-publication controls. The public alpha was subsequently published from the authorized `main` candidate; the current registry state and remaining cleanup are recorded at the end of this document. Integration is not release authorization.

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

## First publication procedure

The first publication is a maintainer-authorized operation, not part of candidate preparation. Before the workflow is dispatched, the maintainer must confirm that the four names are still available and that the `@nexotiva` organization remains Free: `@nexotiva/nexotarget-schemas`, `@nexotiva/nexotarget-core`, `@nexotiva/nexotarget-sdk` and `@nexotiva/nexotarget-cli`. npm scoped packages are private by default, so every first publish must explicitly use `--access public`. The package version is immutable and must be `0.1.0-alpha.1`; the only allowed dist-tag is `alpha`.

After each package is created, configure its npm Trusted Publisher with provider `GitHub Actions`, organization `nexotiva`, repository `nexotarget`, workflow filename `release-candidate.yml` and environment `npm-release`. The filename must be entered exactly, including `.yml`, and the workflow must grant only `contents: read` and `id-token: write` to the publishing job. npm states that a new Trusted Publisher configuration must complete its first successful publish within two days; otherwise it must be recreated. Trusted publishing is supported on GitHub-hosted runners and automatically creates provenance for public packages from a public repository.

The maintainer then dispatches `release-candidate.yml` on the exact reviewed `main` commit with `publish=true` and `release_commit` equal to that commit. The environment reviewer approves only after checking the release artifact, `RELEASE_COMMIT`, SHA-256 manifest and the current gates. The workflow publishes the four immutable tarballs with `--access public --tag alpha --provenance` and verifies registry integrity and tags afterward. Do not use `npm stage publish`: for a package that does not yet exist, npm makes the `0.0.0-stage` placeholder publicly available. Do not create a permanent npm token in this process. If Trusted Publisher cannot be configured before the first package exists, use only the explicit temporary bootstrap below; never silently publish without provenance.

## Current public registry state

The four packages were published at `0.1.0-alpha.1` from the authorized release workflow on `main`. Each package has public npm metadata, an `alpha` dist-tag, a signed npm integrity value and a Sigstore/SLSA provenance attestation. The temporary bootstrap secret was removed from the protected GitHub environment and the temporary npm credential was revoked after publication.

The final workflow is OIDC-only and prepared for npm Trusted Publishing. It uses the protected `npm-release` environment, `contents: read` and job-scoped `id-token: write`; the four npm Trusted Publisher entries still require maintainer configuration. It no longer accepts a bootstrap input or reads an npm token. Its post-publication verifier polls for registry propagation before checking tarball integrity, the `alpha` tag and provenance.

The public registry still exposes the earlier `0.0.0-stage` placeholder and currently has `latest` pointing at the alpha version. These are administrative cleanup items, not a new publication: remove the `latest` tag and decide whether to unpublish the placeholder under npm's policy. Do not reuse the version or republish the same artifact. The cleanup requires an authenticated npm maintainer action with 2FA and was not performed by the release workflow.


## Alpha.2 publication boundary

The `v0.1.0-alpha.2` candidate is prepared on `dev` only. After explicit authorization, publish the four existing packages from the exact reviewed `main` commit through the protected `npm-release` environment and Trusted Publishing/OIDC, using `--access public --tag alpha --provenance`. The workflow derives its version from `RELEASE_VERSION`, verifies SHA-256 and npm integrity/provenance, and does not rewrite `latest`. Never reuse alpha.1 or create a token for this flow.
