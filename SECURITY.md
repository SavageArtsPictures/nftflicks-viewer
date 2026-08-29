# Security

## Reporting Vulnerabilities

Report security issues to `legal@nftflicks.com` (per [security.txt](https://nftflicks.com/.well-known/security.txt)). We aim to respond within 72 hours and coordinate disclosure.

## Security Review Summary (August 2026)

This repository was reviewed for:
- Hardcoded secrets, API keys, tokens, private keys, keystores
- Backdoors, hidden debug/admin endpoints, remote code execution vectors
- Insecure storage, cleartext traffic, exported components, path traversal
- Supply-chain risks: unsigned builds, dependency vulnerabilities

### Findings

**No critical issues found.** The codebase follows security best practices:

| Control | Implementation |
|---------|----------------|
| HTTPS only | `usesCleartextTraffic="false"` + network security config |
| Host allowlist | Navigation locked to production hosts + OAuth/payment partners |
| No hardcoded secrets | Keystore passwords via env vars / gitignored `keystore.properties` |
| Screenshot protection | `FLAG_SECURE` on release builds |
| WebView hardening | `allowFileAccess=false`, `allowContentAccess=false`, mixed content blocked |
| Electron sandbox | `sandbox: true`, `nodeIntegration: false`, `contextIsolation: true` |
| SSL errors rejected | Android WebViewClient cancels on SSL error |
| DevTools disabled | Production Electron builds block F12 / Ctrl+Shift+I |

### Residual Risks (accepted / documented)

| Risk | Severity | Notes |
|------|----------|-------|
| No certificate pinning | Low | System CA trust is standard for WebView apps; pinning adds maintenance cost vs. marginal MITM benefit |
| Unsigned Windows EXE | Medium | Mitigated by SignPath code signing workflow; unsigned builds show Windows SmartScreen warning |
| Custom scheme hijacking (`nftflicks://oauth`) | Low | URL validation prevents loading arbitrary content; standard OAuth return pattern |
| Localhost HTTP (Electron dev mode) | Info | Disabled in packaged builds; dev-only for local testing |

### Git History

The following files were removed from the repo in commit `0459c3a` and exist only in git history:
- `android-app/tools/create-upload-keystore.ps1`
- `android-app/tools/backup-upload-keystore.ps1`

These scripts **generate** random passwords at runtime and **do not contain committed secrets**. They were removed to keep the OSS repo minimal. If you fork this repo and are concerned about history, use `git filter-repo` or start from a shallow clone.

## Building Securely

### Android

1. Never commit `keystore.properties` or `*.jks` files (they are gitignored).
2. Generate your upload keystore locally or in a secure CI environment.
3. Use Play App Signing so Google holds the release signing key.
4. Review `android-app/docs/PLAY-APP-SIGNING.md` for the enrollment process.

### Windows

1. Windows EXE is built in GitHub Actions and signed via SignPath.
2. No PFX or signing passwords are stored in this repository.
3. Until SignPath approval, unsigned EXE will show SmartScreen warnings.
4. Verify signed releases using the SignPath certificate fingerprint.

## Dependency Updates

Dependabot is configured (`.github/dependabot.yml`) to open weekly PRs for:
- GitHub Actions workflows
- Gradle dependencies (Android)
- npm dependencies (Electron)

Manual checks:
```bash
# Android
cd android-app && ./gradlew dependencyUpdates

# Electron
cd consumer-desktop && npm audit && npm outdated
```

## Secrets Rotation

If you believe any secret was exposed:

1. **Android upload keystore**: Contact Google Play support for upload key reset.
2. **SignPath API token**: Regenerate in SignPath dashboard, update GitHub secret.
3. **Cast App ID**: Create new receiver app in Cast Developer Console.
