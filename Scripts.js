"use strict";

const PROJECTS = [
  {
    "id": "the-last-song",
    "title": "The Last Song",
    "engine": "Unity",
    "engineKey": "unity",
    "year": "2026",
    "accent": "#f2c230",
    "url": "https://diegoa-26.itch.io/the-last-song",
    "image": "assets/projects/the-last-song.png"
  },
  {
    "id": "midnight",
    "title": "Midnight",
    "engine": "Unity",
    "engineKey": "unity",
    "year": "2026",
    "accent": "#a9abcc",
    "url": "https://diegoa-26.itch.io/midnight",
    "image": "assets/projects/midnight.png"
  },
  {
    "id": "microbeops",
    "title": "MicrobeOps",
    "engine": "Unity",
    "engineKey": "unity",
    "year": "2026",
    "accent": "#f2921d",
    "url": "https://diegoa-26.itch.io/microbeops",
    "image": "assets/projects/microbeops.png"
  },
  {
    "id": "tooncity",
    "title": "ToonCity",
    "engine": "Unity",
    "engineKey": "unity",
    "year": "2026",
    "accent": "#f2c230",
    "url": "https://diegoa-26.itch.io/tooncity",
    "image": "assets/projects/tooncity.png"
  },
  {
    "id": "gd-game",
    "title": "GD Game",
    "engine": "Unity",
    "engineKey": "unity",
    "year": "2025",
    "accent": "#a9abcc",
    "url": "https://diegoa-26.itch.io/gd-game",
    "image": "assets/projects/gd-game.png"
  },
  {
    "id": "spectral-scape",
    "title": "Spectral Scape",
    "engine": "Construct",
    "engineKey": "construct",
    "year": "",
    "accent": "#f78357",
    "url": "https://diegoa-26.itch.io/spectral-scape",
    "image": "assets/projects/spectral-scape.png"
  },
  {
    "id": "target-shooting-simulator",
    "title": "Target Shooting Simulator",
    "accent": "#f2921d",
    "image": "assets/projects/target-shooting-simulator.png",
    "url": "https://diegoa-26.itch.io/bow-simulator-with-arduino"
  },
  {
    "id": "overwrite",
    "title": "OverWrite",
    "engine": "Roblox",
    "engineKey": "roblox",
    "year": "",
    "accent": "#f78357",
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

function demoSource(project) {
  return `assets/projects/${project.id}-demo.mp4`;
}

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
  demo.src = demoSource(project);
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
        status.style.color = "var(--ember)";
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

function initCodeField() {
  const canvas = $("#codeField");
  const toggle = $("#codeToggle");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const snippets = [
    "void Update()", "Vector3.up", "await nextFrame()", "if (isPlaying)",
    "scene.Load()", "onInput()", "return toPlay;", "state = READY",
    "Time.deltaTime", "spawn(player)", "lerp(a, b, t)", "local player",
    "input:jump()", "ui.show()", "const world = {}", "camera.follow()"
  ];
  let width, height, fragments;
  let frame = 0;
  let lastTime = 0;
  let elapsed = 0;
  let playing = !prefersReducedMotion;
  let pointer = null;
  let ripple = null;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const columns = width < 650 ? 3 : 6;
    fragments = Array.from({ length: columns * 5 }, (_, index) => ({
      x: ((index % columns + 0.13) / columns) * width,
      y: (Math.floor(index / columns) / 5) * height + Math.random() * height / 6,
      speed: 8 + Math.random() * 14,
      text: snippets[index % snippets.length],
      hue: [43, 25, 239][index % 3]
    }));
    if (!playing) draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.font = `${width < 650 ? 10 : 12}px "JetBrains Mono", monospace`;
    for (const fragment of fragments) {
      const y = ((fragment.y + elapsed * fragment.speed) % (height + 40)) - 20;
      const x = fragment.x + Math.sin(y * 0.018 + elapsed * 0.4) * 15;
      const dx = pointer ? x - pointer.x : 0;
      const dy = pointer ? y - pointer.y : 0;
      const distance = Math.hypot(dx, dy);
      const near = pointer ? Math.max(0, 1 - distance / 155) : 0;
      ctx.fillStyle = `hsla(${fragment.hue}, 84%, 73%, ${0.19 + near * 0.38})`;
      ctx.fillText(fragment.text, x + dx * near * 0.45, y + dy * near * 0.45);
    }
    if (ripple && elapsed - ripple.start < 0.8) {
      const progress = (elapsed - ripple.start) / 0.8;
      ctx.strokeStyle = `rgba(242, 194, 48, ${0.65 * (1 - progress)})`;
      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, 12 + progress * 135, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }

  function animate(time) {
    if (lastTime) elapsed += Math.min(time - lastTime, 40) / 1000;
    lastTime = time;
    draw();
    frame = requestAnimationFrame(animate);
  }

  function sync() {
    cancelAnimationFrame(frame);
    lastTime = 0;
    toggle.setAttribute("aria-pressed", String(playing));
    if (playing && !document.hidden) frame = requestAnimationFrame(animate);
    else {
      pointer = null;
      ripple = null;
      draw();
    }
  }

  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    playing = !playing;
    sync();
  });
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", (event) => {
    if (playing) pointer = { x: event.clientX, y: event.clientY };
  }, { passive: true });
  window.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget) pointer = null;
  }, { passive: true });
  window.addEventListener("pointerdown", (event) => {
    if (!playing || event.target.closest("a, button, input, textarea, select, [role=button], .modal, .portfolio-assistant")) return;
    ripple = { x: event.clientX, y: event.clientY, start: elapsed };
  }, { passive: true });
  document.addEventListener("visibilitychange", sync);
  resize();
  sync();
}

