/**
 * Which app store this device uses: 'ios', 'android' or 'other' (desktop).
 * Client-only; call it after mount.
 */
export function detectPlatform() {
  if (typeof navigator === 'undefined') return 'other'
  const ua = navigator.userAgent || ''
  if (/android/i.test(ua)) return 'android'
  // iPadOS reports itself as a Mac; touch support tells the two apart.
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  return 'other'
}
