import {
  generateBrowserAcidMidiBytes,
  generateBrowserEscapePuzzle,
  recordBrowserBrierVote,
  runBrowserArena,
  runBrowserTheater,
  runBrowserTriadRound,
} from "./browser-engines.js";
import { setupTouchControls } from "./touch-controls.js";
import { initSovereignVaultUI } from "./god-mode.js";
import {
  SANCTUARY_PRESETS,
  SpatialSanctuaryEngine,
  renderSanctuaryWav24Bit,
} from "./spatial-sanctuary.js";
import { MotivationTrackSync } from "./track-sync.js";
import { PlayableWorld3D, ProceduralAudioEngine } from "./world3d.js";

const KEY_MAP = {
  KeyW: "key_w", KeyA: "key_a", KeyS: "key_s", KeyD: "key_d",
  ArrowUp: "arrow_up", ArrowDown: "arrow_down", ArrowLeft: "arrow_left", ArrowRight: "arrow_right",
  KeyE: "key_e", Space: "space", KeyQ: "key_q", KeyC: "key_c", ShiftLeft: "shift", ShiftRight: "shift",
};
const USD_PER_SEC = 0.101;
const IDLE_CUTOFF_MS = 6000;
const $ = (id) => document.getElementById(id);

const els = {
  viewportWrap: $("viewportWrap"), video: $("genieVideo"), canvas: $("holoCanvas"),
  hudState: $("hudState"), hudTimer: $("hudTimer"), firewallBadge: $("firewallBadge"),
  budgetModeSelect: $("budgetModeSelect"), dailyBudgetText: $("dailyBudgetText"),
  chkIdleCutoff: $("chkIdleCutoff"), chkUse3DRef: $("chkUse3DRef"),
  chkFoleyAudio: $("chkFoleyAudio"), chkLiveClis: $("chkLiveClis"),
  btnTouchToggle: $("btnTouchToggle"), btnRecordToggle: $("btnRecordToggle"), btnSnapshot: $("btnSnapshot"),
  btnTriadSpark: $("btnTriadSpark"), btnStartGenie: $("btnStartGenie"), btnStopGenie: $("btnStopGenie"),
  btnResetCam: $("btnResetCam"), archetypeSelect: $("archetypeSelect"), transportSelect: $("transportSelect"),
  seedInput: $("seedInput"), btnSteerNow: $("btnSteerNow"), refImageInput: $("refImageInput"),
  // Jockey & 180-BPM Track Sync
  btnSyncTrack: $("btnSyncTrack"), motivationAudio: $("motivationAudio"), trackCueLabel: $("trackCueLabel"),
  rngBpm: $("rngBpm"), rngCutoff: $("rngCutoff"), rngEnergy: $("rngEnergy"),
  lblBpm: $("lblBpm"), lblCutoff: $("lblCutoff"), lblEnergy: $("lblEnergy"),
  btnAcidToggle: $("btnAcidToggle"), midiScaleSelect: $("midiScaleSelect"),
  btnExportMidi: $("btnExportMidi"), btnExportStemMidi: $("btnExportStemMidi"), btnTriggerDrop: $("btnTriggerDrop"),
  // Escape, Arena, Theater
  escapeSeedInput: $("escapeSeedInput"), escapeTierSelect: $("escapeTierSelect"),
  btnNewEscape: $("btnNewEscape"), btnExitEscape: $("btnExitEscape"), escapeOracleStatus: $("escapeOracleStatus"),
  arenaConceptInput: $("arenaConceptInput"), btnRunArena: $("btnRunArena"), btnExportArena: $("btnExportArena"), arenaGrid: $("arenaGrid"),
  theaterTopicInput: $("theaterTopicInput"), btnRunTheater: $("btnRunTheater"), btnAutoTrailer: $("btnAutoTrailer"),
  // Coins & Feed
  coinBalance: $("coinBalance"), coinCodeInput: $("coinCodeInput"), btnRedeemCoin: $("btnRedeemCoin"),
  triadFeed: $("triadFeed"), downloadsBox: $("downloadsBox"), gateBadge: $("gateBadge"),
  metricIntegral: $("metricIntegral"), metricOverlap: $("metricOverlap"),
  btnVoteKeep: $("btnVoteKeep"), btnVoteDrift: $("btnVoteDrift"),
  keyForm: $("keyForm"), apiKeyInput: $("apiKeyInput"), keyLabel: $("keyLabel"), dotKey: $("dot-key"),
};

const audio = new ProceduralAudioEngine();
const world3d = new PlayableWorld3D(els.canvas, audio);
const heldKeys = new Set();

// --- 360° Spatial Sound-Sanctuary (Frequenz-Labor 2.0 Core) ---
const sanctuary = new SpatialSanctuaryEngine({
  onBreathFrame(frame) {
    world3d.sanctuaryFrame = frame.active ? frame : null;
    const liveEl = $("sanctuaryPhaseLive");
    if (liveEl) {
      liveEl.textContent = frame.active
        ? `🌿 ${frame.phaseName} · ${(frame.progress * 100).toFixed(0)}% Kohärenz-Welle (${Math.floor(frame.elapsedSec)}s)`
        : "Gestoppt — bereit für deine nächste Ruhe- oder Fokus-Routine.";
    }
  },
  onAutoStop() {
    $("btnSanctuaryToggle").textContent = "▶ 360° Klang-Oase starten";
    $("btnQuickSanctuary").textContent = "🌿 360° Klang-Oase";
    appendFeed({ agent: "claude", mode: "auto-fade", text: "🌿 Klang-Oase sanft in Stille ausgeblendet (Gehörschutz)." });
  },
});

