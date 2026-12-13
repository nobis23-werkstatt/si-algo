// Browser-Autonomous Engines for Public GitHub Pages Mode (Zero Backend Required).
// Powers 17-Archetype Triad 3D Morph, 4-Tier × 12-Theme Min-Heap A* Escape Room Oracle,
// 12-Profile Game Variant-Arena, 5D Philosophy Theater, Binary TB-303 SMF (.mid) Export,
// and Local Brier Calibration entirely inside the browser.

export const BROWSER_ESCAPE_THEMES = [
  { id: "chronos-orrery", title: "Chronos Brass Orrery", sky: "#091428", accent: "#38bdf8", portalColor: "#34d399", archetype: "cathedral", particles: "embers" },
  { id: "basalt-tide", title: "Bioluminescent Tide Library", sky: "#06191d", accent: "#2dd4bf", portalColor: "#c084fc", archetype: "library", particles: "fireflies" },
  { id: "kyoto-clockwork", title: "Rain-Soaked Kyoto Pavilion", sky: "#140f24", accent: "#f97316", portalColor: "#fbbf24", archetype: "canyon", particles: "rain" },
  { id: "tekno-bunker-909", title: "180-BPM Tekno Vault B-Minor", sky: "#0b0714", accent: "#f43f5e", portalColor: "#38bdf8", archetype: "tekno_bunker_909", particles: "embers" },
  { id: "acid-reactor", title: "303 Diode Ladder Reactor", sky: "#071a12", accent: "#4ade80", portalColor: "#facc15", archetype: "acid_reactor_bmin", particles: "fireflies" },
  { id: "quantum-lattice", title: "Quantum Lattice Observatory", sky: "#081229", accent: "#818cf8", portalColor: "#2dd4bf", archetype: "quantum_lattice", particles: "mist" },
  { id: "gravity-colosseum", title: "Gravity Ball Sky Colosseum", sky: "#1a1026", accent: "#fb923c", portalColor: "#34d399", archetype: "gravity_colosseum", particles: "embers" },
  { id: "obsidian-sanctum", title: "Obsidian Mirror Sanctum", sky: "#050b14", accent: "#38bdf8", portalColor: "#e879f9", archetype: "obsidian_vault", particles: "snow" },
  { id: "solarpunk-canopy", title: "Solarpunk Sun-Harvester", sky: "#0c211f", accent: "#34d399", portalColor: "#fde047", archetype: "solarpunk_observatory", particles: "fireflies" },
  { id: "ice-citadel", title: "Cryo-Prism Alpine Spire", sky: "#0a192f", accent: "#7dd3fc", portalColor: "#c084fc", archetype: "ice_citadel", particles: "snow" },
  { id: "cyber-canal", title: "Impasto Canal Lockhouse", sky: "#121329", accent: "#fbbf24", portalColor: "#38bdf8", archetype: "cyber_canal", particles: "rain" },
  { id: "orbital-ring", title: "Sovereign Orbital Ring", sky: "#060814", accent: "#a78bfa", portalColor: "#34d399", archetype: "orbital_ring", particles: "embers" },
];

const ROOM_TEMPLATES = [
  { id: "vestibule", name: "Threshold Vestibule", hint: "Align the Primary Prism to open the inner lock." },
  { id: "astrolabe", name: "Counterweight Span", hint: "Engage the Brass Counterweight." },
  { id: "mirror_gallery", name: "Refraction Gallery", hint: "Focus the Solar Gimbal across the nave." },
  { id: "resonance_hall", name: "Harmonic Conduit", hint: "Tune the Sub-Bass Resonator." },
  { id: "turbine_bridge", name: "Kinetic Turbine Crossing", hint: "Lock the Phase Coupler." },
  { id: "vault", name: "Sovereign Vault", hint: "Skip the Siren Decoy; strike the Obsidian Fork." },
  { id: "sanctum", name: "Horizon Exit Sanctum", hint: "Cross the blazing Sovereign Portal!" },
];

