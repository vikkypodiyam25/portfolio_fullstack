document.body.classList.add("js-ready");

const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelectorAll(".nav-links a");
const themeToggle = document.querySelector(".theme-toggle");
const themeToggleLabel = document.querySelector(".theme-toggle-label");
const themeToggleState = document.querySelector(".theme-toggle-state");
const sections = document.querySelectorAll("main section[id]");
const revealItems = document.querySelectorAll(".reveal");
const year = document.getElementById("year");
const rotatingText = document.querySelector(".rotating-text");
const progressBar = document.querySelector(".scroll-progress");
const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = Array.from(document.querySelectorAll(".project-card"));
const filterTitle = document.getElementById("filter-title");
const filterDescription = document.getElementById("filter-description");
const projectSearch = document.getElementById("project-search");
const contactForm = document.getElementById("contact-form");
let activeProjectFilter = "all";
const statNumbers = document.querySelectorAll(".stat-number");
const tiltCards = document.querySelectorAll(".tilt-card");
const pointerGlow = document.querySelector(".pointer-glow");
const stackTabs = document.querySelectorAll(".stack-tab");
const stackEyebrow = document.getElementById("stack-eyebrow");
const stackTitle = document.getElementById("stack-title");
const stackDescription = document.getElementById("stack-description");
const stackStrength = document.getElementById("stack-strength");
const stackTools = document.getElementById("stack-tools");
const stackOutcomes = document.getElementById("stack-outcomes");
const stackBadges = document.getElementById("stack-badges");
const stackSnippet = document.getElementById("stack-snippet");
const stackLevelBar = document.getElementById("stack-level-bar");
const inspectButtons = document.querySelectorAll(".inspect-button");
const projectModalShell = document.getElementById("project-modal-shell");
const modalCloseButtons = document.querySelectorAll("[data-close-modal]");
const modalKicker = document.getElementById("modal-kicker");
const modalTitle = document.getElementById("modal-title");
const modalSummary = document.getElementById("modal-summary");
const modalTags = document.getElementById("modal-tags");
const modalChallenge = document.getElementById("modal-challenge");
const modalBuild = document.getElementById("modal-build");
const modalOutcome = document.getElementById("modal-outcome");
const modalHighlights = document.getElementById("modal-highlights");
const commandTriggers = document.querySelectorAll(".command-trigger");
const commandPalette = document.getElementById("command-palette");
const commandCloseButtons = document.querySelectorAll("[data-close-command]");
const commandItems = document.querySelectorAll(".command-item");
const adminPanel = document.getElementById("admin-panel");
const adminTrigger = document.querySelector(".admin-trigger");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const THEME_STORAGE_KEY = "vikky-portfolio-theme";