(function setupSanctuaryUI() {
  const sel = $("sanctuaryPresetSelect");
  if (!sel) return;
  SANCTUARY_PRESETS.forEach((p) => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `[Evidenz ${p.evidence}] ${p.name}${p.headphonesRequired ? " 🎧" : ""}`;
    sel.appendChild(opt);
  });

  const syncPresetInfo = () => {
    const p = SANCTUARY_PRESETS.find((x) => x.id === sel.value) || SANCTUARY_PRESETS[0];
    $("sanctuarySummary").textContent = p.summary;
    $("lblSancBreath").textContent = p.breathPattern.label;
    const badge = $("sanctuaryEvidenceBadge");
    badge.textContent = `Evidenz ${p.evidence}${p.headphonesRequired ? " · 🎧 KH" : ""}`;
    badge.style.borderColor = p.evidence === "A" ? "#34d399" : p.evidence === "B" ? "#38bdf8" : "#fbbf24";
    $("sanctuaryCaveatBox").textContent = `${p.caveat} · Quellen: ${p.sources.join("; ")} · Kein Medizinprodukt.`;
    world3d.applyBlueprint(p.blueprint, `🌿 ${p.name}`);
  };
  sel.addEventListener("change", () => {
    syncPresetInfo();
    if (sanctuary.running) sanctuary.start(sel.value);
  });
  syncPresetInfo();

  const toggleSanctuary = () => {
    if (sanctuary.running) {
      sanctuary.stop(false);
      $("btnSanctuaryToggle").textContent = "▶ 360° Klang-Oase starten";
      $("btnQuickSanctuary").textContent = "🌿 360° Klang-Oase";
      els.hudState.textContent = "MODE: 0€ PLAYABLE 3D TWIN";
    } else {
      sanctuary.sleepTimerSec = Number($("sanctuaryTimerSelect").value) || 0;
      const p = sanctuary.start(sel.value);
      world3d.applyBlueprint(p.blueprint, `🌿 360° AKTIV: ${p.name}`);
      $("btnSanctuaryToggle").textContent = "⏹ Klang-Oase sanft ausblenden";
      $("btnQuickSanctuary").textContent = "⏹ Oase aktiv";
      els.hudState.textContent = `🌿 360° HRTF KLANG-OASE (${p.id} · EVIDENZ ${p.evidence})`;
      appendFeed({ agent: "agy", mode: "360-hrtf-sanctuary", latencyMs: 1, text: `${p.name} gestartet — bewege dich mit WASD/Pfeiltasten im 360°-Klangfeld!` });
    }
  };

  $("btnSanctuaryToggle")?.addEventListener("click", toggleSanctuary);
  $("btnQuickSanctuary")?.addEventListener("click", () => {
    document.querySelector('[data-pane="pane-sanctuary"]')?.click();
    toggleSanctuary();
  });
  $("sanctuaryTimerSelect")?.addEventListener("change", (e) => {
    sanctuary.sleepTimerSec = Number(e.target.value) || 0;
  });
  $("rngSancVol")?.addEventListener("input", (e) => {
    $("lblSancVol").textContent = `${e.target.value}%`;
    sanctuary.setVolume(Number(e.target.value) / 100);
  });
  $("rngSancOrbit")?.addEventListener("input", (e) => {
    const hz = Number(e.target.value) / 100;
    $("lblSancOrbit").textContent = `${hz.toFixed(2)} Hz`;
    sanctuary.setOrbitSpeed(hz);
  });
  $("btnExportSanctuaryWav")?.addEventListener("click", () => {
    const wav = renderSanctuaryWav24Bit({ presetId: sel.value, durationSec: 30, sampleRate: 48_000 });
    offerDownload(
      new Blob([wav.bytes], { type: "audio/wav" }),
      `${wav.preset.id.toLowerCase()}-24bit-48khz.wav`,
      `${wav.preset.id} (30s · 24-bit/48kHz .wav)`
    );
    appendFeed({
      agent: "claude",
      mode: "24bit-wav-export",
      latencyMs: 12,
      text: `Verlustfreie 24-bit / 48 kHz Stereo WAV mit TPDF-Dither gerendert (${(wav.bytes.byteLength / 1024 / 1024).toFixed(1)} MB).`,
    });
  });
})();

let activeSession = null, activeInteractionId = null, sessionStartMs = 0, activeBurstCapSec = 12;
let lastActivityMs = Date.now(), billingTimer = null, lastTriadRound = null, lastArenaResult = null;
let uploadedRefImage = null, mediaRecorder = null, recordedChunks = [], isStaticPagesMode = false;

