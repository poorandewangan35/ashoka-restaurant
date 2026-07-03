/* ==========================================================================
   ASHOKA RESTAURANT — Shared JavaScript
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Sticky Header ---------- */
  const header = document.querySelector(".site-header");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile Navigation ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const mobileNav = document.querySelector(".mobile-nav");
  const backdrop = document.querySelector(".nav-backdrop");

  const closeMobileNav = () => {
    if (!mobileNav) return;
    mobileNav.classList.remove("open");
    backdrop && backdrop.classList.remove("open");
    toggle && toggle.classList.remove("active");
    document.body.style.overflow = "";
  };
  const openMobileNav = () => {
    if (!mobileNav) return;
    mobileNav.classList.add("open");
    backdrop && backdrop.classList.add("open");
    toggle && toggle.classList.add("active");
    document.body.style.overflow = "hidden";
  };

  if (toggle) {
    toggle.addEventListener("click", () => {
      mobileNav.classList.contains("open") ? closeMobileNav() : openMobileNav();
    });
  }
  if (backdrop) backdrop.addEventListener("click", closeMobileNav);
  if (mobileNav) {
    mobileNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", closeMobileNav)
    );
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMobileNav();
  });

  /* ---------- Scroll Reveal (IntersectionObserver) ---------- */
  const animated = document.querySelectorAll("[data-animate]");
  if ("IntersectionObserver" in window && animated.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    animated.forEach((el) => io.observe(el));
  } else {
    animated.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Counter Animation ---------- */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    const cObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseFloat(el.dataset.count);
          const suffix = el.dataset.suffix || "";
          const dur = 1600;
          const start = performance.now();
          const step = (now) => {
            const p = Math.min((now - start) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = target % 1 === 0 ? Math.floor(eased * target) : (eased * target).toFixed(1);
            el.textContent = val + suffix;
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = target + suffix;
          };
          requestAnimationFrame(step);
          cObs.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => cObs.observe(c));
  }

  /* ---------- Gallery Filter ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const galleryItems = document.querySelectorAll(".masonry .g-item");
  if (filterBtns.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        galleryItems.forEach((item) => {
          const show = filter === "all" || item.dataset.cat === filter;
          item.style.display = show ? "" : "none";
        });
      });
    });
  }

  /* ---------- Lightbox ---------- */
  const lb = document.querySelector(".lightbox");
  const lbImg = document.querySelector(".lightbox-img");
  const lbCap = document.querySelector(".lightbox-cap");
  const triggers = document.querySelectorAll("[data-lightbox]");
  let lbIndex = 0;
  let lbItems = [];

  const openLightbox = (i) => {
    if (!lb) return;
    lbItems = Array.from(triggers);
    lbIndex = i;
    updateLightbox();
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  };
  const updateLightbox = () => {
    const el = lbItems[lbIndex];
    if (!el) return;
    const img = el.querySelector("img") || el;
    lbImg.src = el.dataset.full || img.src;
    lbImg.alt = img.alt || "";
    if (lbCap) lbCap.textContent = el.dataset.caption || img.alt || "";
  };
  const closeLightbox = () => {
    lb && lb.classList.remove("open");
    document.body.style.overflow = "";
  };
  const navLightbox = (dir) => {
    lbIndex = (lbIndex + dir + lbItems.length) % lbItems.length;
    updateLightbox();
  };

  triggers.forEach((el, i) =>
    el.addEventListener("click", () => openLightbox(i))
  );
  const lbClose = document.querySelector(".lb-close");
  const lbPrev = document.querySelector(".lb-nav.prev");
  const lbNext = document.querySelector(".lb-nav.next");
  lbClose && lbClose.addEventListener("click", closeLightbox);
  lbPrev && lbPrev.addEventListener("click", () => navLightbox(-1));
  lbNext && lbNext.addEventListener("click", () => navLightbox(1));
  lb && lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (!lb || !lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") navLightbox(-1);
    if (e.key === "ArrowRight") navLightbox(1);
  });

  /* ---------- FAQ Accordion ---------- */
  document.querySelectorAll(".faq-item").forEach((item) => {
    const q = item.querySelector(".faq-q");
    const a = item.querySelector(".faq-a");
    if (!q || !a) return;
    q.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".faq-a").style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });

  /* ---------- Toast helper ---------- */
  window.showToast = function (msg) {
    let t = document.querySelector(".toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "toast";
      t.innerHTML =
        '<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span class="msg"></span>';
      document.body.appendChild(t);
    }
    t.querySelector(".msg").textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), 4500);
  };

  /* ---------- Reservation & Contact forms ---------- */
  document.querySelectorAll("form[data-handler]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const type = form.dataset.handler;
      const btn = form.querySelector('[type="submit"]');
      const orig = btn ? btn.textContent : "";
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Sending...";
      }
      setTimeout(() => {
        if (btn) {
          btn.disabled = false;
          btn.textContent = orig;
        }
        form.reset();
        window.showToast(
          type === "reservation"
            ? "Table request received! Our team will call you shortly to confirm."
            : "Thank you! Your message has been sent. We'll respond soon."
        );
      }, 1100);
    });
  });

  /* ---------- Active nav link by URL ---------- */
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a, .mobile-nav a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === path || (path === "index.html" && href === "index.html")) {
      a.classList.add("active");
    }
  });

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
})();
