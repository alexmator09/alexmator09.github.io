// main.js - interactive effects of the portfolio

// Tell the CSS that JavaScript is running (used by the reveal effect)
document.documentElement.classList.add("js");

// ---------- 1. Animated waves in the background ----------
const canvas = document.createElement("canvas");
canvas.id = "waves";
canvas.setAttribute("aria-hidden", "true");
document.body.prepend(canvas);

const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Settings (change them to adjust the waves)
const LINES = 7;                  // how many waves
const SPEED = 0.0006;             // how fast they move by themselves
const LIME = "182, 245, 51";      // lime (red, green, blue)
const WHITE = "255, 255, 255";    // white

let width = 0;
let height = 0;

// Mouse position (smooth) and how strong the effect is
const mouse = { x: -1000, y: -1000, goalX: -1000, goalY: -1000, power: 0, goalPower: 0 };
let timer = null;

function resize() {
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function draw(time) {
  ctx.clearRect(0, 0, width, height);

  // Move the mouse values slowly towards their goal (smooth effect)
  mouse.x += (mouse.goalX - mouse.x) * 0.08;
  mouse.y += (mouse.goalY - mouse.y) * 0.08;
  mouse.power += (mouse.goalPower - mouse.power) * 0.05;

  // Soft lime light under the mouse
  if (mouse.power > 0.01) {
    const glow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 280);
    glow.addColorStop(0, "rgba(" + LIME + ", " + (0.12 * mouse.power) + ")");
    glow.addColorStop(1, "rgba(" + LIME + ", 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }

  for (let i = 0; i < LINES; i++) {
    const base = height * (0.45 + (i / LINES) * 0.6); // vertical position of this wave
    const size = 18 + i * 5;                          // height of the wave
    const freq = 0.0016 + i * 0.00025;                // how close the bumps are
    let alpha = 0.1 + (i / LINES) * 0.22;             // lower waves are brighter

    // Every third wave is white (softer), the others are lime
    let color = LIME;
    if (i % 3 === 0) {
      color = WHITE;
      alpha = alpha * 0.55;
    }

    ctx.beginPath();

    for (let x = 0; x <= width + 8; x += 8) {
      // Passive movement: two soft waves added together
      let y = base;
      y += Math.sin(x * freq + time * SPEED * (1 + i * 0.2) + i * 1.3) * size;
      y += Math.sin(x * freq * 2.3 - time * SPEED * 1.5) * size * 0.4;

      // Interaction: ripples around the mouse
      const dist = Math.hypot(x - mouse.x, base - mouse.y);
      const near = Math.exp(-(dist * dist) / (2 * 220 * 220));
      y += near * mouse.power * 30 * Math.sin(dist * 0.03 - time * 0.006);

      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    ctx.strokeStyle = "rgba(" + color + ", " + alpha + ")";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function loop(time) {
  draw(time);
  requestAnimationFrame(loop);
}

resize();
window.addEventListener("resize", () => {
  resize();
  if (reduceMotion) draw(0);
});

if (reduceMotion) {
  // No animation: draw the waves once
  draw(0);
} else {
  // The waves react to the mouse (or the finger)
  window.addEventListener("pointermove", (e) => {
    mouse.goalX = e.clientX;
    mouse.goalY = e.clientY;
    mouse.goalPower = 1;

    // When the mouse stops, the ripples fade away
    clearTimeout(timer);
    timer = setTimeout(() => { mouse.goalPower = 0; }, 1200);
  });

  requestAnimationFrame(loop);
}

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

// ---------- 3. Current year in the footer ----------
const year = document.getElementById("year");
if (year) {
  year.textContent = new Date().getFullYear();
}
