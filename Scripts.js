"use strict";

const PROJECTS = [
  {
    "id": "the-last-song",
    "title": "The Last Song",
    "engine": "Unity",
    "engineKey": "unity",
    "year": "2026",
    "accent": "#ff789b",
    "url": "https://diegoa-26.itch.io/the-last-song",
    "image": "assets/projects/the-last-song.png"
  },
  {
    "id": "midnight",
    "title": "Midnight",
    "engine": "Unity",
    "engineKey": "unity",
    "year": "2026",
    "accent": "#9c84ff",
    "url": "https://diegoa-26.itch.io/midnight",
    "image": "assets/projects/midnight.png"
  },
  {
    "id": "microbeops",
    "title": "MicrobeOps",
    "engine": "Unity",
    "engineKey": "unity",
    "year": "2026",
    "accent": "#6ce8a4",
    "url": "https://diegoa-26.itch.io/microbeops",
    "image": "assets/projects/microbeops.png"
  },
  {
    "id": "tooncity",
    "title": "ToonCity",
    "engine": "Unity",
    "engineKey": "unity",
    "year": "2026",
    "accent": "#ffd06a",
    "url": "https://diegoa-26.itch.io/tooncity",
    "image": "assets/projects/tooncity.png"
  },
  {
    "id": "gd-game",
    "title": "GD Game",
    "engine": "Unity",
    "engineKey": "unity",
    "year": "2025",
    "accent": "#6edcff",
    "url": "https://diegoa-26.itch.io/gd-game",
    "image": "assets/projects/gd-game.png"
  },
  {
    "id": "spectral-scape",
    "title": "Spectral Scape",
    "engine": "Construct",
    "engineKey": "construct",
    "year": "",
    "accent": "#ff95ef",
    "url": "https://diegoa-26.itch.io/spectral-scape",
    "image": "assets/projects/spectral-scape.png"
  },
  {
    "id": "target-shooting-simulator",
    "title": "Target Shooting Simulator",
    "accent": "#ffbb69",
    "image": "assets/projects/target-shooting-simulator.png",
    "url": "https://diegoa-26.itch.io/bow-simulator-with-arduino"
  },
  {
    "id": "overwrite",
    "title": "OverWrite",
    "engine": "Roblox",
    "engineKey": "roblox",
    "year": "",
    "accent": "#76dcff",
    "image": "overwrite-roblox.png",
    "status": "En desarrollo"
  }
];

/* ============================================================
   02. HELPERS
============================================================ */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Escapa texto para inyectarlo con innerHTML sin romper el HTML. */
function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Muestra un aviso flotante. */
let toastTimer = null;
function showToast(message, type = "ok") {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.toggle("is-error", type === "error");
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3800);
}

/* ============================================================
   03. RENDER DE PROYECTOS
============================================================ */
const projectsGrid = $("#projectsGrid");

function projectCardMarkup(project) {
  return `
    <article
      class="project-card reveal"
      tabindex="0"
      role="button"
      aria-label="Ver detalles de ${esc(project.title)}"
      data-id="${esc(project.id)}"
      data-engine="${esc(project.engineKey || "")}"
      style="--accent: ${esc(project.accent)}"
    >
      <div class="project-media">
        ${project.image ? `<img src="${esc(project.image)}" alt="" loading="lazy" decoding="async" />` : ""}
        ${project.year || project.status ? `<span class="project-year">${esc(project.year || project.status)}</span>` : ""}
      </div>

      <div class="project-body">
        ${project.engine ? `<div class="project-tags">
          <span>${esc(project.engine)}</span>
        </div>` : ""}
        <h3>${esc(project.title)}</h3>
        <div class="project-foot">
          <span class="project-role">${project.status ? "Ver avance" : "Ver proyecto"}</span>
          <span class="project-plus" aria-hidden="true">+</span>
        </div>
      </div>
    </article>
  `;
}

function renderProjects() {
  if (!projectsGrid) return;
  projectsGrid.innerHTML = PROJECTS.map(projectCardMarkup).join("");
}