const stackProfiles = {
  html: {
    eyebrow: "HTML Practice",
    title: "Clean page structure for responsive websites",
    description: "I use HTML to create clear sections, readable content structures, and organized portfolio or website layouts.",
    strength: "92%",
    tools: [
      "Hero, about, project, and contact sections with clean structure",
      "Readable layout flow for portfolio and practice websites",
      "Semantic blocks that help pages stay organized"
    ],
    outcomes: [
      "Responsive websites that feel clear and user-friendly",
      "Better content structure for web development projects",
      "Stronger foundation for frontend builds"
    ],
    badges: ["HTML", "Sections", "Responsive Structure"],
    snippet: `<section class="hero">
  <header class="intro">
    <h1>Build a clean website layout</h1>
    <p>Good structure makes content easier to use.</p>
  </header>
</section>`
  },
  css: {
    eyebrow: "CSS Practice",
    title: "Responsive styling that improves presentation",
    description: "I use CSS to make layouts attractive, readable, and mobile-friendly.",
    strength: "88%",
    tools: [
      "Responsive spacing and layout styling for different screens",
      "Cards, buttons, typography, and section level design treatment",
      "Balanced color, alignment, and structure for a polished visual design"
    ],
    outcomes: [
      "User-friendly pages with improved visual appeal",
      "Responsive designs that work across mobile and desktop",
      "Web pages that feel cleaner and more polished"
    ],
    badges: ["CSS", "Responsive Design", "UI Styling"],
    snippet: `:root {
  --accent: #7af0d2;
  --surface: rgba(13, 24, 45, 0.82);
}

.card {
  border-radius: 24px;
  background: var(--surface);
}`
  },
  javascript: {
    eyebrow: "JavaScript Practice",
    title: "Interactive behavior and API based learning",
    description: "I have hands-on experience with DOM interactions, project logic, and API integration using JavaScript.",
    strength: "84%",
    tools: [
      "DOM events and interactive features for dynamic pages",
      "API usage in small learning based web projects",
      "Simple logic that improves page behavior"
    ],
    outcomes: [
      "Interactive project pages with better user experience",
      "Stronger coding confidence through practical web builds",
      "Better understanding of browser-based programming"
    ],
    badges: ["JavaScript", "DOM", "API Practice"],
    snippet: `fetch("/api/data")
  .then((response) => response.json())
  .then((data) => {
    renderProjects(data);
});`
  },
  react: {
    eyebrow: "React.js Learning",
    title: "Building interactive interfaces with React",
    description: "I am currently learning React.js after completing frontend fundamentals in HTML, CSS, and JavaScript.",
    strength: "Learning",
    tools: [
      "React components and reusable interface patterns",
      "Applying JavaScript fundamentals to component-based UIs",
      "Continuing to build frontend skills through practice"
    ],
    outcomes: [
      "A stronger foundation for modern frontend applications",
      "Reusable UI components and clear page structure",
      "Continued growth across the full stack"
    ],
    badges: ["React.js", "Frontend", "Currently Learning"],
    snippet: `function ProjectCard({ title, summary }) {
  return (
    <article className="project-card">
      <h2>{title}</h2>
      <p>{summary}</p>
    </article>
  );
}`
  },
  node: {
    eyebrow: "Backend Development",
    title: "Database-driven applications and backend APIs",
    description: "Hands-on backend development with Node.js, Express.js, MongoDB, Mongoose, and REST APIs.",
    strength: "72%",
    tools: [
      "Express.js APIs and CRUD operations",
      "MongoDB data persistence with Mongoose",
      "Frontend and backend integration"
    ],
    outcomes: [
      "Database-driven applications with persistent data",
      "Authentication and email OTP verification flows",
      "API integration between frontend and backend"
    ],
    badges: ["Node.js", "Express.js", "MongoDB", "REST API"],
    snippet: `app.get("/api/complaints", async (req, res) => {
  const complaints = await Complaint.find();
  res.json(complaints);
});`
  }
};

const projectDetails = {
  "PX-01": {
    kicker: "Full-Stack Project",
    title: "CampusCare - Complaint Management System",
    summary: "A campus complaint management system that helps students report issues and track each complaint from submission through resolution.",
    challenge: "Students need a straightforward way to report campus issues and follow the status of each complaint.",
    build: "Built student registration, login, a complaint dashboard, issue submission, status tracking, and email OTP verification for password resets.",
    outcome: "A full-stack workflow for submitting and tracking campus complaints.",
    tags: ["Node.js", "Express.js", "MongoDB", "Mongoose", "REST API"],
    highlights: [
      "Student registration, login, and complaint dashboard",
      "Complaint category, location, and issue description fields",
      "Pending, in-progress, and resolved status tracking",
      "Email OTP verification for password reset and account security"
    ]
  },
  "PX-02": {
    kicker: "Community Website",
    title: "Empowering Dantewada Digitally",
    summary: "A community-focused website showcasing local digital initiatives through a responsive and accessible interface.",
    challenge: "Present local digital initiatives in a clear, accessible format that works across screen sizes.",
    build: "Created the website with HTML and CSS, using semantic markup and responsive layouts.",
    outcome: "A user-friendly community website designed for different screen sizes.",
    tags: ["HTML", "CSS", "Responsive Design", "Accessibility"],
    highlights: [
      "Community-focused local digital initiatives",
      "Responsive layouts for different screen sizes",
      "Semantic HTML and modern CSS practices"
    ]
  },
};

