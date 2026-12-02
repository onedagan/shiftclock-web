// Browser / iOS detection.

/** True for Safari on iPhone / iPad (iPadOS reports itself as a Mac with a touch screen). */
export function isIosSafari(ua, maxTouchPoints = 0) {
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1);
  if (!ios) return false;
  // Other iOS browsers and in-app web views.
  if (/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|DuckDuckGo|FBAN|FBAV|Instagram|Line\//.test(ua)) return false;
  return /Safari\//.test(ua) && /Version\//.test(ua);
}

export const isStandalone = () =>
  navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;

export const showInstallGuide = () => isIosSafari(navigator.userAgent, navigator.maxTouchPoints) && !isStandalone();
