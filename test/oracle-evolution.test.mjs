import assert from "node:assert/strict";
import test from "node:test";
import {
  deriveBlueprintBrowser,
  generateBrowserEscapePuzzle,
  runBrowserArena,
} from "../public/browser-engines.js";
import { OWNER_PUBLIC_KEY_SPKI_B64, verifyPortableGodKeyWebCrypto } from "../public/god-mode.js";
import { ARCHETYPE_SPECS, PlayableWorld3D } from "../public/world3d.js";
import { AdminVault } from "../src/admin-vault.mjs";
import { generateEscapePuzzle } from "../src/escape-oracle.mjs";
import { createStudioServer } from "../src/server.mjs";
import { evaluateCreativeTriad } from "../src/sovereign-gate.mjs";
import { deriveBlueprintFromSeed } from "../src/triad-bus.mjs";
import { WorldCoinLedger } from "../src/world-coins.mjs";

function createMockCanvas() {
  const noop = () => {};
  const grad = { addColorStop: noop };
  return {
    width: 1280,
    height: 720,
    getContext: () => ({
      createLinearGradient: () => grad,
      createRadialGradient: () => grad,
      fillRect: noop,
      strokeRect: noop,
      beginPath: noop,
      moveTo: noop,
      lineTo: noop,
      stroke: noop,
      fill: noop,
      arc: noop,
      ellipse: noop,
      save: noop,
      restore: noop,
      translate: noop,
      rotate: noop,
      fillText: noop,
    }),
  };
}

test("Evolution Fix 1: POST /api/admin/reset-budget genuinely resets genie.dailyUsage.usedSec to 0", async () => {
  const studio = createStudioServer({
    zeroCostLock: true,
    ledgerFile: null,
    budgetFile: null,
    vaultFile: null,
  });
  studio.genie.dailyUsage.usedSec = 46;

  await new Promise((r) => studio.server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${studio.server.address().port}`;
  try {
    const unlock = await fetch(`${base}/api/admin/unlock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ loopback: true }),
    }).then((r) => r.json());
    assert.ok(unlock.adminToken);

    const resetResp = await fetch(`${base}/api/admin/reset-budget`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Admin-Token": unlock.adminToken },
      body: JSON.stringify({}),
    });
    assert.equal(resetResp.status, 200);
    const resetData = await resetResp.json();
    assert.equal(resetData.ok, true);
    assert.equal(resetData.budget.usedSecToday, 0);
    assert.equal(studio.genie.dailyUsage.usedSec, 0);
  } finally {
    await studio.shutdown();
  }
});

test("Evolution Fix 2: WorldCoinLedger normalizes lowercase/whitespace custom vouchers so redeem & revoke both succeed", async () => {
  const ledger = new WorldCoinLedger({ ledgerFile: null });
  const minted = ledger.mintVoucher({ code: "  n23-vip-777  ", coins: 8, note: "Lowercase input" });
  assert.equal(minted.code, "N23-VIP-777");

  // Revoking with lowercase input succeeds cleanly
  const rev = ledger.revokeVoucher("n23-vip-777");
  assert.equal(rev.ok, true);
  assert.equal(rev.revokedCode, "N23-VIP-777");

  // Re-minting and redeeming with mixed-case input succeeds cleanly
  ledger.mintVoucher({ code: "paul-bonus-909", coins: 4 });
  const red = await ledger.redeemCode({ walletId: "studio-test", code: "Paul-Bonus-909" });
  assert.equal(red.ok, true);
  assert.equal(red.addedCoins, 4);
});

test("Evolution Fix 3: verifyPortableGodKeyWebCrypto surfaces explicit foreign-vault diagnostic on key mismatch", async () => {
  const freshVault = new AdminVault({ vaultFile: null });
  const env = freshVault.exportPortableGodKey({ label: "Fork Test" });
  const res = await verifyPortableGodKeyWebCrypto(env, OWNER_PUBLIC_KEY_SPKI_B64);
  assert.equal(res.valid, false);
  assert.match(res.reason, /Fremder Vault-Schlüssel/);
});

test("Evolution Fix 4: Browser-autonomous Escape & Arena engines maintain 1:1 parity across all 4 tiers & 12 profiles", () => {
  const expectedStatesByTier = { 1: 24, 2: 70, 3: 186, 4: 466 };
  for (const tier of [1, 2, 3, 4]) {
    const serverPuz = generateEscapePuzzle("tekno-bunker-909", { tier });
    const browserPuz = generateBrowserEscapePuzzle("tekno-bunker-909", { tier });

    assert.equal(browserPuz.tier, tier);
    assert.equal(browserPuz.theme.id, serverPuz.theme.id);
    assert.equal(browserPuz.oracle.solvable, true);
    assert.equal(browserPuz.oracle.deadEnds, 0);
    assert.equal(browserPuz.oracle.reachableStates, expectedStatesByTier[tier]);
    assert.equal(browserPuz.oracle.reachableStates, serverPuz.oracle.reachableStates);
    assert.deepEqual(browserPuz.oracle.shortestPath, serverPuz.oracle.shortestPath);
  }

  const arena = runBrowserArena("180bpm tekno tunnel", { limit: 12 });
  assert.equal(arena.totalEvaluated, 12);
  assert.equal(arena.candidates.length, 12);
});