let lastOverlayTrigger = null;

function readThemePreference() {
  try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : null;
  } catch {
    return null;
  }
}

function persistThemePreference(theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage issues and keep the theme working for the current page load.
  }
}

function getInitialTheme() {
  const savedTheme = readThemePreference();

  if (savedTheme) {
    return savedTheme;
  }

  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function applyTheme(theme) {
  const isLightTheme = theme === "light";

  document.body.classList.toggle("light-theme", isLightTheme);

  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(isLightTheme));
    themeToggle.setAttribute(
      "aria-label",
      isLightTheme ? "Switch to dark mode" : "Switch to light mode"
    );
    themeToggle.title = isLightTheme ? "Switch to dark mode" : "Switch to light mode";
  }

  if (themeToggleLabel) {
    themeToggleLabel.textContent = "Theme";
  }

  if (themeToggleState) {
    themeToggleState.textContent = isLightTheme ? "Light" : "Dark";
  }
}

applyTheme(getInitialTheme());

if (year) {
  year.textContent = new Date().getFullYear();
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("light-theme") ? "dark" : "light";
    applyTheme(nextTheme);
    persistThemePreference(nextTheme);
  });
}

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  const submit = contactForm.querySelector('[type="submit"]');
  const status = document.getElementById("contact-form-status");
  const formData = new FormData(contactForm);
  submit.disabled = true;
  submit.textContent = "Sending…";
  status.classList.remove("is-error", "is-success");
  status.textContent = "Sending your message…";
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        email: formData.get("email"),
        subject: formData.get("subject"),
        message: formData.get("message")
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Message could not be sent.");
    contactForm.reset();
    status.textContent = "Message sent to Vikky's inbox. Thanks for reaching out!";
    status.classList.add("is-success");
  } catch (error) {
    status.textContent = error.message || "Message could not be sent. Please try again.";
    status.classList.add("is-error");
  } finally {
    submit.disabled = false;
    submit.textContent = "Send Message";
  }
});

if (navToggle && header) {
  navToggle.addEventListener("click", () => {
    const isOpen = header.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      header.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

if (sections.length && navLinks.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        navLinks.forEach((link) => {
          const matches = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("is-active", matches);
        });
      });
    },
    {
      threshold: 0.4,
      rootMargin: "-12% 0px -42% 0px"
    }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

if (revealItems.length) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.18
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

if (rotatingText && rotatingText.dataset.words) {
  const words = rotatingText.dataset.words
    .split(",")
    .map((word) => word.trim())
    .filter(Boolean);

  if (words.length > 1 && !prefersReducedMotion) {
    let index = 0;

    window.setInterval(() => {
      rotatingText.style.opacity = "0";

      window.setTimeout(() => {
        index = (index + 1) % words.length;
        rotatingText.textContent = words[index];
        rotatingText.style.opacity = "1";
      }, 180);
    }, 1900);
  }
}

function updateScrollProgress() {
  if (!progressBar) {
    return;
  }

  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = `${progress}%`;
}

updateScrollProgress();
window.addEventListener("scroll", updateScrollProgress, { passive: true });

function setBodyLockState() {
  const shouldLock = Boolean(
    (projectModalShell && !projectModalShell.hidden) ||
    (commandPalette && !commandPalette.hidden) ||
    (adminPanel && !adminPanel.hidden)
  );

  document.body.classList.toggle("modal-open", shouldLock);
}

function renderList(container, items) {
  if (!container) {
    return;
  }

  container.innerHTML = "";

  items.forEach((item) => {
    const listItem = document.createElement("li");
    listItem.textContent = item;
    container.appendChild(listItem);
  });
}

function renderBadges(container, items) {
  if (!container) {
    return;
  }

  container.innerHTML = "";

  items.forEach((item) => {
    const badge = document.createElement("span");
    badge.textContent = item;
    container.appendChild(badge);
  });
}

function renderStackProfile(key) {
  const profile = stackProfiles[key];

  if (!profile) {
    return;
  }

  if (stackEyebrow) {
    stackEyebrow.textContent = profile.eyebrow;
  }

  if (stackTitle) {
    stackTitle.textContent = profile.title;
  }

  if (stackDescription) {
    stackDescription.textContent = profile.description;
  }

  if (stackStrength) {
    stackStrength.textContent = profile.strength;
  }

  if (stackLevelBar) {
    stackLevelBar.style.width = profile.strength;
  }

  if (stackSnippet) {
    stackSnippet.textContent = profile.snippet;
  }

  renderList(stackTools, profile.tools);
  renderList(stackOutcomes, profile.outcomes);
  renderBadges(stackBadges, profile.badges);

  stackTabs.forEach((tab) => {
    const isActive = tab.dataset.stack === key;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-pressed", String(isActive));
  });
}

if (stackTabs.length) {
  renderStackProfile("html");

  stackTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.stack || "html";
      renderStackProfile(key);
    });
  });
}

