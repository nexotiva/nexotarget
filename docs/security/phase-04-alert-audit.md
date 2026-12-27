# Auditoria de segurança — encerramento da Fase 04

Data da auditoria: 2026-12-27  
Repositório: `nexotiva/nexotarget`  
Revisão de trabalho: `dev@aa3a2ead4426d9129109fbf536a253cf383c3ec5`  
Revisão integrada preservada: `main@4e28586109d7278facd7266f37c7cbbd820f8b90`

## Escopo e resultado

A consulta autenticada ao Code Scanning encontrou cinco alertas abertos nos filtros solicitados: quatro SonarCloud na `main` e um CodeQL na `dev`. Não foram encontrados alertas adicionais nesses filtros.

A inspeção do código, do histórico e dos fluxos de execução não confirmou exploração prática em nenhum dos cinco casos. Os cinco foram classificados como falsos positivos técnicos do analisador e tratados individualmente no Code Scanning como “False positive”, com justificativa técnica específica. Nenhuma regra, severidade, Quality Gate ou proteção de branch foi alterada.

Isso não equivale a uma declaração de zero vulnerabilidades. Significa apenas que os cinco alertas conhecidos foram individualmente investigados e não correspondem, no código revisado, às condições perigosas descritas pelas regras.

## Inventário individual