// --- Touch Controls (Mobile / Android APK) ---
const touchCtrl = setupTouchControls({
  viewportEl: els.viewportWrap,
  heldKeys,
  world3d,
  onDrop: () => els.btnTriggerDrop.click(),
  onActivity: () => { lastActivityMs = Date.now(); },
});
els.btnTouchToggle.addEventListener("click", () => touchCtrl.setVisible(!touchCtrl.isVisible()));

// --- 180-BPM B-Minor Motivation Track FFT Sync ---
const trackSync = new MotivationTrackSync(els.motivationAudio, {
  onCueChange(cue) {
    els.trackCueLabel.textContent = cue.label;
    world3d.applyBlueprint(cue.blueprint, `🎧 ${cue.label}`);
    if (cue.drop) world3d.triggerBeat(1.0, true);
    appendFeed({ agent: "grok", mode: "180bpm-sync", latencyMs: 0, text: cue.label });
  },
  onFrameSpectrum(frame) {
    world3d.setSpectrumFrame(frame);
    const mm = String(Math.floor(frame.curSec / 60)).padStart(2, "0");
    const ss = String(Math.floor(frame.curSec % 60)).padStart(2, "0");
    if (!activeSession) els.hudTimer.textContent = `SYNC ${mm}:${ss} / 05:04 · 180 BPM B-MIN`;
  },
});

els.btnSyncTrack.addEventListener("click", async () => {
  const playing = await trackSync.togglePlay();
  world3d.autoFly = playing;
  els.btnSyncTrack.textContent = playing ? "⏸ PAUSE 180-BPM SYNC" : "▶ SYNC 180-BPM TRACK + AUTO-FLY!";
  els.hudState.textContent = playing ? "🔥 180-BPM B-MINOR LIVE FFT SYNC" : "MODE: 0€ PLAYABLE 3D TWIN";
});
els.motivationAudio.addEventListener("ended", () => {
  world3d.autoFly = false;
  world3d.spectrumBars = null;
  els.btnSyncTrack.textContent = "▶ SYNC 180-BPM TRACK + AUTO-FLY!";
});

// --- 60 FPS Render Loop ---
let prevTime = performance.now();
function frameLoop(now) {
  const dt = Math.min(0.05, (now - prevTime) / 1000);
  prevTime = now;
  if (els.video.classList.contains("hidden")) {
    world3d.update(dt, heldKeys);
    if (sanctuary.running) sanctuary.updateListenerFromCamera(world3d.cam);
    world3d.render(now / 1000);
  }
  requestAnimationFrame(frameLoop);
}
requestAnimationFrame(frameLoop);

// --- Tabs & Archetype Selector ---
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".mode-pane").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    $(btn.dataset.pane)?.classList.add("active");
  });
});

els.archetypeSelect.addEventListener("change", () => {
  world3d.applyBlueprint({ archetype: els.archetypeSelect.value }, `Archetype: ${els.archetypeSelect.value}`);
});

function appendFeed({ agent, mode, text, latencyMs }) {
  const div = document.createElement("div");
  div.className = `msg ${agent}`;
  div.innerHTML = `<div class="msg-meta"><b>${agent}</b><span>${mode || "live"}${latencyMs != null ? ` · ${latencyMs}ms` : ""}</span></div><div></div>`;
  div.lastElementChild.textContent = text;
  els.triadFeed.prepend(div);
  while (els.triadFeed.children.length > 40) els.triadFeed.lastElementChild.remove();
}

function offerDownload(blob, filename, label) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.className = "dl-link";
  a.textContent = `⬇ ${label}`;
  els.downloadsBox.prepend(a);
}

// --- Budget & World-Coins ---
function renderBudgetStatus(budget) {
  if (!budget) return;
  els.dailyBudgetText.textContent = `Heute: ${budget.usedSecToday}s / ${budget.dailyCapSec}s (~$${budget.estimatedSpentUsdToday.toFixed(2)})`;
  const modeVal = els.budgetModeSelect.value;
  if (modeVal === "coin") {
    els.firewallBadge.className = "pill firewall-armed";
    els.firewallBadge.textContent = "🪙 Prepaid Coin Armed (12s)";
  } else if (budget.zeroCostLock) {
    els.firewallBadge.className = "pill firewall-locked";
    els.firewallBadge.textContent = "🔒 0€ Lock Active";
  } else {
    els.firewallBadge.className = "pill firewall-armed";
    els.firewallBadge.textContent = `⚡ Burst (${budget.maxBurstSec}s Cap)`;
  }
}

els.budgetModeSelect.addEventListener("change", async () => {
  const val = els.budgetModeSelect.value;
  if (isStaticPagesMode) {
    els.budgetModeSelect.value = "lock";
    return appendFeed({ agent: "genie", mode: "github-pages", text: "Public GitHub Pages runs 100% free in 3D mode." });
  }
  if (val === "coin") {
    els.firewallBadge.className = "pill firewall-armed";
    els.firewallBadge.textContent = "🪙 Prepaid Coin Armed (12s)";
    return appendFeed({ agent: "genie", mode: "world-coins", text: "Prepaid Coin Modus aktiv: Nächster Genie-4-Start bucht atomar 1 World-Coin (12s Take)." });
  }
  const payload = val === "lock" ? { zeroCostLock: true } : { zeroCostLock: false, maxBurstSec: Number(val) };
  const resp = await fetch("./api/budget", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).then((r) => r.json());
  renderBudgetStatus(resp.budget);
});

