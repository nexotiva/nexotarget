# Security policy

NexoTarget is pre-alpha. No production-supported version exists yet. The current library evaluates supplied data and does not authenticate targets, isolate credentials or execute commands.

Report suspected vulnerabilities privately using [GitHub private vulnerability reporting](https://github.com/nexotiva/nexotarget/security/advisories/new) (Security > Advisories > Report a vulnerability, while signed in). If the feature is unavailable, contact the maintainer through https://nexotiva.com.br without including secrets or exploit details in the initial message. Do not open public vulnerability issues.

Include affected revision, impact, reproduction using disposable fixtures and suggested mitigation. Never include real credentials, private database contents or customer information. We aim to acknowledge within seven days, coordinate remediation and disclosure with reporters, and publish an advisory when appropriate; this is a target, not an SLA.

Only test systems you own or are authorized to test. Do not test Nexotiva or third-party production resources. See [trust boundaries](docs/security/trust-boundaries.md).


Maintainers aim to acknowledge each private report within seven days (and no later than 14 days), assess reproducibility and severity, coordinate a fix and disclosure, and record response timestamps privately. Prioritize critical issues immediately and fix publicly known medium-or-higher vulnerabilities within 60 days of public disclosure. Confirmed exploitable static/dynamic findings are tracked to remediation. These are policy targets, not evidence of past response performance.

CI security: use read-only tokens for untrusted contribution builds and never provide privileged credentials or production access. Only the trusted dev CodeQL job receives security-events write permission. Do not merge confirmed exploitable high/critical vulnerabilities; track other findings according to severity and documented remediation policy. No finding may be dismissed merely to obtain a badge. Do not store secrets in Git or logs; use scoped, disposable test credentials and revoke them after use.
