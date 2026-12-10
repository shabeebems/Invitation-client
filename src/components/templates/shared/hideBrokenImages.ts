const BROKEN_ATTR = "data-invite-broken";

/** Hide a failed invitation photo so the browser broken-image icon never shows. */
export function markInvitationImageBroken(img: HTMLImageElement) {
  if (img.getAttribute(BROKEN_ATTR) === "1") return;
  img.setAttribute(BROKEN_ATTR, "1");
  img.alt = "";
  img.removeAttribute("src");
  img.removeAttribute("srcset");
  img.removeAttribute("sizes");
}

function isInviteImage(target: EventTarget | null): target is HTMLImageElement {
  return (
    target instanceof HTMLImageElement &&
    Boolean(target.closest("[data-invite-root]")) &&
    target.getAttribute(BROKEN_ATTR) !== "1"
  );
}

/** Catch decode/network failures for any <img> inside an invitation (current + future templates). */
export function installHideBrokenInvitationImages() {
  function onError(event: Event) {
    if (!isInviteImage(event.target)) return;
    markInvitationImageBroken(event.target);
  }

  function sweep(root: ParentNode = document) {
    root.querySelectorAll<HTMLImageElement>(`[data-invite-root] img:not([${BROKEN_ATTR}="1"])`).forEach((img) => {
      if (img.complete && img.naturalWidth === 0 && (img.currentSrc || img.src)) {
        markInvitationImageBroken(img);
      }
    });
  }

  document.addEventListener("error", onError, true);

  sweep();
  const mo = new MutationObserver(() => sweep());
  mo.observe(document.documentElement, { childList: true, subtree: true });

  return () => {
    document.removeEventListener("error", onError, true);
    mo.disconnect();
  };
}
