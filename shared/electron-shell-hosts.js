"use strict";

/**
 * Shared in-window navigation allowlist for NFT Flicks Electron shells.
 *
 * Security model:
 * - Only HTTPS traffic is allowed to remote hosts.
 * - HTTP is permitted only for localhost:8095 (dev builds only, not packaged).
 * - External navigation (shell.openExternal) is restricted to allowed hosts.
 * - Prefer exact hosts over suffix wildcards to minimize attack surface.
 * - This allowlist should be kept minimal and reviewed on changes.
 */
const ALLOWED_HOSTS = new Set([
  // Production site
  "nftflicks.com",
  "www.nftflicks.com",
  // Google OAuth (exact hosts only)
  "accounts.google.com",
  "oauth2.googleapis.com",
  // Stripe payment (exact hosts only)
  "checkout.stripe.com",
  "js.stripe.com",
  "billing.stripe.com",
  "pay.stripe.com",
  "api.stripe.com",
  "m.stripe.com",
  "m.stripe.network",
  // YouTube embeds
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "youtube-nocookie.com",
  "s.ytimg.com",
  "i.ytimg.com",
  // WAX blockchain RPCs
  "all-access.wax.io",
  "wax.greymass.com",
  "wax.api.atomicassets.io",
  "api.atomicassets.io",
  "wax.bloks.io",
  // CDNs for site assets
  "cdn.jsdelivr.net",
  "unpkg.com",
  "cdnjs.cloudflare.com",
  // Cloudflare challenges (captcha)
  "challenges.cloudflare.com",
  // Google fonts / gstatic
  "fonts.googleapis.com",
  "fonts.gstatic.com",
  "www.gstatic.com",
  // Google Cast
  "cast.google.com",
]);

// Suffix matches: use sparingly, only where subdomains are required.
// Avoid overly broad suffixes like .google.com or .cloudflare.com.
const ALLOWED_HOST_SUFFIXES = [
  // Stripe subdomains (payment processing)
  ".stripe.com",
  ".stripe.network",
  // YouTube video delivery
  ".ytimg.com",
  ".googlevideo.com",
  // WAX blockchain (various RPC endpoints)
  ".wax.io",
  ".atomicassets.io",
];

function hostAllowed(host) {
  if (ALLOWED_HOSTS.has(host)) return true;
  return ALLOWED_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix));
}

/**
 * Check if a URL is allowed for in-window navigation.
 * @param {string} urlString - The URL to check.
 * @param {object} options - Options object.
 * @param {boolean} options.allowLocalhost - Allow localhost HTTP (dev mode only).
 * @returns {boolean} True if navigation is allowed.
 */
function isAllowedNavigation(urlString, options = {}) {
  const { allowLocalhost = false } = options;
  try {
    const u = new URL(urlString);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    const host = u.hostname.toLowerCase();
    // Localhost HTTP is only allowed in dev mode (not packaged builds).
    if (host === "127.0.0.1" || host === "localhost") {
      if (!allowLocalhost) return false;
      return u.port === "8095" || u.port === "";
    }
    if (!hostAllowed(host)) return false;
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

function openExternalSafe(urlString, shell) {
  try {
    const u = new URL(urlString);
    if (u.protocol !== "https:") return;
    const host = u.hostname.toLowerCase();
    if (!hostAllowed(host)) return;
    shell.openExternal(u.toString()).catch(() => {});
  } catch {
    /* ignore */
  }
}

function applyShellUserAgent(session, suffix) {
  if (!session || !suffix) return;
  const base = session.getUserAgent();
  const token = suffix.trim();
  if (!token || base.includes(token.replace(/^\s+/, ""))) return;
  session.setUserAgent(base + (token.startsWith(" ") ? token : ` ${token}`));
}

module.exports = {
  ALLOWED_HOSTS,
  ALLOWED_HOST_SUFFIXES,
  hostAllowed,
  isAllowedNavigation,
  openExternalSafe,
  applyShellUserAgent,
};
