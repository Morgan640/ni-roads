/**
 * NI Roads — Main Application Controller
 * Ties together Leaflet map, Fog of War canvas, Red road highlights,
 * Web Audio chimes, celebration FX, Weather overlay, Compass, GPS,
 * Upside-down OLED Battery Saver, Demo Drive simulator, Achievements & Settings.
 */

import {
  NI_CENTER,
  NI_BOUNDS,
  NI_ROADS,
  NI_LANDMARKS,
  ACHIEVEMENTS,
  DEMO_ROUTES,
  COUNTIES,
  ROAD_CATEGORIES,
  RANKS
} from './data/ni-roads.js';
import { soundEngine } from './audio.js';
import { FogOfWar } from './fog.js';
import { WeatherEngine, WEATHER_MODES } from './weather.js';
import { SensorManager, bearingBetween, distanceKm } from './sensors.js';
import {
  loadState,
  saveState,
  resetState,
  exportStateJson,
  importStateJson,
  updateStreak,
  ensureDailyChallenge
} from './storage.js';

// ── State ────────────────────────────────────────────────────────────────────
let state = loadState();
ensureDailyChallenge(state, NI_ROADS);
saveState(state);

let map;
let fog;
let weather;
let sensors;
let roadLayers = new Map();
let roadProgressLayers = new Map();
let landmarkMarkers = new Map();
let playerMarker = null;
let currentHeading = 0;
let activeDrawerTab = 'stats';
let roadsFilter = 'all';
let roadsSearch = '';
let hasNewBadge = false;
let batterySaverActive = false;
let saverClockInterval = null;

// Demo drive state
let simActive = false;
let simRaf = null;
let simQueue = [];
let simRoadIndex = 0;
let simSegIndex = 0;
let simSegT = 0;
let simLastFrame = 0;
let simCurrentCoords = null;

// Celebration FX canvas
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas.getContext('2d');
let fxParticles = [];
let fxRipples = [];
let fxRunning = false;

// ── Helpers ──────────────────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);

function formatDist(km) {
  if (state.settings.units === 'mi') {
    return `${(km * 0.621371).toFixed(1)} mi`;
  }
  return `${km.toFixed(1)} km`;
}

function vibrate(pattern) {
  if (!state.settings.hapticsEnabled) return;
  try {
    navigator.vibrate?.(pattern);
  } catch (_) {}
}

function getRank(xp) {
  let current = RANKS[0];
  let next = RANKS[1] || null;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  return { current, next };
}

function weatherIconSvg(condition) {
  switch (condition) {
    case 'clear':
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;
    case 'snow':
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg>`;
    case 'thunder':
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#93c5fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 9"/><polyline points="13 11 9 17 15 17 11 23"/></svg>`;
    case 'fog':
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"><path d="M4 14h16M4 18h12M6 10h12a4 4 0 0 0-8-1"/></svg>`;
    case 'drizzle':
    case 'rain':
    case 'heavy_rain':
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 13v8M8 13v8M12 15v8M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/></svg>`;
    default:
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`;
  }
}

// ── Init Map ─────────────────────────────────────────────────────────────────
function initMap() {
  map = L.map('map', {
    center: NI_CENTER,
    zoom: 9,
    minZoom: 7,
    maxZoom: 17,
    zoomControl: false,
    preferCanvas: true
  });

  // Rich Voyager map so cleared areas burst into color against the grey fog
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(map);

  // Custom panes so travelled red roads & player sit crisply above Fog of War
  map.createPane('ni-roads-pane');
  map.createPane('ni-player-pane');
  map.getPane('ni-roads-pane').classList.add('leaflet-ni-roads-pane');
  map.getPane('ni-player-pane').classList.add('leaflet-ni-player-pane');

  fog = new FogOfWar(map, $('fog-canvas'));
  fog.setOpacity(state.settings.fogOpacity);
  fog.setDefaultRadius(state.settings.revealRadiusMeters);

  // Apply saved road color CSS variable
  document.documentElement.style.setProperty('--road-red', state.settings.roadColor);

  renderRoads();
  renderLandmarks();
  syncFogData();

  if (state.lastPosition) {
    setPlayerMarker(state.lastPosition[0], state.lastPosition[1], 0);
  }

  // Fit NI cleanly on first load
  map.fitBounds(NI_BOUNDS, { padding: [36, 36] });
}

function renderRoads() {
  for (const road of NI_ROADS) {
    const isDone = state.completedRoads.includes(road.id);
    const meta = ROAD_CATEGORIES[road.category] || ROAD_CATEGORIES.trunk;

    // Subtle hint line underneath fog
    const baseLine = L.polyline(road.coords, {
      color: isDone ? state.settings.roadColor : 'rgba(210, 220, 232, 0.32)',
      weight: isDone ? meta.weight + 1 : 2.2,
      opacity: isDone ? 0.96 : 0.72,
      dashArray: isDone ? null : '5 7',
      lineCap: 'round',
      lineJoin: 'round',
      pane: isDone ? 'ni-roads-pane' : 'overlayPane'
    }).addTo(map);

    baseLine.bindPopup(() => buildRoadPopup(road));
    roadLayers.set(road.id, baseLine);

    // Partial progress red overlay line for roads currently in progress
    const partialLine = L.polyline([], {
      color: state.settings.roadColor,
      weight: meta.weight,
      opacity: 0.95,
      lineCap: 'round',
      lineJoin: 'round',
      pane: 'ni-roads-pane'
    }).addTo(map);
    roadProgressLayers.set(road.id, partialLine);
  }
}

function buildRoadPopup(road) {
  const isDone = state.completedRoads.includes(road.id);
  const visited = state.roadProgress[road.id] || [];
  const pct = isDone ? 100 : Math.round((visited.length / road.coords.length) * 100);
  const div = document.createElement('div');
  div.style.cssText = 'font-family:Inter,sans-serif;min-width:170px;';
  div.innerHTML = `
    <div style="font-size:11px;font-weight:700;color:${isDone ? '#dc2626' : '#64748b'};text-transform:uppercase;letter-spacing:0.05em;">
      ${road.code} · ${road.county}
    </div>
    <div style="font-size:13.5px;font-weight:700;color:#0f172a;margin:2px 0 4px;">${road.name}</div>
    <div style="font-size:11.5px;color:#475569;margin-bottom:8px;">
      ${formatDist(road.lengthKm)} · ${isDone ? 'Completed ✓' : `${pct}% explored`}
    </div>
    <button id="popup-drive-btn" style="width:100%;background:${state.settings.roadColor};color:#fff;border:none;border-radius:8px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer;">
      ${isDone ? 'Drive Again' : 'Simulate Drive'}
    </button>
  `;
  setTimeout(() => {
    const btn = div.querySelector('#popup-drive-btn');
    if (btn) {
      btn.onclick = () => {
        map.closePopup();
        startDemoDrive([road]);
      };
    }
  }, 0);
  return div;
}