const ARCHETYPE_PALETTES = {
  tekno_bunker_909: { skyColor: "#090614", accentColor: "#ff6a1a", portalColor: "#38bdf8" },
  acid_reactor_bmin: { skyColor: "#071710", accentColor: "#32d7c8", portalColor: "#ff9f0a" },
  gravity_colosseum: { skyColor: "#0a1628", accentColor: "#38bdf8", portalColor: "#34d399" },
  quantum_lattice: { skyColor: "#051b1e", accentColor: "#c084fc", portalColor: "#2dd4bf" },
  cathedral: { skyColor: "#091326", accentColor: "#38bdf8", portalColor: "#34d399" },
  library: { skyColor: "#06191e", accentColor: "#2dd4bf", portalColor: "#c084fc" },
  canyon: { skyColor: "#140e22", accentColor: "#f97316", portalColor: "#fbbf24" },
  spire: { skyColor: "#0c1829", accentColor: "#a78bfa", portalColor: "#38bdf8" },
  obsidian_vault: { skyColor: "#1a0b12", accentColor: "#f43f5e", portalColor: "#fbbf24" },
  solarpunk_observatory: { skyColor: "#0b221e", accentColor: "#4ade80", portalColor: "#fde047" },
  ice_citadel: { skyColor: "#081a2e", accentColor: "#7dd3fc", portalColor: "#e879f9" },
  cyber_canal: { skyColor: "#111936", accentColor: "#fbbf24", portalColor: "#38bdf8" },
  orbital_ring: { skyColor: "#060814", accentColor: "#a78bfa", portalColor: "#34d399" },
  desert_monolith: { skyColor: "#24150b", accentColor: "#fb923c", portalColor: "#38bdf8" },
  sub_abyss: { skyColor: "#03121c", accentColor: "#22d3ee", portalColor: "#c084fc" },
  sovereign_citadel: { skyColor: "#081226", accentColor: "#38bdf8", portalColor: "#fbbf24" },
  resonance_sanctuary: { skyColor: "#06191f", accentColor: "#2dd4bf", portalColor: "#fbbf24" },
};

export function deriveBlueprintBrowser(text = "") {
  const s = String(text || "").toLowerCase();
  let archetype = "cathedral";
  if (/tekno_bunker_909|\btekno\b|\b909\b|bunker|rave/.test(s)) archetype = "tekno_bunker_909";
  else if (/acid_reactor_bmin|\b303\b|\bacid\b|reactor|diode/.test(s)) archetype = "acid_reactor_bmin";
  else if (/gravity_colosseum|gravity|colosseum|gyro/.test(s)) archetype = "gravity_colosseum";
  else if (/quantum_lattice|quantum|lattice/.test(s)) archetype = "quantum_lattice";
  else if (/obsidian_vault|obsidian|siege|foundry/.test(s)) archetype = "obsidian_vault";
  else if (/solarpunk_observatory|solarpunk|conservatory|botanical|greenhouse/.test(s)) archetype = "solarpunk_observatory";
  else if (/ice_citadel|cryo|glacier|\bice\b|arctic/.test(s)) archetype = "ice_citadel";
  else if (/cyber_canal|impasto|canal|oil-painting/.test(s)) archetype = "cyber_canal";
  else if (/orbital_ring|orbital|causeway|portal ring/.test(s)) archetype = "orbital_ring";
  else if (/desert_monolith|desert|sandstone|monolith/.test(s)) archetype = "desert_monolith";
  else if (/sub_abyss|abyss|trench|pelagic|underwater/.test(s)) archetype = "sub_abyss";
  else if (/sovereign_citadel|sovereign citadel/.test(s)) archetype = "sovereign_citadel";
  else if (/resonance_sanctuary|sanctuary|klang-kuppel|klang-oase/.test(s)) archetype = "resonance_sanctuary";
  else if (/library|archive|basalt|scriptorium|book/.test(s)) archetype = "library";
  else if (/canyon|alley|kyoto|gorge|rain/.test(s)) archetype = "canyon";
  else if (/spire|cloud|alpine|tower|sky/.test(s)) archetype = "spire";

  let particles = "fireflies";
  if (/rain|storm|wet|canal/.test(s)) particles = "rain";
  else if (/snow|ice|frost|glacier|cryo|alpine/.test(s)) particles = "snow";
  else if (/mist|quantum|orbital|gravity/.test(s)) particles = "mist";
  else if (/spores|sanctuary|klang/.test(s)) particles = "spores";
  else if (/ember|brass|clockwork|forge|tekno|bunker|desert|obsidian/.test(s)) particles = "embers";

  const pal = ARCHETYPE_PALETTES[archetype] || ARCHETYPE_PALETTES.cathedral;
  return {
    archetype,
    ...pal,
    particles,
    fogDensity: particles === "rain" ? 0.44 : 0.33,
    ringCount: 8,
    pillarSpacing: 7.5,
    corridorLength: 82,
  };
}

const TWISTS = [
  "kinetic brass Orrery bridges unfolding overhead as amber mist drifts across reflective puddles",
  "bioluminescent glass conduits pulsing in sync with distant rain pattering on copper eaves",
  "a sudden sunbeam cutting through prismatic skylights while origami wind-vanes spin softly",
  "floating basalt stepping-stones locking into place with crisp magnetic clinks ahead",
];

