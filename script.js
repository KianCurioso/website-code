"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = document.querySelectorAll(".site-nav__link");
const progressBar = document.querySelector(".scroll-progress__bar");
const sections = document.querySelectorAll("main .page-section[id]");
const yearElement = document.querySelector("#current-year");
const sectionCounter = document.querySelector(".hero__index");

if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

function closeMenu() {
  if (!menuToggle || !siteNav) return;

  const wasOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  siteNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  syncMenuVisibility();
  if (wasOpen) menuToggle.focus();
}

function syncMenuVisibility() {
  if (!menuToggle || !siteNav) return;

  const isMobile = window.matchMedia("(max-width: 740px)").matches;
  const shouldHide = isMobile && menuToggle.getAttribute("aria-expanded") !== "true";
  siteNav.inert = shouldHide;
  siteNav.setAttribute("aria-hidden", String(shouldHide));
}

if (menuToggle && siteNav) {
  syncMenuVisibility();
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    siteNav.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
    syncMenuVisibility();
    if (!isOpen) siteNav.querySelector(".site-nav__link")?.focus();
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (menuToggle.getAttribute("aria-expanded") !== "true") return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key !== "Tab") return;
    const firstLink = siteNav.querySelector(".site-nav__link");
    const lastLink = siteNav.querySelector(".site-nav__link:last-of-type");

    if (event.shiftKey && (document.activeElement === firstLink || document.activeElement === menuToggle)) {
      event.preventDefault();
      if (document.activeElement === menuToggle) lastLink?.focus();
      else menuToggle.focus();
    } else if (!event.shiftKey && (document.activeElement === lastLink || document.activeElement === menuToggle)) {
      event.preventDefault();
      if (document.activeElement === menuToggle) firstLink?.focus();
      else menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 741px)").matches) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      siteNav.classList.remove("is-open");
      document.body.classList.remove("menu-open");
    }
    syncMenuVisibility();
  });
}

