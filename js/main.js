// main.js - interactive effects of the portfolio

// Tell the CSS that JavaScript is running (used by the reveal effect)
document.documentElement.classList.add("js");

// ---------- 1. Flowing waves in the background ----------
const canvas = document.createElement("canvas");
canvas.id = "waves";
canvas.setAttribute("aria-hidden", "true");
document.body.prepend(canvas);

const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Settings (change them to adjust the waves)
const LINES = 8;                  // how many waves
const SPEED = 0.0008;             // how fast they flow
const LIME = "182, 245, 51";      // lime (red, green, blue)
const WHITE = "255, 255, 255";    // white

let width = 0;
let height = 0;

// Mouse position. It only moves the waves a tiny bit.
const mouse = { x: 0, y: 0, goalX: 0, goalY: 0 };

function resize() {
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.lineJoin = "round";
}

function draw(time) {
  ctx.clearRect(0, 0, width, height);

  // Follow the mouse very slowly
  mouse.x += (mouse.goalX - mouse.x) * 0.03;
  mouse.y += (mouse.goalY - mouse.y) * 0.03;
  const shiftX = (mouse.x - width / 2) * 0.05;
  const shiftY = (mouse.y - height / 2) * 0.02;

  for (let i = 0; i < LINES; i++) {
    const step = i / LINES;                          // 0 = first wave, 1 = last wave
    const base = height * (0.38 + step * 0.65) + shiftY * step; // vertical position
    const size = 22 + i * 6;                         // height of the wave
    const freq = 0.0014 + i * 0.0002;                // how close the bumps are
    const speed = SPEED * (1 + i * 0.15);            // lower waves are a bit faster

    // Build the line of the wave
    const line = new Path2D();
    for (let x = 0; x <= width + 8; x += 8) {
      const px = x + shiftX;
      let y = base;
      y += Math.sin(px * freq + time * speed + i * 1.3) * size;
      y += Math.sin(px * freq * 2.3 - time * speed * 1.5) * size * 0.4;

      if (x === 0) {
        line.moveTo(x, y);
      } else {
        line.lineTo(x, y);
      }
    }

    // Soft white area under the wave (mixes white with the black background)
    const area = new Path2D(line);
    area.lineTo(width + 8, height);
    area.lineTo(0, height);
    area.closePath();
    ctx.fillStyle = "rgba(" + WHITE + ", 0.022)";
    ctx.fill(area);

    if (i % 3 === 0) {
      // Every third wave is white and thin
      ctx.strokeStyle = "rgba(" + WHITE + ", 0.22)";
      ctx.lineWidth = 1;
      ctx.stroke(line);
    } else {
      // The others are lime: a wide faint line (glow) and a thin bright line
      const alpha = 0.3 + step * 0.45;

      ctx.strokeStyle = "rgba(" + LIME + ", " + (alpha * 0.18) + ")";
      ctx.lineWidth = 7;
      ctx.stroke(line);

      ctx.strokeStyle = "rgba(" + LIME + ", " + alpha + ")";
      ctx.lineWidth = 2;
      ctx.stroke(line);
    }
  }
}

function loop(time) {
  draw(time);
  requestAnimationFrame(loop);
}

resize();
mouse.x = mouse.goalX = width / 2;
mouse.y = mouse.goalY = height / 2;

window.addEventListener("resize", () => {
  resize();
  if (reduceMotion) draw(0);
});

if (reduceMotion) {
  // No animation: draw the waves once
  draw(0);
} else {
  window.addEventListener("pointermove", (e) => {
    mouse.goalX = e.clientX;
    mouse.goalY = e.clientY;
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