function updateProjectVisibility() {
  const query = projectSearch?.value.trim().toLocaleLowerCase() || "";
  const visibleCount = Array.from(document.querySelectorAll(".project-card")).reduce((count, card) => {
    const categories = (card.dataset.category || "").split(" ");
    const haystack = `${card.dataset.projectName || card.querySelector("h3")?.textContent || ""} ${card.dataset.projectTags || ""} ${card.querySelector("p")?.textContent || ""}`.toLocaleLowerCase();
    const matches = (activeProjectFilter === "all" || categories.includes(activeProjectFilter)) && haystack.includes(query);
    card.classList.toggle("is-hidden", !matches);
    if (matches) count += 1;
    return count;
  }, 0);

  const emptyState = document.querySelector(".projects-empty");
  if (emptyState) emptyState.hidden = visibleCount > 0;
}

if (filterButtons.length) {
  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.classList.contains("is-active")));
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeProjectFilter = button.dataset.filter || "all";

      filterButtons.forEach((item) => {
        item.classList.remove("is-active");
        item.setAttribute("aria-pressed", "false");
      });

      button.classList.add("is-active");
      button.setAttribute("aria-pressed", "true");

      if (filterTitle) {
        filterTitle.textContent = button.dataset.title || "Selected filter";
      }

      if (filterDescription) {
        filterDescription.textContent = button.dataset.description || "";
      }

      updateProjectVisibility();
    });
  });
}

projectSearch?.addEventListener("input", updateProjectVisibility);
document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
  if (!projectSearch) return;
  event.preventDefault();
  projectSearch.focus();
});

function openProjectModal(projectId, trigger) {
  const card = trigger?.closest(".project-card");
  const project = projectDetails[projectId] || (card ? {
    kicker: card.querySelector(".card-label")?.textContent || "Project",
    title: card.querySelector("h3")?.textContent || "Project",
    summary: card.querySelector("p")?.textContent || "",
    challenge: "See the project overview and implementation highlights.",
    build: card.dataset.category || "Portfolio project",
    outcome: card.dataset.liveUrl ? "Open the live demo from the project card." : "Project details are available in the highlights.",
    tags: Array.from(card.querySelectorAll(".tag-list span"), (tag) => tag.textContent),
    highlights: (card.dataset.details || "").split("\n").filter(Boolean)
  } : null);

  if (!project || !projectModalShell) {
    return;
  }

  lastOverlayTrigger = trigger || null;

  if (modalKicker) {
    modalKicker.textContent = project.kicker;
  }

  if (modalTitle) {
    modalTitle.textContent = project.title;
  }

  if (modalSummary) {
    modalSummary.textContent = project.summary;
  }

  if (modalChallenge) {
    modalChallenge.textContent = project.challenge;
  }

  if (modalBuild) {
    modalBuild.textContent = project.build;
  }

  if (modalOutcome) {
    modalOutcome.textContent = project.outcome;
  }

  renderBadges(modalTags, project.tags);
  renderList(modalHighlights, project.highlights);

  projectModalShell.hidden = false;
  setBodyLockState();

  const modalCloseButton = projectModalShell.querySelector(".modal-close");

  if (modalCloseButton) {
    modalCloseButton.focus();
  }
}