function updateScrollProgress() {
  if (!progressBar) return;

  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
  progressBar.style.width = `${Math.min(progress, 100)}%`;
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((element) => {
    revealObserver.observe(element);
  });

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const currentEntry = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];
      if (!currentEntry) return;

      const currentId = currentEntry.target.id;
      navLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${currentId}`;
        link.classList.toggle("is-active", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });

      if (sectionCounter) {
        const sectionIndex = Array.from(sections).indexOf(currentEntry.target) + 1;
        sectionCounter.textContent = `${String(sectionIndex).padStart(2, "0")} / ${String(sections.length).padStart(2, "0")}`;
      }
    },
    { rootMargin: "-30% 0px -55% 0px" }
  );

  sections.forEach((section) => sectionObserver.observe(section));
} else {
  document.querySelectorAll(".reveal").forEach((element) => {
    element.classList.add("is-visible");
  });
}

const skillFillObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll("[data-fill]").forEach((fill) => {
          fill.style.setProperty("--skill-fill", `${fill.dataset.fill}%`);
        });
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.2 })
  : null;

document.querySelectorAll(".skills-detail").forEach((element) => {
  if (skillFillObserver) skillFillObserver.observe(element);
  else {
    element.classList.add("is-visible");
    element.querySelectorAll("[data-fill]").forEach((fill) => {
      fill.style.setProperty("--skill-fill", `${fill.dataset.fill}%`);
    });
  }
});

const projectFilters = document.querySelectorAll("[data-project-filter]");
const projectCards = document.querySelectorAll(".project-card[data-category]");
const projectResults = document.querySelector("#project-results");
const projectEmptyState = document.querySelector("#project-empty");

function updateProjectResults(visibleCount) {
  if (projectResults) {
    const label = visibleCount === 1 ? "project" : "projects";
    projectResults.textContent = `Showing ${visibleCount} ${label}.`;
  }
  if (projectEmptyState) projectEmptyState.hidden = visibleCount > 0;
}

projectFilters.forEach((filter) => {
  filter.addEventListener("click", () => {
    const selectedCategory = filter.dataset.projectFilter;
    let visibleCount = 0;
    projectFilters.forEach((button) => {
      const isSelected = button === filter;
      button.classList.toggle("is-active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    projectCards.forEach((card) => {
      const categories = card.dataset.category.split(/\s+/);
      const isVisible = selectedCategory === "all" || categories.includes(selectedCategory);
      card.classList.toggle("is-filtered", !isVisible);
      if (isVisible) card.removeAttribute("aria-hidden");
      else card.setAttribute("aria-hidden", "true");
      if (isVisible) visibleCount += 1;
    });
    updateProjectResults(visibleCount);
  });
});

updateProjectResults(projectCards.length);

const goalCheckboxes = document.querySelectorAll(".goal-check input[type='checkbox']");
const goalProgress = document.querySelector(".goal-progress");
const completedGoals = document.querySelector("#goals-completed");
const totalGoals = document.querySelector("#goals-total");
const goalResetButton = document.querySelector(".goal-reset");
const goalStorageStatus = document.querySelector("#goal-storage-status");
const goalStorageKey = "kian-portfolio-goals";

function restoreGoalProgress() {
  if (!goalStorageStatus) return;

  try {
    const savedGoals = localStorage.getItem(goalStorageKey);
    if (!savedGoals) return;

    const completedIds = JSON.parse(savedGoals);
    if (!Array.isArray(completedIds) || completedIds.some((id) => typeof id !== "string")) {
      throw new Error("Saved goal data has an invalid format.");
    }

    goalCheckboxes.forEach((checkbox) => {
      checkbox.checked = completedIds.includes(checkbox.dataset.goalId);
    });
  } catch (error) {
    goalStorageStatus.textContent = "Saved goals could not be restored in this browser.";
  }
}

function updateGoalProgress() {
  if (!goalProgress || !completedGoals || !totalGoals) return;

  const completed = Array.from(goalCheckboxes).filter((checkbox) => checkbox.checked).length;
  const total = goalCheckboxes.length;
  completedGoals.textContent = String(completed);
  totalGoals.textContent = String(total);
  goalProgress.setAttribute("aria-valuemax", String(total));
  goalProgress.setAttribute("aria-valuenow", String(completed));
  goalProgress.querySelector("span").style.width = total ? `${(completed / total) * 100}%` : "0";
}

function saveGoalProgress() {
  if (!goalStorageStatus) return;

  const completedIds = Array.from(goalCheckboxes)
    .filter((checkbox) => checkbox.checked)
    .map((checkbox) => checkbox.dataset.goalId);

  try {
    localStorage.setItem(goalStorageKey, JSON.stringify(completedIds));
    goalStorageStatus.textContent = "Your checklist is saved on this device.";
  } catch (error) {
    goalStorageStatus.textContent = "Goal progress changed, but this browser could not save it.";
  }
}

restoreGoalProgress();
goalCheckboxes.forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    updateGoalProgress();
    saveGoalProgress();
  });
});
updateGoalProgress();

if (goalResetButton) {
  goalResetButton.addEventListener("click", () => {
    goalCheckboxes.forEach((checkbox) => {
      checkbox.checked = false;
    });
    updateGoalProgress();
    saveGoalProgress();
    if (goalStorageStatus) goalStorageStatus.textContent = "Checklist reset.";
  });
}

const contactForm = document.querySelector("#contact-form");
const contactFormStatus = document.querySelector("#contact-form-status");
const contactFields = contactForm
  ? Array.from(contactForm.querySelectorAll("input[required], textarea[required]"))
  : [];

function validateContactField(field) {
  const errorElement = document.querySelector(`#${field.id}-error`);
  const label = contactForm.querySelector(`label[for="${field.id}"]`);
  let message = "";

  if (field.validity.valueMissing) {
    message = `${label.textContent} is required.`;
  } else if (field.validity.typeMismatch) {
    message = "Enter a valid email address.";
  }

  field.setAttribute("aria-invalid", String(Boolean(message)));
  if (errorElement) errorElement.textContent = message;
  return !message;
}

if (contactForm && contactFormStatus) {
  contactForm.noValidate = true;
  contactFields.forEach((field) => {
    field.addEventListener("blur", () => validateContactField(field));
    field.addEventListener("input", () => {
      if (field.hasAttribute("aria-invalid")) validateContactField(field);
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    contactFormStatus.textContent = "";

    const invalidField = contactFields.find((field) => !validateContactField(field));
    if (invalidField) {
      invalidField.focus();
      contactFormStatus.textContent = "Please correct the highlighted fields.";
      return;
    }

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);

    contactFormStatus.textContent = "Your email app should open with your message ready to send.";
    window.location.href = `mailto:hello@example.com?subject=${subject}&body=${body}`;
  });
}

document.querySelectorAll("[data-copy-email]").forEach((button) => {
  button.addEventListener("click", async () => {
    const address = button.dataset.copyEmail;
    const status = document.querySelector("#contact-form-status");

    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      if (status) status.textContent = "Clipboard access is unavailable; select and copy the email address.";
      return;
    }

    try {
      await navigator.clipboard.writeText(address);
      if (status) status.textContent = "Email address copied.";
    } catch (error) {
      if (status) status.textContent = "Could not copy the address; select and copy it instead.";
    }
  });
});