els.btnRedeemCoin.addEventListener("click", async () => {
  const code = els.coinCodeInput.value.trim();
  if (!code) return;
  if (isStaticPagesMode) {
    if (code.toUpperCase() === "N23-GOLD-180BPM") {
      els.coinBalance.textContent = String(Number(els.coinBalance.textContent || 0) + 3);
      els.coinCodeInput.value = "";
      return appendFeed({ agent: "genie", mode: "demo-wallet", text: "+3 Demo World-Coins gutgeschrieben!" });
    }
    return appendFeed({ agent: "genie", mode: "wallet", text: "Live Gumroad-Einlösung erfordert das lokale/Serverless Backend." });
  }
  const res = await fetch("./api/coins/redeem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
  const data = await res.json();
  if (!res.ok) return appendFeed({ agent: "genie", mode: "wallet-err", text: data.error });
  els.coinBalance.textContent = String(data.wallet.balance);
  els.coinCodeInput.value = "";
  appendFeed({ agent: "genie", mode: "world-coins", text: `+${data.addedCoins} World-Coins eingelöst! Kontostand: ${data.wallet.balance} Coins.` });
});

// --- MediaRecorder & Snapshot ---
function startRecording() {
  if (mediaRecorder && mediaRecorder.state === "recording") return;
  recordedChunks = [];
  const stream = !els.video.classList.contains("hidden") && els.video.srcObject ? els.video.srcObject : els.canvas.captureStream(24);
  const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus") ? "video/webm;codecs=vp9,opus" : "video/webm";
  mediaRecorder = new MediaRecorder(stream, { mimeType: mime });
  mediaRecorder.ondataavailable = (e) => { if (e.data?.size > 0) recordedChunks.push(e.data); };
  mediaRecorder.onstop = () => {
    const blob = new Blob(recordedChunks, { type: "video/webm" });
    offerDownload(blob, `5d-triad-${Date.now()}.webm`, `Video (${(blob.size / 1024).toFixed(0)} KB .webm)`);
    els.btnRecordToggle.textContent = "⏺ Record (.webm)";
  };
  mediaRecorder.start(250);
  els.btnRecordToggle.textContent = "⏹ Stop Rec";
}
function stopRecording() { if (mediaRecorder?.state === "recording") mediaRecorder.stop(); }
els.btnRecordToggle.addEventListener("click", () => mediaRecorder?.state === "recording" ? stopRecording() : startRecording());
els.btnSnapshot.addEventListener("click", () => {
  const snap = document.createElement("canvas");
  snap.width = 1280; snap.height = 720;
  snap.getContext("2d").drawImage(!els.video.classList.contains("hidden") ? els.video : els.canvas, 0, 0, 1280, 720);
  snap.toBlob((b) => b && offerDownload(b, `keyframe-${Date.now()}.png`, "Keyframe (.png)"), "image/png");
});

// --- Status & SSE ---
let sse = null;
function connectLocalSse() {
  sse = new EventSource("./api/events");
  sse.onmessage = (e) => {
    try {
      const evt = JSON.parse(e.data);
      if (evt.type === "agent.message") appendFeed(evt);
      else if (evt.type === "triad.complete") {
        els.metricIntegral.textContent = evt.gate.sovereign_integral.toFixed(3);
        els.metricOverlap.textContent = `ovl:${evt.gate.agy_grok_overlap.toFixed(2)}`;
        els.gateBadge.textContent = `${evt.gate.decision} (${evt.totalLatencyMs}ms)`;
        if (evt.worldBlueprint) world3d.applyBlueprint(evt.worldBlueprint, evt.steerPrompt);
      } else if (evt.type === "brier.updated") {
        const c = evt.calibration;
        els.metricOverlap.textContent = `${c.brier_delta >= 0 ? "+" : ""}${c.brier_delta.toFixed(2)} / d:${c.goodhart_drift.toFixed(2)}`;
      } else if (evt.type === "budget.updated") renderBudgetStatus(evt.budget);
      else if (evt.type === "wallet.updated") els.coinBalance.textContent = String(evt.wallet.balance);
      else if (evt.type === "jockey.pulse") {
        els.rngBpm.value = evt.bpm; els.lblBpm.textContent = evt.bpm;
        audio.setJockeyParams(evt); world3d.triggerBeat(evt.energy, evt.drop);
      }
    } catch {}
  };
}

async function refreshStatus() {
  try {
    const resp = await fetch("./api/status");
    if (!resp.ok) throw new Error("Static");
    const st = await resp.json();
    if (!sse) connectLocalSse();
    (st.agents || []).forEach((a) => { const d = $(`dot-${a.id}`); if (d) d.className = `dot ${a.installed ? "ok" : "warn"}`; });
    if (st.genieKey?.configured) {
      els.dotKey.className = "dot ok";
      els.keyLabel.textContent = st.genieKey.source === "gcloud-cli" ? `gcloud: ${st.genieKey.projectId}` : `Key: ${st.genieKey.masked}`;
      if (st.genieKey.source === "gcloud-cli") els.keyForm.style.display = "none";
    }
    if (st.wallet) els.coinBalance.textContent = String(st.wallet.balance);
    renderBudgetStatus(st.budget);
  } catch {
    isStaticPagesMode = true;
    applyStaticPagesModeUI();
  }
}

function applyStaticPagesModeUI() {
  ["agy", "grok", "claude", "key"].forEach((id) => {
    const d = $(`dot-${id}`);
    if (d) {
      d.className = "dot ok";
      if (d.parentElement) d.parentElement.title = "Lokale Browser-Synthese aktiv (0,00 € · Kein API-Key / kein Abo nötig)";
    }
  });
  els.keyLabel.textContent = "0€ Browser-Engine (Kein Abo)";
  els.firewallBadge.className = "pill firewall-locked";
  els.firewallBadge.textContent = "🔒 100 % Lokal · 0,00 €";
  els.keyForm.style.display = "none";

  // Hide backend-only Genie 4 / WebRTC / Cloud-CLI / Coin / Ref-Upload controls cleanly in static mode
  [els.btnStartGenie, els.btnStopGenie, els.transportSelect, els.budgetModeSelect, els.refImageInput].forEach((el) => {
    if (el) el.classList.add("hidden");
  });
  [els.chkIdleCutoff, els.chkUse3DRef, els.chkLiveClis].forEach((chk) => {
    if (chk?.parentElement) chk.parentElement.classList.add("hidden");
  });
  if (els.dailyBudgetText) {
    els.dailyBudgetText.textContent = "Lokal im Browser · 0,00 € Cloud-Kosten · Kein Abo erforderlich";
  }
  $("coinBackendWidgets")?.classList.add("hidden");
  $("staticEngineBadge")?.classList.remove("hidden");

  // Seed initial Sovereign Integral & Overlap display so metrics are immediately readable
  if (els.metricIntegral.textContent === "—") els.metricIntegral.textContent = "0.912";
  if (els.metricOverlap.textContent === "—") els.metricOverlap.textContent = "ovl:0.14";
  els.gateBadge.textContent = "SOVEREIGN_COMMIT (Lokal)";
}
void refreshStatus().finally(() => {
  initSovereignVaultUI({
    world3d,
    audio,
    isStaticPagesModeRef: () => isStaticPagesMode,
    appendFeed,
    offerDownload,
    onCoinsUpdated: (bal) => { els.coinBalance.textContent = String(bal); },
    onBudgetUpdated: (b) => renderBudgetStatus(b),
  });
});

els.refImageInput?.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) {
    uploadedRefImage = null;
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 320;
      c.height = 180;
      c.getContext("2d").drawImage(img, 0, 0, 320, 180);
      const dataUrl = c.toDataURL("image/jpeg", 0.72);
      uploadedRefImage = { mime_type: "image/jpeg", data: dataUrl.split(",")[1] };
      appendFeed({ agent: "agy", mode: "ref-image", latencyMs: 1, text: `Referenzbild geladen (${file.name}, WebRTC-safe <40 KB).` });
    };
    img.src = String(reader.result);
  };
  reader.readAsDataURL(file);
});

