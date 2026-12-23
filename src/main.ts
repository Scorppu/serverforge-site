import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "./styles.css";
import { bindDotField } from "./dot-field";
import { bindPreviewDemos } from "./preview-demo";
import { bindScrollType, updateScrollType } from "./scroll-type";
import { startWelcome } from "./welcome";

const sectionIds = [
  "instances",
  "live-console",
  "modrinth",
  "players",
  "customization",
  "local-data",
] as const;

const dialog = document.querySelector<HTMLDialogElement>("#installer-dialog");
let opener: HTMLElement | null = null;

document.querySelectorAll<HTMLButtonElement>("[data-open-installer]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!dialog) return;
    opener = button;
    dialog.showModal();
  });
});

dialog?.querySelector<HTMLButtonElement>("[data-close-installer]")?.addEventListener("click", () => {
  dialog.close();
});

dialog?.addEventListener("click", (event) => {
  const rect = dialog.getBoundingClientRect();
  const inside =
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom;
  if (!inside) dialog.close();
});

dialog?.addEventListener("close", () => {
  opener?.focus();
});

const guideSearch = document.querySelector<HTMLInputElement>("#guide-search");
const guideItems = document.querySelectorAll<HTMLElement>("[data-guide-item]");
const guideEmpty = document.querySelector<HTMLElement>("[data-guide-empty]");

function filterGuides(): void {
  if (!guideSearch) return;
  const query = guideSearch.value.trim().toLowerCase();
  let visible = 0;
  guideItems.forEach((item) => {
    const haystack = (item.dataset.guideText ?? item.textContent ?? "").toLowerCase();
    const match = query.length === 0 || haystack.includes(query);
    item.hidden = !match;
    if (match) visible += 1;
  });
  if (guideEmpty) guideEmpty.hidden = visible !== 0;
}

guideSearch?.addEventListener("input", filterGuides);
guideSearch?.form?.addEventListener("submit", (event) => {
  event.preventDefault();
  filterGuides();
});

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
bindScrollType(prefersReducedMotion);
startWelcome(prefersReducedMotion);
bindPreviewDemos(prefersReducedMotion);
bindDotField(prefersReducedMotion);

document.querySelectorAll<HTMLAnchorElement>("a.wordmark").forEach((wordmark) => {
  wordmark.addEventListener("click", (event) => {
    if (wordmark.getAttribute("href") !== "#top") return;
    event.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion.matches ? "auto" : "smooth",
    });
    if (location.hash !== "#top") {
      history.replaceState(null, "", "#top");
    }
  });
});
let currentId = "";

function headerOffset(): number {
  const topbar = document.querySelector(".topbar");
  return (topbar?.getBoundingClientRect().height ?? 64) + 28;
}

function setCurrent(id: string): void {
  document.querySelectorAll<HTMLAnchorElement>("[data-section-link]").forEach((link) => {
    if (link.getAttribute("href") === `#${id}`) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function updateCurrent(): void {
  const atBottom =
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  let next: string = sectionIds[0];
  if (atBottom) {
    next = sectionIds[sectionIds.length - 1];
  } else {
    const line = window.scrollY + headerOffset();
    for (const id of sectionIds) {
      const section = document.getElementById(id);
      if (!section) continue;
      const top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= line) next = id;
    }
  }
  if (next === currentId) return;
  currentId = next;
  setCurrent(next);
}

let ticking = false;
function onScroll(): void {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateCurrent();
    updateScrollType();
    ticking = false;
  });
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
window.addEventListener("hashchange", () => {
  requestAnimationFrame(() => {
    updateCurrent();
    updateScrollType();
  });
});
updateCurrent();
