const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const form = document.querySelector("[data-contact-form]");
const formStatus = document.querySelector("[data-form-status]");
const submitButton = document.querySelector("[data-submit-button]");
const mobileBooking = document.querySelector("[data-mobile-booking]");
const progressBar = document.querySelector("[data-progress-bar]");
const modal = document.querySelector("[data-lead-modal]");
const guideForm = document.querySelector("[data-guide-form]");
const guideStatus = document.querySelector("[data-guide-status]");
const cursorDot = document.querySelector("[data-cursor-dot]");
const cursorRing = document.querySelector("[data-cursor-ring]");

/* ============================================
   HEADER SCROLL STATE
   ============================================ */
const updateHeader = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 12);
};

/* ============================================
   PROGRESS BAR — тонкая полоска сверху
   ============================================ */
const updateProgress = () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
  progressBar.style.width = `${Math.min(progress, 100)}%`;
};

window.addEventListener("scroll", () => {
  updateHeader();
  updateProgress();
}, { passive: true });
updateHeader();
updateProgress();

/* ============================================
   NAV TOGGLE (Бургер-меню)
   ============================================ */
const closeMenu = () => {
  nav.classList.remove("is-open");
  document.body.classList.remove("nav-open");
  header.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open menu");
};

navToggle.addEventListener("click", () => {
  const isOpen = !nav.classList.contains("is-open");
  nav.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("nav-open", isOpen);
  header.classList.toggle("is-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

nav.addEventListener("click", (event) => {
  if (event.target.matches("a")) closeMenu();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
    closeLeadModal();
  }
});

/* ============================================
   REVEAL ANIMATIONS — STAGGERED FADE-UP
   Задержка 0.1-0.2s между элементами
   ============================================ */
const revealElements = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const stagger = entry.target.dataset.stagger;
      if (stagger !== undefined) {
        const delay = Math.min(parseInt(stagger) * 150, 600);
        entry.target.style.transitionDelay = `${delay}ms`;
      }
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    });
  },
  { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
);

revealElements.forEach((element) => {
  revealObserver.observe(element);
});

/* ============================================
   NAV ACTIVE STATE — подсветка текущей секции
   ============================================ */
const sectionTargets = [...document.querySelectorAll("main section[id]")];
const navLinks = [...document.querySelectorAll(".nav a[href^='#']")];
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const activeLink = navLinks.find((link) => link.getAttribute("href") === `#${entry.target.id}`);
      navLinks.forEach((link) => link.classList.toggle("is-active", link === activeLink));
    });
  },
  { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
);

sectionTargets.forEach((section) => navObserver.observe(section));

/* ============================================
   ANIMATED COUNTERS — 1.5-2 секунды, easeOutQuart
   ============================================ */
const counters = document.querySelectorAll("[data-counter]");
const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.55 }
);

counters.forEach((counter) => counterObserver.observe(counter));

function animateCounter(element) {
  const target = Number(element.dataset.target || 0);
  const suffix = element.dataset.suffix || "";
  const duration = 1800; // 1.8 секунды — медленнее, премиумнее
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    // easeOutQuart — плавное замедление в конце
    const eased = 1 - Math.pow(1 - progress, 4);
    const current = Math.round(target * eased);
    element.textContent = `${current.toLocaleString()}${suffix}`;
    if (progress < 1) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}

/* ============================================
   FAQ ACCORDION — только один открыт
   ============================================ */
document.querySelectorAll(".faq-list details").forEach((detail) => {
  detail.addEventListener("toggle", () => {
    if (!detail.open) return;
    document.querySelectorAll(".faq-list details").forEach((item) => {
      if (item !== detail) item.open = false;
    });
  });
});

/* ============================================
   MOBILE BOOKING CTA — показывать/скрывать
   ============================================ */
if (mobileBooking) {
  const hero = document.querySelector("#hero");
  const contact = document.querySelector("#contact");
  const updateMobileCta = () => {
    const heroRect = hero.getBoundingClientRect();
    const contactRect = contact.getBoundingClientRect();
    const heroVisible = heroRect.bottom > 96;
    const contactApproaching = contactRect.top < window.innerHeight * 0.72 && contactRect.bottom > 0;
    const shouldShow = !heroVisible && !contactApproaching;
    mobileBooking.classList.toggle("is-visible", shouldShow);
    mobileBooking.classList.toggle("is-hidden", !shouldShow);
  };
  window.addEventListener("scroll", updateMobileCta, { passive: true });
  window.addEventListener("resize", updateMobileCta);
  updateMobileCta();
}

