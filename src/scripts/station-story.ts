import { motionEnabled } from './motion';
import { decodePoints, paintStation, stationPlot } from "./station-render";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const percent = (size: number, maximum: number) => (size / maximum * 100).toFixed(3) + "%";

function installStationStory(root: HTMLElement) {
  if (root.hasAttribute("data-station-ready")) return;

  const stage = root.querySelector<HTMLElement>("[data-station-scene]");
  const display = root.querySelector<HTMLElement>(".station-story__display");
  const map = stage?.querySelector<HTMLElement>("[data-station-map]");
  const canvas = map?.querySelector<HTMLCanvasElement>("[data-station-canvas]");
  const still = map?.querySelector<HTMLImageElement>("img");
  const menu = Array.from(root.querySelectorAll<HTMLAnchorElement>("[data-station-nav] a"));
  const steps = menu.map((link) => document.getElementById(link.hash.slice(1)));
  if (!stage || !display || !map || !canvas || !still || !steps.length || steps.some((step) => !step)) return;

  const pointer = matchMedia("(hover: hover) and (pointer: fine)");
  const narrow = matchMedia("(max-width: 760px)");
  const photos = Array.from(stage.querySelectorAll<HTMLElement>("[data-station-photo]"));
  const loaded = new Set<string>(["alert"]);
  const fixed = !pointer.matches;
  const device = navigator as Navigator & {
    connection?: { effectiveType?: string; saveData?: boolean };
    deviceMemory?: number;
  };
  const constrained = device.connection?.saveData || /2g|3g/.test(device.connection?.effectiveType ?? "")
    || (device.deviceMemory ?? Infinity) <= 2 || device.hardwareConcurrency <= 2;
  let pen: CanvasRenderingContext2D | null = null;
  let plate: HTMLImageElement | undefined;
  let lens: HTMLImageElement | undefined;

  let active = 0;
  let route = 0;
  let entered = false;
  let requested = false;
  let dots: Float32Array | undefined;
  let screen = 0;
  let readingLine = 0;
  let needsFrame = true;
  let frame = 0;
  let yaw = 0;
  let pitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  let lastRoute = -1;
  let frameScale = 1;
  let lastY = -1;
  let contextLost = false;

  function showActive(index: number) {
    const key = steps[index]?.dataset.stationStep;
    if (!stage || !key) return;
    active = index;
    root.dataset.stationActive = key;
    menu.forEach((link, position) => {
      if (index === position) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
    // Keep the prior image visible until the next requested photograph can draw.
    if (loaded.has(key)) stage.dataset.stationScene = key;
  }

  for (const photo of photos) {
    const image = photo.querySelector("img");
    const key = photo.dataset.stationPhoto;
    if (!image || !key) continue;
    const displayReady = () => {
      if (!image.naturalWidth) return;
      loaded.add(key);
      if (steps[active]?.dataset.stationStep === key) showActive(active);
    };
    if (image.complete) displayReady();
    image.addEventListener("load", displayReady);
  }

  function updateStill() {
    if (!map || !still) return;
    map.toggleAttribute("data-station-missing", still.complete && !still.naturalWidth);
  }
  still.addEventListener("load", updateStill);
  still.addEventListener("error", updateStill);
  updateStill();

  function queue() {
    if (frame || !entered || document.hidden) return;
    frame = requestAnimationFrame(update);
  }

  function loadGlobe() {
    if (!canvas || requested || !motionEnabled() || constrained || document.hidden) return;
    requested = true;
    pen = canvas.getContext("2d",fixed ? {willReadFrequently:true} : {});
    if (!pen) return;
    const opticalGlass = new Image();
    opticalGlass.decoding = "async";
    opticalGlass.src = "/images/glass-800.webp";
    void opticalGlass.decode().then(() => {
      lens = opticalGlass;
      needsFrame = true;
      queue();
    }).catch(() => {});
    if (fixed) {
      const base = new Image();
      base.src = "/station/sphere-800.webp";
      void base.decode().then(() => {
        plate = base;
        dots = new Float32Array(0);
        needsFrame = true;
        queue();
      }).catch(() => {});
      return;
    }
    void fetch("/station/land-points.bin")
      .then((response) => {
        if (!response.ok) throw new Error("The map still is ready.");
        return response.arrayBuffer();
      })
      .then((buffer) => {
        if (buffer.byteLength % 4 || buffer.byteLength < 400 || buffer.byteLength > 70_000) return;
        dots = decodePoints(buffer);
        needsFrame = true;
        queue();
      })
      .catch(() => {
        // Responsive still and ordinary step links survive failed requests.
      });
  }

  function resize() {
    if (!map || !display || !canvas) return;
    const width = map.clientWidth;
    const height = display.offsetHeight;
    screen = window.innerHeight;
    const header = document.querySelector(".masthead")?.clientHeight ?? 0;
    const space = narrow.matches ? Math.min(screen * .68, screen - 212) : screen * .94;
    const pinned = !constrained && motionEnabled() && screen > 510 && height + header < space;
    root.toggleAttribute("data-station-pin", pinned);
    if (narrow.matches && pinned) root.style.setProperty("--station-step-offset", (height + 9) + "px");
    else root.style.removeProperty("--station-step-offset");
    const landing = parseFloat(getComputedStyle(steps[0]!).scrollMarginTop);
    readingLine = Math.max(landing + 24, screen * (narrow.matches || screen <= 510 ? .21 : .51));

    if (!pen || !motionEnabled()) return queue();
    const ratio = Math.min(fixed ? 1.75 : 2, window.devicePixelRatio || 1);
    frameScale = Math.min(width * ratio, 1440) / stationPlot.width;
    const pixelWidth = Math.max(1, Math.round(stationPlot.width * frameScale));
    const pixelHeight = Math.max(1, Math.round(stationPlot.height * frameScale));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      needsFrame = true;
    }
    queue();
  }

  function update() {
    frame = 0;
    if (!entered || document.hidden || !stage || !map || !display || !canvas) return;

    const mobileStage = narrow.matches && root.hasAttribute("data-station-pin");
    const line = mobileStage
      ? Math.max(screen * .22, Math.min(screen * .78, display.getBoundingClientRect().bottom + 54))
      : readingLine;
    let index = 0;
    for (let i = 1; i < steps.length; i++) {
      if ((steps[i]?.getBoundingClientRect().top ?? Infinity) < line) index = i;
    }
    if (index !== active) showActive(index);

    if (!motionEnabled() || contextLost || !pen || !dots || stage.dataset.stationScene !== "alert" || !frameScale) return;
    const mapRect = canvas.getBoundingClientRect();
    // Uncover the lens first. The old timing spent most of the signal
    // underneath the bottom of the viewport, before the shop was visible.
    const start = screen - Math.min(screen * .43, mapRect.height * .68);
    const distance = Math.max(92, Math.min(screen * .36, mapRect.height * .54));
    const arrival = clamp((start - mapRect.top) / distance);
    const first = steps[0]?.getBoundingClientRect();
    const second = steps[1]?.getBoundingClientRect();
    const travel = first && second
      ? clamp((line + 100 - first.top) / Math.max(1, second.top - first.top) * 1.3)
      : 1;
    route = clamp(Math.max(arrival, travel));
    const moving = Math.abs(targetYaw - yaw) > .04 || Math.abs(targetPitch - pitch) > .04;
    yaw += (targetYaw - yaw) * .19;
    pitch += (targetPitch - pitch) * .19;

    if (moving || needsFrame || Math.abs(route - lastRoute) > .003) {
      const scaleX = canvas.width / stationPlot.width;
      const scaleY = canvas.height / stationPlot.height;
      pen.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      const city = paintStation(pen, dots, {
        yaw,
        pitch,
        lightX: yaw / 7,
        lightY: pitch / 5,
        route,
        arrival: Math.max(0, 1 - Math.abs(route - .94) * 36),
        plate,
        lens,
        lensOpacity: clamp(1 - (route - .10) * 2.2),
      });
      map.style.setProperty("--station-pin-x", percent(city.x, stationPlot.width));
      map.style.setProperty("--station-pin-y", percent(city.y, stationPlot.height));
      map.setAttribute("data-station-live", "");
      map.toggleAttribute("data-station-arrival", route >= .94);
      needsFrame = false;
      lastRoute = route;
    }
    if (moving && !document.hidden) queue();
  }

  stage.addEventListener("pointermove", (event) => {
    if (!pen || fixed || !pointer.matches || !motionEnabled() || event.pointerType === "touch" || stage.dataset.stationScene !== "alert") return;
    const bounds = stage.getBoundingClientRect();
    targetYaw = (clamp((event.clientX - bounds.left) / bounds.width) - .5) * 13;
    targetPitch = (clamp((event.clientY - bounds.top) / bounds.height) - .5) * 9;
    queue();
  }, { passive: true });
  stage.addEventListener("pointerleave", () => {
    targetYaw = 0;
    targetPitch = 0;
    queue();
  }, { passive: true });

  // The browser can centre the next Tab target behind the pinned photograph.
  // Show its full step when it fits, otherwise keep the link in the lower pane.
  root.addEventListener('focusin', (event) => {
    const link = event.target;
    if (!narrow.matches || !root.hasAttribute('data-station-pin') ||
        !(link instanceof HTMLAnchorElement) || !link.matches(':focus-visible')) return;
    const step = link.closest('[data-station-step]');
    if (!step) return;
    const rect = link.getBoundingClientRect();
    if (rect.top < display.getBoundingClientRect().bottom + 8 || rect.bottom > innerHeight - 8) {
      const top = step.getBoundingClientRect().top - parseFloat(getComputedStyle(step).scrollMarginTop);
      window.scrollBy({top:Math.max(top, rect.bottom + 12 - innerHeight), behavior:'instant'});
    }
  });

  menu.forEach((link, index) => {
    link.addEventListener("click", () => {
      // Selection updates immediately. The link retains native fragment
      // navigation, its keyboard behavior and the browser's Back button.
      showActive(index);
    });
  });

  window.addEventListener('prestige:motion', () => {
    if (!motionEnabled()) {
      yaw = pitch = targetYaw = targetPitch = 0;
      map.removeAttribute("data-station-live");
      map.removeAttribute("data-station-arrival");
      map.style.removeProperty("--station-pin-x");
      map.style.removeProperty("--station-pin-y");
      needsFrame = true;
    } else if (entered) loadGlobe();
    resize();
    queue();
  });

  canvas.addEventListener("contextlost", () => {
    contextLost = true;
    map.removeAttribute("data-station-live");
    map.removeAttribute("data-station-arrival");
    map.style.removeProperty("--station-pin-x");
    map.style.removeProperty("--station-pin-y");
  });
  canvas.addEventListener("contextrestored", () => {
    contextLost = false;
    needsFrame = true;
    queue();
  });

  root.setAttribute("data-station-ready", "");
  const observer = new IntersectionObserver(([entry]) => {
    entered = entry.isIntersecting;
    if (entered) {
      loadGlobe();
      resize();
      queue();
    }
  }, { rootMargin: "250px 0px" });
  observer.observe(root);
  const resizer = new ResizeObserver(resize);
  resizer.observe(display);
  resizer.observe(map);
  window.addEventListener("scroll", () => {
    if (lastY === window.scrollY) return;
    lastY = window.scrollY;
    queue();
  }, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pageshow", queue);
  window.addEventListener("hashchange", () => {
    const index = menu.findIndex(link => link.hash === location.hash);
    if (index < 0) return;
    // Some WebKit history traversals restore the last keyboard focus position
    // instead of the panel named by the URL. Reconcile after native restoration.
    requestAnimationFrame(() => {
      if (menu[index].hash !== location.hash) return;
      const step = steps[index];
      if (!step) return;
      const top = step.getBoundingClientRect().top;
      const margin = parseFloat(getComputedStyle(step).scrollMarginTop);
      if (Math.abs(top - margin) > 36) step.scrollIntoView({block:'start',behavior:'instant'});
      showActive(index);
      queue();
    });
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (entered) {
      loadGlobe();
      resize();
    }
  });

  const stepOnArrival = menu.findIndex((link) => link.hash === location.hash);
  showActive(Math.max(0, stepOnArrival));
  resize();
}

export function initializeStationStories() {
  document.querySelectorAll<HTMLElement>("[data-station-story]").forEach(installStationStory);
}
