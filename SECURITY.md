# Security policy

NexoTarget is pre-alpha. No production-supported release exists. The core evaluator is advisory; the read-only resolver verifies independently enrolled resource identity. A separate operator-owned protected worker supports only one reviewed typed sandbox operation with independent signed approval, same-transaction revalidation and replay prevention. Neither advisory ALLOW nor the cooperative hook is a general enforcement or authorization boundary. See [trust boundaries](docs/security/trust-boundaries.md).

## Report privately

Use [GitHub private vulnerability reporting](https://github.com/nexotiva/nexotarget/security/advisories/new) (Security > Advisories > Report a vulnerability, while signed in). If unavailable, contact the maintainer through https://nexotiva.com.br without secrets or exploit details in the initial message. Do not open public vulnerability issues. Include affected revision, impact, reproducible disposable fixture and suggested mitigation. Never include credentials, private database contents or customer data. Only test systems you own or have permission to test; do not test Nexotiva or third-party production resources.

## Coordinated disclosure

1. Acknowledge privately within seven days where possible, no later than 14 days as a policy target; record response timestamps privately.
2. Assess reproducibility, scope and severity. Prioritize critical issues immediately; track confirmed exploitable static/dynamic findings to remediation. Fix publicly known medium-or-higher vulnerabilities within 60 days of public disclosure as the existing policy target.
3. Develop the fix and focused regression tests in a controlled context without publishing sensitive details prematurely; preserve relevant checks and coordinate disclosure with the reporter.
4. Publish an appropriate advisory and remediation guidance after coordinated disclosure; identify affected and fixed revisions/versions, impact and mitigations. Credit reporters who consent, honor anonymity requests, and avoid personal or secret details. Link applicable public advisory identifiers in the changelog/release notes.
5. Review the response and document prevention measures. These are policy targets, not an SLA or evidence of past response performance.

## CI and release security

Use read-only tokens for untrusted contribution builds; never supply privileged credentials or production access. Only the trusted dev CodeQL analysis job receives security-events write permission. Do not merge confirmed exploitable high/critical vulnerabilities; track other findings according to severity and documented remediation policy. Never dismiss a finding for a badge. Keep secrets out of Git and logs, use scoped disposable test credentials and revoke them after use. No production or alpha publication without the applicable [release gates](docs/release-policy.md).