function updateRoadStyles() {
  document.documentElement.style.setProperty('--road-red', state.settings.roadColor);
  for (const road of NI_ROADS) {
    const isDone = state.completedRoads.includes(road.id);
    const meta = ROAD_CATEGORIES[road.category] || ROAD_CATEGORIES.trunk;
    const oldLayer = roadLayers.get(road.id);
    if (oldLayer) map.removeLayer(oldLayer);

    const newLayer = L.polyline(road.coords, {
      color: isDone ? state.settings.roadColor : 'rgba(210, 220, 232, 0.32)',
      weight: isDone ? meta.weight + 1 : 2.2,
      opacity: isDone ? 0.96 : 0.72,
      dashArray: isDone ? null : '5 7',
      lineCap: 'round',
      lineJoin: 'round',
      pane: isDone ? 'ni-roads-pane' : 'overlayPane'
    }).addTo(map);
    newLayer.bindPopup(() => buildRoadPopup(road));
    roadLayers.set(road.id, newLayer);

    const partial = roadProgressLayers.get(road.id);
    if (partial) {
      partial.setStyle({ color: state.settings.roadColor });
      if (isDone) partial.setLatLngs([]);
    }
  }
}

function renderLandmarks() {
  for (const lm of NI_LANDMARKS) {
    const discovered = state.discoveredLandmarks.includes(lm.id);
    const icon = L.divIcon({
      className: '',
      html: `<div class="landmark-dot ${discovered ? 'discovered' : ''}"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7]
    });
    const marker = L.marker([lm.lat, lm.lng], {
      icon,
      pane: 'ni-roads-pane'
    }).addTo(map);

    marker.bindPopup(() => {
      const isFound = state.discoveredLandmarks.includes(lm.id);
      return `<div style="font-family:Inter,sans-serif;max-width:210px;">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#d97706;">${isFound ? 'Landmark Discovered' : 'Hidden Landmark'} · ${lm.county}</div>
        <div style="font-size:13.5px;font-weight:700;color:#0f172a;margin:2px 0 4px;">${isFound ? lm.name : 'Undiscovered Site'}</div>
        <div style="font-size:11.5px;color:#475569;">${isFound ? lm.fact : 'Drive closer to lift the fog and reveal this landmark.'}</div>
      </div>`;
    });
    landmarkMarkers.set(lm.id, marker);
  }
}

function syncFogData() {
  const completedCoords = NI_ROADS
    .filter((r) => state.completedRoads.includes(r.id))
    .map((r) => r.coords);
  fog.setData(state.revealedPoints, completedCoords);
}

function setPlayerMarker(lat, lng, headingDeg) {
  const html = `
    <div class="player-marker-wrap">
      <span class="player-pulse"></span>
      <span class="player-arrow" style="transform:rotate(${Math.round(headingDeg)}deg)"></span>
    </div>`;
  const icon = L.divIcon({
    className: '',
    html,
    iconSize: [34, 34],
    iconAnchor: [17, 17]
  });

  if (!playerMarker) {
    playerMarker = L.marker([lat, lng], { icon, pane: 'ni-player-pane' }).addTo(map);
  } else {
    playerMarker.setLatLng([lat, lng]);
    playerMarker.setIcon(icon);
  }
}

// ── Compass ──────────────────────────────────────────────────────────────────
function updateCompass(headingDeg) {
  currentHeading = ((headingDeg % 360) + 360) % 360;
  const needle = $('compass-needle');
  const degEl = $('compass-deg');
  if (needle) {
    needle.style.transform = `rotate(${-currentHeading}deg)`;
  }
  if (degEl) {
    degEl.textContent = `${String(Math.round(currentHeading)).padStart(3, '0')}°`;
  }
}

// ── Celebration FX (Visual + Audible) ────────────────────────────────────────
function resizeFx() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  fxCanvas.width = Math.floor(window.innerWidth * dpr);
  fxCanvas.height = Math.floor(window.innerHeight * dpr);
  fxCanvas.style.width = `${window.innerWidth}px`;
  fxCanvas.style.height = `${window.innerHeight}px`;
  fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function triggerRoadCelebration(lat, lng) {
  const pt = map.latLngToContainerPoint([lat, lng]);
  const color = state.settings.roadColor || '#ef4444';

  // Expanding ripple rings
  fxRipples.push({ x: pt.x, y: pt.y, r: 8, maxR: 135, alpha: 0.95, color });
  fxRipples.push({ x: pt.x, y: pt.y, r: 2, maxR: 85, alpha: 0.8, color: '#ffffff' });

  // Crisp celebratory sparks
  const colors = [color, '#ffffff', '#fbbf24', '#34d399'];
  for (let i = 0; i < 28; i++) {
    const angle = (Math.PI * 2 * i) / 28 + Math.random() * 0.25;
    const speed = 75 + Math.random() * 145;
    fxParticles.push({
      x: pt.x,
      y: pt.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2.5 + Math.random() * 3.5,
      color: colors[i % colors.length],
      alpha: 1,
      life: 0.9 + Math.random() * 0.4
    });
  }

  if (!fxRunning) {
    fxRunning = true;
    let prev = performance.now();
    const step = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      fxRipples = fxRipples.filter((rp) => {
        rp.r += 195 * dt;
        rp.alpha -= 1.15 * dt;
        if (rp.alpha <= 0) return false;
        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, rp.alpha);
        fxCtx.strokeStyle = rp.color;
        fxCtx.lineWidth = 3;
        fxCtx.beginPath();
        fxCtx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.restore();
        return true;
      });

      fxParticles = fxParticles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 120 * dt;
        p.vx *= 0.96;
        p.life -= dt;
        p.alpha = Math.max(0, p.life);
        if (p.life <= 0) return false;
        fxCtx.save();
        fxCtx.globalAlpha = p.alpha;
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
        return true;
      });

      if (fxRipples.length || fxParticles.length) {
        requestAnimationFrame(step);
      } else {
        fxRunning = false;
      }
    };
    requestAnimationFrame(step);
  }
}

function showToast({ type = 'road', icon = '✓', kicker, title, meta }) {
  const stack = $('toast-stack');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `
    <div class="toast-icon">${icon}</div>
    <div class="toast-body">
      <div class="toast-kicker">${kicker}</div>
      <div class="toast-title">${title}</div>
      ${meta ? `<div class="toast-meta">${meta}</div>` : ''}
    </div>
  `;
  stack.appendChild(el);
  if (stack.children.length > 3) {
    stack.firstChild.remove();
  }
  setTimeout(() => {
    el.classList.add('leaving');
    setTimeout(() => el.remove(), 280);
  }, 4200);
}

// ── Exploration & Progress Logic ─────────────────────────────────────────────
function addRevealPoint(lat, lng, radiusMeters = state.settings.revealRadiusMeters) {
  const pts = state.revealedPoints;
  const last = pts[pts.length - 1];
  if (!last || distanceKm([last[0], last[1]], [lat, lng]) > 0.35) {
    pts.push([Number(lat.toFixed(5)), Number(lng.toFixed(5)), radiusMeters]);
    syncFogData();
  }
}

function checkLandmarks(lat, lng) {
  const radiusKm = Math.max(2.5, state.settings.revealRadiusMeters / 1000);
  for (const lm of NI_LANDMARKS) {
    if (state.discoveredLandmarks.includes(lm.id)) continue;
    const d = distanceKm([lat, lng], [lm.lat, lm.lng]);
    if (d <= radiusKm) {
      state.discoveredLandmarks.push(lm.id);
      state.xp += lm.xp;
      hasNewBadge = true;
      const marker = landmarkMarkers.get(lm.id);
      if (marker) {
        marker.setIcon(L.divIcon({
          className: '',
          html: '<div class="landmark-dot discovered"></div>',
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        }));
      }
      soundEngine.playLandmarkDiscovered();
      vibrate([30, 40, 30]);
      showToast({
        type: 'landmark',
        icon: '★',
        kicker: `Landmark Discovered · +${lm.xp} XP`,
        title: lm.name,
        meta: lm.county
      });
      checkAchievements();
    }
  }
}

function completeRoad(road, celebrationCoords = null) {
  if (state.completedRoads.includes(road.id)) return;

  state.completedRoads.push(road.id);
  const meta = ROAD_CATEGORIES[road.category] || ROAD_CATEGORIES.trunk;
  let bonusXp = meta.xp;

  if (state.dailyChallengeRoadId === road.id && !state.dailyChallengeDone) {
    state.dailyChallengeDone = true;
    bonusXp += 150;
  }

  state.xp += bonusXp;
  updateStreak(state);

  if (weather.isRaining()) {
    state.rainRoadCompleted = true;
  }

  // Reveal all waypoints along completed road
  for (const [lat, lng] of road.coords) {
    state.revealedPoints.push([lat, lng, state.settings.revealRadiusMeters]);
  }

  const remaining = NI_ROADS.length - state.completedRoads.length;
  updateRoadStyles();
  syncFogData();
  updateHudStats();

  const target = celebrationCoords || road.coords[road.coords.length - 1];
  triggerRoadCelebration(target[0], target[1]);
  soundEngine.playRoadComplete();
  vibrate([60, 40, 120]);

  showToast({
    type: 'road',
    icon: '🛣',
    kicker: `Road Complete · +${bonusXp} XP`,
    title: `${road.code} — ${road.name}`,
    meta: `${remaining} road${remaining === 1 ? '' : 's'} remaining in Northern Ireland`
  });

  hasNewBadge = true;
  checkAchievements();
  saveState(state);
  refreshDrawerIfOpen();
}

function processPositionMatch(lat, lng, speedKmh = 0, explicitRoadId = null) {
  if (state.lastPosition) {
    const stepKm = distanceKm(state.lastPosition, [lat, lng]);
    if (stepKm > 0.01 && stepKm < 20) {
      state.totalDistanceKm += stepKm;
    }
  }
  state.lastPosition = [lat, lng];

  addRevealPoint(lat, lng);
  checkLandmarks(lat, lng);

  // Check proximity to road waypoints
  let nearestRoad = null;
  let nearestPct = 0;

  for (const road of NI_ROADS) {
    if (state.completedRoads.includes(road.id)) continue;
    if (explicitRoadId && road.id !== explicitRoadId) continue;

    let visited = state.roadProgress[road.id] || [];
    let touched = false;
    for (let i = 0; i < road.coords.length; i++) {
      if (distanceKm([lat, lng], road.coords[i]) <= 1.2) {
        if (!visited.includes(i)) {
          visited.push(i);
          touched = true;
        }
      }
    }
    if (touched) {
      state.roadProgress[road.id] = visited;
      const pct = visited.length / road.coords.length;
      if (pct >= 0.72) {
        completeRoad(road, [lat, lng]);
      } else {
        const sorted = [...visited].sort((a, b) => a - b);
        const partial = roadProgressLayers.get(road.id);
        if (partial && sorted.length >= 2) {
          partial.setLatLngs(sorted.map((idx) => road.coords[idx]));
        }
      }
    }
    if (visited.length > 0 && !state.completedRoads.includes(road.id)) {
      const pct = Math.round((visited.length / road.coords.length) * 100);
      if (pct >= nearestPct) {
        nearestPct = pct;
        nearestRoad = road;
      }
    }
  }

  if (nearestRoad && !simActive) {
    $('active-road-name').textContent = `${nearestRoad.code} — ${nearestRoad.name}`;
    $('mini-progress-fill').style.width = `${nearestPct}%`;
  }

  const speedEl = $('speed-chip');
  if (speedKmh > 1) {
    const val = state.settings.units === 'mi'
      ? `${Math.round(speedKmh * 0.621371)} mph`
      : `${Math.round(speedKmh)} km/h`;
    speedEl.textContent = val;
    speedEl.classList.remove('hidden');
  }

  saveState(state);
}

function getCompletedCountiesCount() {
  const set = new Set();
  for (const road of NI_ROADS) {
    if (state.completedRoads.includes(road.id)) {
      (road.counties || [road.county]).forEach((c) => set.add(c));
    }
  }
  return set.size;
}

function getAchievementProgress(ach) {
  switch (ach.metric) {
    case 'roads':
      return state.completedRoads.length;
    case 'counties':
      return getCompletedCountiesCount();
    case 'distanceKm':
      return Math.floor(state.totalDistanceKm);
    case 'landmarks':
      return state.discoveredLandmarks.length;
    case 'specific':
      return state.completedRoads.includes(ach.roadId) ? 1 : 0;
    case 'anyRoad':
      return ach.roadIds.some((id) => state.completedRoads.includes(id)) ? 1 : 0;
    case 'rainRoad':
      return state.rainRoadCompleted ? 1 : 0;
    case 'batterySaverUsed':
      return state.batterySaverUsed ? 1 : 0;
    default:
      return 0;
  }
}

function checkAchievements() {
  for (const ach of ACHIEVEMENTS) {
    if (state.unlockedAchievements.includes(ach.id)) continue;
    const progress = getAchievementProgress(ach);
    if (progress >= ach.target) {
      state.unlockedAchievements.push(ach.id);
      state.xp += ach.xp;
      hasNewBadge = true;
      setTimeout(() => {
        soundEngine.playAchievement();
        showToast({
          type: 'achievement',
          icon: '🏆',
          kicker: `Achievement Unlocked · +${ach.xp} XP`,
          title: ach.title,
          meta: ach.desc
        });
      }, 450);
    }
  }
  updateHudStats();
}

// ── Demo Drive Simulator ─────────────────────────────────────────────────────
function startDemoDrive(roads) {
  stopDemoDrive();
  if (!roads || roads.length === 0) return;

  soundEngine.unlock();
  simQueue = roads;
  simRoadIndex = 0;
  simSegIndex = 0;
  simSegT = 0;
  simActive = true;
  simLastFrame = performance.now();

  const firstRoad = simQueue[0];
  simCurrentCoords = firstRoad.coords;
  const start = simCurrentCoords[0];
  map.flyTo(start, Math.max(map.getZoom(), 10), { duration: 0.9 });

  $('status-dot').className = 'status-dot sim';
  $('status-label').textContent = 'Demo Drive';
  $('demo-btn').classList.add('hidden');
  $('stop-demo-btn').classList.remove('hidden');
  $('active-road-name').textContent = `${firstRoad.code} — ${firstRoad.name}`;
  $('mini-progress-fill').style.width = '0%';

  const tick = (now) => {
    if (!simActive) return;
    const dt = Math.min(0.05, (now - simLastFrame) / 1000);
    simLastFrame = now;

    const road = simQueue[simRoadIndex];
    const coords = road.coords;
    const a = coords[simSegIndex];
    const b = coords[simSegIndex + 1];

    if (!a || !b) {
      // Road finished!
      completeRoad(road, coords[coords.length - 1]);
      simRoadIndex++;
      if (simRoadIndex >= simQueue.length) {
        stopDemoDrive(true);
        return;
      }
      simSegIndex = 0;
      simSegT = 0;
      const nextRoad = simQueue[simRoadIndex];
      $('active-road-name').textContent = `${nextRoad.code} — ${nextRoad.name}`;
      map.panTo(nextRoad.coords[0], { animate: true, duration: 0.6 });
      simRaf = requestAnimationFrame(tick);
      return;
    }

    const segDistKm = Math.max(0.15, distanceKm(a, b));
    // Speed scales pleasantly so short city streets & long motorways both feel smooth
    const kmPerSec = (1.6 + segDistKm * 0.25) * state.settings.simSpeed;
    simSegT += (kmPerSec * dt) / segDistKm;

    while (simSegT >= 1 && simSegIndex < coords.length - 2) {
      simSegT -= 1;
      simSegIndex++;
    }

    const p1 = coords[simSegIndex];
    const p2 = coords[Math.min(coords.length - 1, simSegIndex + 1)];
    const clampedT = Math.min(1, simSegT);
    const lat = p1[0] + (p2[0] - p1[0]) * clampedT;
    const lng = p1[1] + (p2[1] - p1[1]) * clampedT;

    const heading = bearingBetween(p1, p2);
    if (!sensors.hasDeviceHeading) {
      updateCompass(heading);
    }
    setPlayerMarker(lat, lng, heading);

    if (state.settings.followPlayer) {
      map.panTo([lat, lng], { animate: false });
    }

    // Draw live red trail filling in behind the car
    const partial = roadProgressLayers.get(road.id);
    if (partial && !state.completedRoads.includes(road.id)) {
      const doneSlice = coords.slice(0, simSegIndex + 1);
      doneSlice.push([lat, lng]);
      partial.setLatLngs(doneSlice);
    }

    // Progress bar for current road
    const pct = Math.min(100, Math.round(((simSegIndex + clampedT) / (coords.length - 1)) * 100));
    $('mini-progress-fill').style.width = `${pct}%`;

    const displaySpeed = Math.round(72 * Math.min(1.5, Math.max(0.7, state.settings.simSpeed)));
    processPositionMatch(lat, lng, displaySpeed, road.id);

    if (simSegT >= 1 && simSegIndex >= coords.length - 2) {
      completeRoad(road, p2);
      simRoadIndex++;
      if (simRoadIndex >= simQueue.length) {
        stopDemoDrive(true);
        return;
      }
      simSegIndex = 0;
      simSegT = 0;
      const nextRoad = simQueue[simRoadIndex];
      $('active-road-name').textContent = `${nextRoad.code} — ${nextRoad.name}`;
      map.panTo(nextRoad.coords[0], { animate: true, duration: 0.6 });
    }

    simRaf = requestAnimationFrame(tick);
  };

  simRaf = requestAnimationFrame(tick);
}

function stopDemoDrive(finished = false) {
  simActive = false;
  if (simRaf) {
    cancelAnimationFrame(simRaf);
    simRaf = null;
  }
  $('demo-btn').classList.remove('hidden');
  $('stop-demo-btn').classList.add('hidden');
  $('speed-chip').classList.add('hidden');
  $('status-dot').className = sensors.watchId !== null ? 'status-dot live' : 'status-dot idle';
  $('status-label').textContent = sensors.watchId !== null ? 'Live GPS' : 'Ready to explore';
  if (finished) {
    $('active-road-name').textContent = 'Route complete! Pick another drive or enable GPS';
    $('mini-progress-fill').style.width = '100%';
  }
}

// ── Battery Saver (Upside-Down OLED Blackout) ────────────────────────────────
function setBatterySaver(active, fromSensor = false) {
  if (active === batterySaverActive) return;
  batterySaverActive = active;
  const overlay = $('battery-saver');

  if (active) {
    overlay.classList.remove('hidden');
    if (!state.batterySaverUsed) {
      state.batterySaverUsed = true;
      checkAchievements();
      saveState(state);
    }
    soundEngine.playDimToggle(true);
    updateSaverDisplay();
    saverClockInterval = setInterval(updateSaverDisplay, 15000);
  } else {
    overlay.classList.add('hidden');
    clearInterval(saverClockInterval);
    if (!fromSensor) soundEngine.playDimToggle(false);
  }
}

function updateSaverDisplay() {
  const now = new Date();
  $('saver-clock').textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  $('saver-stats').textContent = `${state.completedRoads.length} / ${NI_ROADS.length} roads · ${formatDist(state.totalDistanceKm)}`;
  // Subtle pixel shift to protect OLED screens from burn-in
  const x = (Math.random() - 0.5) * 18;
  const y = (Math.random() - 0.5) * 28;
  $('saver-content').style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
}

// ── HUD & Drawer Rendering ───────────────────────────────────────────────────
function updateHudStats() {
  const done = state.completedRoads.length;
  const total = NI_ROADS.length;
  const pct = Math.round((done / total) * 100);
  $('hud-progress-count').textContent = `${done} / ${total}`;
  $('hud-progress-pct').textContent = `${pct}%`;
  const { current } = getRank(state.xp);
  $('drawer-rank-label').textContent = `${current.name} · ${state.xp} XP`;
  $('menu-badge').classList.toggle('hidden', !hasNewBadge);
}

function openDrawer(tab = activeDrawerTab) {
  activeDrawerTab = tab;
  hasNewBadge = false;
  $('menu-badge').classList.add('hidden');
  $('drawer-backdrop').classList.remove('hidden');
  $('menu-drawer').classList.remove('hidden');
  $('menu-btn').setAttribute('aria-expanded', 'true');
  document.querySelectorAll('.drawer-tab').forEach((btn) => {
    const isActive = btn.dataset.tab === tab;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
  renderDrawerContent();
}

function closeDrawer() {
  $('drawer-backdrop').classList.add('hidden');
  $('menu-drawer').classList.add('hidden');
  $('menu-btn').setAttribute('aria-expanded', 'false');
}

function refreshDrawerIfOpen() {
  if (!$('menu-drawer').classList.contains('hidden')) {
    renderDrawerContent();
  }
}

function renderDrawerContent() {
  const body = $('drawer-body');
  if (activeDrawerTab === 'stats') renderStatsTab(body);
  else if (activeDrawerTab === 'roads') renderRoadsTab(body);
  else if (activeDrawerTab === 'awards') renderAwardsTab(body);
  else if (activeDrawerTab === 'sites') renderSitesTab(body);
  else if (activeDrawerTab === 'settings') renderSettingsTab(body);
}

function renderStatsTab(body) {
  const done = state.completedRoads.length;
  const total = NI_ROADS.length;
  const remaining = total - done;
  const pct = Math.round((done / total) * 100);
  const circ = 2 * Math.PI * 34;
  const dashOffset = circ * (1 - pct / 100);
  const { current, next } = getRank(state.xp);
  const challengeRoad = NI_ROADS.find((r) => r.id === state.dailyChallengeRoadId);

  const countyRows = COUNTIES.map((county) => {
    const cRoads = NI_ROADS.filter((r) => (r.counties || [r.county]).includes(county));
    const cDone = cRoads.filter((r) => state.completedRoads.includes(r.id)).length;
    const cPct = cRoads.length ? Math.round((cDone / cRoads.length) * 100) : 0;
    return `
      <div>
        <div class="county-row-top">
          <span>${county}</span>
          <span style="color:var(--text-muted);font-family:var(--font-mono);font-size:11.5px;">${cDone} / ${cRoads.length}</span>
        </div>
        <div class="county-bar"><div class="county-bar-fill" style="width:${cPct}%"></div></div>
      </div>`;
  }).join('');

  body.innerHTML = `
    <div class="hero-progress">
      <div class="progress-ring-wrap">
        <svg viewBox="0 0 80 80">
          <circle class="ring-bg" cx="40" cy="40" r="34"></circle>
          <circle class="ring-fg" cx="40" cy="40" r="34" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"></circle>
        </svg>
        <div class="ring-center">${pct}%</div>
      </div>
      <div class="hero-stats-text">
        <h3>${done} travelled</h3>
        <p>${remaining} road${remaining === 1 ? '' : 's'} left to explore across Northern Ireland.</p>
        <p style="margin-top:5px;color:#fca5a5;font-size:11.5px;font-weight:600;">
          ${next ? `${next.minXp - state.xp} XP to ${next.name}` : 'Max Rank Achieved!'}
        </p>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-tile">
        <div class="stat-val">${formatDist(state.totalDistanceKm)}</div>
        <div class="stat-lbl">Distance Driven</div>
      </div>
      <div class="stat-tile">
        <div class="stat-val">${state.unlockedAchievements.length} / ${ACHIEVEMENTS.length}</div>
        <div class="stat-lbl">Achievements</div>
      </div>
      <div class="stat-tile">
        <div class="stat-val">${state.discoveredLandmarks.length} / ${NI_LANDMARKS.length}</div>
        <div class="stat-lbl">Landmarks Found</div>
      </div>
      <div class="stat-tile">
        <div class="stat-val">${state.streakDays || 0} day${state.streakDays === 1 ? '' : 's'}</div>
        <div class="stat-lbl">Explorer Streak</div>
      </div>
    </div>

    ${challengeRoad ? `
    <div class="challenge-card">
      <div>
        <div class="challenge-kicker">Daily Road Challenge · +150 Bonus XP</div>
        <div class="challenge-name">${challengeRoad.code} — ${challengeRoad.name}</div>
        <div class="challenge-sub">${state.dailyChallengeDone ? 'Completed today ✓' : `${challengeRoad.county} · ${formatDist(challengeRoad.lengthKm)}`}</div>
      </div>
      ${state.dailyChallengeDone ? '' : `<button class="mini-btn accent" id="drive-daily-btn" type="button">Drive</button>`}
    </div>` : ''}

    <div class="section-heading">Six Counties Progress</div>
    <div class="county-list">${countyRows}</div>
  `;

  const driveDailyBtn = body.querySelector('#drive-daily-btn');
  if (driveDailyBtn && challengeRoad) {
    driveDailyBtn.onclick = () => {
      closeDrawer();
      startDemoDrive([challengeRoad]);
    };
  }
}

function renderRoadsTab(body) {
  const q = roadsSearch.trim().toLowerCase();
  const filtered = NI_ROADS.filter((r) => {
    const isDone = state.completedRoads.includes(r.id);
    if (roadsFilter === 'done' && !isDone) return false;
    if (roadsFilter === 'todo' && isDone) return false;
    if (q && !`${r.code} ${r.name} ${r.county}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const listHtml = filtered.map((road) => {
    const isDone = state.completedRoads.includes(road.id);
    return `
      <div class="road-item ${isDone ? 'done' : ''}">
        <div style="min-width:0;">
          <div class="road-title"><span class="road-code">${road.code}</span>${road.name}</div>
          <div class="road-meta">${road.county} · ${formatDist(road.lengthKm)} · ${isDone ? 'Completed' : 'Unexplored'}</div>
        </div>
        <div class="road-actions">
          <button class="mini-btn" data-pan="${road.id}" type="button">View</button>
          <button class="mini-btn accent" data-drive="${road.id}" type="button">${isDone ? 'Redo' : 'Drive'}</button>
        </div>
      </div>`;
  }).join('');

  body.innerHTML = `
    <input type="search" id="road-search-input" class="search-input" placeholder="Search roads or counties…" value="${roadsSearch}" />
    <div class="filter-row">
      <button class="chip ${roadsFilter === 'all' ? 'active' : ''}" data-filter="all" type="button">All (${NI_ROADS.length})</button>
      <button class="chip ${roadsFilter === 'todo' ? 'active' : ''}" data-filter="todo" type="button">Remaining (${NI_ROADS.length - state.completedRoads.length})</button>
      <button class="chip ${roadsFilter === 'done' ? 'active' : ''}" data-filter="done" type="button">Travelled (${state.completedRoads.length})</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;">${listHtml || '<p style="color:var(--text-muted);font-size:13px;">No roads match your filter.</p>'}</div>
  `;

  body.querySelector('#road-search-input').oninput = (e) => {
    roadsSearch = e.target.value;
    renderRoadsTab(body);
    const inp = body.querySelector('#road-search-input');
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  };

  body.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.onclick = () => {
      roadsFilter = btn.dataset.filter;
      renderRoadsTab(body);
    };
  });

  body.querySelectorAll('[data-pan]').forEach((btn) => {
    btn.onclick = () => {
      const road = NI_ROADS.find((r) => r.id === btn.dataset.pan);
      if (road) {
        closeDrawer();
        map.fitBounds(L.latLngBounds(road.coords), { padding: [60, 60] });
        roadLayers.get(road.id)?.openPopup();
      }
    };
  });

  body.querySelectorAll('[data-drive]').forEach((btn) => {
    btn.onclick = () => {
      const road = NI_ROADS.find((r) => r.id === btn.dataset.drive);
      if (road) {
        closeDrawer();
        startDemoDrive([road]);
      }
    };
  });
}

function renderAwardsTab(body) {
  body.innerHTML = ACHIEVEMENTS.map((ach) => {
    const unlocked = state.unlockedAchievements.includes(ach.id);
    const prog = Math.min(ach.target, getAchievementProgress(ach));
    const pct = Math.round((prog / ach.target) * 100);
    return `
      <div class="award-card ${unlocked ? 'unlocked' : ''}">
        <div class="award-top">
          <div class="award-title">${unlocked ? '✓ ' : ''}${ach.title}</div>
          <div class="award-xp">+${ach.xp} XP</div>
        </div>
        <div class="award-desc">${ach.desc}</div>
        <div class="county-bar">
          <div class="county-bar-fill" style="width:${pct}%;background:${unlocked ? 'var(--accent-emerald)' : 'var(--road-red)'};"></div>
        </div>
        <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--text-muted);margin-top:4px;">${prog} / ${ach.target}</div>
      </div>`;
  }).join('');
}

function renderSitesTab(body) {
  body.innerHTML = NI_LANDMARKS.map((lm) => {
    const found = state.discoveredLandmarks.includes(lm.id);
    return `
      <div class="site-card ${found ? 'discovered' : ''}">
        <div class="award-top">
          <div class="award-title">${found ? '★ ' : ''}${found ? lm.name : 'Undiscovered Landmark'}</div>
          <div class="award-xp">${lm.county}</div>
        </div>
        <div class="award-desc">${found ? lm.fact : 'Travel nearby to reveal this hidden Northern Ireland site through the fog.'}</div>
        <button class="mini-btn" data-lm="${lm.id}" type="button">Show on map</button>
      </div>`;
  }).join('');

  body.querySelectorAll('[data-lm]').forEach((btn) => {
    btn.onclick = () => {
      const lm = NI_LANDMARKS.find((x) => x.id === btn.dataset.lm);
      if (lm) {
        closeDrawer();
        map.flyTo([lm.lat, lm.lng], 12, { duration: 0.8 });
        setTimeout(() => landmarkMarkers.get(lm.id)?.openPopup(), 850);
      }
    };
  });
}

function renderSettingsTab(body) {
  const s = state.settings;
  const swatches = ['#ef4444', '#f97316', '#f59e0b', '#10b981'];
  const weatherOptions = WEATHER_MODES.map((m) => `<option value="${m.id}" ${s.weatherOverride === m.id ? 'selected' : ''}>${m.label}</option>`).join('');

  body.innerHTML = `
    <div class="section-heading">Feedback &amp; Sensors</div>
    <div class="setting-group">
      <div class="setting-row">
        <div>
          <div class="setting-label">Audio Completion Chime</div>
          <div class="setting-sub">Play sound when a road completes</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="mini-btn" id="test-chime-btn" type="button">Test</button>
          <label class="toggle"><input type="checkbox" id="opt-sound" ${s.soundEnabled ? 'checked' : ''}><span class="toggle-track"></span></label>
        </div>
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-label">Haptic Vibration</div>
          <div class="setting-sub">Pulse phone on road completion</div>
        </div>
        <label class="toggle"><input type="checkbox" id="opt-haptics" ${s.hapticsEnabled ? 'checked' : ''}><span class="toggle-track"></span></label>
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-label">Upside-Down Battery Saver</div>
          <div class="setting-sub">OLED blackout when phone is inverted</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="mini-btn" id="test-saver-btn" type="button">Try</button>
          <label class="toggle"><input type="checkbox" id="opt-saver" ${s.batterySaverAuto ? 'checked' : ''}><span class="toggle-track"></span></label>
        </div>
      </div>
    </div>

    <div class="section-heading">Map &amp; Atmosphere</div>
    <div class="setting-group">
      <div class="setting-row">
        <div>
          <div class="setting-label">Weather Effects</div>
          <div class="setting-sub">Show rain, snow &amp; mist over map</div>
        </div>
        <label class="toggle"><input type="checkbox" id="opt-weather" ${s.weatherEffects ? 'checked' : ''}><span class="toggle-track"></span></label>
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-label">Weather Source</div>
          <div class="setting-sub">Live GPS or preview any condition</div>
        </div>
        <select id="opt-weather-mode" class="setting-select">${weatherOptions}</select>
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-label">Fog Darkness</div>
          <div class="setting-sub">${Math.round(s.fogOpacity * 100)}% opacity</div>
        </div>
        <input type="range" id="opt-fog" min="0.25" max="0.93" step="0.02" value="${s.fogOpacity}" />
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-label">Reveal Radius</div>
          <div class="setting-sub">${(s.revealRadiusMeters / 1000).toFixed(1)} km clear halo</div>
        </div>
        <input type="range" id="opt-radius" min="1200" max="6000" step="200" value="${s.revealRadiusMeters}" />
      </div>

      <div class="setting-row">
        <div class="setting-label">Road Highlight Color</div>
        <div class="color-swatches">
          ${swatches.map((c) => `<button class="swatch ${s.roadColor === c ? 'active' : ''}" data-color="${c}" style="background:${c}" aria-label="Color ${c}" type="button"></button>`).join('')}
        </div>
      </div>

      <div class="setting-row">
        <div class="setting-label">Distance Units</div>
        <select id="opt-units" class="setting-select">
          <option value="km" ${s.units === 'km' ? 'selected' : ''}>Kilometres (km)</option>
          <option value="mi" ${s.units === 'mi' ? 'selected' : ''}>Miles (mi)</option>
        </select>
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-label">Demo Drive Speed</div>
          <div class="setting-sub">${s.simSpeed.toFixed(1)}× speed</div>
        </div>
        <input type="range" id="opt-simspeed" min="0.6" max="3.5" step="0.1" value="${s.simSpeed}" />
      </div>
    </div>

    <div class="section-heading">Data &amp; Backup</div>
    <div class="btn-row">
      <button class="mini-btn" id="export-btn" type="button">Export JSON</button>
      <button class="mini-btn" id="import-btn" type="button">Import JSON</button>
      <button class="btn-danger" id="reset-btn" type="button">Reset Progress</button>
    </div>
    <input type="file" id="import-file" accept=".json,application/json" class="hidden" />
  `;

  body.querySelector('#test-chime-btn').onclick = () => {
    soundEngine.unlock();
    soundEngine.playRoadComplete();
  };
  body.querySelector('#test-saver-btn').onclick = () => {
    closeDrawer();
    setBatterySaver(true);
  };
  body.querySelector('#opt-sound').onchange = (e) => {
    s.soundEnabled = e.target.checked;
    soundEngine.setEnabled(s.soundEnabled);
    saveState(state);
  };
  body.querySelector('#opt-haptics').onchange = (e) => {
    s.hapticsEnabled = e.target.checked;
    saveState(state);
  };
  body.querySelector('#opt-saver').onchange = (e) => {
    s.batterySaverAuto = e.target.checked;
    sensors.setBatterySaverAuto(s.batterySaverAuto);
    saveState(state);
  };
  body.querySelector('#opt-weather').onchange = (e) => {
    s.weatherEffects = e.target.checked;
    weather.setEnabled(s.weatherEffects);
    saveState(state);
  };
  body.querySelector('#opt-weather-mode').onchange = (e) => {
    s.weatherOverride = e.target.value;
    weather.setOverride(s.weatherOverride);
    saveState(state);
  };
  body.querySelector('#opt-fog').oninput = (e) => {
    s.fogOpacity = parseFloat(e.target.value);
    fog.setOpacity(s.fogOpacity);
    saveState(state);
  };
  body.querySelector('#opt-radius').oninput = (e) => {
    s.revealRadiusMeters = parseInt(e.target.value, 10);
    fog.setDefaultRadius(s.revealRadiusMeters);
    saveState(state);
  };
  body.querySelectorAll('[data-color]').forEach((sw) => {
    sw.onclick = () => {
      s.roadColor = sw.dataset.color;
      updateRoadStyles();
      saveState(state);
      renderSettingsTab(body);
    };
  });
  body.querySelector('#opt-units').onchange = (e) => {
    s.units = e.target.value;
    saveState(state);
  };
  body.querySelector('#opt-simspeed').oninput = (e) => {
    s.simSpeed = parseFloat(e.target.value);
    saveState(state);
  };
  body.querySelector('#export-btn').onclick = () => {
    const blob = new Blob([exportStateJson(state)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ni-roads-backup.json';
    a.click();
  };
  body.querySelector('#import-btn').onclick = () => body.querySelector('#import-file').click();
  body.querySelector('#import-file').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        state = importStateJson(reader.result);
        updateRoadStyles();
        syncFogData();
        updateHudStats();
        renderSettingsTab(body);
        showToast({ type: 'achievement', icon: '✓', kicker: 'Backup Restored', title: 'Progress imported successfully' });
      } catch (err) {
        alert(err.message);
      }
    };
    reader.readAsText(file);
  };
  body.querySelector('#reset-btn').onclick = () => {
    if (!confirm('Reset all NI Roads progress, cleared fog, and achievements?')) return;
    stopDemoDrive();
    state = resetState();
    ensureDailyChallenge(state, NI_ROADS);
    saveState(state);
    updateRoadStyles();
    syncFogData();
    updateHudStats();
    renderSettingsTab(body);
  };
}