function closeProjectModal() {
  if (!projectModalShell || projectModalShell.hidden) {
    return;
  }

  projectModalShell.hidden = true;
  setBodyLockState();

  if (lastOverlayTrigger) {
    lastOverlayTrigger.focus();
  }
}

document.querySelector(".projects-grid")?.addEventListener("click", (event) => {
  const button = event.target.closest(".inspect-button");
  if (button) openProjectModal(button.dataset.project || "", button);
});

modalCloseButtons.forEach((button) => {
  button.addEventListener("click", closeProjectModal);
});

function openCommandPalette(trigger) {
  if (!commandPalette) {
    return;
  }

  lastOverlayTrigger = trigger || null;
  commandPalette.hidden = false;
  setBodyLockState();


/* Auto-theme cycling: if the user has NOT saved a theme preference, toggle theme periodically.
   Respects `prefers-reduced-motion` and will not persist automated changes to localStorage. */
(function startAutoThemeCycle() {
  if (prefersReducedMotion) return;

  const saved = readThemePreference();
  if (saved) return; // don't auto-toggle if user already chose

  let current = document.body.classList.contains("light-theme") ? "light" : "dark";

  const interval = 8000; // ms between automatic switches

  setInterval(() => {
    current = current === "light" ? "dark" : "light";
    applyTheme(current);
    // do NOT persist this automated choice so user's explicit selection (if any) stays respected
  }, interval);
})();
  const firstCommand = commandPalette.querySelector(".command-item");

  if (firstCommand) {
    firstCommand.focus();
  }
}

function closeCommandPalette() {
  if (!commandPalette || commandPalette.hidden) {
    return;
  }

  commandPalette.hidden = true;
  setBodyLockState();

  if (lastOverlayTrigger) {
    lastOverlayTrigger.focus();
  }
}

if (commandTriggers.length) {
  commandTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openCommandPalette(trigger);
    });
  });
}

commandCloseButtons.forEach((button) => {
  button.addEventListener("click", closeCommandPalette);
});

if (commandItems.length) {
  commandItems.forEach((item) => {
    item.addEventListener("click", () => {
      const target = item.dataset.target;
      const section = target ? document.querySelector(target) : null;

      closeCommandPalette();

      if (section) {
        section.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      }
    });
  });
}

function closeAdminPanel() {
  if (!adminPanel || adminPanel.hidden) return;
  adminPanel.hidden = true;
  document.body.classList.remove("admin-open");
  setBodyLockState();
  adminTrigger?.focus();
}

adminTrigger?.addEventListener("click", () => {
  if (!adminPanel) return;
  adminPanel.hidden = false;
  document.body.classList.add("admin-open");
  setBodyLockState();
  const frame = adminPanel.querySelector("iframe");
  if (frame) {
    frame.src = `/admin.html?embed=1&reauth=${Date.now()}`;
    frame.focus();
  }
});

adminPanel?.querySelectorAll("[data-close-admin]").forEach((button) => {
  button.addEventListener("click", closeAdminPanel);
});

