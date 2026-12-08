"use strict";

(() => {
  const storageKey = "utm-bike-share-colour-theme";
  const themes = new Set(["cream", "paper", "night"]);
  const location = window.location;
  const initialUrl = new URL(location.href);
  let carryInUrl = location.protocol === "file:";

  function readStoredTheme() {
    try {
      return window.localStorage.getItem(storageKey);
    } catch {
      carryInUrl = true;
      return null;
    }
  }

  const stored = readStoredTheme();
  const requested = initialUrl.searchParams.get("theme");
  const hasRequestedTheme = themes.has(requested);
  carryInUrl ||= hasRequestedTheme;
  let theme = hasRequestedTheme ? requested : stored;
  if (!themes.has(theme)) theme = "cream";
  document.documentElement.dataset.theme = theme;

  document.addEventListener("DOMContentLoaded", () => {
    const controls = [...document.querySelectorAll("[data-display-theme]")];
    const linkedPages = [...document.querySelectorAll("a[href]")].flatMap((link) => {
      const href = link.getAttribute("href");
      const path = href.split(/[?#]/, 1)[0];
      if (!/^(?:\.\.?\/)*(?:[\w-]+\/)*[\w-]+\.html$/.test(path)) return [];
      return [{ link, path, url: new URL(href, initialUrl) }];
    });
    const searchFields = document.querySelectorAll("[data-display-query]");

    function render() {
      document.documentElement.dataset.theme = theme;
      controls.forEach((input) => { input.checked = input.value === theme; });
      if (!carryInUrl) return;

      for (const { link, path, url } of linkedPages) {
        url.searchParams.set("theme", theme);
        link.setAttribute("href", path + url.search + url.hash);
      }
      for (const field of searchFields) {
        field.value = theme;
        field.disabled = false;
      }
    }

    for (const input of controls) {
      input.addEventListener("change", () => {
        if (!input.checked || !themes.has(input.value)) return;
        theme = input.value;
        try {
          window.localStorage.setItem(storageKey, theme);
        } catch {
          carryInUrl = true;
        }
        render();
        if (carryInUrl) {
          const url = new URL(location.href);
          url.searchParams.set("theme", theme);
          try {
            window.history.replaceState(window.history.state, "", url);
          } catch {
            // The local links still carry the selection in file previews.
          }
        }
      });
    }

    document.querySelectorAll("[data-display-options]").forEach((fieldset) => {
      fieldset.disabled = false;
    });
    render();

    const dialog = document.getElementById("display-dialog");
    const trigger = document.getElementById("display-trigger");
    const fallback = document.getElementById("display-fallback");
    if (typeof dialog.showModal === "function") {
      trigger.hidden = false;
      fallback.hidden = true;
      trigger.addEventListener("click", () => {
        dialog.showModal();
        dialog.querySelector("input:checked").focus();
      });
      dialog.addEventListener("close", () => trigger.focus());
    }

    window.addEventListener("pageshow", (event) => {
      if (!event.persisted || carryInUrl) return;
      const saved = readStoredTheme();
      if (themes.has(saved)) theme = saved;
      render();
    });
  }, { once: true });
})();
