/* ============================================================
   COSMOS Space Dashboard - Assignment 11
   3 sections: Today in Space (NASA APOD) | Launches (SpaceDevs) | Planets (Solar System OpenData)
   ============================================================ */

/* ---------- 1) الإعدادات (Config) ---------- */
// مفتاح NASA: DEMO_KEY شغال للتجربة الخفيفة. لو عايزة مفتاحك: https://api.nasa.gov  وحطيه هنا بدل DEMO_KEY
const NASA_API_KEY = "tjtKfQt7nzRNMzBwrGDgjWbmHJHzrgTpqJzqLjkP";
const APOD_URL = "https://api.nasa.gov/planetary/apod";
const LAUNCHES_URL = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";
const PLANETS_URL = "https://solar-system-opendata-proxy.vercel.app/api/planets";
const AU_IN_KM = 149597870.7; // الوحدة الفلكية بالكيلومتر

/* ---------- 2) الحالة (State) ---------- */
let planets = [];
let launches = [];

/* ---------- 3) دوال مساعدة (Helpers) ---------- */
const $ = (id) => document.getElementById(id);

// fetch مع مهلة زمنية + فحص response.ok عشان أي فشل يتحول لـ Error واضح
async function getJSON(url, timeoutMs = 20000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// رسالة مفهومة للمستخدم حسب نوع الخطأ
function friendlyError(err) {
  if (err.name === "AbortError") return "The request took too long. Please check your connection.";
  if (err.status === 429) return "Too many requests (API rate limit). Wait a bit or use your own NASA key.";
  if (err.status === 403 || err.status === 401) return "The API key was rejected. Check your key.";
  if (err.status >= 500) return "The server is having a problem right now.";
  if (err.status === 404 || err.status === 400) return "No data was found for this request.";
  return "Network error. Please check your internet connection.";
}

// بلوك خطأ + زر Retry
function errorBlock(title, err, retryFn) {
  const id = "retry-" + Math.random().toString(36).slice(2, 8);
  setTimeout(() => {
    const b = $(id);
    if (b) b.addEventListener("click", retryFn);
  }, 0);
  return `
    <div class="col-span-full text-center py-12">
      <i class="fas fa-exclamation-triangle text-red-400 text-4xl mb-4"></i>
      <p class="text-slate-300 text-lg">${title}</p>
      <p class="text-slate-500 text-sm mt-2">${friendlyError(err)}</p>
      <button id="${id}" class="mt-4 px-4 py-2 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold text-sm">
        <i class="fas fa-redo mr-2"></i>Try again
      </button>
    </div>`;
}

const fmtNum = (n, d = 2) => Number(n).toLocaleString("en-US", { maximumFractionDigits: d });

// حماية من أي نص جاي من الـ API قبل ما نحطه في innerHTML
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ألوان حالة الرحلة (inline عشان مش معتمدين على كلاسات Tailwind المحذوفة من ملف الـ CSS)
function statusColor(abbrev) {
  return { Go: "#22c55e", Success: "#22c55e", TBD: "#eab308", TBC: "#eab308", Hold: "#ef4444", Failure: "#ef4444" }[abbrev] || "#3b82f6";
}

/* ---------- 4) السايد بار والتنقل ---------- */
function initNavigation() {
  const links = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll(".app-section");

  function show(name) {
    sections.forEach((s) => s.classList.add("hidden"));
    document.querySelectorAll(`[data-section="${name}"]`).forEach((s) => {
      if (s.classList.contains("app-section")) s.classList.remove("hidden");
    });
    links.forEach((l) => {
      const active = l.dataset.section === name;
      l.classList.toggle("bg-blue-500/10", active);
      l.classList.toggle("text-blue-400", active);
      l.classList.toggle("text-slate-300", !active);
      l.classList.toggle("hover:bg-slate-800", !active);
    });
    window.scrollTo(0, 0);
  }

  links.forEach((l) =>
    l.addEventListener("click", (e) => {
      e.preventDefault();
      show(l.dataset.section);
      closeSidebar();
    })
  );
  show("today-in-space");
}

let overlay = null;
function closeSidebar() {
  $("sidebar").classList.remove("sidebar-open");
  if (overlay) { overlay.remove(); overlay = null; }
}
function initSidebarToggle() {
  const sidebar = $("sidebar");
  $("sidebar-toggle").addEventListener("click", () => {
    if (sidebar.classList.contains("sidebar-open")) return closeSidebar();
    sidebar.classList.add("sidebar-open");
    overlay = document.createElement("div");
    overlay.className = "sidebar-overlay";
    overlay.addEventListener("click", closeSidebar);
    document.body.appendChild(overlay);
  });
}

/* ============================================================
   السكشن 1: Today in Space (NASA APOD)
   ============================================================ */
function toISODate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function prettyDate(iso, opts = { year: "numeric", month: "long", day: "numeric" }) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", opts);
}

