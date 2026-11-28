// main.js - interactive effects of the portfolio

// Tell the CSS that JavaScript is running (used by the reveal effect)
document.documentElement.classList.add("js");

// ---------- 1. Soft light that follows the mouse (or finger) ----------
const root = document.documentElement;

function moveLight(x, y) {
  root.style.setProperty("--x", x + "px");
  root.style.setProperty("--y", y + "px");
}

window.addEventListener("mousemove", (e) => moveLight(e.clientX, e.clientY));
window.addEventListener("touchmove", (e) => {
  moveLight(e.touches[0].clientX, e.touches[0].clientY);
});

// ---------- 2. Reveal elements when they enter the screen ----------
// Add the class "reveal" to any element you want to animate
const items = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target); // only once
    }
  });
}, { threshold: 0.1 });

items.forEach((item) => observer.observe(item));

// ---------- 3. Light / dark theme toggle ----------
const button = document.getElementById("theme-toggle");

// Load the saved theme (if there is one)
const saved = localStorage.getItem("theme");
if (saved) {
  root.setAttribute("data-theme", saved);
}

function currentTheme() {
  const set = root.getAttribute("data-theme");
  if (set) return set;
  // No choice yet: follow the system
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

if (button) {
  button.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  });
}

// ---------- 4. Current year in the footer ----------
const year = document.getElementById("year");
if (year) {
  year.textContent = new Date().getFullYear();
}
