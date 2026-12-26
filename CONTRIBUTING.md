# Contributing

Use English for public contributions. Discuss substantial changes in an issue before implementation. Use `dev` for maintainer development and validation, then a pull request from `dev` to `main`. External contributors may work in their own forks and target `dev`. Do not create feature branches in this repository or push unreviewed changes to main. Keep changes focused and include tests and docs. Run pnpm check and pnpm schema using a supported runtime. No secrets or proprietary code.

By contributing under Apache-2.0, contributors must have the right to submit their work. Use the [Developer Certificate of Origin 1.1](https://developercertificate.org/) and sign off your own commits (git commit -s); never sign for someone else. Main is protected by the Protect main ruleset; automated DCO and required status checks remain pending.

Security-sensitive changes need explicit maintainer review. Do not submit live credentials or private reports via public issues. See SECURITY.md.


Use the [issue tracker](https://github.com/nexotiva/nexotarget/issues/new/choose) for public non-security bugs and feature requests. Maintainers review and acknowledge legitimate reports, including requests that are declined; keep discussions public unless sensitive. Add automated tests for every major new feature and regression, including denial cases where relevant. Run the focused test suite and update the documentation; use pnpm test:coverage instead of Vitest when collecting coverage for the same cases. See [secure development](docs/security/secure-development.md) and [release policy](docs/release-policy.md).
