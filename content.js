(() => {
  const targets = [
    { name: "@click", value: "pop()" },
    { name: "@keyup.space.window", value: "pop()" },
    { name: "target", value: "_blank" },
  ];

  let toastTimer;
  let observer;
  let isEnabled = false;
  let removedCount = 0;
  let foundCount = 0;

  function showToast(message) {
    let toast = document.getElementById("remove-pop-toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.id = "remove-pop-toast";

      Object.assign(toast.style, {
        position: "fixed",
        right: "20px",
        bottom: "20px",
        zIndex: "2147483647",
        maxWidth: "280px",
        padding: "12px 18px",
        background: "rgba(35, 35, 35, 0.94)",
        color: "#fff",
        fontSize: "14px",
        lineHeight: "1.5",
        fontFamily: "Arial, sans-serif",
        borderRadius: "10px",
        boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
        opacity: "0",
        transition: "opacity 0.2s ease",
        pointerEvents: "none",
      });

      document.documentElement.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.opacity = "1";

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.style.opacity = "0";
    }, 2200);
  }

  function removeMatchingAttributes(element) {
    if (!(element instanceof Element)) return 0;

    let count = 0;

    for (const { name, value } of targets) {
      if (element.getAttribute(name) === value) {
        element.removeAttribute(name);
        count++;
      }
    }

    // njavtv 6개 iframe ai 광고
    if (
      (document.URL.includes("njav") || document.URL.includes("missav")) &&
      document.querySelectorAll("iframe").length > 0
    ) {
      document.querySelectorAll("iframe").forEach((ele) => {
        if (ele) {
          ele.remove();
        }
        showToast(
          `njav/missav ai 광고 ${ele.length > 0 ? ele.length : "모두"} 제거`,
        );
      });

      document.querySelector(".mn-related-container").remove();
      showToast(`njav/missav ai mn 스크립트 하단 광고 제거`);
    }
    // njavtv 오른쪽 아래 고정 ai 광고
    if (document.querySelector("[class*=root]")) {
      document.querySelector("[class*=root]").remove();

      showToast("njavtv missav ai 하단 광고 제거");
    }

    if (document.querySelector(".fixed.right-2.bottom-2")) {
      document.querySelector(".fixed.right-2.bottom-2").remove();
      showToast("njavtv missav ai 하단 광고 제거");
    }

    // tvmon1
    if (document.querySelector(".banner_wrap2")) {
      document.querySelector(".banner_wrap2").remove();
      showToast("tvmon 도박 배너 제거");
    }
    if (document.querySelector(".tvp-ad")) {
      document.querySelector(".tvp-ad").remove();
      showToast("tvmon tvwiki 영상 시작 전 10초 도박 광고 제거");
    }
    // tvwiki main 도박 배너
    if (document.querySelector("#bannerList")) {
      document.querySelector("#bannerList").remove();
      showToast("tvwiki 도박 배너 제거");
    }

    if (document.URL.includes("123av")) {
      document.querySelector('div[id^="msg-im-container-wrapper-"]')?.remove();
      document.querySelector('a[style*="position: fixed"]')?.remove();
      showToast("123av msg 광고제거");
    }
    if (document.URL.includes("tvwiki")) {
      document.querySelectorAll(".full").forEach((ele) => {
        if (ele) ele.remove();
        showToast("tvwiki 중간 도박 배너 제거");
      });
    }
    if (document.URL.includes("tvmon")) {
      document.querySelectorAll(".banner-area").forEach((ele) => {
        if (ele) ele.remove();
        showToast("tvmon 중간 도박 배너 제거");
      });
    }

    return count;
  }

  function scanElement(element) {
    foundCount += targets.filter(
      ({ name, value }) => element.getAttribute(name) === value,
    ).length;

    removedCount += removeMatchingAttributes(element);
  }

  function scanDocument() {
    foundCount = 0;
    removedCount = 0;

    document.querySelectorAll("*").forEach(scanElement);

    showToast(
      foundCount > 0 ? `${foundCount}개 찾음` : "제거할 속성이 없습니다.",
    );

    setTimeout(() => {
      showToast(
        removedCount > 0
          ? `불법 광고 ${removedCount}개 제거 완료`
          : "제거할 속성이 없습니다.",
      );
    }, 350);
  }

  function startObserver() {
    if (observer || !document.documentElement) return;

    observer = new MutationObserver((mutations) => {
      if (!isEnabled) return;

      let count = 0;

      for (const mutation of mutations) {
        if (mutation.type === "attributes") {
          count += removeMatchingAttributes(mutation.target);
        }

        for (const node of mutation.addedNodes) {
          if (!(node instanceof Element)) continue;

          count += removeMatchingAttributes(node);

          node.querySelectorAll("*").forEach((element) => {
            count += removeMatchingAttributes(element);
          });
        }
      }

      if (count > 0) {
        showToast(`${count}개 제거 완료`);
      }
    });

    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: targets.map(({ name }) => name),
    });
  }

  function stopObserver() {
    observer?.disconnect();
    observer = null;
  }

  async function setEnabled(enabled) {
    isEnabled = enabled;

    if (enabled) {
      showToast("확인 중...");

      scanDocument();
      startObserver();
    } else {
      stopObserver();
      showToast("자동 제거 OFF");
    }
  }

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "POP_EVENTS_TOGGLE") {
      setEnabled(message.enabled);
    }
  });

  chrome.storage.local.get("enabled").then(({ enabled = false }) => {
    if (enabled) setEnabled(true);
  });
})();