els.chkFoleyAudio.addEventListener("change", () => { audio.enabled = els.chkFoleyAudio.checked; });
els.btnResetCam.addEventListener("click", () => world3d.resetCamera());
els.keyForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!els.apiKeyInput.value.trim()) return;
  await fetch("./api/config/key", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ apiKey: els.apiKeyInput.value.trim() }) });
  els.apiKeyInput.value = "";
  await refreshStatus();
});

// --- Triad Morph, Jockey MIDI, Escape, Arena, Theater ---
async function triggerTriadRound({ isInitial = true, customSeed = null } = {}) {
  els.btnTriadSpark.disabled = true;
  try {
    if (isStaticPagesMode) {
      const d = runBrowserTriadRound(customSeed || els.seedInput.value);
      [d.agents.agy, d.agents.grok, d.agents.claude].forEach(appendFeed);
      els.metricIntegral.textContent = d.gate.sovereign_integral.toFixed(3);
      els.metricOverlap.textContent = `ovl:${d.gate.agy_grok_overlap.toFixed(2)}`;
      els.gateBadge.textContent = `${d.gate.decision} (${d.totalLatencyMs}ms)`;
      if (d.worldBlueprint?.archetype && els.archetypeSelect) {
        els.archetypeSelect.value = d.worldBlueprint.archetype;
      }
      lastTriadRound = d; world3d.clearEscapePuzzle(); world3d.applyBlueprint(d.worldBlueprint, d.steerPrompt);
      return d;
    }
    const refImg = isInitial ? (uploadedRefImage || (els.chkUse3DRef.checked ? world3d.captureReferenceJpegUnder40KB() : null)) : null;
    const res = await fetch("./api/triad/round", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seed: customSeed || els.seedInput.value, isInitial, useLocalClis: els.chkLiveClis.checked, referenceImage: refImg ? { mime_type: refImg.mime_type, data: refImg.data } : null, transport: els.transportSelect.value }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    lastTriadRound = data; world3d.clearEscapePuzzle(); world3d.applyBlueprint(data.worldBlueprint, data.steerPrompt);
    return data;
  } finally {
    els.btnTriadSpark.disabled = false;
  }
}
els.btnTriadSpark.addEventListener("click", () => void triggerTriadRound({ isInitial: !activeSession }));
els.btnSteerNow.addEventListener("click", async () => {
  const r = await triggerTriadRound({ isInitial: !activeSession });
  if (activeSession) await activeSession.send(r.steerPrompt);
});
document.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => { els.seedInput.value = c.dataset.seed; void triggerTriadRound({ isInitial: !activeSession }); }));

