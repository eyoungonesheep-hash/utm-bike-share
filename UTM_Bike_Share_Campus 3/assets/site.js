"use strict";

const routeOptions = document.getElementById("route-options");
const routeMessages = {
  cycling: "Pick up a bike at the nearby hub and return it at UTM.",
  walking: "Walk to UTM and check campus paths before setting out.",
  transit: "Use local transit to get to campus. Check your transit provider for departure information.",
};
routeOptions?.addEventListener("change", (event) => {
  const mode = event.target.value;
  if (Object.hasOwn(routeMessages, mode)) {
    document.getElementById("route-feedback").textContent = routeMessages[mode];
  }
});

const resultList = document.getElementById("station-results");
if (resultList) {
  const query = (new URLSearchParams(window.location.search).get("q") ?? "").trim().slice(0, 80);
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const records = Array.from(resultList.querySelectorAll("[data-search-record]"));
  const searchInput = document.getElementById("station-search");
  searchInput.value = query;

  for (const record of records) {
    record.hidden = !terms.every((term) => record.dataset.searchRecord.includes(term));
  }
  const count = records.filter((record) => !record.hidden).length;
  const label = count === 1 ? "station" : "stations";
  document.getElementById("search-status").textContent =
    query ? `${count} ${label} found for “${query}”.` : `${count} ${label} in the prototype.`;
  document.getElementById("no-results").hidden = count > 0;
}

const registration = document.getElementById("registration-form");
if (registration) {
  const keys = ["name", "email", "password"];
  const fields = keys.map((key) => ({
    key,
    input: document.getElementById(`registration-${key}`),
    error: document.getElementById(`${key}-error`),
  }));
  const summary = document.getElementById("registration-errors");
  const list = document.getElementById("registration-error-list");
  const success = document.getElementById("registration-success");

  function fieldMessage({ key, input }) {
    if (key === "name" && !input.value.trim()) return "Enter a sample full name.";
    if (key === "email" && (!input.value.trim() || input.validity.typeMismatch)) {
      return "Enter a sample email address in the form rider@example.com.";
    }
    if (key === "password" && input.value.length < 8) return "Enter eight or more characters.";
    return "";
  }

  registration.addEventListener("submit", (event) => {
    event.preventDefault();
    list.replaceChildren();
    for (const field of fields) {
      const message = fieldMessage(field);
      field.error.hidden = !message;
      field.error.textContent = message;
      const descriptions = [`${field.key}-hint`];
      if (message) descriptions.push(field.error.id);
      field.input.setAttribute("aria-describedby", descriptions.join(" "));

      if (message) {
        field.input.setAttribute("aria-invalid", "true");
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = `#${field.input.id}`;
        link.textContent = message;
        link.addEventListener("click", (click) => {
          click.preventDefault();
          field.input.focus();
        });
        item.append(link);
        list.append(item);
      } else {
        field.input.removeAttribute("aria-invalid");
      }
    }
    summary.hidden = list.children.length === 0;
    if (!summary.hidden) {
      summary.focus();
      return;
    }
    registration.reset();
    registration.hidden = true;
    success.hidden = false;
    success.focus();
  });
}

const mobileNavigation = document.querySelector(".mobile-nav");
if (mobileNavigation) {
  if ("ResizeObserver" in window) {
    new ResizeObserver(() => {
      const height = mobileNavigation.getBoundingClientRect().height;
      if (height > 0) {
        document.documentElement.style.setProperty("--nav-height", `${Math.ceil(height)}px`);
      }
    }).observe(mobileNavigation);
  }

  document.addEventListener("focusin", (event) => {
    const element = event.target;
    if (element.closest("dialog[open]") || mobileNavigation.contains(element)) return;
    if (!element.matches("a, button, input, summary, #registration-errors, #registration-success")) return;
    requestAnimationFrame(() => {
      if (document.activeElement !== element || getComputedStyle(mobileNavigation).display === "none") return;
      const margin = element.getBoundingClientRect().bottom - mobileNavigation.getBoundingClientRect().top + 12;
      if (margin > 0) window.scrollBy(0, margin);
    });
  });
}