let roundCounter = 0;
let lastTriadSeed = "";

export function runBrowserTriadRound(seed = "") {
  const cleanSeed = String(seed || "Sunlit glass solarpunk observatory").trim();
  const twist = TWISTS[roundCounter++ % TWISTS.length];
  const agyText = `First-person walking path along ${cleanSeed} with clear sightlines, landmarks every 10m, and warm rim lighting. Audio: crisp footsteps on stone, subtle breeze, tactile relay clicks.`;
  const grokText = `Lateral mutation: ${twist} — breaking static corridor symmetry.`;
  const steerPrompt = `First-person walking view through ${cleanSeed}: ${twist}. Audio: footsteps on wet stone and brushed metal, crisp ambient chimes.`;
  let bp = deriveBlueprintBrowser(`${cleanSeed} ${twist}`);
  if (roundCounter > 1 && lastTriadSeed === cleanSeed) {
    const keys = Object.keys(ARCHETYPE_PALETTES);
    const nextArch = keys[(keys.indexOf(bp.archetype) + roundCounter - 1) % keys.length];
    bp = { ...bp, archetype: nextArch, ...ARCHETYPE_PALETTES[nextArch] };
  }
  lastTriadSeed = cleanSeed;

  return {
    roundId: `web-${Date.now().toString(36)}`,
    totalLatencyMs: 2,
    agents: {
      agy: { agent: "agy", mode: "browser-triad", text: agyText, latencyMs: 1 },
      grok: { agent: "grok", mode: "browser-triad", text: grokText, latencyMs: 1 },
      claude: {
        agent: "claude",
        mode: "browser-triad",
        text: `${steerPrompt}\n\n[Rationale: Synthesized AGY architecture + Grok kinetic contrast in browser mode.]`,
        latencyMs: 1,
      },
    },
    gate: {
      sovereign_integral: 0.912,
      decision: "SOVEREIGN_COMMIT",
      agy_grok_overlap: 0.14,
    },
    worldBlueprint: bp,
    worldPrompt: steerPrompt,
    steerPrompt,
    choreography: [
      { input: "key_w", holdMs: 1400 },
      { input: "arrow_right", holdMs: 320 },
      { input: "key_w", holdMs: 1200 },
    ],
    genieEvents: {
      world_setup: { event_type: "world_setup", world_prompt: { text: steerPrompt } },
    },
  };
}

class MinHeap {
  constructor() { this.data = []; }
  get length() { return this.data.length; }
  push(item) { this.data.push(item); this._up(this.data.length - 1); }
  pop() {
    if (!this.data.length) return undefined;
    const top = this.data[0], last = this.data.pop();
    if (this.data.length) { this.data[0] = last; this._down(0); }
    return top;
  }
  _less(i, j) {
    const a = this.data[i], b = this.data[j];
    return a.f !== b.f ? a.f < b.f : a.g > b.g;
  }
  _up(i) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this._less(i, p)) break;
      [this.data[i], this.data[p]] = [this.data[p], this.data[i]];
      i = p;
    }
  }
  _down(i) {
    const n = this.data.length;
    for (;;) {
      let best = i, l = i * 2 + 1, r = l + 1;
      if (l < n && this._less(l, best)) best = l;
      if (r < n && this._less(r, best)) best = r;
      if (best === i) break;
      [this.data[i], this.data[best]] = [this.data[best], this.data[i]];
      i = best;
    }
  }
}

function popcount(mask) {
  let c = 0, m = mask >>> 0;
  while (m) { c += m & 1; m >>>= 1; }
  return c;
}

function transitionsFrom(state, interactables, reqCount, trapsSet = null) {
  const nexts = [], m = state.mask;
  let maxRoom = 0;
  for (let i = 0; i < reqCount; i++) {
    if ((m & (1 << i)) !== 0) maxRoom = i + 1;
    else break;
  }
  for (let r = 0; r <= maxRoom; r++) {
    if (r !== state.roomIdx) nexts.push({ roomIdx: r, mask: m, step: `walk_room_${r}` });
  }
  for (const item of interactables) {
    if (item.roomIdx !== state.roomIdx) continue;
    if (item.requiresMask && (m & item.requiresMask) !== item.requiresMask) continue;
    if (item.kind === "switch") {
      const nextMask = m | item.flagBit;
      if (nextMask !== m) nexts.push({ roomIdx: state.roomIdx, mask: nextMask, step: `activate:${item.id}` });
    } else if (item.kind === "decoy") {
      if (trapsSet) trapsSet.add(item.id);
      nexts.push({ roomIdx: Math.max(0, state.roomIdx - 1), mask: m & ~item.resetsBit, step: `trap:${item.id}` });
    } else if (item.kind === "portal") {
      nexts.push({ roomIdx: reqCount, mask: m, step: `enter:${item.id}`, goal: true });
    }
  }
  return nexts;
}

