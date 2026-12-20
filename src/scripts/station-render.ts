// Orthographic projection of Natural Earth land points. Look through the front
// hemisphere with a small camera offset instead of skewing a flat map.
export const stationPlot = { width: 760, height: 642, x: 429, y: 310, radius: 277 };
const radians = Math.PI / 180;
const property = { x: 103, y: 510 };
const kamloops = vector(-120.33, 50.68);
const latitudeLines = Array.from({ length: 13 }, (_, index) =>
  Array.from({ length: 121 }, (_, step) => vector(-180 + step * 3, -72 + index * 12)),
);
const longitudeLines = Array.from({ length: 24 }, (_, index) =>
  Array.from({ length: 59 }, (_, step) => vector(-180 + index * 15, -87 + step * 3)),
);

function vector(longitude: number, latitude: number) {
  const lat = latitude * radians;
  const lon = longitude * radians;
  const ring = Math.cos(lat);
  return [ring * Math.sin(lon), Math.sin(lat), ring * Math.cos(lon)] as const;
}

export function decodePoints(buffer: ArrayBuffer) {
  const bytes = new DataView(buffer);
  const dots = new Float32Array(Math.floor(bytes.byteLength / 4) * 3);
  for (let i = 0, next = 0; i + 3 < bytes.byteLength; i += 4, next += 3) {
    dots.set(vector(bytes.getInt16(i, true) / 100, bytes.getInt16(i + 2, true) / 100), next);
  }
  return dots;
}

function rgba(red: number, green: number, blue: number, alpha: number) {
  return "rgba(" + red + "," + green + "," + blue + "," + alpha + ")";
}

interface Frame {
  yaw?: number;
  pitch?: number;
  lightX?: number;
  lightY?: number;
  route?: number;
  arrival?: number;
  plate?: CanvasImageSource;
  baseOnly?: boolean;
  lens?: CanvasImageSource;
  lensOpacity?: number;
}