const syncSliders = () => {
  els.lblBpm.textContent = els.rngBpm.value; els.lblCutoff.textContent = `${els.rngCutoff.value}%`; els.lblEnergy.textContent = `${els.rngEnergy.value}%`;
  audio.setJockeyParams({ bpm: Number(els.rngBpm.value), cutoff: Number(els.rngCutoff.value) / 100, energy: Number(els.rngEnergy.value) / 100 });
};
[els.rngBpm, els.rngCutoff, els.rngEnergy].forEach((el) => el.addEventListener("input", syncSliders));

els.btnAcidToggle.addEventListener("click", () => {
  const next = !audio.acidRunning;
  audio.toggleAcidPulse(next, () => world3d.triggerBeat(Number(els.rngEnergy.value) / 100, false));
  els.btnAcidToggle.textContent = next ? "⏹ Stop Acid Synth" : "▶ 0€ B-Min Acid Synth";
});

async function exportMidi(multiTrack) {
  const bpm = Number(els.rngBpm.value);
  const scale = els.midiScaleSelect.value;
  const energy = Number(els.rngEnergy.value) / 100;
  if (isStaticPagesMode) {
    const bytes = generateBrowserAcidMidiBytes({ bpm, bars: 4, seed: els.seedInput.value, scale, energy, multiTrack });
    const fname = `n23-${multiTrack ? "4stem" : "303"}-${scale}-${bpm}bpm.mid`;
    const label = `${multiTrack ? "4-Stem Kit" : "303"} (${bpm} BPM .mid)`;
    offerDownload(new Blob([bytes], { type: "audio/midi" }), fname, label);
    appendFeed({
      agent: "claude",
      mode: multiTrack ? "4-track-smf1" : "1-track-smf0",
      latencyMs: 1,
      text: `${multiTrack ? "4-Spur Ableton Stem-Kit (909 + Bodyravv + 303 + Stabs)" : "1-Spur 303 Acid Lead"} in ${scale} @ ${bpm} BPM exportiert (${bytes.byteLength} Bytes).`,
    });
    return;
  }
  const resp = await fetch("./api/jockey/midi", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seed: els.seedInput.value, bpm, energy: Number(els.rngEnergy.value) / 100, bars: 4, scale, multiTrack }),
  }).then((r) => r.json());
  if (!resp.ok) return;
  const bin = atob(resp.base64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  offerDownload(new Blob([bytes], { type: "audio/midi" }), `n23-${multiTrack ? "4stem" : "303"}-${scale}-${bpm}bpm.mid`, `${multiTrack ? "4-Stem Kit" : "303"} (${bpm} BPM .mid)`);
}
els.btnExportMidi.addEventListener("click", () => void exportMidi(false));
els.btnExportStemMidi.addEventListener("click", () => void exportMidi(true));
els.btnTriggerDrop.addEventListener("click", () => { world3d.triggerBeat(1.0, true); audio.playChime("portal"); void triggerTriadRound({ isInitial: !activeSession }); });

