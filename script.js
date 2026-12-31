document.addEventListener("DOMContentLoaded", () => {
  // 1. Filter buttons (Itinerary & Dining)
  const setupFilter = (containerSelector, itemSelector, attrName) => {
    const bar = document.querySelector(containerSelector);
    if (!bar) return;
    const buttons = bar.querySelectorAll(".filter-btn");
    const items = document.querySelectorAll(itemSelector);

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const filter = btn.getAttribute("data-filter");

        items.forEach((item) => {
          const val = item.getAttribute(attrName);
          if (filter === "all" || val === filter) {
            item.classList.remove("hidden");
          } else {
            item.classList.add("hidden");
          }
        });
      });
    });
  };

  setupFilter("#itinerary-filters", ".day-card", "data-region");
  setupFilter("#dining-filters", ".place-card", "data-city");

  // 2. Interactive Checklist with localStorage persistence
  const STORAGE_KEY = "georgia-trip-checklist-v1";
  const checkboxes = document.querySelectorAll(".check-item input[type='checkbox']");
  const progressText = document.getElementById("checklist-count");
  const progressFill = document.getElementById("checklist-fill");
  const resetBtn = document.getElementById("reset-checklist");

  const loadState = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  };

  const saveState = (state) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors in private browsing
    }
  };

  const updateProgress = () => {
    const total = checkboxes.length;
    let done = 0;
    checkboxes.forEach((cb) => {
      const label = cb.closest(".check-item");
      if (cb.checked) {
        done += 1;
        label.classList.add("checked");
      } else {
        label.classList.remove("checked");
      }
    });
    if (progressText) {
      progressText.textContent = `已完成 ${done} / ${total} 项`;
    }
    if (progressFill) {
      progressFill.style.width = `${total > 0 ? Math.round((done / total) * 100) : 0}%`;
    }
  };

  const saved = loadState();
  checkboxes.forEach((cb) => {
    if (saved[cb.id]) {
      cb.checked = true;
    }
    cb.addEventListener("change", () => {
      const current = loadState();
      current[cb.id] = cb.checked;
      saveState(current);
      updateProgress();
    });
  });
  updateProgress();

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      checkboxes.forEach((cb) => {
        cb.checked = false;
      });
      saveState({});
      updateProgress();
    });
  }

  // 3. Subtle scroll reveal
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // 4. Active nav link highlighting on scroll
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-links a");

  const highlightNav = () => {
    const scrollY = window.scrollY + 120;
    let currentId = "";
    sections.forEach((sec) => {
      if (scrollY >= sec.offsetTop) {
        currentId = sec.id;
      }
    });
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (href === `#${currentId}`) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  };

  window.addEventListener("scroll", highlightNav, { passive: true });
  highlightNav();
});
