"use strict";

$(window).on("load", function () {
  setTimeout(function () {
    // https://developer.mozilla.org/fr/docs/Web/API/History/scrollRestoration
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, 0);
});

// https://api.jquery.com/ready/
$(function () {
  const $menu = $(".mobile-menu");
  const $menuButton = $(".menu-toggle");
  const $legalNotice = $(".legal-notice");
  let legalOpener = null;

  // https://developer.mozilla.org/fr/docs/Web/API/Window/requestAnimationFrame
  function focusSoon($element) {
    if (!$element.closest(".mobile-menu.active, .legal-notice.active").length) return;
    $element.trigger("focus");
    if (!$element.is(":focus")) requestAnimationFrame(() => focusSoon($element));
  }

  function openMenu() {
    $menu.addClass("active");
    $menuButton.attr("aria-expanded", "true");
    focusSoon($menu.find("a").first());
  }

  function closeMenu(restoreFocus) {
    if (!$menu.hasClass("active")) return;
    $menu.removeClass("active");
    $menuButton.attr("aria-expanded", "false");
    if (restoreFocus) $menuButton.trigger("focus");
  }

  function openLegalNotice(opener) {
    legalOpener = opener;
    $legalNotice.addClass("active");
    focusSoon($legalNotice.find(".legal-notice-close"));
  }

  function closeLegalNotice() {
    if (!$legalNotice.hasClass("active")) return;
    $legalNotice.removeClass("active");
    if (legalOpener) legalOpener.focus();
  }

  // https://api.jquery.com/on/
  $menuButton.on("click", openMenu);
  $(document).on("click", ".mobile-menu .overlay", () =>
    closeMenu(true),
  );
  $(document).on("click", ".menu li .scroll-to", () => closeMenu(false));

  $(document).on("click", ".legal-notice-trigger", function (event) {
    event.preventDefault();
    openLegalNotice(this);
  });
  $(document).on("keydown", ".legal-notice-trigger", function (event) {
    if (event.key === " ") {
      event.preventDefault();
      openLegalNotice(this);
    }
  });
  $(document).on(
    "click",
    ".legal-notice .overlay, .legal-notice .legal-notice-close",
    closeLegalNotice,
  );

  $(document).on("keydown", function (event) {
    if (event.key === "Escape") {
      if ($legalNotice.hasClass("active")) closeLegalNotice();
      else closeMenu(true);
      return;
    }

    if (event.key !== "Tab") return;
    const $panel = $legalNotice.hasClass("active")
      ? $legalNotice
      : $menu.hasClass("active")
        ? $menu
        : null;
    if (!$panel) return;
    const items = $panel.find("a[href], button").get();
    const first = items[0];
    const last = items[items.length - 1];
    if (!$panel[0].contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  initScrollNav();

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    // https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/
    gsap
      .matchMedia()
      .add("(prefers-reduced-motion: no-preference)", initScrollAnimations);
  }
});

function initScrollNav() {
  const sections = $(".page-section").get();
  const $links = $(".scroll-nav .scroll-to, .scroll-nav-mobile .scroll-to");
  const visible = new Set();

  function update() {
    const current = sections.findLast((section) => visible.has(section));
    const id = (current || sections[0]).id;
    $links.each(function () {
      $(this).toggleClass("active", this.hash === `#${id}`);
    });
  }

  // https://developer.mozilla.org/fr/docs/Web/API/IntersectionObserver
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      });
      update();
    },
    { rootMargin: "0px 0px -99% 0px" },
  );

  sections.forEach((section) => observer.observe(section));
}

function initScrollAnimations() {
  const duration = 1.8;
  const ease = "power4.out";

  const enterFrom = {
    fade_from_bottom: { y: 180 },
    fade_from_top: { y: -180 },
    fade_from_left: { x: -180 },
    fade_from_right: { x: 180 },
  };

  const enterBackFrom = {
    ...enterFrom,
    fade_from_bottom: { y: -180 },
    fade_from_top: { y: 180 },
  };

  function play(box, from) {
    // https://gsap.com/docs/v3/GSAP/gsap.fromTo()/
    gsap.fromTo(
      box,
      { x: 0, y: 0, opacity: 0, ...from },
      {
        x: 0,
        y: 0,
        opacity: 1,
        duration,
        ease,
        overwrite: true,
        clearProps: "transform,opacity",
      },
    );
  }

  gsap.utils.toArray(".scroll-animation").forEach((box) => {
    const type = box.dataset.animation;

    gsap.set(box, { opacity: 0 });

    // https://gsap.com/docs/v3/Plugins/ScrollTrigger/
    ScrollTrigger.create({
      trigger: box,
      start: "top bottom+=20%",
      end: "bottom top-=20%",
      onEnter: () => play(box, enterFrom[type]),
      onEnterBack: () => play(box, enterBackFrom[type]),
    });
  });
}
