(() => {
  const nativeMatchMedia = window.matchMedia.bind(window);
  window.matchMedia = query => {
    if (typeof query === 'string' && /prefers-reduced-motion/i.test(query)) {
      return nativeMatchMedia(/prefers-reduced-motion\s*:\s*no-preference/i.test(query) ? 'all' : 'not all');
    }
    return nativeMatchMedia(query);
  };
})();