export function verifyBrowserPuzzleAStarVsBfs(interactables, { reqCount = 4, goalMask = 15 } = {}) {
  const startKey = "0:0";
  const bfsQueue = [{ roomIdx: 0, mask: 0, path: [] }];
  let qHead = 0, bfsWinningPath = null, expandedBfs = 0;
  const visited = new Set([startKey]), trapsSet = new Set();

  while (qHead < bfsQueue.length) {
    const cur = bfsQueue[qHead++];
    expandedBfs++;
    for (const nx of transitionsFrom(cur, interactables, reqCount, trapsSet)) {
      if (nx.goal) {
        if (!bfsWinningPath) bfsWinningPath = [...cur.path, nx.step];
        continue;
      }
      const key = `${nx.roomIdx}:${nx.mask}`;
      if (!visited.has(key)) {
        visited.add(key);
        bfsQueue.push({ roomIdx: nx.roomIdx, mask: nx.mask, path: [...cur.path, nx.step] });
      }
    }
  }

  const heuristic = (roomIdx, mask) => (reqCount - popcount(mask & goalMask)) * 2 + (roomIdx === reqCount ? 0 : 1);
  const heap = new MinHeap();
  heap.push({ roomIdx: 0, mask: 0, g: 0, f: heuristic(0, 0), path: [] });
  const bestG = new Map([[startKey, 0]]);
  let aStarWinningPath = null, expandedAStar = 0;

  while (heap.length > 0) {
    const cur = heap.pop();
    const curKey = `${cur.roomIdx}:${cur.mask}`;
    if (cur.g > (bestG.get(curKey) ?? Infinity)) continue;
    expandedAStar++;
    for (const nx of transitionsFrom(cur, interactables, reqCount)) {
      const nextG = cur.g + 1;
      if (nx.goal) { aStarWinningPath = [...cur.path, nx.step]; break; }
      const key = `${nx.roomIdx}:${nx.mask}`;
      if (nextG < (bestG.get(key) ?? Infinity)) {
        bestG.set(key, nextG);
        heap.push({ roomIdx: nx.roomIdx, mask: nx.mask, g: nextG, f: nextG + heuristic(nx.roomIdx, nx.mask), path: [...cur.path, nx.step] });
      }
    }
    if (aStarWinningPath) break;
  }

  const reverseAdj = new Map(), goalFeeders = [];
  for (const stateKey of visited) {
    const [rStr, mStr] = stateKey.split(":");
    const s = { roomIdx: Number(rStr), mask: Number(mStr) };
    for (const nx of transitionsFrom(s, interactables, reqCount)) {
      if (nx.goal) goalFeeders.push(stateKey);
      else {
        const targetKey = `${nx.roomIdx}:${nx.mask}`;
        let arr = reverseAdj.get(targetKey);
        if (!arr) reverseAdj.set(targetKey, (arr = []));
        arr.push(stateKey);
      }
    }
  }
  const canReachGoal = new Set(goalFeeders), revQ = [...goalFeeders];
  for (let rHead = 0; rHead < revQ.length; rHead++) {
    for (const prevKey of reverseAdj.get(revQ[rHead]) || []) {
      if (!canReachGoal.has(prevKey)) { canReachGoal.add(prevKey); revQ.push(prevKey); }
    }
  }
  const deadEnds = visited.size - canReachGoal.size;

  return {
    solvable: Boolean(aStarWinningPath) && deadEnds === 0,
    solver: "Binary-MinHeap-A* + Reverse-BFS Softlock Proof",
    reachableStates: visited.size,
    expandedBfs,
    expandedAStar,
    aStarSpeedupRatio: +(expandedBfs / Math.max(1, expandedAStar)).toFixed(2),
    shortestSteps: aStarWinningPath ? aStarWinningPath.length : null,
    shortestPath: aStarWinningPath || bfsWinningPath || [],
    trapsDetected: [...trapsSet],
    deadEnds,
  };
}

