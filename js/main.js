import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SPECIES_DB } from './species-data.js';
import { synthesizeHybrid, renderHybridAIArt, buildCreatureMesh } from './hybrid-engine.js';
import { createLabLobby } from './lab-lobby.js';
import { createEnclosureSim } from './enclosure-sim.js';
import { createUniverseSim } from './universe-sim.js';

// --- State ---
let currentMode = 'lobby';
const selectedSpecies = [];
const createdHybrids = [];
let currentHybrid = null;
let dnaPreviewMesh = null;

// --- Three.js Core ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030712);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 400);
camera.position.set(0, 2.2, 0.1);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// Lights
const ambientLight = new THREE.AmbientLight(0x88ccff, 0.85);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
dirLight.position.set(10, 18, 12);
scene.add(dirLight);
const pointLight = new THREE.PointLight(0x00f0ff, 2.5, 40);
pointLight.position.set(0, 6, 0);
scene.add(pointLight);

// OrbitControls (used in dna, enclosure, universe)
const orbitControls = new OrbitControls(camera, renderer.domElement);
orbitControls.enableDamping = true;
orbitControls.enabled = false;

// --- Subsystems ---
const lobby = createLabLobby(scene);
const enclosure = createEnclosureSim(scene, (msg, level) => appendLog('behavior-log', msg, level));
const universe = createUniverseSim(scene, (msg, level) => appendLog('cosmic-log', msg, level));

// --- 360° Lobby Look Controls ---
let isDragging = false;
let prevX = 0, prevY = 0;
let lon = 0, lat = 0;
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const lobbyTooltip = document.getElementById('lobby-tooltip');

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (currentMode !== 'lobby') return;
  isDragging = true;
  prevX = e.clientX;
  prevY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (currentMode !== 'lobby') return;
  if (isDragging) {
    lon -= (e.clientX - prevX) * 0.22;
    lat = Math.max(-65, Math.min(65, lat + (e.clientY - prevY) * 0.22));
    prevX = e.clientX;
    prevY = e.clientY;
  }

  // Hover raycast for stations
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(lobby.interactiveMeshes);
  if (hits.length > 0) {
    const st = hits[0].object.userData;
    lobbyTooltip.textContent = `ENTER: ${st.label}`;
    lobbyTooltip.style.left = `${e.clientX + 14}px`;
    lobbyTooltip.style.top = `${e.clientY - 10}px`;
    lobbyTooltip.classList.remove('hidden');
    renderer.domElement.style.cursor = 'pointer';
  } else {
    lobbyTooltip.classList.add('hidden');
    renderer.domElement.style.cursor = isDragging ? 'grabbing' : 'grab';
  }
});

window.addEventListener('pointerup', (e) => {
  if (currentMode === 'lobby' && isDragging) {
    const moved = Math.hypot(e.clientX - prevX, e.clientY - prevY);
    if (moved < 4) {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(lobby.interactiveMeshes);
      if (hits.length > 0) {
        switchMode(hits[0].object.userData.stationId);
      }
    }
  }
  isDragging = false;
});

// --- Mode Switching ---
function switchMode(mode) {
  currentMode = mode;
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  document.querySelectorAll('.mode-panel').forEach(p => p.classList.toggle('active', p.id === `${mode}-hud`));

  lobby.group.visible = mode === 'lobby';
  enclosure.group.visible = mode === 'enclosure';
  universe.group.visible = mode === 'universe';
  if (dnaPreviewMesh) dnaPreviewMesh.visible = mode === 'dna';

  const sectorNames = { lobby: 'LOBBY-01', dna: 'GENOME-LAB', enclosure: 'BIO-DOME', universe: 'COSMOS-SIM' };
  document.getElementById('hud-sector').textContent = sectorNames[mode] || 'LOBBY-01';

  if (mode === 'lobby') {
    orbitControls.enabled = false;
    camera.position.set(0, 2.2, 0.1);
  } else if (mode === 'dna') {
    orbitControls.enabled = true;
    camera.position.set(3.2, 2.0, 3.8);
    orbitControls.target.set(0, 0.8, 0);
  } else if (mode === 'enclosure') {
    orbitControls.enabled = true;
    camera.position.set(0, 14, 24);
    orbitControls.target.set(0, 0, 0);
  } else if (mode === 'universe') {
    orbitControls.enabled = true;
    camera.position.set(0, 16, 28);
    orbitControls.target.set(0, 0, 0);
  }
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => switchMode(btn.dataset.mode));
});

