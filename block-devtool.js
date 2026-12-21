(() => {
  const BLOCK_URL = /disable-devtool(@|\/|$)/i;

  // 기존 스크립트 제거
  const removeScripts = () => {
    document.querySelectorAll("script[src]").forEach((script) => {
      if (BLOCK_URL.test(script.src)) {
        script.remove();
      }
    });
  };

  // DOM 삽입 감시
  const observer = new MutationObserver(removeScripts);

  observer.observe(document, {
    childList: true,
    subtree: true,
  });

  removeScripts();
})();
