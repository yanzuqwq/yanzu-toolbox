(() => {
  // Restore an explicit preference before CSS paints the opening screen.
  try {
    const saved = localStorage.getItem('yz-theme');
    if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
  } catch { /* The system color scheme also works without storage. */ }

  const nativeMatchMedia = window.matchMedia.bind(window);
  window.matchMedia = query => {
    if (typeof query === 'string' && /prefers-reduced-motion/i.test(query)) {
      return nativeMatchMedia(/prefers-reduced-motion\s*:\s*no-preference/i.test(query) ? 'all' : 'not all');
    }
    return nativeMatchMedia(query);
  };
})();