function apodLoading() {
  // نرجّع النصوص لحالة التحميل عشان ما يفضلش أي نص قديم ظاهر
  $("apod-title").textContent = "Loading...";
  $("apod-explanation").textContent = "Loading description...";
  $("apod-date-detail").innerHTML = `<i class="far fa-calendar mr-2"></i>Loading...`;
  $("apod-date-info").textContent = "Loading...";
  $("apod-copyright").classList.add("hidden");
  $("apod-image-container").innerHTML = `
    <div id="apod-loading" class="text-center">
      <i class="fas fa-spinner fa-spin text-4xl text-blue-400 mb-4"></i>
      <p class="text-slate-400">Loading image...</p>
    </div>`;
}

/* لو خدمة APOD نفسها واقعة عند ناسا، بنجيب صورة تانية من مكتبة صور ناسا (من غير مفتاح) */
const NASA_IMAGES_FALLBACK = "https://images-api.nasa.gov/search?nasa_id=PIA12348";

async function loadApodFallback(date) {
  const res = await fetch(NASA_IMAGES_FALLBACK);
  if (!res.ok) throw new Error("fallback failed");
  const json = await res.json();
  const item = json.collection.items[0];
  const meta = item.data[0];
  const href = item.links[0].href;
  const pretty = prettyDate(date || toISODate(new Date()));

  $("apod-title").textContent = meta.title;
  $("apod-explanation").textContent =
    "NASA's Astronomy Picture of the Day service is not responding right now, so this is another image from NASA's own library. " +
    (meta.description || "");
  $("apod-date").textContent = `NASA image library - ${pretty}`;
  $("apod-date-detail").innerHTML = `<i class="far fa-calendar mr-2"></i>${pretty}`;
  $("apod-date-info").textContent = pretty;
  $("apod-media-type").textContent = "Image";
  $("apod-copyright").classList.add("hidden");
  $("apod-image-container").innerHTML =
    `<img id="apod-image" class="w-full h-full object-cover" src="${esc(href)}" alt="${esc(meta.title)}" />`;
}

async function loadApod(date = null) {
  apodLoading();
  try {
    let url = `${APOD_URL}?api_key=${NASA_API_KEY}`;
    if (date) url += `&date=${date}`;

    // محاولة تانية تلقائية لو السيرفر وقع لحظياً (5xx)
    let data;
    try {
      data = await getJSON(url);
    } catch (e) {
      if (e.status >= 500 || e.name === "TypeError") data = await getJSON(url);
      else throw e;
    }
    renderApod(data);
  } catch (err) {
    console.error("APOD error:", err);
    // قبل ما نعرض رسالة خطأ، نحاول نجيب صورة بديلة من مكتبة ناسا
    try {
      await loadApodFallback(date);
      return;
    } catch (fallbackErr) {
      console.error("APOD fallback failed:", fallbackErr);
    }
    $("apod-title").textContent = "Could not load the picture";
    $("apod-explanation").textContent = friendlyError(err);
    $("apod-date").textContent = "Astronomy Picture of the Day - unavailable";
    $("apod-date-detail").innerHTML = `<i class="far fa-calendar mr-2"></i>--`;
    $("apod-date-info").textContent = "--";
    $("apod-media-type").textContent = "--";
    $("apod-image-container").innerHTML = `<div class="text-center">${errorBlock("Failed to load the image", err, () => loadApod(date))}</div>`;
  }
}

