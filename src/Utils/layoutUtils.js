// Layout functionality for sidebar toggle
document.addEventListener("DOMContentLoaded", function () {
  // Pushmenu toggle functionality
  const pushmenuToggles = document.querySelectorAll('[data-widget="pushmenu"]');

  pushmenuToggles.forEach((toggle) => {
    toggle.addEventListener("click", function (e) {
      e.preventDefault();

      const body = document.body;

      // Toggle sidebar collapse
      if (body.classList.contains("sidebar-collapse")) {
        body.classList.remove("sidebar-collapse");
        localStorage.setItem("sidebar-state", "expanded");
      } else {
        body.classList.add("sidebar-collapse");
        localStorage.setItem("sidebar-state", "collapsed");
      }
    });
  });

  // Restore sidebar state from localStorage
  const sidebarState = localStorage.getItem("sidebar-state");
  if (sidebarState === "collapsed") {
    document.body.classList.add("sidebar-collapse");
  }

  // Mobile sidebar handling
  if (window.innerWidth <= 991.98) {
    document.body.classList.add("sidebar-collapse");
  }

  // Handle window resize
  window.addEventListener("resize", function () {
    if (window.innerWidth <= 991.98) {
      document.body.classList.add("sidebar-collapse");
    } else {
      const sidebarState = localStorage.getItem("sidebar-state");
      if (sidebarState !== "collapsed") {
        document.body.classList.remove("sidebar-collapse");
      }
    }
  });
});