/* ============================================================
   04. FILTROS
============================================================ */
function initFilters() {
  const filterButtons = $$(".filter");
  if (!filterButtons.length || !projectsGrid) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      let visibleCount = 0;
      $$(".project-card", projectsGrid).forEach((card) => {
        const show = filter === "all" || card.dataset.engine === filter;
        card.classList.toggle("is-hidden", !show);
        if (show) visibleCount += 1;
      });

      const empty = $("#projectsEmpty");
      empty.hidden = visibleCount > 0;
      empty.textContent = empty.hidden ? "" : "Todavía no hay proyectos de " + button.textContent + " en el portafolio.";
    });
  });
}

/* ============================================================
   05. MODAL DE PROYECTO
============================================================ */
const modal = $("#gameModal");
const modalBody = $(".modal-body", modal || document);
let lastFocusedElement = null;

function fillModal(project) {
  const modalImage = $("#modalImage");
  const demo = $("#modalDemo");
  const modalMedia = $(".modal-media", modal);
  modalMedia.hidden = false;
  demo.hidden = false;
  modalImage.hidden = true;
  demo.onerror = () => {
    demo.hidden = true;
    modalImage.hidden = !project.image;
    modalMedia.hidden = !project.image;
  };
  demo.poster = project.image || "";
  demo.setAttribute("aria-label", `Demostración de ${project.title}`);
  demo.src = `assets/projects/${project.id}-demo.mp4`;
  if (project.image) {
    modalImage.src = project.image;
    modalImage.alt = project.status ? "Escenario de OverWrite en Roblox Studio" : `Imagen de ${project.title}`;
  } else {
    modalImage.removeAttribute("src");
    modalImage.alt = "";
  }

  $("#modalTitle").textContent = project.title;
  const kicker = $("#modalKicker");
  kicker.textContent = [project.engine, project.year, project.status].filter(Boolean).join(" · ");
  kicker.hidden = !kicker.textContent;
  const description = $("#modalDesc");
  description.hidden = !project.status;
  description.textContent = project.status ? "Vista del escenario de OverWrite en Roblox Studio." : "";

  const link = $("#modalPlay");
  link.hidden = !project.url;
  if (project.url) link.href = project.url;
  else link.removeAttribute("href");

  modalBody.scrollTop = 0;
}

function openModal(id) {
  const project = PROJECTS.find((item) => item.id === id);
  if (!project || !modal) return;

  lastFocusedElement = document.activeElement;
  fillModal(project);

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  if (!prefersReducedMotion) {
    $("#modalDemo").play().catch(() => {
      // Los controles permiten reproducir el clip si el navegador bloquea el inicio automático.
    });
  }

  const closeButton = $(".modal-close", modal);
  if (closeButton) {
    window.setTimeout(() => closeButton.focus(), 60);
  }
}

function closeModal() {
  if (!modal || !modal.classList.contains("is-open")) return;
  const demo = $("#modalDemo");
  demo.pause();
  demo.onerror = null;
  demo.removeAttribute("src");
  demo.load();

  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");

  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

function initModal() {
  if (!modal || !projectsGrid) return;

  // Abrir con clic o teclado (Enter / Espacio)
  projectsGrid.addEventListener("click", (event) => {
    const card = event.target.closest(".project-card");
    if (card) openModal(card.dataset.id);
  });

  projectsGrid.addEventListener("keydown", (event) => {
    const card = event.target.closest(".project-card");
    if (!card) return;
    if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
      event.preventDefault();
      openModal(card.dataset.id);
    }
  });

  // Cerrar con backdrop, botón y Escape
  $$("[data-close]", modal).forEach((element) => {
    element.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
    if (event.key === "Tab") trapFocus(event);
  });
}

