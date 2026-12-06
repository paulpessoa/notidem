// src/lib/x-access.js
// X (x.com) support is optional. The manifest declares x.com only under
// optional_host_permissions, so installing or updating Notidem never shows a
// new permission warning. The user turns X on from Settings; only then does
// the extension ask Chrome for access and register the X content script.

export const X_ORIGINS = ['https://x.com/*'];
export const X_SCRIPT_ID = 'notidem-x';
export const X_SCRIPT_FILES = [
  'src/content/registry.js',
  'src/content/ui-styles.js',
  'src/content/platforms/x.js',
  'src/content/core.js',
];

/** True when the user has granted access to x.com. Never throws. */
export async function hasXAccess() {
  try {
    return await chrome.permissions.contains({ origins: X_ORIGINS });
  } catch {
    return false;
  }
}

/**
 * Ask Chrome for x.com access. Must be called from a user click (Chrome
 * rejects the request otherwise). Resolves to { ok, reason } and never throws,
 * so a denied prompt is a normal outcome, not an error.
 */
export async function requestXAccess() {
  try {
    const granted = await chrome.permissions.request({ origins: X_ORIGINS });
    return granted ? { ok: true } : { ok: false, reason: 'denied' };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

/** Give the x.com access back to Chrome. */
export async function removeXAccess() {
  try {
    await chrome.permissions.remove({ origins: X_ORIGINS });
  } catch {
    /* already removed */
  }
}

/**
 * Make the registered content script match the permission: registered when
 * access is granted, absent otherwise. Safe to call any number of times
 * (install, update, browser start, permission changes, Settings toggle).
 */
export async function syncXContentScript() {
  try {
    const granted = await hasXAccess();
    const existing = await chrome.scripting.getRegisteredContentScripts({ ids: [X_SCRIPT_ID] });
    if (granted && !existing.length) {
      await chrome.scripting.registerContentScripts([{
        id: X_SCRIPT_ID,
        matches: X_ORIGINS,
        js: X_SCRIPT_FILES,
        runAt: 'document_idle',
        persistAcrossSessions: true,
      }]);
    } else if (!granted && existing.length) {
      await chrome.scripting.unregisterContentScripts({ ids: [X_SCRIPT_ID] });
    }
    return { enabled: granted };
  } catch {
    return { enabled: false };
  }
}