// ── Wire Events ──────────────────────────────────────────────────────────────
function bindEvents() {
  window.addEventListener('resize', resizeFx);
  resizeFx();

  $('brand-pill').onclick = () => openDrawer('stats');
  $('menu-btn').onclick = () => openDrawer();
  $('close-drawer-btn').onclick = closeDrawer;
  $('drawer-backdrop').onclick = closeDrawer;

  document.querySelectorAll('.drawer-tab').forEach((btn) => {
    btn.onclick = () => openDrawer(btn.dataset.tab);
  });

  // Weather pill cycles preview modes quickly
  $('weather-pill').onclick = () => {
    const idx = WEATHER_MODES.findIndex((m) => m.id === state.settings.weatherOverride);
    const next = WEATHER_MODES[(idx + 1) % WEATHER_MODES.length];
    state.settings.weatherOverride = next.id;
    weather.setOverride(next.id);
    saveState(state);
    showToast({
      type: 'landmark',
      icon: '☁',
      kicker: 'Weather Mode',
      title: next.label
    });
  };

  // Compass button requests orientation/compass sensor permission on iOS/Android
  $('compass-btn').onclick = async () => {
    soundEngine.unlock();
    const ok = await sensors.enableOrientation();
    showToast({
      type: 'achievement',
      icon: '🧭',
      kicker: 'Compass & Tilt Sensors',
      title: ok ? 'Live compass & flip-saver enabled' : 'Compass uses GPS / Demo Drive heading'
    });
  };

  // GPS button toggle
  $('gps-btn').onclick = () => {
    soundEngine.unlock();
    sensors.enableOrientation();
    if (sensors.watchId !== null) {
      sensors.stopGps();
      $('gps-btn').classList.remove('active');
      if (!simActive) {
        $('status-dot').className = 'status-dot idle';
        $('status-label').textContent = 'Ready to explore';
      }
    } else {
      sensors.startGps();
      $('gps-btn').classList.add('active');
    }
  };

  // Recenter NI
  $('recenter-btn').onclick = () => {
    map.fitBounds(NI_BOUNDS, { padding: [36, 36] });
  };

  // Manual OLED Battery Saver button
  $('saver-btn').onclick = () => setBatterySaver(true);
  $('battery-saver').ondblclick = () => setBatterySaver(false);
  let lastTap = 0;
  $('battery-saver').addEventListener('touchend', () => {
    const now = Date.now();
    if (now - lastTap < 360) setBatterySaver(false);
    lastTap = now;
  });

  // Demo Drive route picker
  const demoModal = $('demo-modal');
  const demoList = $('demo-routes-list');
  demoList.innerHTML = DEMO_ROUTES.map((route) => `
    <button class="demo-route-item" data-demo="${route.id}" type="button">
      <div>
        <div class="demo-route-name">${route.name}</div>
        <div class="demo-route-desc">${route.desc}</div>
      </div>
      <span class="demo-route-go">Drive →</span>
    </button>
  `).join('');

  demoList.querySelectorAll('[data-demo]').forEach((btn) => {
    btn.onclick = () => {
      const route = DEMO_ROUTES.find((r) => r.id === btn.dataset.demo);
      demoModal.classList.add('hidden');
      if (route) {
        const roads = route.roadIds.map((id) => NI_ROADS.find((r) => r.id === id)).filter(Boolean);
        startDemoDrive(roads);
      }
    };
  });

  $('demo-btn').onclick = () => demoModal.classList.remove('hidden');
  $('close-demo-modal').onclick = () => demoModal.classList.add('hidden');
  demoModal.onclick = (e) => {
    if (e.target === demoModal) demoModal.classList.add('hidden');
  };
  $('stop-demo-btn').onclick = () => stopDemoDrive(false);

  // Escape closes modals/drawer/saver
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      demoModal.classList.add('hidden');
      if (batterySaverActive) setBatterySaver(false);
    }
  });
}