export function generateBrowserEscapePuzzle(seedText = "chronos", { tier = 4 } = {}) {
  let hash = 0;
  const clean = String(seedText || "chronos");
  for (let i = 0; i < clean.length; i++) hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  const theme = BROWSER_ESCAPE_THEMES[hash % BROWSER_ESCAPE_THEMES.length];
  const cleanTier = Math.max(1, Math.min(4, Math.round(Number(tier) || 4)));

  const reqCount = cleanTier + 2;
  const optCount = cleanTier;
  const roomCount = reqCount + 1;
  const goalMask = (1 << reqCount) - 1;
  const rooms =
    roomCount >= ROOM_TEMPLATES.length
      ? ROOM_TEMPLATES.slice(0, roomCount)
      : [...ROOM_TEMPLATES.slice(0, roomCount - 2), ...ROOM_TEMPLATES.slice(-2)];
  const corridorLength = 22 + roomCount * 15;
  const interactables = [];

  for (let i = 0; i < reqCount; i++) {
    interactables.push({
      id: `rune_${i + 1}`,
      roomIdx: i,
      label: i === reqCount - 1 ? "Obsidian Tuning Fork" : `Resonance Prism #${i + 1}`,
      z: -(12 + i * 15),
      x: i % 2 === 0 ? -3.2 : 3.2,
      kind: "switch",
      requiresMask: i === 0 ? 0 : (1 << i) - 1,
      flagBit: 1 << i,
      effectText: `Stage ${i + 1}/${reqCount} aligned — next chamber unsealed!`,
    });
  }
  for (let j = 0; j < optCount; j++) {
    interactables.push({
      id: `lore_${j + 1}`,
      roomIdx: j % Math.max(1, reqCount - 1),
      label: `Optional Lore Chronometer #${j + 1}`,
      z: -(16 + j * 14),
      x: j % 2 === 0 ? 3.6 : -3.6,
      kind: "switch",
      flagBit: 1 << (reqCount + j),
      effectText: "Ancient inscription chimes without blocking your route.",
    });
  }
  interactables.push({
    id: "decoy_trap",
    roomIdx: reqCount - 1,
    label: "Gilded Siren Lever (Suspicious)",
    z: -(10 + (reqCount - 1) * 15),
    x: (reqCount - 1) % 2 === 0 ? 3.7 : -3.7,
    kind: "decoy",
    resetsBit: 1 << Math.max(0, reqCount - 2),
    effectText: "TRAP! Decoy vented steam and reset the previous prism!",
  });
  interactables.push({
    id: "exit_portal",
    roomIdx: reqCount,
    label: "Sovereign Exit Portal",
    z: -(corridorLength - 8),
    x: 0,
    kind: "portal",
    requiresMask: goalMask,
    effectText: "ESCAPED! Sovereign Portal traversed!",
  });

  const oracle = verifyBrowserPuzzleAStarVsBfs(interactables, { reqCount, goalMask });

  return {
    puzzleId: `esc-${hash.toString(16).slice(0, 6)}-t${cleanTier}`,
    seed: clean,
    tier: cleanTier,
    goalMask,
    theme,
    rooms,
    interactables,
    oracle,
    worldBlueprint: {
      archetype: theme.archetype,
      skyColor: theme.sky,
      accentColor: theme.accent,
      portalColor: theme.portalColor,
      particles: theme.particles,
      fogDensity: 0.38,
      corridorLength,
      escapeMode: true,
      goalMask,
    },
  };
}