/* ============================================
   TESTIMONIAL SLIDER
   ============================================ */
const slider = document.querySelector("[data-slider]");
if (slider) {
  const track = slider.querySelector("[data-slider-track]");
  const slides = [...track.children];
  const dots = [...slider.querySelectorAll("[data-slide-dot]")];
  let index = 0;
  let timer;

  const setSlide = (nextIndex) => {
    index = (nextIndex + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    slides.forEach((slide, slideIndex) => slide.classList.toggle("is-active", slideIndex === index));
    dots.forEach((dot, dotIndex) => dot.classList.toggle("is-active", dotIndex === index));
  };

  const start = () => {
    timer = window.setInterval(() => setSlide(index + 1), 5000);
  };

  const restart = () => {
    window.clearInterval(timer);
    start();
  };

  dots.forEach((dot, dotIndex) => {
    dot.addEventListener("click", () => {
      setSlide(dotIndex);
      restart();
    });
  });

  slider.addEventListener("mouseenter", () => window.clearInterval(timer));
  slider.addEventListener("mouseleave", start);
  setSlide(0);
  start();
}

/* ============================================
   FORM SUBMISSION
   ============================================ */
async function submitToEndpoint(formElement, statusElement, buttonElement) {
  if (!formElement.checkValidity()) {
    statusElement.textContent = "Please complete all required fields.";
    statusElement.classList.add("is-error");
    formElement.reportValidity();
    return;
  }

  const endpoint = formElement.action;
  const isPlaceholder = endpoint.includes("YOUR_FORM_ID");
  statusElement.classList.remove("is-error");
  statusElement.textContent = isPlaceholder
    ? "Replace YOUR_FORM_ID with your Formspree endpoint before publishing."
    : "Sending...";
  buttonElement?.classList.add("is-loading");
  buttonElement?.setAttribute("disabled", "true");

  try {
    if (isPlaceholder) {
      await new Promise((resolve) => window.setTimeout(resolve, 700));
    } else {
      const response = await fetch(endpoint, {
        method: "POST",
        body: new FormData(formElement),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Form endpoint rejected the request.");
    }

    statusElement.textContent = isPlaceholder
      ? "Demo success. Add your endpoint to enable real submissions."
      : "Success. Your request has been sent.";
    formElement.reset();
  } catch (error) {
    statusElement.textContent = "Something went wrong. Please try again or email Adrian directly.";
    statusElement.classList.add("is-error");
  } finally {
    buttonElement?.classList.remove("is-loading");
    buttonElement?.removeAttribute("disabled");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  submitToEndpoint(form, formStatus, submitButton);
});

guideForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitToEndpoint(guideForm, guideStatus, guideForm.querySelector("button"));
});

/* ============================================
   LEAD MODAL
   ============================================ */
function openLeadModal() {
  if (sessionStorage.getItem("avGuideModalShown") === "true") return;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  sessionStorage.setItem("avGuideModalShown", "true");
  modal.querySelector("input")?.focus();
}

function closeLeadModal() {
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove("modal-open");
}

window.setTimeout(openLeadModal, 30000);

document.addEventListener("mouseleave", (event) => {
  if (event.clientY <= 0) openLeadModal();
});

modal.querySelectorAll("[data-modal-close]").forEach((item) => {
  item.addEventListener("click", closeLeadModal);
});

/* ============================================
   CUSTOM CURSOR — только на десктопе
   ============================================ */
if (window.matchMedia("(pointer: fine)").matches) {
  document.body.classList.add("cursor-ready");
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
  });

  const renderCursor = () => {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(renderCursor);
  };
  renderCursor();

  document.querySelectorAll("a, button, input, select, textarea, .glass-card, .price-card").forEach((item) => {
    item.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
    item.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
  });
}

/* ============================================
   PARALLAX HERO — лёгкий эффект при скролле
   ============================================ */
const heroMedia = document.querySelector(".hero-media");
if (heroMedia) {
  window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;
    if (scrollY < window.innerHeight) {
      const parallax = scrollY * 0.3;
      heroMedia.style.transform = `translateY(${parallax}px)`;
    }
  }, { passive: true });
}

/* ============================================
   SMOOTH SCROLL FOR ANCHOR LINKS
   ============================================ */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (event) => {
    const targetId = anchor.getAttribute("href");
    if (targetId === "#") return;
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      event.preventDefault();
      targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});