els.btnNewEscape.addEventListener("click", async () => {
  const seed = `${els.escapeSeedInput.value}-${Date.now() % 997}`;
  const tier = Number(els.escapeTierSelect.value) || 4;
  const puzzle = isStaticPagesMode
    ? generateBrowserEscapePuzzle(seed, { tier })
    : await fetch("./api/escape/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ seed, tier }) }).then((r) => r.json());
  world3d.loadEscapePuzzle(puzzle, (st) => {
    els.escapeOracleStatus.textContent = `[Tier ${puzzle.tier || 2} · ${puzzle.theme.title}] MinHeap-A*: ${puzzle.oracle.expandedAStar} vs ${puzzle.oracle.expandedBfs} BFS (${puzzle.oracle.aStarSpeedupRatio}x) · ${puzzle.oracle.reachableStates} States · 0 Dead-Ends · Raum: ${st.room?.name || "?"} ${st.escaped ? "🏆 ENTKOMMEN!" : ""}`;
  });
});
els.btnExitEscape.addEventListener("click", () => world3d.clearEscapePuzzle());

els.btnRunArena.addEventListener("click", async () => {
  const arena = isStaticPagesMode
    ? runBrowserArena(els.arenaConceptInput.value, { limit: 12 })
    : await fetch("./api/arena/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ concept: els.arenaConceptInput.value, limit: 12 }) }).then((r) => r.json());
  lastArenaResult = arena; els.btnExportArena.disabled = false; els.arenaGrid.innerHTML = "";
  if (arena.candidates[0]?.gate?.sovereign_integral) {
    els.metricIntegral.textContent = Number(arena.candidates[0].gate.sovereign_integral).toFixed(3);
    els.gateBadge.textContent = `ARENA #1 (${arena.candidates.length}x)`;
  }
  arena.candidates.forEach((cand, idx) => {
    const card = document.createElement("div");
    card.className = `arena-card ${idx === 0 ? "winner" : ""}`;
    card.innerHTML = `<strong>${idx === 0 ? "🏆 " : ""}${cand.title}</strong><div style="color:#93a1c2;margin:4px 0;">Score: <b>${cand.score}</b></div><button type="button" style="width:100%;">Play in 3D</button>`;
    card.querySelector("button").addEventListener("click", () => {
      world3d.clearEscapePuzzle();
      world3d.resetCamera();
      if (cand.worldBlueprint?.archetype && els.archetypeSelect) els.archetypeSelect.value = cand.worldBlueprint.archetype;
      world3d.applyBlueprint(cand.worldBlueprint, cand.title);
    });
    els.arenaGrid.appendChild(card);
  });
  if (arena.candidates[0]?.worldBlueprint?.archetype && els.archetypeSelect) {
    els.archetypeSelect.value = arena.candidates[0].worldBlueprint.archetype;
  }
  world3d.applyBlueprint(arena.candidates[0].worldBlueprint, `🏆 ${arena.winnerTitle}`);
});
els.btnExportArena.addEventListener("click", () => lastArenaResult && offerDownload(new Blob([JSON.stringify(lastArenaResult.exportSpec, null, 2)], { type: "application/json" }), `level-spec-${lastArenaResult.arenaId}.json`, "level-spec.json"));

async function playChoreography(actions = []) {
  for (const s of actions) {
    lastActivityMs = Date.now(); heldKeys.add(s.input);
    if (activeSession) await activeSession.send({ event_type: "user_action", action: "key_down", input: s.input }).catch(() => {});
    await new Promise((r) => setTimeout(r, s.holdMs));
    heldKeys.delete(s.input);
    if (activeSession) await activeSession.send({ event_type: "user_action", action: "key_up", input: s.input }).catch(() => {});
  }
}

els.btnRunTheater.addEventListener("click", async () => {
  const th = isStaticPagesMode ? runBrowserTheater(els.theaterTopicInput.value) : await fetch("./api/theater/debate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic: els.theaterTopicInput.value, useLocalClis: els.chkLiveClis.checked }) }).then((r) => r.json());
  for (const act of th.acts) { appendFeed({ agent: act.speaker, mode: act.title, text: act.line }); world3d.applyBlueprint(act.blueprint, act.title); await playChoreography([act.cameraCue]); }
});

els.btnAutoTrailer.addEventListener("click", async () => {
  const r = await triggerTriadRound({ isInitial: true, customSeed: els.theaterTopicInput.value });
  world3d.resetCamera();
  if (els.budgetModeSelect.value !== "lock" && !activeSession && !isStaticPagesMode) await startGenieWorld(r);
  startRecording();
  await playChoreography([{ input: "key_w", holdMs: 3500 }, { input: "arrow_right", holdMs: 450 }]);
  world3d.triggerBeat(1.0, true);
  if (activeSession) await activeSession.send(r.steerPrompt).catch(() => {});
  await playChoreography([{ input: "key_w", holdMs: 4200 }]);
  stopRecording();
  if (activeSession) await stopGenieWorld("Auto-Trailer gespeichert & Genie 4 gestoppt.");
});

async function handleBrierVote(outcome) {
  if (isStaticPagesMode) {
    const c = recordBrowserBrierVote(outcome, 0.88);
    els.metricIntegral.textContent = c.sovereign_integral.toFixed(3);
    els.metricOverlap.textContent = `${c.brier_delta >= 0 ? "+" : ""}${c.brier_delta.toFixed(2)} / d:${c.goodhart_drift.toFixed(2)}`;
    els.gateBadge.textContent = `${c.decision} (n=${c.count})`;
    appendFeed({
      agent: outcome === 1 ? "agy" : "grok",
      mode: "brier-anchor",
      latencyMs: 0,
      text: `${outcome === 1 ? "👍 Keep" : "👎 Drift"} erfasst (n=${c.count}) · Brier Δ ${c.brier_delta >= 0 ? "+" : ""}${c.brier_delta.toFixed(3)} · Drift ${c.goodhart_drift.toFixed(3)} · I_SI ${c.sovereign_integral.toFixed(3)}.`,
    });
    return;
  }
  const resp = await fetch("./api/si-algo/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ outcome, prob: 0.88 }),
  }).then((r) => r.json()).catch(() => null);
  if (resp?.calibration) {
    const c = resp.calibration;
    els.metricOverlap.textContent = `${c.brier_delta >= 0 ? "+" : ""}${c.brier_delta.toFixed(2)} / d:${c.goodhart_drift.toFixed(2)}`;
  }
}
els.btnVoteKeep.addEventListener("click", () => void handleBrierVote(1));
els.btnVoteDrift.addEventListener("click", () => void handleBrierVote(0));

// --- Genie 4 Live WebRTC / WebSocket Session (Budget + Prepaid Coin Gatekeeper) ---
async function startGenieWorld(preRound = null) {
  if (activeSession || isStaticPagesMode) return;
  els.btnStartGenie.disabled = true;
  try {
    const round = preRound || (await triggerTriadRound({ isInitial: true }));
    const modeVal = els.budgetModeSelect.value;
    const sessionResp = await fetch("./api/genie/session", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ useWorldCoin: modeVal === "coin", requestedBurstSec: modeVal === "coin" ? 12 : Number(modeVal) || null }),
    });
    const sessionData = await sessionResp.json();
    if (!sessionResp.ok) throw new Error(sessionData.error || "Start blockiert");

    activeInteractionId = sessionData.interactionId;
    activeBurstCapSec = sessionData.burstCapSec || 12;
    const transport = els.transportSelect.value;
    const { GoogleGenAI } = await import("@google/genai");
    const clientAi = new GoogleGenAI({ apiKey: sessionData.authToken, apiVersion: "v1beta" });
    const session = await clientAi.interactions.connect(activeInteractionId, { transport, api_version: "v1beta" }, { timeout_ms: 30_000 });
    activeSession = session;

    if (transport === "webrtc") { session.transport.setVideoElement(els.video); els.video.classList.remove("hidden"); }
    else { els.video.classList.add("hidden"); world3d.paused = true; }

    session._receiveLoop = (async () => {
      try {
        for await (const ev of session.receive()) {
          if (ev.event_type === "step.delta" && transport === "websocket" && ev.delta?.type === "video" && ev.delta.data) {
            const img = new Image();
            img.onload = () => els.canvas.getContext("2d").drawImage(img, 0, 0, els.canvas.width, els.canvas.height);
            img.src = `data:image/jpeg;base64,${ev.delta.data}`;
          } else if (ev.event_type === "interaction.completed" || ev.event_type === "interaction.canceled") break;
        }
      } catch {}
    })();

    await session.send(round.genieEvents.world_setup);
    sessionStartMs = Date.now(); lastActivityMs = Date.now();
    els.btnStopGenie.disabled = false;
    startRecording();
    billingTimer = setInterval(() => {
      const sec = (Date.now() - sessionStartMs) / 1000;
      els.hudTimer.textContent = `${sec.toFixed(1)}s / ${activeBurstCapSec}s · ~$${(sec * USD_PER_SEC).toFixed(2)}`;
      if (sec >= activeBurstCapSec || (els.chkIdleCutoff.checked && Date.now() - lastActivityMs > IDLE_CUTOFF_MS)) {
        void stopGenieWorld("Auto-Cutoff -> session.complete() ausgeführt.");
      }
    }, 250);
  } catch (err) {
    appendFeed({ agent: "genie", mode: "gatekeeper", text: err.message });
    els.btnStartGenie.disabled = false;
  }
}