const BROWSER_ARENA_PROFILES = [
  { id: "alpha-flow", tags: ["gravity", "marble", "flow"], title: "01 · Gravity Ball Sightline Colosseum", archetype: "gravity_colosseum", particles: "mist", fogDensity: 0.28 },
  { id: "beta-quantum", tags: ["quantum", "sci-fi", "puzzle"], title: "02 · Quantum World Phase Lattice", archetype: "quantum_lattice", particles: "fireflies", fogDensity: 0.34 },
  { id: "gamma-siege", tags: ["zombie", "survival", "arena"], title: "03 · Barricade Siege Foundry", archetype: "obsidian_vault", particles: "embers", fogDensity: 0.41 },
  { id: "delta-tekno-180", tags: ["tekno", "acid", "180bpm", "music"], title: "04 · 180-BPM B-Minor Tekno Bunker", archetype: "tekno_bunker_909", particles: "embers", fogDensity: 0.32 },
  { id: "epsilon-portal", tags: ["portal", "sprint", "speed"], title: "05 · Portal Sprint Sky-Causeway", archetype: "orbital_ring", particles: "mist", fogDensity: 0.25 },
  { id: "zeta-kyoto", tags: ["kyoto", "rain", "stealth"], title: "06 · Rain-Soaked Kyoto Clockwork Alley", archetype: "canyon", particles: "rain", fogDensity: 0.42 },
  { id: "eta-solarpunk", tags: ["solarpunk", "nature", "atelier"], title: "07 · Solarpunk Botanical Conservatory", archetype: "solarpunk_observatory", particles: "fireflies", fogDensity: 0.29 },
  { id: "theta-impasto", tags: ["art", "canal", "oil"], title: "08 · Impasto Oil-Painting Canal", archetype: "cyber_canal", particles: "mist", fogDensity: 0.33 },
  { id: "iota-cryo", tags: ["ice", "alpine", "spire"], title: "09 · Cryo-Glacier Resonance Spire", archetype: "ice_citadel", particles: "snow", fogDensity: 0.35 },
  { id: "kappa-acid-lab", tags: ["acid", "303", "synth"], title: "10 · 303 Silver-Box Synth Cathedral", archetype: "acid_reactor_bmin", particles: "fireflies", fogDensity: 0.30 },
  { id: "lambda-desert", tags: ["desert", "monolith", "ancient"], title: "11 · Sandstone Sundial Monoliths", archetype: "desert_monolith", particles: "embers", fogDensity: 0.31 },
  { id: "mu-abyss", tags: ["underwater", "abyss", "library"], title: "12 · Pelagic Glass Trench Archive", archetype: "sub_abyss", particles: "fireflies", fogDensity: 0.39 },
];

export function runBrowserArena(concept = "Gravity Ball Canyon", { limit = 6 } = {}) {
  const clean = String(concept || "Quantum Arena").trim();
  const lower = clean.toLowerCase();
  const evaluated = BROWSER_ARENA_PROFILES.map((p) => {
    const pal = ARCHETYPE_PALETTES[p.archetype] || ARCHETYPE_PALETTES.cathedral;
    const tagBonus = p.tags.some((t) => lower.includes(t)) ? 0.06 : 0;
    const readability = 1 - p.fogDensity * 0.45;
    const score = +Math.min(1, 0.62 * 0.92 + 0.32 * readability + tagBonus).toFixed(4);
    return {
      id: p.id,
      title: p.title,
      concept: clean,
      score,
      gate: { sovereign_integral: 0.92 },
      worldPrompt: `First-person walking view through ${clean} (${p.title}). Audio: crisp footsteps on textured floor, ambient air resonance.`,
      worldBlueprint: { archetype: p.archetype, ...pal, particles: p.particles, fogDensity: p.fogDensity, corridorLength: 82 },
    };
  }).sort((a, b) => b.score - a.score);

  const cleanLimit = Math.max(3, Math.min(evaluated.length, Number(limit) || 6));
  const candidates = evaluated.slice(0, cleanLimit);
  return {
    arenaId: `web-${Date.now().toString(36)}`,
    concept: clean,
    totalEvaluated: evaluated.length,
    winnerId: candidates[0].id,
    winnerTitle: candidates[0].title,
    candidates,
    exportSpec: {
      schema: "5d-triad-level-spec/v2",
      schemaRevision: "4.1.0",
      concept: clean,
      recommendedVariant: candidates[0].id,
      blueprint: candidates[0].worldBlueprint,
      genie4Prompt: candidates[0].worldPrompt,
    },
  };
}

export function runBrowserTheater(topic = "") {
  const r = runBrowserTriadRound(topic);
  return {
    topic,
    gate: r.gate,
    acts: [
      {
        act: 1,
        speaker: "agy",
        title: "Act I · Thesis Structure (AGY)",
        line: r.agents.agy.text,
        blueprint: { ...r.worldBlueprint, archetype: "cathedral", skyColor: "#09162b", accentColor: "#38bdf8", particles: "mist" },
        cameraCue: { input: "key_w", holdMs: 1600 },
      },
      {
        act: 2,
        speaker: "grok",
        title: "Act II · Syzygos Antithesis Storm (Grok)",
        line: r.agents.grok.text,
        blueprint: { ...r.worldBlueprint, archetype: "spire", skyColor: "#1d0c24", accentColor: "#f97316", particles: "embers" },
        cameraCue: { input: "arrow_left", holdMs: 420 },
      },
      {
        act: 3,
        speaker: "claude",
        title: "Act III · Sovereign Synthesis (SOVEREIGN_COMMIT)",
        line: `${r.steerPrompt} — [I_SI = ${r.gate.sovereign_integral}]`,
        blueprint: { ...r.worldBlueprint, portalColor: "#34d399", particles: "fireflies" },
        cameraCue: { input: "key_w", holdMs: 1900 },
      },
    ],
  };
}