// ── Bootstrap ────────────────────────────────────────────────────────────────
function bootstrap() {
  soundEngine.setEnabled(state.settings.soundEnabled);
  initMap();

  weather = new WeatherEngine($('weather-canvas'), (info) => {
    $('weather-icon').innerHTML = weatherIconSvg(info.condition);
    $('weather-temp').textContent = info.temp !== null ? `${info.temp}°` : '--°';
    $('weather-label').textContent = info.isPreview ? `${info.label} (Preview)` : info.label;
  });
  weather.setEnabled(state.settings.weatherEffects);
  weather.setOverride(state.settings.weatherOverride);
  weather.fetchLiveWeather(
    state.lastPosition ? state.lastPosition[0] : 54.5973,
    state.lastPosition ? state.lastPosition[1] : -5.9301
  );

  sensors = new SensorManager({
    onPosition: (pos) => {
      if (typeof pos.heading === 'number' && !Number.isNaN(pos.heading) && !sensors.hasDeviceHeading) {
        updateCompass(pos.heading);
      }
      setPlayerMarker(pos.lat, pos.lng, currentHeading);
      if (state.settings.followPlayer && !simActive) {
        map.panTo([pos.lat, pos.lng], { animate: true, duration: 0.5 });
      }
      if (!simActive) {
        processPositionMatch(pos.lat, pos.lng, pos.speedKmh);
      }
    },
    onHeading: (deg) => updateCompass(deg),
    onUpsideDownChange: (isDown) => {
      if (state.settings.batterySaverAuto) {
        setBatterySaver(isDown, true);
      }
    },
    onGpsStatus: (status) => {
      if (simActive) return;
      if (status === 'active') {
        $('status-dot').className = 'status-dot live';
        $('status-label').textContent = 'Live GPS';
      } else if (status === 'searching') {
        $('status-dot').className = 'status-dot live';
        $('status-label').textContent = 'Finding GPS…';
      } else if (status === 'denied') {
        $('status-dot').className = 'status-dot idle';
        $('status-label').textContent = 'GPS permission denied';
        $('gps-btn').classList.remove('active');
      }
    }
  });
  sensors.setBatterySaverAuto(state.settings.batterySaverAuto);

  bindEvents();
  updateHudStats();

  // Register Service Worker for installable PWA support
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

bootstrap();