export function paintStation(
  pen: CanvasRenderingContext2D, dots: Float32Array, frame: Frame = {},
) {
  const { width, height, x, y, radius } = stationPlot;
  const longitude = (-103 + (frame.yaw ?? 0)) * radians;
  const latitude = (41 + (frame.pitch ?? 0)) * radians;
  const sinLon = Math.sin(longitude), cosLon = Math.cos(longitude);
  const sinLat = Math.sin(latitude), cosLat = Math.cos(latitude);
  const roll = -7 * radians;
  const sinRoll = Math.sin(roll), cosRoll = Math.cos(roll);
  const shineX = -0.33 + (frame.lightX ?? 0) * .09;
  const shineY = -.50 + (frame.lightY ?? 0) * .08;

  function project(east: number, north: number, straight: number) {
    const forward = straight * cosLon + east * sinLon;
    const right = east * cosLon - straight * sinLon;
    const up = north * cosLat - forward * sinLat;
    const depth = north * sinLat + forward * cosLat;
    return [right * cosRoll - up * sinRoll, up * cosRoll + right * sinRoll, depth];
  }

  pen.clearRect(0, 0, width, height);
  // The camera is fixed on coarse pointers. Cache the same hemisphere at
  // build time and only redraw the moving lens, arc and its endpoint there.
  if (frame.plate) {
    pen.drawImage(frame.plate, 0, 0, width, height);
  } else {
    const haze = pen.createRadialGradient(x, y, radius * .91, x, y, radius * 1.14);
    haze.addColorStop(0, "rgba(96,103,120,.15)");
    haze.addColorStop(.72, "rgba(64,71,86,.022)");
    haze.addColorStop(1, "rgba(27,32,44,0)");
    pen.fillStyle = haze;
    pen.fillRect(0, 0, width, height);

    pen.save();
    pen.beginPath();
    pen.arc(x, y, radius, 0, 2 * Math.PI);
    pen.clip();
    const surface = pen.createRadialGradient(
      x + radius * shineX, y + radius * shineY, 5,
      x + radius * .34, y + radius * .22, radius * 1.23,
    );
    surface.addColorStop(0, "#32343b");
    surface.addColorStop(.32, "#1c1f28");
    surface.addColorStop(.72, "#10131c");
    surface.addColorStop(1, "#050609");
    pen.fillStyle = surface;
    pen.fillRect(x-radius, y-radius, radius*2, radius*2);

    // Latitude and longitude are etched into the sphere and disappear at its limb.
    const grid = pen.createLinearGradient(x - radius, y - radius * .6, x + radius, y + radius);
    grid.addColorStop(0, "rgba(193,204,222,.23)");
    grid.addColorStop(.50, "rgba(132,145,175,.12)");
    grid.addColorStop(1, "rgba(113,126,148,0)");
    pen.strokeStyle = grid;
    pen.lineWidth = .58;
    pen.beginPath();

    function trace(points: Iterable<readonly [number, number, number]>) {
      let drawing = false;
      for (const vertex of points) {
        const [dx, dy, depth] = project(...vertex);
        if (depth < .015) {
          drawing = false;
          continue;
        }
        const px = x + dx * radius;
        const py = y - dy * radius;
        if (drawing) pen.lineTo(px, py);
        else pen.moveTo(px, py);
        drawing = true;
      }
    }
    for (const points of latitudeLines) trace(points);
    for (const points of longitudeLines) trace(points);
    pen.stroke();

    // Light and dot size fall off toward the far edge. Each point stays in world space.
    const toneCount = 20;
    const tones = Array.from({ length: toneCount }, () => new Path2D());
    for (let i = 0; i < dots.length; i += 3) {
      const [dx, dy, depth] = project(dots[i], dots[i + 1], dots[i + 2]);
      if (depth < .035) continue;
      const angle = Math.hypot(dx - shineX, dy + shineY);
      const light = Math.max(.09, 1 - angle * .50);
      const texture = .89 + (i % 7) * .035;
      const opacity = Math.min(.89, (.26 + depth * .55) * light * texture);
      const path = tones[Math.floor(opacity * toneCount)];
      const px = x + dx * radius;
      const py = y - dy * radius;
      const dotRadius = .55 + depth * .74;
      path.moveTo(px + dotRadius, py);
      path.arc(px, py, dotRadius, 0, 2 * Math.PI);
    }
    tones.forEach((path, index) => {
      pen.fillStyle = rgba(225, 232, 242, (index + .5) / toneCount);
      pen.fill(path);
    });
    pen.restore();

    // Light on the top and lower right arcs gives the front hemisphere a glass rim.
    const edge = pen.createLinearGradient(x - radius * .7, y - radius, x + radius * .64, y + radius);
    edge.addColorStop(0, "rgba(220,229,251,.77)");
    edge.addColorStop(.35, "rgba(108,123,154,.21)");
    edge.addColorStop(.69, "rgba(113,121,151,.10)");
    edge.addColorStop(1, "rgba(175,193,227,.47)");
    pen.beginPath();
    pen.arc(x, y, radius, 0, 2 * Math.PI);
    pen.strokeStyle = edge;
    pen.lineWidth = 1.35;
    pen.stroke();
    pen.beginPath();
    pen.arc(x, y, radius - 2.9, -2.43, -.96);
    pen.strokeStyle = "rgba(222,233,252,.13)";
    pen.lineWidth = .85;
    pen.stroke();
  }

  // Match the circumference of the macro glass to the globe so the dots read
  // like the same surface coming into focus on the scroll.
  if (frame.lens && (frame.lensOpacity ?? 0) > .012) {
    pen.save();
    pen.beginPath();
    pen.arc(x, y, radius - .2, 0, 2 * Math.PI);
    pen.clip();
    pen.globalAlpha = frame.lensOpacity ?? 0;
    pen.drawImage(frame.lens, x - radius, y - radius, radius * 2, radius * 2);
    pen.restore();
  }

  const [longitudeOnScreen, latitudeOnScreen] = project(...kamloops);
  const station = { x: x + longitudeOnScreen * radius, y: y - latitudeOnScreen * radius };
  if (frame.baseOnly) return station;
  const start = property;
  const left = { x: start.x + 40, y: start.y - 170 };
  const top = { x: station.x - 112, y: station.y - 66 };
  const fraction = Math.min(1, Math.max(0, frame.route ?? 1));
  const point = (factor: number) => {
    const reverse = 1 - factor;
    const at = (index: "x" | "y") => reverse ** 3 * start[index]
      + 3 * reverse ** 2 * factor * left[index]
      + 3 * reverse * factor ** 2 * top[index] + factor ** 3 * station[index];
    return { x: at("x"), y: at("y") };
  };

  // The endpoint is a single station at city scale. The origin deliberately lies
  // beyond the globe. This connects two roles in an example, with no site data.
  pen.save();
  pen.beginPath();
  pen.moveTo(start.x, start.y);
  pen.bezierCurveTo(left.x, left.y, top.x, top.y, station.x, station.y);
  pen.strokeStyle = "rgba(218,76,83,.29)";
  pen.lineWidth = 1.1;
  pen.stroke();
  const signal = pen.createLinearGradient(start.x, start.y, station.x, station.y);
  signal.addColorStop(0, "#d23f49");
  signal.addColorStop(.5, "#d9424a");
  signal.addColorStop(1, "#ff6b71");
  pen.lineCap = "round";
  pen.lineWidth = 1.6;
  pen.strokeStyle = signal;
  pen.shadowBlur = 7;
  pen.shadowColor = "#d32f39";
  // Dashes connect the illustrative property with the edge of the sphere.
  const run = (a: number, b: number, dashed: boolean) => {
    if (a >= b) return;
    const from = point(a);
    pen.setLineDash(dashed ? [6, 6] : []);
    pen.beginPath();
    pen.moveTo(from.x, from.y);
    for (let i = 1; i <= 40; i++) {
      const p = point(a+(b-a)*i/40);
      pen.lineTo(p.x,p.y);
    }
    pen.stroke();
  };
  run(0,Math.min(.33,fraction),true);
  run(.33,fraction,false);
  pen.restore();

  const tail = point(fraction);
  const flare = pen.createRadialGradient(tail.x, tail.y, 1, tail.x, tail.y, 20);
  flare.addColorStop(0, "rgba(255,76,81,.79)");
  flare.addColorStop(.4, "rgba(242,50,57,.18)");
  flare.addColorStop(1, "rgba(242,50,57,0)");
  pen.fillStyle = flare;
  pen.fillRect(tail.x - 20, tail.y - 20, 40, 40);
  pen.beginPath();
  pen.arc(tail.x, tail.y, 2.45, 0, Math.PI * 2);
  pen.fillStyle = "#fff0ec";
  pen.fill();

  for (const marker of [start, station]) {
    const landing = marker === station;
    pen.beginPath();
    pen.arc(marker.x, marker.y, landing ? 9 + 4 * (frame.arrival ?? 0) : 5.5, 0, Math.PI * 2);
    pen.lineWidth = 1.1;
    pen.strokeStyle = landing ? "rgba(242,114,120,.67)" : "#ab3038";
    pen.stroke();
    pen.beginPath();
    pen.arc(marker.x, marker.y, 2.7, 0, Math.PI * 2);
    pen.fillStyle = landing && fraction < .94 ? "#a7575b" : "#ff686e";
    pen.fill();
  }

  return station;
}
