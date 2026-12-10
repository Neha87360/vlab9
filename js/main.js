/* ==========================================================================
   main.js
   Single-Page Section Router, Sidebar Toggle, Breadcrumb Sync & Module Bootstrap
   ========================================================================== */

(function () {
  "use strict";

  const SECTION_LABELS = {
    aim: "Aim",
    theory: "Theory",
    pretest: "Pretest",
    procedure: "Procedure",
    simulation: "Simulation",
    posttest: "Posttest",
    references: "References",
    feedback: "Feedback"
  };

  function navigateToSection(sectionKey) {
    if (!SECTION_LABELS[sectionKey]) {
      sectionKey = "aim";
    }

    // Update Sidebar Active Button
    document.querySelectorAll(".vl-nav-btn").forEach(btn => {
      if (btn.getAttribute("data-section") === sectionKey) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    // Show Target Section without Page Reload
    document.querySelectorAll(".vl-section").forEach(sec => {
      if (sec.id === `section-${sectionKey}`) {
        sec.classList.add("active");
      } else {
        sec.classList.remove("active");
      }
    });

    // Update Breadcrumb
    const crumbEl = document.getElementById("currentCrumb");
    if (crumbEl) {
      crumbEl.textContent = SECTION_LABELS[sectionKey];
    }

    // Re-render charts if navigating to simulation
    if (sectionKey === "simulation" && window.ObservationManager) {
      window.ObservationManager.render();
    }

    // Update URL hash cleanly without reload
    if (history.replaceState) {
      history.replaceState(null, "", `#${sectionKey}`);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Initialize all feature modules
    if (window.ObservationManager) window.ObservationManager.init();
    if (window.SimulationEngine) window.SimulationEngine.init();
    if (window.PretestModule) window.PretestModule.init();
    if (window.PosttestModule) window.PosttestModule.init();
    if (window.FeedbackModule) window.FeedbackModule.init();

    // Sidebar navigation buttons
    document.querySelectorAll(".vl-nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-section");
        navigateToSection(target);
      });
    });

    // In-page CTA buttons ("Proceed to Theory", "Launch Simulation", etc.)
    document.querySelectorAll("[data-goto]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-goto");
        navigateToSection(target);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    // Brand logo click resets to Aim
    document.querySelectorAll("[data-nav]").forEach(el => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        navigateToSection(el.getAttribute("data-nav"));
      });
    });

    // Hamburger sidebar toggle
    const toggleBtn = document.getElementById("sidebarToggle");
    const sidebar = document.getElementById("vlSidebar");
    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");
      });
    }

    // Support direct hash navigation on load
    const initialHash = window.location.hash.replace("#", "").toLowerCase();
    if (initialHash && SECTION_LABELS[initialHash]) {
      navigateToSection(initialHash);
    }
  });
})();
