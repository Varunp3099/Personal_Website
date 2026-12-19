/**
 * Ensures an external URL has an http(s) protocol so anchor links redirect
 * externally instead of resolving as relative paths.
 */
export function normalizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/**
 * Strips protocol, leading "www.", and trailing slashes for compact UI display.
 */
export function formatDisplayUrl(url: string): string {
  const normalized = normalizeExternalUrl(url);
  if (!normalized) return '';
  return normalized.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
}

/**
 * Copies text to the clipboard using the modern Clipboard API with a
 * textarea fallback for non-secure or restricted contexts.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