window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin || event.source !== adminPanel?.querySelector("iframe")?.contentWindow) return;
  if (event.data?.type === "portfolio-content-saved") loadPortfolioContent();
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if ((event.ctrlKey || event.metaKey) && key === "k") {
    event.preventDefault();

    if (adminPanel && !adminPanel.hidden) return;

    if (commandPalette && commandPalette.hidden) {
      openCommandPalette(document.activeElement instanceof HTMLElement ? document.activeElement : null);
    } else {
      closeCommandPalette();
    }
  }

  if (event.key === "Escape") {
    closeProjectModal();
    closeCommandPalette();
    closeAdminPanel();
  }
});

if (statNumbers.length) {
  const animateCounter = (element) => {
    const target = Number(element.dataset.target || 0);
    const duration = prefersReducedMotion ? 0 : 1000;
    const startTime = performance.now();

    const tick = (now) => {
      if (duration === 0) {
        element.textContent = String(target);
        return;
      }

      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const value = Math.round(target * progress);
      element.textContent = String(value);

      if (progress < 1) {
        window.requestAnimationFrame(tick);
      }
    };

    window.requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.8
    }
  );

  statNumbers.forEach((item) => counterObserver.observe(item));
}

if (pointerGlow && window.matchMedia("(pointer: fine)").matches) {
  document.body.classList.add("has-fine-pointer");

  window.addEventListener(
    "pointermove",
    (event) => {
      pointerGlow.style.setProperty("--glow-x", `${event.clientX}px`);
      pointerGlow.style.setProperty("--glow-y", `${event.clientY}px`);
    },
    { passive: true }
  );
}