function renderApod(data) {
  const box = $("apod-image-container");
  const pretty = prettyDate(data.date);

  $("apod-date").textContent = `Astronomy Picture of the Day - ${pretty}`;
  $("apod-date-detail").innerHTML = `<i class="far fa-calendar mr-2"></i>${pretty}`;
  $("apod-date-info").textContent = pretty;
  $("apod-title").textContent = data.title;
  $("apod-explanation").textContent = data.explanation;
  $("apod-media-type").textContent = data.media_type === "video" ? "Video" : "Image";

  const copy = $("apod-copyright");
  if (data.copyright) {
    copy.innerHTML = `<i class="fas fa-copyright mr-1"></i>Copyright: ${esc(data.copyright.trim())}`;
    copy.classList.remove("hidden");
  } else {
    copy.classList.add("hidden");
  }

  if (data.media_type === "image") {
    box.innerHTML = `
      <img id="apod-image" class="w-full h-full object-cover" src="${esc(data.url)}" alt="${esc(data.title)}" />
      <div class="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
        <div class="absolute bottom-6 left-6 right-6">
          <a href="${esc(data.hdurl || data.url)}" target="_blank" rel="noopener" class="block w-full py-3 bg-white/10 backdrop-blur-md rounded-lg font-semibold hover:bg-white/20 transition-colors text-center">
            <i class="fas fa-expand mr-2"></i>View Full Resolution
          </a>
        </div>
      </div>`;
    $("apod-image").addEventListener("error", () => {
      box.innerHTML = `<div class="text-center"><i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i><p class="text-slate-400">The image could not be displayed</p></div>`;
    });
  } else if (data.media_type === "video") {
    box.innerHTML = `<iframe src="${esc(data.url)}" class="w-full h-full" frameborder="0" allowfullscreen></iframe>`;
  } else {
    box.innerHTML = `<p class="text-slate-400">Unsupported media type</p>`;
  }
}

function initApodControls() {
  const input = $("apod-date-input");
  const wrapper = input.closest(".date-input-wrapper");
  const today = toISODate(new Date());
  input.max = today;
  input.value = today;

  const label = (v) => wrapper.setAttribute("data-date", v ? prettyDate(v, { year: "numeric", month: "short", day: "numeric" }) : "Select a date");
  label(today);

  input.addEventListener("change", () => label(input.value));
  input.addEventListener("keypress", (e) => { if (e.key === "Enter" && input.value) loadApod(input.value); });
  $("load-date-btn").addEventListener("click", () => { if (input.value) loadApod(input.value); });
  $("today-apod-btn").addEventListener("click", () => { input.value = today; label(today); loadApod(); });
}

/* ============================================================
   السكشن 2: Launches (SpaceDevs)
   ============================================================ */
async function loadLaunches() {
  $("featured-launch").innerHTML = `<div class="text-center py-12"><i class="fas fa-spinner fa-spin text-4xl text-blue-400 mb-4"></i><p class="text-slate-400">Loading launches...</p></div>`;
  $("launches-grid").innerHTML = "";
  try {
    const data = await getJSON(LAUNCHES_URL, 30000);
    launches = data.results || [];
    if (!launches.length) throw Object.assign(new Error("empty"), { status: 404 });

    $("launches-count").textContent = `${launches.length} Launches`;
    $("launches-count-mobile").textContent = launches.length;
    renderFeaturedLaunch(launches[0]);
    renderLaunchGrid(launches.slice(1));
  } catch (err) {
    console.error("Launches error:", err);
    $("featured-launch").innerHTML = errorBlock("Failed to load launches", err, loadLaunches);
    $("launches-grid").innerHTML = "";
  }
}

function launchParts(l) {
  const d = new Date(l.net);
  return {
    d,
    longDate: d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
    shortDate: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    time: d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC",
    days: Math.ceil((d - new Date()) / 86400000),
    status: l.status?.abbrev || "TBD",
    provider: l.launch_service_provider?.name || "Unknown",
    rocket: l.rocket?.configuration?.name || "N/A",
    pad: l.pad?.location?.name || "Unknown",
    country: l.pad?.location?.country?.name || "Unknown",
  };
}