/** Mantiene el foco dentro del modal mientras está abierto. */
function trapFocus(event) {
  if (!modal || !modal.classList.contains("is-open")) return;

  const focusable = $$(
    'a[href], button:not([disabled]), video[controls], input, textarea, select, [tabindex]:not([tabindex="-1"])',
    modal
  ).filter((element) => element.offsetParent !== null);

  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* ============================================================
   06. REVEAL ON SCROLL
============================================================ */
function initReveal() {
  const elements = $$(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
  );

  elements.forEach((element) => observer.observe(element));
}

/* ============================================================
   07. SKILLS: BARRAS + CONTADOR
============================================================ */
function animateNumber(element, target, duration = 1200) {
  if (prefersReducedMotion) {
    element.textContent = target;
    return;
  }

  const start = performance.now();
  const from = 0;

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(from + (target - from) * eased);
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}


function initCounters() {
  const counters = $$("[data-count]");
  if (!counters.length) return;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    counters.forEach((element) => {
      element.textContent = element.dataset.count;
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateNumber(entry.target, Number(entry.target.dataset.count) || 0, 1000);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach((element) => observer.observe(element));
}

/* ============================================================
   09. HEADER, PROGRESO, NAV ACTIVA Y VOLVER ARRIBA
============================================================ */
function initScrollUI() {
  const header = $("#siteHeader");
  const progress = $("#scrollProgress");
  const toTop = $("#toTop");

  let ticking = false;

  const update = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    if (header) header.classList.toggle("is-scrolled", scrollTop > 24);
    if (toTop) toTop.classList.toggle("is-visible", scrollTop > 700);
    if (progress) {
      const ratio = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
      progress.style.width = `${(ratio * 100).toFixed(2)}%`;
    }

    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true }
  );

  update();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  // Nav activa según sección visible
  const sections = $$("main section[id]");
  const navLinks = $$(".nav-link");

  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === `#${id}`
            );
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach((section) => spy.observe(section));
  }
}

/* ============================================================
   10. MENÚ MÓVIL
============================================================ */
function initNav() {
  const toggle = $("#navToggle");
  const nav = $("#nav");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };

  toggle.addEventListener("click", () => {
    setOpen(!nav.classList.contains("is-open"));
  });

  $$("a", nav).forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("click", (event) => {
    if (!nav.classList.contains("is-open")) return;
    if (nav.contains(event.target) || toggle.contains(event.target)) return;
    setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) setOpen(false);
  });
}

/* ============================================================
   11. FORMULARIO DE CONTACTO

============================================================ */
function initForm() {
  const form = $("#contactForm");
  if (!form) return;

  const nameField = $("#cfName");
  const emailField = $("#cfEmail");
  const messageField = $("#cfMessage");
  const status = $("#formStatus");

  const setError = (field, invalid) => {
    field.closest(".field").classList.toggle("is-invalid", invalid);
    field.setAttribute("aria-invalid", String(invalid));
  };

  const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

  [nameField, emailField, messageField].forEach((field) => {
    if (!field) return;
    field.addEventListener("input", () => {
      setError(field, false);
      if (status) status.textContent = "";
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameValid = nameField.value.trim().length >= 2;
    const emailValid = isEmail(emailField.value);
    const messageValid = messageField.value.trim().length >= 20;

    setError(nameField, !nameValid);
    setError(emailField, !emailValid);
    setError(messageField, !messageValid);

    if (!nameValid || !emailValid || !messageValid) {
      if (status) {
        status.textContent = "Revisa los campos marcados.";
        status.style.color = "var(--magenta)";
      }
      showToast("Revisa los campos marcados.", "error");
      const firstInvalid = form.querySelector(".field.is-invalid input, .field.is-invalid textarea");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const subject = encodeURIComponent("Contacto desde el portafolio de Deko");
    const body = encodeURIComponent(
      `Nombre: ${nameField.value.trim()}\r\nCorreo: ${emailField.value.trim()}\r\n\r\n${messageField.value.trim()}`
    );
    const recipient = $(".contact-mail").getAttribute("href");
    status.textContent = "Envía el borrador desde tu aplicación de correo.";
    status.style.removeProperty("color");
    window.location.href = `${recipient}?subject=${subject}&body=${body}`;
  });
}

/* ============================================================
   12. FOCO / LUZ DEL HERO
============================================================ */
function initHeroSpotlight() {
  const hero = $("#hero");
  if (!hero || prefersReducedMotion) return;

  hero.addEventListener(
    "pointermove",
    (event) => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty("--mx", `${x.toFixed(1)}%`);
      hero.style.setProperty("--my", `${y.toFixed(1)}%`);
    },
    { passive: true }
  );
}

/* ============================================================
   13. INIT
============================================================ */
function init() {
  renderProjects();
  initReveal();
  initFilters();
  initModal();
  initCounters();
  initScrollUI();
  initNav();
  initForm();
  initHeroSpotlight();

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