const BROWSER_MIDI_SCALES = {
  b_minor: { root: 35, intervals: [0, 0, 12, 0, 2, 3, 7, 10, 12, 14, 15, 7] },
  a_phrygian: { root: 33, intervals: [0, 0, 12, 0, 1, 7, 10, 12, 0, 3, 1, 7] },
  d_minor: { root: 38, intervals: [0, 0, 12, 0, 3, 5, 7, 10, 12, 15, 7, 10] },
  f_sharp_locrian: { root: 30, intervals: [0, 1, 3, 6, 8, 10, 12, 6, 1, 12] },
  c_dorian: { root: 36, intervals: [0, 2, 3, 7, 9, 10, 12, 7, 3, 12] },
  e_acid_pentatonic: { root: 40, intervals: [0, 3, 5, 7, 10, 12, 15, 12, 7, 3] },
};

function writeMidiVarLen(value) {
  let buf = value & 0x7f;
  const out = [];
  while ((value >>= 7) > 0) {
    buf <<= 8;
    buf |= (value & 0x7f) | 0x80;
  }
  while (true) {
    out.push(buf & 0xff);
    if (buf & 0x80) buf >>= 8;
    else break;
  }
  return out;
}

const u16beBytes = (n) => [(n >> 8) & 0xff, n & 0xff];
const u32beBytes = (n) => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];

function encodeBrowserTrackChunk(events, totalBarTicks, trackName = null) {
  const list = [...events];
  if (trackName) {
    const nameBytes = Array.from(trackName, (ch) => ch.charCodeAt(0) & 0x7f);
    list.push({ tick: 0, order: 0, bytes: [0xff, 0x03, nameBytes.length, ...nameBytes] });
  }
  list.push({ tick: totalBarTicks, order: 9, bytes: [0xff, 0x2f, 0x00] });
  list.sort((a, b) => a.tick - b.tick || a.order - b.order);

  const trackBytes = [];
  let lastTick = 0;
  for (const ev of list) {
    const delta = Math.max(0, ev.tick - lastTick);
    lastTick = ev.tick;
    trackBytes.push(...writeMidiVarLen(delta), ...ev.bytes);
  }
  return [0x4d, 0x54, 0x72, 0x6b, ...u32beBytes(trackBytes.length), ...trackBytes];
}