// --- DNA & Species Archive UI ---
document.getElementById('hud-species-count').textContent = SPECIES_DB.length;

function renderSpeciesList() {
  const query = document.getElementById('species-search').value.toLowerCase();
  const filter = document.getElementById('species-filter').value;
  const listEl = document.getElementById('species-list');
  listEl.innerHTML = '';

  const filtered = SPECIES_DB.filter(s => {
    const matchesText = s.name.toLowerCase().includes(query) ||
      s.scientific.toLowerCase().includes(query) ||
      s.traits.some(t => t.toLowerCase().includes(query));
    const matchesFilter =
      filter === 'all' ? true :
      filter === 'extinct' ? s.extinct : s.taxon === filter;
    return matchesText && matchesFilter;
  });

  for (const sp of filtered) {
    const card = document.createElement('div');
    card.className = 'species-card';
    card.innerHTML = `
      <div>
        <div class="sp-name">${sp.name}</div>
        <div class="sp-meta">${sp.scientific} • ${sp.diet}</div>
      </div>
      <span class="sp-tag ${sp.extinct ? 'extinct' : ''}">${sp.extinct ? 'EXTINCT' : sp.taxon.toUpperCase()}</span>
    `;
    card.addEventListener('click', () => addSpeciesToTray(sp));
    listEl.appendChild(card);
  }
}

function addSpeciesToTray(sp) {
  selectedSpecies.push(sp);
  renderTray();
}

function renderTray() {
  const tray = document.getElementById('selected-dna-tray');
  document.getElementById('selected-count').textContent = selectedSpecies.length;
  document.getElementById('synthesize-btn').disabled = selectedSpecies.length < 2;

  if (selectedSpecies.length === 0) {
    tray.innerHTML = '<div class="empty-tray">Select 2 or more species from the archive to splice DNA...</div>';
    return;
  }

  tray.innerHTML = '';
  selectedSpecies.forEach((sp, idx) => {
    const chip = document.createElement('div');
    chip.className = 'dna-chip';
    chip.innerHTML = `<span>${sp.name}</span><button title="Remove">×</button>`;
    chip.querySelector('button').addEventListener('click', () => {
      selectedSpecies.splice(idx, 1);
      renderTray();
    });
    tray.appendChild(chip);
  });
}

document.getElementById('species-search').addEventListener('input', renderSpeciesList);
document.getElementById('species-filter').addEventListener('change', renderSpeciesList);
document.getElementById('clear-dna-btn').addEventListener('click', () => {
  selectedSpecies.length = 0;
  renderTray();
});

document.getElementById('synthesize-btn').addEventListener('click', () => {
  if (selectedSpecies.length < 2) return;
  currentHybrid = synthesizeHybrid(selectedSpecies);
  createdHybrids.push(currentHybrid);
  document.getElementById('hud-hybrid-count').textContent = createdHybrids.length;
  refreshEnclosureDropdown();

  // Show result panel
  document.getElementById('hybrid-result').classList.remove('hidden');

  // Populate Dossier
  const dossier = document.getElementById('tab-dossier');
  dossier.innerHTML = `
    <h3 style="color:var(--emerald);font-family:var(--font-display)">${currentHybrid.name}</h3>
    <div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-dim);margin-bottom:6px">
      ${currentHybrid.scientific} | Parents: ${currentHybrid.parents.join(' + ')}
    </div>
    <p><strong>Diet:</strong> ${currentHybrid.diet} &nbsp;|&nbsp; <strong>Lifespan:</strong> ${currentHybrid.lifespan}</p>
    <p><strong>Temperament:</strong> ${currentHybrid.temperament}</p>
    <div class="dossier-grid">
      ${Object.entries(currentHybrid.stats).map(([k, v]) => `
        <div class="dossier-stat"><div class="k">${k.toUpperCase()}</div><div class="v">${v}/100</div></div>
      `).join('')}
    </div>
    <p><strong>Synthesized Traits:</strong> ${currentHybrid.traits.join(', ')}</p>
  `;

  // Render AI Concept Art
  const aiCanvas = document.getElementById('ai-creature-canvas');
  renderHybridAIArt(currentHybrid, aiCanvas);
  document.getElementById('ai-art-caption').textContent =
    `AI-Generated Concept Morphology for ${currentHybrid.name} (${currentHybrid.genomeCount}-Genome Fusion)`;

  // Build 3D Preview Mesh
  if (dnaPreviewMesh) scene.remove(dnaPreviewMesh);
  dnaPreviewMesh = buildCreatureMesh(currentHybrid);
  dnaPreviewMesh.visible = currentMode === 'dna';
  scene.add(dnaPreviewMesh);
});