function renderFeaturedLaunch(l) {
  const p = launchParts(l);
  const c = statusColor(p.status);
  const img = l.image?.image_url || l.image?.thumbnail_url || "";
  const box = (icon, label, val, extra = "") => `
    <div class="bg-slate-900/50 rounded-xl p-4">
      <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas ${icon}"></i>${label}</p>
      <p class="font-semibold ${extra}">${esc(val)}</p>
    </div>`;

  $("featured-launch").innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i>Featured Launch
              </span>
              <span class="px-4 py-1.5 rounded-full text-sm font-semibold" style="background:${c}33;color:${c}">${esc(p.status)}</span>
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${esc(l.name)}</h3>
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2"><i class="fas fa-building"></i><span>${esc(p.provider)}</span></div>
              <div class="flex items-center gap-2"><i class="fas fa-rocket"></i><span>${esc(p.rocket)}</span></div>
            </div>
            ${p.days > 0 ? `
            <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
              <i class="fas fa-clock text-2xl text-blue-400"></i>
              <div>
                <p class="text-2xl font-bold text-blue-400">${p.days}</p>
                <p class="text-xs text-slate-400">Days Until Launch</p>
              </div>
            </div>` : ""}
            <div class="grid xl:grid-cols-2 gap-4 mb-6">
              ${box("fa-calendar", "Launch Date", p.longDate)}
              ${box("fa-clock", "Launch Time", p.time)}
              ${box("fa-map-marker-alt", "Location", p.pad, "text-sm")}
              ${box("fa-globe", "Country", p.country)}
            </div>
            <p class="text-slate-300 leading-relaxed mb-6">${esc(l.mission?.description || "Mission details will be available closer to launch date.")}</p>
          </div>
          <div class="flex flex-col md:flex-row gap-3">
            <button class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
              <i class="fas fa-info-circle"></i>View Full Details
            </button>
            <div class="icons self-end md:self-center">
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button>
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"><i class="fas fa-bell"></i></button>
            </div>
          </div>
        </div>
        <div class="relative">
          ${img ? `
          <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50">
            <img src="${esc(img)}" alt="${esc(l.name)}" class="w-full h-full object-cover" data-fallback="1" />
            <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
          </div>` : `
          <div class="flex items-center justify-center h-full min-h-[400px] bg-slate-900/50 rounded-2xl">
            <div class="text-center"><i class="fas fa-rocket text-6xl text-slate-700 mb-4"></i><p class="text-slate-500">No image available</p></div>
          </div>`}
        </div>
      </div>
    </div>`;
  attachImageFallbacks($("featured-launch"));
}

function renderLaunchGrid(list) {
  $("launches-grid").innerHTML = list.map((l) => {
    const p = launchParts(l);
    const c = statusColor(p.status);
    const img = l.image?.thumbnail_url || l.image?.image_url || "";
    const badge = `<span class="px-3 py-1 text-white backdrop-blur-sm rounded-full text-xs font-semibold" style="background:${c}e6">${esc(p.status)}</span>`;
    const row = (icon, txt, cls = "") => `
      <div class="flex items-center gap-2 text-sm">
        <i class="fas ${icon} text-slate-500 w-4"></i><span class="text-slate-300 ${cls}">${esc(txt)}</span>
      </div>`;
    return `
    <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
      <div class="relative h-48 overflow-hidden bg-slate-900/50 ${img ? "" : "flex items-center justify-center"}">
        ${img
          ? `<img src="${esc(img)}" alt="${esc(l.name)}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" data-fallback="1" />`
          : `<i class="fas fa-rocket text-5xl text-slate-700"></i>`}
        <div class="absolute top-3 right-3">${badge}</div>
      </div>
      <div class="p-5">
        <div class="mb-3">
          <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${esc(l.name)}</h4>
          <p class="text-sm text-slate-400 flex items-center gap-2"><i class="fas fa-building text-xs"></i>${esc(p.provider)}</p>
        </div>
        <div class="space-y-2 mb-4">
          ${row("fa-calendar", p.shortDate)}
          ${row("fa-clock", p.time)}
          ${row("fa-rocket", p.rocket)}
          ${row("fa-map-marker-alt", p.pad, "line-clamp-1")}
        </div>
        <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
          <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">Details</button>
          <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button>
        </div>
      </div>
    </div>`;
  }).join("");
  attachImageFallbacks($("launches-grid"));
}

// لو صورة الرحلة فشلت نحط صورة بديلة من الـ assets
function attachImageFallbacks(root) {
  root.querySelectorAll("img[data-fallback]").forEach((img) =>
    img.addEventListener("error", () => {
      img.onerror = null;
      img.src = "assets/images/launch-placeholder.png";
    }, { once: true })
  );
}

/* ============================================================
   السكشن 3: Planets (Solar System OpenData)
   ============================================================ */
const PLANET_COLORS = { mercury: "#eab308", venus: "#f97316", earth: "#3b82f6", mars: "#ef4444", jupiter: "#fb923c", saturn: "#facc15", uranus: "#06b6d4", neptune: "#2563eb" };
const PLANET_DOT = { mercury: "#6b7280", venus: "#fb923c", earth: "#3b82f6", mars: "#ef4444", jupiter: "#fdba74", saturn: "#fde047", uranus: "#22d3ee", neptune: "#2563eb" };
const PLANET_DESC = {
  mercury: "Mercury is the smallest planet in the Solar System and the closest to the Sun. Its orbit takes only 87.97 Earth days, the shortest of all the planets.",
  venus: "Venus is the second planet from the Sun and the hottest, thanks to its thick carbon dioxide atmosphere. It is the brightest natural object in the night sky after the Moon.",
  earth: "Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 71% of its surface is covered with water.",
  mars: 'Mars is the fourth planet from the Sun, often called the "Red Planet" because of the iron oxide on its surface. It is the second-smallest planet in the Solar System.',
  jupiter: "Jupiter is the fifth planet from the Sun and the largest in the Solar System, a gas giant more massive than all the other planets combined.",
  saturn: "Saturn is the sixth planet from the Sun and the second-largest. It is a gas giant best known for its extensive ring system.",
  uranus: "Uranus is the seventh planet from the Sun. It is an ice giant that rotates on its side, with an extreme axial tilt.",
  neptune: "Neptune is the eighth and farthest known planet from the Sun. It is an ice giant with the strongest winds in the Solar System.",
};

const planetKey = (p) => p.englishName.toLowerCase();
const planetImg = (p) => `assets/images/${planetKey(p)}.png`;
const planetType = (k) => (["jupiter", "saturn"].includes(k) ? ["Gas Giant", "#a855f780", "#c084fc"] : ["uranus", "neptune"].includes(k) ? ["Ice Giant", "#3b82f680", "#60a5fa"] : ["Terrestrial", "#f9731680", "#fb923c"]);
const massKg = (m) => (m ? m.massValue * Math.pow(10, m.massExponent) : 0);

async function loadPlanets() {
  $("planets-grid").innerHTML = `<div class="col-span-full text-center py-8"><i class="fas fa-spinner fa-spin text-3xl text-blue-400"></i></div>`;
  try {
    const data = await getJSON(PLANETS_URL, 30000);
    // نفلتر الكواكب بس (isPlanet) ونرتبها حسب البعد عن الشمس
    planets = (data.bodies || []).filter((b) => b.isPlanet === true).sort((a, b) => a.semimajorAxis - b.semimajorAxis);
    if (!planets.length) throw Object.assign(new Error("empty"), { status: 404 });
    renderPlanetCards();
    renderComparison();
    showPlanet(planets.find((p) => planetKey(p) === "earth") || planets[0]);
  } catch (err) {
    console.error("Planets error:", err);
    $("planets-grid").innerHTML = errorBlock("Failed to load planets data", err, loadPlanets);
    $("planet-comparison-tbody").innerHTML = `<tr><td colspan="7" class="px-6 py-6 text-center text-slate-400">No data available</td></tr>`;
  }
}

function renderPlanetCards() {
  $("planets-grid").innerHTML = planets.map((p) => {
    const k = planetKey(p), col = PLANET_COLORS[k] || "#64748b";
    return `
    <div class="planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 transition-all cursor-pointer group" data-planet-id="${esc(p.id)}"
         onmouseover="this.style.borderColor='${col}80'" onmouseout="this.style.borderColor='#334155'">
      <div class="relative mb-3 h-24 flex items-center justify-center">
        <img class="w-20 h-20 object-contain group-hover:scale-110 transition-transform" src="${planetImg(p)}" alt="${esc(p.englishName)}" />
      </div>
      <h4 class="font-semibold text-center text-sm">${esc(p.englishName)}</h4>
      <p class="text-xs text-slate-400 text-center">${(p.semimajorAxis / AU_IN_KM).toFixed(2)} AU</p>
    </div>`;
  }).join("");
  document.querySelectorAll(".planet-card").forEach((card) =>
    card.addEventListener("click", () => {
      const p = planets.find((x) => x.id === card.dataset.planetId);
      if (p) showPlanet(p);
    })
  );
}

function renderComparison() {
  const earthMass = massKg(planets.find((p) => planetKey(p) === "earth")?.mass) || 1;
  $("planet-comparison-tbody").innerHTML = planets.map((p) => {
    const k = planetKey(p), [type, bg, fg] = planetType(k);
    const orbit = p.sideralOrbit > 365 ? `${(p.sideralOrbit / 365.25).toFixed(1)} years` : `${fmtNum(p.sideralOrbit, 0)} days`;
    const td = "px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap";
    return `
    <tr class="hover:bg-slate-800/30 transition-colors ${k === "earth" ? "bg-blue-500/5" : ""}">
      <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">
        <div class="flex items-center space-x-2 md:space-x-3">
          <div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color:${PLANET_DOT[k] || "#64748b"}"></div>
          <span class="font-semibold text-sm md:text-base whitespace-nowrap">${esc(p.englishName)}</span>
        </div>
      </td>
      <td class="${td}">${(p.semimajorAxis / AU_IN_KM).toFixed(2)}</td>
      <td class="${td}">${fmtNum(p.meanRadius * 2, 0)}</td>
      <td class="${td}">${(massKg(p.mass) / earthMass).toFixed(3)}</td>
      <td class="${td}">${orbit}</td>
      <td class="${td}">${p.moons ? p.moons.length : 0}</td>
      <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap"><span class="px-2 py-1 rounded text-xs" style="background-color:${bg};color:${fg}">${type}</span></td>
    </tr>`;
  }).join("");
}

function showPlanet(p) {
  const k = planetKey(p);
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  const na = (v, f) => (v === undefined || v === null || v === 0 ? "N/A" : f(v));

  $("planet-detail-image").src = planetImg(p);
  $("planet-detail-image").alt = p.englishName;
  set("planet-detail-name", p.englishName);
  set("planet-detail-description", PLANET_DESC[k] || `${p.englishName} is a fascinating body in our Solar System.`);

  set("planet-distance", na(p.semimajorAxis, (v) => `${(v / 1e6).toFixed(1)}M km`));
  set("planet-radius", na(p.meanRadius, (v) => `${fmtNum(v, 0)} km`));
  set("planet-mass", p.mass ? `${p.mass.massValue} × 10^${p.mass.massExponent} kg` : "N/A");
  set("planet-density", na(p.density, (v) => `${v.toFixed(2)} g/cm³`));
  set("planet-orbital-period", na(p.sideralOrbit, (v) => `${fmtNum(v)} days`));
  set("planet-rotation", na(p.sideralRotation, (v) => `${fmtNum(v)} hours`));
  set("planet-moons", p.moons ? p.moons.length : 0);
  set("planet-gravity", na(p.gravity, (v) => `${v.toFixed(2)} m/s²`));

  set("planet-discoverer", p.discoveredBy || "Known since antiquity");
  set("planet-discovery-date", p.discoveryDate || "Ancient times");
  set("planet-body-type", p.bodyType || "Planet");
  set("planet-volume", p.vol ? `${p.vol.volValue} × 10^${p.vol.volExponent} km³` : "N/A");

  set("planet-perihelion", na(p.perihelion, (v) => `${(v / 1e6).toFixed(1)}M km`));
  set("planet-aphelion", na(p.aphelion, (v) => `${(v / 1e6).toFixed(1)}M km`));
  set("planet-eccentricity", na(p.eccentricity, (v) => v.toFixed(5)));
  set("planet-inclination", (p.inclination === undefined || p.inclination === null ? "N/A" : `${p.inclination.toFixed(2)}°`));
  set("planet-axial-tilt", na(p.axialTilt, (v) => `${v.toFixed(2)}°`));
  set("planet-temp", p.avgTemp ? `${Math.round(p.avgTemp - 273.15)}°C` : "N/A");
  set("planet-escape", na(p.escape, (v) => `${(v / 1000).toFixed(2)} km/s`));

  const facts = [];
  if (p.mass) facts.push(`Mass: ${p.mass.massValue} × 10^${p.mass.massExponent} kg`);
  if (p.gravity) facts.push(`Surface gravity: ${p.gravity} m/s²`);
  if (p.density) facts.push(`Density: ${p.density} g/cm³`);
  if (p.axialTilt) facts.push(`Axial tilt: ${p.axialTilt}°`);
  if (p.moons) facts.push(`Has ${p.moons.length} known moon(s)`);
  $("planet-facts").innerHTML = facts.slice(0, 4).map((f) => `
    <li class="flex items-start"><i class="fas fa-check text-green-400 mt-1 mr-2"></i><span class="text-slate-300">${esc(f)}</span></li>`).join("");
}

/* ---------- 5) تشغيل التطبيق ---------- */
window.addEventListener("load", () => {
  initNavigation();
  initSidebarToggle();
  initApodControls();
  loadApod();
  loadLaunches();
  loadPlanets();
});
