// Shrinks the sticky top bar slightly once the page is scrolled down.
// CSS does the animation (see .site-header.is-scrolled in css/style.css).
//
// Two thresholds (hysteresis): the bar shrinks after SHRINK_AT px and grows
// back only below GROW_AT px. When the bar gets shorter, the content below it
// moves up and the browser may nudge the scroll position; the gap between the
// thresholds keeps that nudge from toggling the bar back and forth.
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  if (!header) return;

  var SHRINK_AT = 48;
  var GROW_AT = 8;
  var scrolled = false;
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY;
    if (!scrolled && y > SHRINK_AT) {
      scrolled = true;
      header.classList.add("is-scrolled");
    } else if (scrolled && y < GROW_AT) {
      scrolled = false;
      header.classList.remove("is-scrolled");
    }
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }, { passive: true });

  update(); // page may load already scrolled (reload, anchor link)
})();

// In-page links (#about, #top, the skip link's #main) scroll to their target
// without writing "#..." into the address bar. Keyboard focus moves to the
// target too, so keyboard and screen reader users land in the same place.
// Without JavaScript these stay ordinary #links, so nothing breaks.
// Ctrl/Cmd/Shift/middle clicks are left alone (e.g. opening in a new tab).
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    var link = event.target.closest && event.target.closest('a[href^="#"]');
    if (!link) return;

    var id = decodeURIComponent(link.getAttribute("href").slice(1));
    var target = id && document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    var behavior = reduceMotion.matches ? "auto" : "smooth";

    if (target === document.body) {
      window.scrollTo({ top: 0, behavior: behavior });
      link.blur(); // back at the top: Tab starts over from the beginning
      return;
    }

    // scrollIntoView honours scroll-padding-top, so the target lands
    // below the sticky top bar
    target.scrollIntoView({ behavior: behavior, block: "start" });
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
})();