// Result tabs
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

document.getElementById('send-to-enclosure-btn').addEventListener('click', () => {
  if (!currentHybrid) return;
  enclosure.addCreature(currentHybrid);
  renderEnclosureRoster();
  switchMode('enclosure');
});

// --- Enclosure UI ---
function refreshEnclosureDropdown() {
  const sel = document.getElementById('enclosure-specimen-select');
  sel.innerHTML = '';
  if (createdHybrids.length > 0) {
    const grp = document.createElement('optgroup');
    grp.label = 'Created Hybrids';
    createdHybrids.forEach(h => {
      const opt = document.createElement('option');
      opt.value = h.id;
      opt.textContent = `🧬 ${h.name} (Hybrid)`;
      grp.appendChild(opt);
    });
    sel.appendChild(grp);
  }
  const natGrp = document.createElement('optgroup');
  natGrp.label = 'Earth Species (Living & Extinct)';
  SPECIES_DB.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.name}${s.extinct ? ' [Extinct]' : ''}`;
    natGrp.appendChild(opt);
  });
  sel.appendChild(natGrp);
}

function renderEnclosureRoster() {
  const roster = document.getElementById('enclosure-roster');
  document.getElementById('enclosure-pop').textContent = enclosure.agents.length;
  roster.innerHTML = '';
  enclosure.agents.forEach(a => {
    const row = document.createElement('div');
    row.className = 'species-card';
    row.innerHTML = `
      <div>
        <div class="sp-name">${a.specimen.name}</div>
        <div class="sp-meta">${a.specimen.diet} • ${a.state.toUpperCase()}</div>
      </div>
      <button class="mini-btn danger">×</button>
    `;
    row.querySelector('button').addEventListener('click', () => {
      enclosure.removeAgent(a.id);
      renderEnclosureRoster();
    });
    roster.appendChild(row);
  });
}

document.getElementById('biome-select').addEventListener('change', (e) => enclosure.setBiome(e.target.value));
document.getElementById('add-to-enclosure-btn').addEventListener('click', () => {
  const id = document.getElementById('enclosure-specimen-select').value;
  const specimen = createdHybrids.find(h => h.id === id) || SPECIES_DB.find(s => s.id === id);
  if (specimen) {
    enclosure.addCreature(specimen);
    renderEnclosureRoster();
  }
});
document.getElementById('clear-enclosure-btn').addEventListener('click', () => {
  enclosure.clear();
  renderEnclosureRoster();
});

// --- Universe UI ---
document.querySelectorAll('.scale-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.scale-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    universe.setScale(btn.dataset.scale);
  });
});

document.querySelectorAll('.event-btn').forEach(btn => {
  btn.addEventListener('click', () => universe.triggerEvent(btn.dataset.event));
});

document.getElementById('reset-universe-btn').addEventListener('click', () => universe.reset());

// --- Logging Helper ---
function appendLog(containerId, msg, level = 'info') {
  const el = document.getElementById(containerId);
  const entry = document.createElement('div');
  entry.className = `log-entry ${level}`;
  const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  entry.textContent = `[${time}] ${msg}`;
  el.prepend(entry);
  while (el.children.length > 30) el.removeChild(el.lastChild);
}

// --- Resize & Animation Loop ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  if (currentMode === 'lobby') {
    const phi = THREE.MathUtils.degToRad(90 - lat);
    const theta = THREE.MathUtils.degToRad(lon);
    const target = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta),
      Math.cos(phi) + 2.2,
      Math.sin(phi) * Math.sin(theta)
    );
    camera.lookAt(target);
    lobby.update(dt, elapsed);
  } else {
    orbitControls.update();
    if (currentMode === 'dna' && dnaPreviewMesh) {
      dnaPreviewMesh.rotation.y += dt * 0.55;
    }
  }

  enclosure.update(dt);
  universe.update(dt);

  renderer.render(scene, camera);
}

// Init
renderSpeciesList();
refreshEnclosureDropdown();
animate();