export function generateBrowserAcidMidiBytes({
  bpm = 180,
  bars = 4,
  seed = "motivation-180bpm-bmin",
  scale = "b_minor",
  energy = 0.85,
  multiTrack = false,
} = {}) {
  const ppq = 480;
  const stepTicks = 120;
  const cleanBpm = Math.max(70, Math.min(220, Math.round(Number(bpm) || 180)));
  const cleanBars = Math.max(1, Math.min(16, Math.round(Number(bars) || 4)));
  const scaleSpec = BROWSER_MIDI_SCALES[scale] || BROWSER_MIDI_SCALES.b_minor;
  const rootNote = scaleSpec.root;
  const intervals = scaleSpec.intervals;

  const totalSteps = cleanBars * 16;
  const totalBarTicks = cleanBars * 4 * ppq;
  const mpqn = Math.round(60_000_000 / cleanBpm);

  let h = 2166136261;
  const s = String(seed || "acid");
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  const rand = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return (h >>> 0) / 4294967296;
  };

  const density = 0.58 + Math.max(0, Math.min(1, Number(energy) || 0.85)) * 0.3;
  const stepNotes = [];
  for (let step = 0; step < totalSteps; step++) {
    const isDownbeat = step % 4 === 0;
    if (!isDownbeat && rand() > density) continue;

    const interval = intervals[Math.floor(rand() * intervals.length)];
    const highLift = step >= totalSteps / 2 && rand() < 0.35 ? 12 : 0;
    const pitch = Math.max(24, Math.min(96, rootNote + interval + highLift));
    const isAccent = isDownbeat || rand() < 0.3;
    const wantSlide = step < totalSteps - 1 && rand() < 0.26;
    const startTick = step * stepTicks;
    const gateTicks = wantSlide ? stepTicks + 18 : Math.round(stepTicks * 0.72);
    const endTick = Math.min(totalBarTicks, startTick + gateTicks);

    const prev = stepNotes.at(-1);
    if (prev && prev.pitch === pitch && prev.endTick > startTick) prev.endTick = startTick;
    stepNotes.push({ pitch, velocity: isAccent ? 120 : 84, startTick, endTick });
  }

  const acidEvents = [];
  for (const n of stepNotes) {
    acidEvents.push({ tick: n.startTick, order: 2, bytes: [0x90, n.pitch, n.velocity] });
    acidEvents.push({ tick: n.endTick, order: 1, bytes: [0x80, n.pitch, 0x00] });
  }

  const tempoMeta = { tick: 0, order: 0, bytes: [0xff, 0x51, 0x03, (mpqn >> 16) & 0xff, (mpqn >> 8) & 0xff, mpqn & 0xff] };

  if (!multiTrack) {
    const header0 = [0x4d, 0x54, 0x68, 0x64, ...u32beBytes(6), ...u16beBytes(0), ...u16beBytes(1), ...u16beBytes(ppq)];
    return new Uint8Array([...header0, ...encodeBrowserTrackChunk([tempoMeta, ...acidEvents], totalBarTicks, "303 Acid Lead")]);
  }

  // Multi-Track SMF Format 1 (4 Tracks: 909 Core Kit, Bass Bodyravv, 303 Acid Lead, Metallic Stabs)
  const drumEvents = [tempoMeta];
  for (let step = 0; step < totalSteps; step++) {
    const t = step * stepTicks;
    if (step % 4 === 0) {
      drumEvents.push({ tick: t, order: 2, bytes: [0x99, 36, 124] });
      drumEvents.push({ tick: t + 90, order: 1, bytes: [0x89, 36, 0] });
    }
    if (step % 4 === 2) {
      drumEvents.push({ tick: t, order: 2, bytes: [0x99, 46, 102] });
      drumEvents.push({ tick: t + 80, order: 1, bytes: [0x89, 46, 0] });
    }
    if (step % 8 === 4) {
      drumEvents.push({ tick: t, order: 2, bytes: [0x99, 39, 112] });
      drumEvents.push({ tick: t + 75, order: 1, bytes: [0x89, 39, 0] });
    }
  }

  const bassEvents = [];
  for (let step = 0; step < totalSteps; step++) {
    if (step % 4 === 0) continue;
    const t = step * stepTicks;
    const p = step % 4 === 2 ? rootNote + 12 : rootNote;
    bassEvents.push({ tick: t, order: 2, bytes: [0x91, p, step % 4 === 2 ? 114 : 96] });
    bassEvents.push({ tick: t + 92, order: 1, bytes: [0x81, p, 0] });
  }

  const stabEvents = [];
  for (let bar = 0; bar < cleanBars; bar++) {
    const t = bar * 4 * ppq;
    for (const semi of [12, 15, 19]) {
      const p = rootNote + semi;
      stabEvents.push({ tick: t, order: 2, bytes: [0x92, p, 104] });
      stabEvents.push({ tick: t + 240, order: 1, bytes: [0x82, p, 0] });
    }
  }

  const header1 = [0x4d, 0x54, 0x68, 0x64, ...u32beBytes(6), ...u16beBytes(1), ...u16beBytes(4), ...u16beBytes(ppq)];
  return new Uint8Array([
    ...header1,
    ...encodeBrowserTrackChunk(drumEvents, totalBarTicks, "1-909-Core-Kit"),
    ...encodeBrowserTrackChunk(bassEvents, totalBarTicks, "2-Bass-Bodyravv"),
    ...encodeBrowserTrackChunk(acidEvents, totalBarTicks, "3-303-Acid-Lead"),
    ...encodeBrowserTrackChunk(stabEvents, totalBarTicks, "4-Metallic-Stabs"),
  ]);
}

const brierHistory = [];
export function recordBrowserBrierVote(outcome = 1, prob = 0.88) {
  brierHistory.push({ outcome: outcome === 0 ? 0 : 1, prob });
  let sumA = 0;
  let sumR = 0;
  for (const r of brierHistory) {
    sumA += (r.prob - r.outcome) ** 2;
    sumR += (0.55 - r.outcome) ** 2;
  }
  const n = brierHistory.length;
  const brier_delta = +((sumR - sumA) / n).toFixed(3);
  const meanP = brierHistory.reduce((s, r) => s + r.prob, 0) / n;
  const meanO = brierHistory.reduce((s, r) => s + r.outcome, 0) / n;
  const goodhart_drift = +Math.max(0, meanP - meanO).toFixed(3);
  const sovereign_integral = +Math.max(0.55, Math.min(0.985, 0.912 + brier_delta * 0.22 - goodhart_drift * 0.35)).toFixed(3);
  const decision = goodhart_drift > 0.35 ? "REVISE_WITH_CRITIQUE" : "SOVEREIGN_COMMIT";
  return { count: n, brier_delta, goodhart_drift, sovereign_integral, decision };
}