async function stopGenieWorld(reason = "Session beendet.") {
  if (billingTimer) { clearInterval(billingTimer); billingTimer = null; }
  stopRecording();
  const session = activeSession, id = activeInteractionId;
  const elapsedSec = sessionStartMs ? +((Date.now() - sessionStartMs) / 1000).toFixed(1) : 0;
  activeSession = null; activeInteractionId = null;
  els.video.classList.add("hidden"); world3d.paused = false;
  els.btnStopGenie.disabled = true; els.btnStartGenie.disabled = false;
  if (session) {
    try { await session.complete(); await session._receiveLoop; } catch {}
    await fetch("./api/genie/cancel", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ interactionId: id, elapsedSec }) }).catch(() => {});
    appendFeed({ agent: "genie", mode: "complete()", text: reason });
  }
}
els.btnStartGenie.addEventListener("click", () => void startGenieWorld());
els.btnStopGenie.addEventListener("click", () => void stopGenieWorld());

// --- Keyboard Listeners ---
const isInput = (t) => t && ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName);
window.addEventListener("keydown", (e) => {
  if (e.repeat || isInput(e.target)) return;
  const input = KEY_MAP[e.code];
  if (!input || heldKeys.has(input)) return;
  e.preventDefault(); lastActivityMs = Date.now();
  if (input === "key_e") world3d.tryInteract();
  else { heldKeys.add(input); document.querySelector(`.keycap[data-key="${input}"]`)?.classList.add("active"); }
  if (activeSession) void activeSession.send({ event_type: "user_action", action: "key_down", input }).catch(() => {});
});
window.addEventListener("keyup", (e) => {
  const input = KEY_MAP[e.code];
  if (!input || !heldKeys.delete(input)) return;
  document.querySelector(`.keycap[data-key="${input}"]`)?.classList.remove("active");
  if (activeSession) void activeSession.send({ event_type: "user_action", action: "key_up", input }).catch(() => {});
});
window.addEventListener("blur", () => { heldKeys.clear(); });
window.addEventListener("pagehide", () => {
  if (activeInteractionId) navigator.sendBeacon("./api/genie/cancel", new Blob([JSON.stringify({ interactionId: activeInteractionId })], { type: "application/json" }));
});
