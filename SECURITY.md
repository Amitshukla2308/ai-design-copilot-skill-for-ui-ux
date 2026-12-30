# Security Policy

## Security Model

Design Copilot is built for local-first developer workstations:

- **Offline core:** MCP tools, OKLCH color math, modular typography scales, Studio UI bundles, and `check_slop` run locally with zero telemetry or third-party API calls.
- **Authenticated loopback preview:** The standalone Studio HTTP/SSE server (`server/bridge.mjs`) binds exclusively to `127.0.0.1` on an ephemeral port, requires a 24-byte random hex `?key=` token (`HttpOnly; SameSite=Strict` cookie), and rejects cross-origin `POST` requests.
- **Sandboxed canvas previews:** Live direction previews render inside `<iframe sandbox="allow-scripts">` without `allow-same-origin`.
- **User state isolation:** Learned preferences (`taste-ledger.json`) and active Studio sessions are stored outside the repository under `${PLUGIN_DATA}` (`~/.gemini/config/plugin_data/design-copilot/` or `~/.design-copilot/`).

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `0.2.x` | Yes |
| `< 0.2.0` | No |

## Reporting a Vulnerability

Please do **not** open a public issue for security vulnerabilities. Report suspected vulnerabilities privately through [GitHub Private Vulnerability Reporting](https://github.com/Amitshukla2308/ai-design-copilot-skill-for-ui-ux/security/advisories/new) with reproduction steps and affected files. We aim to acknowledge reports within 48 hours.