function initProjectBackdrop() {
  const section = $("#projects");
  const backdrop = $(".project-backdrop", section);
  if (getComputedStyle(backdrop).position !== "absolute") return;
  backdrop.hidden = false;
  const video = $("#projectBackdropVideo");
  const poster = $("#projectBackdropPoster");
  const controls = $("#projectReel");
  const title = $("#reelDetails");
  const playback = $("#reelPlayback");
  let index = 0;
  let visible = !("IntersectionObserver" in window);
  let active = !prefersReducedMotion;

  function sync() {
    playback.textContent = active ? "Pausar fondo" : "Reproducir fondo";
    if (!active || !visible || document.hidden || document.body.classList.contains("modal-open")) {
      video.pause();
      return;
    }
    const source = demoSource(PROJECTS[index]);
    if (video.getAttribute("src") !== source) video.src = source;
    video.play().catch(() => {
      // Changing clips or leaving the section can interrupt a pending play().
      if (video.error) video.classList.remove("is-playing");
    });
  }

  function select(offset) {
    index = (index + offset + PROJECTS.length) % PROJECTS.length;
    const project = PROJECTS[index];
    video.pause();
    video.classList.remove("is-playing");
    poster.src = project.image;
    title.textContent = project.title;
    section.style.setProperty("--reel-accent", project.accent);
    sync();
  }

  $("#reelPrev").addEventListener("click", () => select(-1));
  $("#reelNext").addEventListener("click", () => select(1));
  title.addEventListener("click", () => openModal(PROJECTS[index].id));
  playback.addEventListener("click", () => {
    active = !active;
    sync();
  });
  video.addEventListener("playing", () => video.classList.add("is-playing"));
  video.addEventListener("ended", () => select(1));
  video.addEventListener("error", () => video.classList.remove("is-playing"));
  document.addEventListener("visibilitychange", sync);
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(section);
  }
  select(0);
  controls.hidden = false;
}

function initOverwriteDevlog() {
  const devlog = $("#overwriteDevlog");
  const video = $("video", devlog);
  const caption = $(".devlog-caption", devlog);
  const scenes = $(".devlog-scenes", devlog);
  const buttons = $$("button", scenes);

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const { clip, title, caption: description } = button.dataset;
      for (const scene of buttons) scene.setAttribute("aria-pressed", String(scene === button));
      $("strong", caption).textContent = title;
      $("p", caption).textContent = description;
      video.setAttribute("aria-label", `OverWrite: ${title}`);
      video.removeAttribute("poster");
      video.src = `assets/overwrite/${clip}.mp4`;
      video.play().catch(() => {});
    });
  }
  scenes.hidden = false;
}