test("Evolution Fix 5: God-Mode stepOptimalEscapeNode skips optional lore switches, decoy_trap avoids <5.4m overlap, and decoy clamps cam.z immediately", () => {
  for (const tier of [1, 2, 3, 4]) {
    const p = generateEscapePuzzle("chronos-orrery", { tier });
    const reqCount = tier + 2;

    // 5a. Penultimate & exit room hints always match vault & sanctum
    assert.equal(p.rooms.at(-2).id, "vault");
    assert.equal(p.rooms.at(-1).id, "sanctum");

    // 5b. Decoy is always > 5.4m away from final required switch (opposite wall)
    const finalRune = p.interactables.find((x) => x.id === `rune_${reqCount}`);
    const decoy = p.interactables.find((x) => x.id === "decoy_trap");
    const dist = Math.hypot(finalRune.x - decoy.x, finalRune.z - decoy.z);
    assert.ok(dist > 5.4, `Tier ${tier} decoy distance ${dist.toFixed(2)}m must exceed 5.4m interaction radius`);

    // 5c. stepOptimalEscapeNode takes exact reqCount + 1 steps with 0 lore_* detours
    const world = new PlayableWorld3D(createMockCanvas(), null);
    world.loadEscapePuzzle(p);
    const visitedIds = [];
    while (!world.escaped && visitedIds.length < 20) {
      const stepRes = world.stepOptimalEscapeNode();
      assert.ok(stepRes?.ok);
      visitedIds.push(stepRes.item.id);
    }
    assert.equal(visitedIds.length, reqCount + 1);
    assert.equal(visitedIds.some((id) => id.startsWith("lore_")), false);
  }

  // 5d. Stationary decoy trigger immediately clamps cam.z behind resealed barrier
  const p2 = generateEscapePuzzle("tekno-bunker-909", { tier: 2 });
  const w2 = new PlayableWorld3D(createMockCanvas(), null);
  w2.loadEscapePuzzle(p2);
  for (const id of ["rune_1", "rune_2", "rune_3"]) {
    const it = p2.interactables.find((x) => x.id === id);
    w2.nearestInteractable = it;
    w2.tryInteract();
  }
  const decoy2 = p2.interactables.find((x) => x.id === "decoy_trap");
  w2.cam.x = decoy2.x;
  w2.cam.z = decoy2.z; // -55m (inside Room 3)
  w2.nearestInteractable = decoy2;
  w2.tryInteract(); // resets bit 4 -> unlockedStages drops from 3 to 2 -> minZ = -48m!
  assert.equal(w2.cam.z, -48);
});

test("Evolution Fix 6 & 7: All 17 3D archetypes are reachable from seed morphing and mid-session steerPrompt retains grounding bonus", () => {
  const allKeys = Object.keys(ARCHETYPE_SPECS);
  assert.equal(allKeys.length, 17);

  for (const key of allKeys) {
    assert.equal(deriveBlueprintFromSeed(key).archetype, key, `Backend seed morph reaches ${key}`);
    assert.equal(deriveBlueprintBrowser(key).archetype, key, `Browser seed morph reaches ${key}`);
  }
  assert.equal(
    deriveBlueprintFromSeed("180-BPM B-Minor Tekno Bunker with copper 909 resonators").archetype,
    "tekno_bunker_909"
  );

  // Mid-session steerPrompt without worldPrompt preserves +0.24 grounding bonus
  const midSteerGate = evaluateCreativeTriad({
    agyText: "First-person walking basalt catwalk with crisp footsteps on wet stone",
    grokText: "Kinetic brass astrolabe rings unfolding overhead across glowing tide pools",
    claudeSynthesis: {
      worldPrompt: "",
      steerPrompt: "First-person walking path ahead. Audio: crisp footsteps and water lapping.",
      confidence: 0.88,
    },
  });
  assert.equal(midSteerGate.decision, "SOVEREIGN_COMMIT");
  assert.equal(midSteerGate.has_first_person_cue, true);
  assert.equal(midSteerGate.has_foley_audio_cue, true);
  assert.ok(midSteerGate.sovereign_integral >= 0.95);
});
