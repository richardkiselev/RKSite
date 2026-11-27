const navigation = document.querySelector(".site-nav");
const transitionKey = "rk-site-slide-navigation";
const slideDuration = 270;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let pendingNavigation = null;
let navigationFallback = null;

function finishNavigation() {
  if (!pendingNavigation) {
    return;
  }

  const destination = pendingNavigation;
  pendingNavigation = null;
  window.clearTimeout(navigationFallback);
  navigationFallback = null;
  window.location.assign(destination);
}

if (navigation) {
  navigation.addEventListener("click", (event) => {
    const link =
      event.target instanceof Element ? event.target.closest("a") : null;
    const destination =
      link instanceof HTMLAnchorElement ? new URL(link.href) : null;

    if (
      !(link instanceof HTMLAnchorElement) ||
      !destination ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      (link.target && link.target !== "_self") ||
      link.hasAttribute("download") ||
      destination.origin !== window.location.origin ||
      destination.href === window.location.href ||
      reduceMotion.matches
    ) {
      return;
    }

    event.preventDefault();

    if (document.body.classList.contains("page-leaving")) {
      return;
    }

    try {
      sessionStorage.setItem(transitionKey, "true");
    } catch {}

    pendingNavigation = link.href;
    document.body.classList.add("page-leaving");
    navigationFallback = window.setTimeout(() => {
      finishNavigation();
    }, slideDuration + 100);
  });
}

document.body.addEventListener("animationend", (event) => {
  if (event.target !== document.body) {
    return;
  }

  if (event.animationName === "slide-in-from-right") {
    document.documentElement.classList.remove("page-entering");
    return;
  }

  if (event.animationName === "slide-out-to-left" && pendingNavigation) {
    finishNavigation();
  }
});