function initSocialOrbit() {
  const orbit = $("#socialOrbit");
  const preview = $("#socialPreview");
  const toggle = $(".social-orbit__pause", orbit);
  const profile = $("a", preview);
  const [handle, description] = $$("span", preview);

  function showProfile(link) {
    $("strong", preview).textContent = link.textContent;
    handle.textContent = link.dataset.handle;
    description.textContent = link.dataset.profileType;
    profile.href = link.href;
    profile.setAttribute("aria-label", `Abrir perfil de ${link.textContent}: ${link.dataset.handle}`);
  }

  for (const link of $$(".social-orbit__stage a", orbit)) {
    link.addEventListener("pointerenter", () => showProfile(link));
    link.addEventListener("focus", () => showProfile(link));
    link.addEventListener("click", (event) => {
      if (event.pointerType !== "touch" || orbit.dataset.touchProfile === link.href) return;
      event.preventDefault();
      showProfile(link);
      orbit.dataset.touchProfile = link.href;
    });
  }

  function setPaused(paused) {
    orbit.classList.toggle("is-paused", paused);
    toggle.textContent = paused ? "Animar órbita" : "Pausar órbita";
  }

  setPaused(prefersReducedMotion);
  toggle.addEventListener("click", () => {
    setPaused(!orbit.classList.contains("is-paused"));
  });
  preview.hidden = false;
  toggle.hidden = false;
}