| ID | Analisador / regra | Severidade | Local | Classificação | Situação |
| --- | --- | ---: | --- | --- | --- |
| [#9](https://github.com/nexotiva/nexotarget/security/code-scanning/9) | SonarCloud `jssecurity:S8476` | High | `scripts/pr-policy.mjs:169` | Falso positivo técnico: não há cliente/browser controlável nem URL arbitrária | Tratado como False positive no Code Scanning |
| [#6](https://github.com/nexotiva/nexotarget/security/code-scanning/6) | SonarCloud `jssecurity:S7044` | Medium | `scripts/pr-policy.mjs:169` | Falso positivo técnico: caminho limitado por allowlist exata e origem fixa | Tratado como False positive no Code Scanning |
| [#8](https://github.com/nexotiva/nexotarget/security/code-scanning/8) | SonarCloud `githubactions:S7631` | High | `.github/workflows/pr-policy.yml:20` | Falso positivo técnico: checkout do SHA confiável da base, não da cabeça do fork | Tratado como False positive no Code Scanning |
| [#7](https://github.com/nexotiva/nexotarget/security/code-scanning/7) | SonarCloud `githubactions:S7631` | High | `.github/workflows/dco.yml:19` | Falso positivo técnico: checkout do SHA confiável da base, não da cabeça do fork | Tratado como False positive no Code Scanning |
| [#4](https://github.com/nexotiva/nexotarget/security/code-scanning/4) | CodeQL `js/insecure-temporary-file` (CWE-377/CWE-378) | High | `packages/sdk/src/operator-config.ts:34` | Falso positivo técnico: abertura somente leitura de arquivo existente; não há criação em diretório temporário | Tratado como False positive no Code Scanning |

## Evidências técnicas

### #9 e #6 — requisição GitHub

A linha sinalizada executa uma requisição `GET` para uma origem literal:

`https://api.github.com/repos/nexotiva/nexotarget`

Antes do `fetch`, `apiURL(path)` exige simultaneamente:

- caminho sem espaços ou quebras de linha;
- correspondência integral com uma expressão regular fechada;
- somente endpoints de leitura previstos;
- identificadores numéricos limitados para PRs e execuções;
- SHA hexadecimal de exatamente 40 caracteres;
- consultas fixas, sem parâmetros arbitrários;
- rejeição explícita de URL absoluta, esquema externo, autoridade, traversal e endpoints não listados.

A chamada fixa `GET` usa o token somente para a API do próprio repositório, `redirect: 'error'` e timeout de 15 segundos. O valor `path` não é uma URL fornecida por usuário nem por navegador: ele é produzido internamente pelo gate depois da validação do snapshot do evento e da releitura do PR. Os testes de `tests/pr-policy.test.mjs` cobrem endpoints permitidos, URL externa, autoridade externa, quebra de linha, query não permitida e traversal.

Conclusão: a regra detecta uma concatenação/dado tainted, mas não há SSRF, CSRF de cliente ou traversal explorável dentro do contrato atual.

### #7 e #8 — workflows privilegiados

Os dois workflows usam `pull_request_target`, porém o checkout é:

`ref: ${{ github.event.pull_request.base.sha }}`

A execução usa somente:

- `contents: read`;
- `pull-requests: read`;
- `actions: read` quando necessário;
- `persist-credentials: false`;
- script do SHA confiável da base;
- validação posterior do PR contra o repositório e SHAs esperados.

Eles não fazem checkout da cabeça do fork, não executam código do fork, não instalam dependências do fork e não consomem artefatos produzidos pelo fork. O comentário de segurança nos próprios workflows descreve essa fronteira. A detecção decorre da regra reconhecer a cadeia textual `github.event.pull_request`, sem distinguir `.base.sha` de `.head.sha`.

A documentação anterior do Scorecard registra o mesmo padrão e a limitação do detector; nesta auditoria a conclusão foi confirmada novamente por inspeção direta dos workflows e do gate, não herdada automaticamente da avaliação anterior.

### #4 — configuração do operador

`readOperatorConfig` valida que o caminho seja absoluto, rejeita NUL e abre o caminho com `O_RDONLY`. No POSIX, adiciona `O_NOFOLLOW` e `O_NONBLOCK` quando disponíveis. Não usa `O_CREAT`, não cria arquivo em diretório temporário e não altera permissões.

A leitura ocorre por descritor aberto. O conteúdo é aceito somente após:

- `stat` confirmar arquivo regular;
- limite máximo de 128 KiB;
- propriedade do usuário atual ou root no POSIX;
- ausência de bits de escrita para grupo/outros;
- leitura completa;
- comparação de tamanho, inode, timestamps, modo, UID e dispositivo antes/depois;
- JSON UTF-8 estrito, objeto não-array e estrutura posterior válida.

No Windows, a proteção de ACLs dos diretórios ancestrais é responsabilidade documentada do operador; o código não simula permissões POSIX. Não foi encontrada criação insegura, substituição de pathname após a abertura ou exposição de credenciais.

Conclusão: o CodeQL aplica a regra de arquivo temporário a uma operação de leitura de arquivo existente. O alerta não representa CWE-377/CWE-378 neste fluxo.

## Smoke test e evidências de compatibilidade

O smoke test do Codex Cloud foi executado em Linux na revisão `aa3a2ead`, com Node.js 24.22.3 e pnpm 10.24.0. Instalação congelada, compilação, CLI, `doctor`, `demo`, execução protegida sem autorização e `pnpm check` foram aprovados; foram registrados 247 testes locais aprovados, recusa `NOT_SUBMITTED / OPERATOR_OPT_IN_REQUIRED`, `operationExecuted: false` e código 2. Nenhum recurso real ou credencial foi utilizado.

Não houve teste manual Windows nessa evidência. A aceitação formal do smoke Linux pode ser combinada com os resultados existentes da matriz Linux/macOS/Windows × Node 24/26 para o escopo automatizado, mas não deve ser descrita como um teste manual Windows realizado.

## SonarQube UTF-8

O diagnóstico recorrente `Failed to deserialize Protobuf message: Protocol message had invalid UTF-8` permanece documentado como problema separado do inventário acima. As execuções anteriores reportaram continuidade do processamento e arquivos JavaScript/TypeScript processados, mas não há evidência independente suficiente nesta auditoria para afirmar que o erro é inofensivo em todos os analisadores ou que a análise é completa em qualquer revisão futura. Não houve alteração aleatória do scanner, exclusões ou flexibilização de regras.

## Formal acceptance and evidence reuse — 2026-12-27

On 2026-12-27 the maintainer authorized final Phase 04 acceptance and integration of the audit documentation through PR #21. The Linux Codex Cloud smoke at `aa3a2ead` is accepted together with the existing six-job Linux/macOS/Windows compatibility evidence; no manual Windows smoke is claimed. The authenticated Work audit reported zero open Code Scanning alerts in both branch filters after five individually justified false-positive dispositions. This is not an independent security certification or a zero-vulnerability claim.

The GitHub comparison from `ca8c86f` to `4062acaf` contains only Markdown documentation and the pre-alpha badge SVG; runtime source, tests, scripts, workflows, dependency manifests and lockfile are unchanged. The original 283-check, 6/6 compatibility, CodeQL, Codecov Patch and SonarQube Quality Gate results remain applicable to their unchanged technical scope. CI run [52117908015](https://github.com/nexotiva/nexotarget/actions/runs/52117908015) independently reports success for `aa3a2ead`. Official REUSE 3.3 lint remains historical; the existing `REUSE.toml` annotation covers `docs/**`, root documentation and `assets/**`. No fresh REUSE lint, dependency audit, CodeQL scan, coverage run or live service metric is claimed for this Markdown-only acceptance revision. The prior gate on `4062acaf` passed ([integration gate 52124625979](https://github.com/nexotiva/nexotarget/actions/runs/52124625979/job/161177202637)); the updated PR must pass its own mandatory gate before integration. No duplicate full matrix is needed for this documentation-only change.

The recurring SonarQube Protobuf UTF-8 diagnostic remains an unresolved analysis-integrity limitation; do not assume complete analysis merely from scanner success. Before any Alpha publication, verify current analyzer scope, service status, relevant release-candidate security/compatibility checks and licensing, package namespace, artifact integrity, SBOM and provenance under the release policy. Phase 05.5 release preparation is the next workstream; no npm publication, tag or release is authorized by this acceptance.