async function loadPortfolioContent() {
  try {
    const response = await fetch("/api/content", { cache: "no-store" });
    if (!response.ok) return;
    const content = await response.json();
    const profile = content.profile;

    document.querySelectorAll(".brand-copy strong").forEach((item) => { item.textContent = profile.name; });
    document.querySelectorAll(".brand-copy small").forEach((item) => { item.textContent = profile.role; });
    const heroKicker = document.querySelector(".hero-copy > .eyebrow");
    if (heroKicker) heroKicker.textContent = `${profile.name} • ${profile.role}`;
    const heroHeading = document.querySelector(".hero h1");
    if (heroHeading?.firstChild) heroHeading.firstChild.textContent = `${profile.hero} `;
    const heroIntro = document.querySelector(".hero-text");
    if (heroIntro) heroIntro.textContent = profile.intro;
    const projectCount = document.querySelector('.hero-metrics .metric-pill:nth-child(2) .stat-number');
    if (projectCount) {
      projectCount.dataset.target = String(content.projects.length);
      projectCount.textContent = String(content.projects.length);
    }
    const aboutHeading = document.querySelector("#about .section-heading h2");
    if (aboutHeading) aboutHeading.textContent = `${profile.role} building useful digital products`;

    const codeName = document.querySelector(".code-window code");
    if (codeName) codeName.textContent = `const developer = {\n  name: ${JSON.stringify(profile.name)},\n  role: ${JSON.stringify(profile.role)},\n  skills: ${JSON.stringify(profile.skills.split(",").map((skill) => skill.trim()).filter(Boolean))},\n  focus: "Building helpful, responsive web experiences"\n};`;

    const aboutParagraphs = document.querySelectorAll(".about-story p");
    profile.about.split(/\n\s*\n/).filter(Boolean).forEach((paragraph, index) => {
      if (aboutParagraphs[index]) aboutParagraphs[index].textContent = paragraph;
    });

    document.querySelectorAll('.contact-line a[href^="mailto:"]').forEach((link) => {
      link.href = `mailto:${profile.email}`;
      link.textContent = profile.email;
    });
    document.querySelectorAll('.contact-line a[href^="tel:"]').forEach((link) => {
      link.href = `tel:${profile.phone.replace(/[^+\d]/g, "")}`;
      link.textContent = profile.phone;
      link.setAttribute("aria-label", `Call ${profile.name} at ${profile.phone}`);
    });
    document.querySelectorAll('.contact-actions a[href^="tel:"]').forEach((link) => {
      link.href = `tel:${profile.phone.replace(/[^+\d]/g, "")}`;
      link.setAttribute("aria-label", `Call ${profile.name} at ${profile.phone}`);
    });

    const contactRows = Array.from(document.querySelectorAll(".contact-line"));
    for (const [label, value] of [["Netlify", profile.netlify], ["GitHub", profile.github], ["LinkedIn", profile.linkedin]]) {
      const row = contactRows.find((item) => item.firstElementChild?.textContent.trim() === label);
      if (!row) continue;
      const oldValue = row.lastElementChild;
      if (!value) { oldValue.textContent = "Add your profile link in the editor"; continue; }
      const anchor = document.createElement("a");
      anchor.href = value;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.textContent = value.replace(/^https?:\/\//, "").replace(/\/$/, "");
      oldValue.replaceWith(anchor);
    }

    const skillsFocus = contactRows.find((item) => item.firstElementChild?.textContent.trim() === "Focus")?.querySelector("p");
    if (skillsFocus) skillsFocus.textContent = profile.skills;

    const grid = document.querySelector(".projects-grid");
    if (grid && Array.isArray(content.projects)) {
      grid.replaceChildren();
      content.projects.forEach((project, index) => {
        const card = document.createElement("article");
        card.className = "glass-card project-card tilt-card";
        card.dataset.category = project.category;
        card.dataset.details = project.details || "";
        card.dataset.liveUrl = project.liveUrl || "";
        card.dataset.projectName = project.title;
        card.dataset.projectTags = project.tags;
        const head = document.createElement("div");
        head.className = "project-head";
        const category = document.createElement("span");
        category.className = "card-label";
        category.textContent = `${String(index + 1).padStart(2, "0")} / ${project.category.replace(/\b\w/g, (letter) => letter.toUpperCase())}`;
        const code = document.createElement("span");
        code.className = "project-code";
        code.textContent = project.id;
        head.append(category, code);
        const title = document.createElement("h3");
        title.textContent = project.title;
        const description = document.createElement("p");
        description.textContent = project.description;
        const footer = document.createElement("div");
        footer.className = "project-footer";
        const tags = document.createElement("div");
        tags.className = "tag-list";
        project.tags.split(",").map((tag) => tag.trim()).filter(Boolean).forEach((tag) => {
          const pill = document.createElement("span");
          pill.textContent = tag;
          tags.append(pill);
        });
        if (project.liveUrl) {
          const liveLink = document.createElement("a");
          liveLink.className = "inspect-button project-live-link";
          liveLink.href = project.liveUrl;
          liveLink.target = "_blank";
          liveLink.rel = "noopener noreferrer";
          liveLink.textContent = "Live Demo";
          footer.append(tags, liveLink);
        }
        const inspect = document.createElement("button");
        inspect.className = "inspect-button";
        inspect.type = "button";
        inspect.dataset.project = project.id;
        inspect.textContent = "Inspect Case";
        if (!project.liveUrl) footer.append(tags);
        footer.append(inspect);
        card.append(head, title, description, footer);
        grid.append(card);
      });
      document.querySelectorAll(".project-card").forEach((card) => {
        if (card.classList.contains("reveal")) card.classList.add("is-visible");
      });
      updateProjectVisibility();
    }
  } catch (error) {
    console.info("Portfolio content API is unavailable. Start the Node server to load saved content.");
  }
}

loadPortfolioContent();

if (tiltCards.length && window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion) {
  tiltCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const bounds = card.getBoundingClientRect();
      const offsetX = event.clientX - bounds.left;
      const offsetY = event.clientY - bounds.top;
      const rotateY = ((offsetX / bounds.width) - 0.5) * 10;
      const rotateX = (0.5 - (offsetY / bounds.height)) * 10;

      card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}
