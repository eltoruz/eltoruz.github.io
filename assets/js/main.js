(() => {
  "use strict";

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // highlight the section currently on screen in the sidebar
  const links = new Map(
    Array.from(document.querySelectorAll(".side-nav a")).map((a) => [a.getAttribute("href").slice(1), a])
  );
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          links.forEach((a) => a.classList.remove("active"));
          const a = links.get(en.target.id);
          if (a) a.classList.add("active");
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    document.querySelectorAll(".content section[id]").forEach((s) => spy.observe(s));
  }

  // phones: hide each job's bullet points behind a "Show details" button (CSS only applies it ≤ 640px)
  document.querySelectorAll(".job").forEach((job, i) => {
    const points = job.querySelector(".job-points");
    if (!points) return;
    points.id = points.id || "job-points-" + (i + 1);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "job-toggle";
    btn.setAttribute("aria-controls", points.id);
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = "Show details";
    btn.addEventListener("click", () => {
      const open = job.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "Hide details" : "Show details";
    });
    points.parentElement.appendChild(btn);
  });

  // tablet & phone: the header scrolls away but its menu bar stays at the top
  const side = document.querySelector(".side");
  const sideNav = document.querySelector(".side-nav");
  const narrow = window.matchMedia("(max-width: 1023px)");
  const setStick = () => {
    if (!side || !sideNav) return;
    if (narrow.matches) side.style.setProperty("--stick-top", (sideNav.offsetHeight - side.offsetHeight) + "px");
    else side.style.removeProperty("--stick-top");
  };
  setStick();
  window.addEventListener("resize", setStick);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setStick);

  // keep the active menu item visible when the menu scrolls sideways
  if (sideNav && "MutationObserver" in window) {
    new MutationObserver(() => {
      const a = sideNav.querySelector("a.active");
      if (!a || sideNav.scrollWidth <= sideNav.clientWidth) return;
      const left = a.offsetLeft - sideNav.offsetLeft;
      if (left < sideNav.scrollLeft || left + a.offsetWidth > sideNav.scrollLeft + sideNav.clientWidth - 40) {
        sideNav.scrollTo({ left: Math.max(0, left - 20), behavior: "smooth" });
      }
    }).observe(sideNav, { subtree: true, attributes: true, attributeFilter: ["class"] });
  }

  // copy email
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy");
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch { /* ignore */ }
        ta.remove();
      }
      btn.textContent = "Copied";
      btn.classList.add("done");
      setTimeout(() => {
        btn.textContent = "Copy";
        btn.classList.remove("done");
      }, 1600);
    });
  });
})();
