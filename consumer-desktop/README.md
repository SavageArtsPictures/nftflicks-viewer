# NFTFlicks.exe

Consumer Electron shell for the public NFT Flicks site (watch, buy, marketplace).

## Build

```powershell
cd consumer-desktop
npm install
npm run dist
```

Output: `consumer-desktop/dist-build/NFTFlicks.exe`

## Security

- **Packaged builds** (EXE) connect only to production `https://nftflicks.com`.
- **Dev mode** (`npm start`) can probe localhost:8095 for a local dev server.
- Navigation is restricted to an allowlist of production hosts (see `shared/electron-shell-hosts.js`).
- DevTools are disabled in packaged builds.
- Sandbox and context isolation are enabled.

## Code Signing

Windows EXE is signed in CI via SignPath. See `.github/workflows/release.yml` and `docs/SIGNPATH-APPLICATION.md`.