function initAssistant() {
  const assistant = $("#portfolioAssistant");
  const toggle = $("#assistantToggle");
  const panel = $("#assistantPanel");
  const close = $("#assistantClose");
  const pose = $("#assistantPose");
  const message = $("#assistantMessage");
  const search = $("#assistantSearch");
  const projectSelect = $("#assistantProject");
  let grab = null;
  let flight = 0;
  let suppressClick = false;
  for (const { id, title } of PROJECTS) {
    projectSelect.add(new Option(title, id));
  }

  function alignPanel() {
    const { left } = toggle.getBoundingClientRect();
    const margin = 12;
    const rightLimit = document.documentElement.clientWidth - panel.offsetWidth - margin;
    panel.style.left = `${Math.min(Math.max(left, margin), Math.max(margin, rightLimit)) - left}px`;
  }

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    assistant.classList.toggle("is-open", open);
    if (open) {
      assistant.classList.remove("is-falling");
      alignPanel();
      pose.src = "assets/assistant/reading.png";
      close.focus();
    } else {
      pose.src = "assets/assistant/idle.png";
      toggle.focus();
    }
  }

  toggle.addEventListener("click", (event) => {
    if (flight || (event.detail && suppressClick)) return;
    setOpen(panel.hidden);
  });
  toggle.addEventListener("dragstart", (event) => event.preventDefault());

  function positionDeko(x, y, angle = 0) {
    assistant.style.transform = `translate(${x}px, ${y}px)`;
    toggle.style.rotate = `${angle}deg`;
  }

  toggle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !event.isPrimary || !panel.hidden || flight) return;
    suppressClick = false;
    grab = {
      id: event.pointerId, startX: event.clientX, startY: event.clientY,
      x: 0, y: 0, vx: 0, vy: 0, time: event.timeStamp, moving: false
    };
    toggle.setPointerCapture(event.pointerId);
  });

  toggle.addEventListener("pointermove", (event) => {
    if (grab?.id !== event.pointerId) return;
    const dx = event.clientX - grab.startX;
    const dy = event.clientY - grab.startY;
    if (!grab.moving) {
      if (Math.hypot(dx, dy) < 7) return;
      grab.moving = true;
      suppressClick = true;
      assistant.classList.add("is-carried");
      assistant.classList.remove("is-falling");
      toggle.blur();
      pose.src = "assets/assistant/idle.png";
      const rect = assistant.getBoundingClientRect();
      grab.minX = -rect.left;
      grab.maxX = document.documentElement.clientWidth - rect.right;
      grab.minY = -rect.top;
    }
    const x = Math.min(grab.maxX, Math.max(grab.minX, dx));
    const y = Math.min(0, Math.max(grab.minY, dy));
    const elapsed = Math.max(12, event.timeStamp - grab.time);
    grab.vx = (x - grab.x) / elapsed;
    grab.vy = (y - grab.y) / elapsed;
    Object.assign(grab, { x, y, time: event.timeStamp });
    positionDeko(x, y, Math.max(-14, Math.min(14, grab.vx * 8)));
  });

  function releaseDeko(event) {
    if (grab?.id !== event.pointerId) return;
    const state = grab;
    grab = null;
    if (!state.moving) return;

    const patrol = assistant.getAnimations().find((animation) => animation.animationName === "mini-deko-patrol");
    const duration = patrol?.effect?.getTiming().duration;
    const previousX = parseFloat(getComputedStyle(assistant).translate) || 0;
    function land() {
      flight = 0;
      if (duration > 0) {
        const travel = Math.max(1, window.innerWidth - assistant.offsetWidth - 72);
        const progress = Math.min(1, Math.max(0, (previousX + state.x) / travel));
        patrol.currentTime = duration * (state.vx < 0 ? 2 - progress : progress);
      }
      assistant.style.removeProperty("transform");
      toggle.style.removeProperty("rotate");
      assistant.classList.remove("is-carried");
    }
    if (prefersReducedMotion) {
      land();
      return;
    }
    const recent = event.type === "pointerup" && event.timeStamp - state.time < 115;
    state.vx = recent ? Math.max(-1.4, Math.min(1.4, state.vx)) : 0;
    state.vy = recent ? Math.max(-1.1, Math.min(1.5, state.vy)) : 0;
    let lastTime = performance.now();
    let bounced = false;

    function fall(now) {
      const dt = Math.min(30, now - lastTime);
      lastTime = now;
      state.x = Math.min(state.maxX, Math.max(state.minX, state.x + state.vx * dt));
      state.vx *= Math.pow(0.997, dt);
      state.vy += 0.004 * dt;
      state.y = Math.max(state.minY, state.y + state.vy * dt);
      if (state.y >= 0) {
        state.y = 0;
        if (bounced || state.vy < 0.45) {
          land();
          return;
        }
        bounced = true;
        state.vy *= -0.34;
      }
      positionDeko(state.x, state.y, Math.max(-28, Math.min(28, state.vx * 18 + state.vy * 7)));
      flight = requestAnimationFrame(fall);
    }
    flight = requestAnimationFrame(fall);
  }

  toggle.addEventListener("pointerup", releaseDeko);
  toggle.addEventListener("pointercancel", releaseDeko);
  toggle.addEventListener("lostpointercapture", releaseDeko);
  close.addEventListener("click", () => setOpen(false));
  assistant.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
  });
  $$(".assistant-actions button", assistant).forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.assistant;
      if (action === "demos") {
        search.hidden = false;
        message.textContent = "Elige un juego y te muestro su demo.";
        projectSelect.focus();
        return;
      }
      setOpen(false);
      const section = document.getElementById(action);
      const heading = $("h2", section);
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      section.scrollIntoView();
    });
  });
  search.addEventListener("submit", (event) => {
    event.preventDefault();
    setOpen(false);
    openModal(projectSelect.value);
  });
  window.addEventListener("resize", () => {
    if (!panel.hidden) alignPanel();
  }, { passive: true });
  if (!prefersReducedMotion) {
    let previousY = window.scrollY;
    let previousTime = performance.now();
    let lastFall = -Infinity;
    window.addEventListener("scroll", () => {
      const now = performance.now();
      const y = window.scrollY;
      const distance = Math.abs(y - previousY);
      const speed = distance / Math.max(16, now - previousTime);
      previousY = y;
      previousTime = now;
      if (grab || flight || !panel.hidden || document.body.classList.contains("modal-open") || now - lastFall < 1200) return;
      if (distance < 35 || (speed < 1.8 && distance < 260)) return;
      lastFall = now;
      pose.src = "assets/assistant/reading.png";
      assistant.classList.add("is-falling");
    }, { passive: true });
    toggle.addEventListener("animationend", (event) => {
      if (event.animationName !== "mini-deko-fall") return;
      assistant.classList.remove("is-falling");
      if (panel.hidden) pose.src = "assets/assistant/idle.png";
    });
  }
  assistant.hidden = false;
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
  initCodeField();
  initProjectBackdrop();
  initOverwriteDevlog();
  initSocialOrbit();
  initAssistant();

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
