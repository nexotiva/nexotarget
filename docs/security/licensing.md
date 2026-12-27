# Licensing and REUSE

NexoTarget is Apache-2.0. The existing [LICENSE](../../LICENSE) and [NOTICE](../../NOTICE) are authoritative. The REUSE 3.3-compatible candidate adds [REUSE.toml](../../REUSE.toml) and a byte-for-byte copy of the license in `LICENSES/Apache-2.0.txt`. It does not change the project's licensing or transfer rights.

First-party source, examples, tests, docs, configuration and artwork receive the existing 2026 Nexotiva attribution. The closest precedence allows specific file/companion metadata to prevail. Do not treat this default as permission to import or relicense third-party material. Contributors must retain existing attribution, add accurate metadata when required and comply with DCO. Generated files and lockfiles carry the project-level metadata; this does not license the dependencies themselves.

## Official validation

The [REUSE workflow](../../.github/workflows/reuse.yml) runs the FSFE REUSE tool 6.2.0 pinned by its published Linux/amd64 image digest. It checks a fresh checkout using a read-only mount, no network inside the tool, no capabilities or persisted credentials and a bounded standard runner. The trigger is restricted to license metadata changes on dev or manual dispatch. Run it for the reviewed tree before release and whenever license or third-party attribution changes. No recurring scan, external registration or paid resource is required.

For a local check using an already installed reviewed REUSE tool:

```sh
reuse --version
reuse lint
```

Official reference: [REUSE Specification 3.3](https://reuse.software/spec-3.3/) and [FSFE tool](https://github.com/fsfe/reuse-tool). A local passing check is an actual compliance result for the assessed tree, not an audit of dependencies or an externally awarded seal. A public REUSE service badge requires separate verification/enrollment as applicable. [Official REUSE lint 52048805590](https://github.com/nexotiva/nexotarget/actions/runs/52048805590) passed at `7d3186f91c7dc3c8ffb21295bade199121f31e51` on 2026-12-27 UTC: 128/128 covered files with copyright and license information, 0 missing/bad/deprecated/unused licenses, 0 read errors and 0 invalid SPDX expressions. Only Apache-2.0 used. The external [REUSE API badge](https://api.reuse.software/) requires project registration and email confirmation; After the Phase 05 hardening batch merged in [PR #13](https://github.com/nexotiva/nexotarget/pull/13), the maintainer supplied the official REUSE API badge Markdown. The README links directly to the [public project status](https://api.reuse.software/info/github.com/nexotiva/nexotarget). The live endpoint could not be retrieved independently during this update; its displayed status, not the recorded local lint, is authoritative for the external service. Recheck the actual release tree before distribution.

## Distribution readiness

All four workspace packages (core, schemas, sdk, cli) are currently private at version 0.0.0. Root workspace is also private. The planned scoped names must be verified against actual npm organization ownership and trademark clearance. Before publication, inventory the actual packed files, verify dependency license texts and notices, include LICENSE and applicable NOTICE in each package, check frozen dependencies, verify artifact hashes/SBOM and provenance, and test installation in a clean disposable environment. Package selection and namespace ownership are not established by this repository. No package, tag or release is authorized.
