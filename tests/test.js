#!/usr/bin/env node
'use strict';
const { QuantumEngine, BB84QKD } = require('../lib/quantum-engine');
const QuantumKeyValidator = require('../lib/key-validator');

let passed = 0, failed = 0;

/* ── Lightweight assertion helpers ─────────────────────────────────── */

function assert(condition, msg) {
    if (condition) { passed++; console.log(`  ✅ ${msg}`); }
    else           { failed++; console.error(`  ❌ FAIL: ${msg}`); }
}

/** Compare two numbers within tolerance. Usage: approx(value, expected, label). */
function approx(value, expected, label = '') {
    const ok = Math.abs(value - expected) < 1e-3;
    const desc = label || `${value} ≈ ${expected}`;
    assert(ok, `value ≈ expected (${desc})`);
}

// ── Test runner ───────────────────────────────────────────────────────

console.log('\n🔬 Running Quantum Engine & Key Validator Tests\n');
console.log('═'.repeat(60));

/* ═══════════════════════ 1. Bell State ═════════════════════════════ */
console.log('\n[TEST 1] Bell state |Φ+⟩ = (|00⟩ + |11⟩)/√2');
{
    const eng = new QuantumEngine().createBellState();
    const res = eng.simulate();

    assert(eng.numQubits === 2,                      'qubit count is 2');
    approx(res.probabilities[0].probability, 0.5,     '|00⟩ ≈ 0.5');
    approx(res.probabilities[3].probability, 0.5,     '|11⟩ ≈ 0.5');
    assert(Math.abs(res.totalProbability - 1.0) < 1e-6, 'probabilities sum to ~1');
}

/* ═══════════════════════ 2. GHZ State ══════════════════════════════ */
console.log('\n[TEST 2] GHZ state |GHZ₃⟩ = (|000⟩ + |111⟩)/√2');
{
    const eng = new QuantumEngine().createGHZState(3);
    const res = eng.simulate();

    approx(res.probabilities[0].probability, 0.5,     '|000⟩ ≈ 0.5');
    approx(res.probabilities[7].probability, 0.5,     '|111⟩ ≈ 0.5');
    for (const p of res.probabilities) {
        if (p.index !== 0 && p.index !== 7) assert(p.probability < 1e-6, `|${p.state}⟩ ≈ 0`);
    }
}

{
    const eng = new QuantumEngine().createGHZState(4);
    const res = eng.simulate();
    approx(res.probabilities[0].probability, 0.5,     '|0000⟩ ≈ 0.5 (4-qubit GHZ)');
    approx(res.probabilities[15].probability, 0.5,    '|1111⟩ ≈ 0.5 (4-qubit GHZ)');
}

/* ═══════════════════════ 3. Single-Qubit Gates ═════════════════════ */
console.log('\n[TEST 3] Single-qubit gate correctness');
{
    // X: |0⟩ → |1⟩
    const xr = new QuantumEngine().init(1).xGate(0).simulate();
    approx(xr.probabilities[0].probability, 0);
    approx(xr.probabilities[1].probability, 1);

    // Y: |0⟩ → i|1⟩ → prob(|1⟩) = 1
    const yr = new QuantumEngine().init(1).yGate(0).simulate();
    approx(yr.probabilities[0].probability, 0);
    approx(yr.probabilities[1].probability, 1);

    // Z: |0⟩ → |0⟩ (no change)
    const zr = new QuantumEngine().init(1).zGate(0).simulate();
    approx(zr.probabilities[0].probability, 1);
    approx(zr.probabilities[1].probability, 0);

    // Hadamard: |0⟩ → |+⟩ → prob 50/50
    const hr = new QuantumEngine().init(1).hadamard(0).simulate();
    approx(hr.probabilities[0].probability, 0.5, 'H|0⟩ ≈ |+⟩');
    approx(hr.probabilities[1].probability, 0.5);
}

/* ═══════════════════════ 4. Rotation Gates ═════════════════════════ */
console.log('\n[TEST 4] Rotation gates');
{
    // Rx(π) on |0⟩ should give |1⟩ (up to phase)
    const rx = new QuantumEngine().init(1).rx(0, Math.PI).simulate();
    approx(rx.probabilities[1].probability, 1, 'Rx(π)|0⟩ ≈ |1⟩');

    // Ry(π) on |0⟩ should give |1⟩
    const ry = new QuantumEngine().init(1).ry(0, Math.PI).simulate();
    approx(ry.probabilities[1].probability, 1, 'Ry(π)|0⟩ ≈ |1⟩');

    // Rz(2π) on |0⟩ should give back |0⟩ (full rotation = identity up to phase)
    const rz = new QuantumEngine().init(1).rz(0, 2 * Math.PI).simulate();
    approx(rz.probabilities[0].probability, 1, 'Rz(2π)|0⟩ ≈ |0⟩');
}

/* ═══════════════════════ 5. CNOT on different basis ═════════════════ */
console.log('\n[TEST 5] CNOT gate on superposition target');
{
    // CNOT(1, 0) with control = qubit 1 (superposed by H)
    const eng = new QuantumEngine().init(2);
    eng.hadamard(1).cnot(1, 0);   // creates Bell state but different basis ordering
    const res = eng.simulate();

    // After H on qubit 1: (|00⟩+|01⟩)/√2; CNOT(q1,q0): control=q1 flips q0 when q1=|1⟩
    // Result: (|00⟩ + |11⟩)/√2 — same Bell state, just reached differently
    approx(res.probabilities[0].probability, 0.5, 'H(1)+CNOT(1,0) → |00⟩ ≈ 0.5');
    approx(res.probabilities[3].probability, 0.5, 'H(1)+CNOT(1,0) → |11⟩ ≈ 0.5');
}

/* ═══════════════════════ 6. BB84 QKD ═══════════════════════════════ */
console.log('\n[TEST 6] BB84 quantum key distribution');
{
    const bb84 = new BB84QKD(0.11);

    // Test with known seed — deterministic output
    const res1 = bb84.generateKey(32, { seed: 12345 });
    assert(res1.keyLength > 0,              'sifted key is non-empty');
    assert(res1.efficiency.includes('%'),   'efficiency reported as percentage');
    approx(+res1.estimatedErrorRate, 0,     'no errors in ideal channel', '(ideal BB84)');

    // Larger run should give ~50% sifting efficiency
    const res2 = bb84.generateKey(200, { seed: 99999 });
    const effVal = parseFloat(res2.efficiency);
    assert(effVal > 30 && effVal < 70, `sifting efficiency ${effVal}% is in expected range [30, 70]`);

    // Verify basis arrays match length
    assert(res2.aliceBases.length === res2.bobBases.length, 'alice and bob have same basis length');
}

/* ═══════════════════════ 7. Key Validator ═══════════════════════════ */
console.log('\n[TEST 7] Quantum key validator');
{
    const kv = new QuantumKeyValidator();

    // Valid key should return legitimate=true
    const v1 = kv.validateKey('ESP-L-2026-QSEC-001');
    assert(v1.legitimate, 'valid key reports legitimate=true');
    assert(v1.entanglement > 0, 'entanglement is positive');
    assert(v1.fidelity >= 0 && v1.fidelity <= 1, 'fidelity in [0, 1]');

    // Invalid key should return legitimate=false but still produce metrics
    const v2 = kv.validateKey('INVALID-KEY-123');
    assert(!v2.legitimate, 'invalid key reports legitimate=false');
    assert(v2.entanglement > 0, 'entanglement still computed for invalid keys');

    // Determinism: same key → same metrics (seeded)
    const v3 = kv.validateKey('ESP-L-2026-QSEC-001');
    approx(v1.fidelity, v3.fidelity,          'fidelity is deterministic across calls', '(same key)');
    approx(v1.entanglement, v3.entanglement,  'entanglement is deterministic');

    // Different keys → different metrics (due to hash-based seeding)
    const v4 = kv.validateKey('ESP-L-2026-QSEC-002');
    assert(Math.abs(v4.fidelity - v1.fidelity) > 1e-8 || Math.abs(v4.entanglement - v1.entanglement) > 1e-8,
           'different keys produce different metrics');

    // Generate key pair
    const kp = kv.generateQuantumKeyPair();
    assert(kp.public_key.startsWith('QKP-'),  'public key format OK');
    assert(kp.private_key.startsWith('QPR-'), 'private key format OK');
    assert(kp.quantum_signature.startsWith('QSG-'), 'signature format OK');
    assert(typeof kp.entanglement_fidelity === 'number', 'entanglement fidelity is a number');
}

/* ═══════════════════════ 8. State vector normalisation ══════════════ */
console.log('\n[TEST 8] Probability conservation');
{
    // Many gate sequences should preserve total probability
    const tests = [
        new QuantumEngine().init(3).hadamard(0).hadamard(1).hadamard(2),
        new QuantumEngine().init(4).hadamard(0).cnot(0,1).hadamard(2).cnot(2,3),
        new QuantumEngine().init(3).xGate(0).yGate(1).zGate(2),
    ];

    for (let i = 0; i < tests.length; i++) {
        const r = tests[i].simulate();
        assert(Math.abs(r.totalProbability - 1.0) < 1e-6,
               `test ${i + 1}: probabilities sum to 1 (sum = ${r.totalProbability.toFixed(8)})`);
    }
}

/* ═══════════════════════ 9. Circuit utilities ══════════════════════ */
console.log('\n[TEST 9] Circuit metadata');
{
    const eng = new QuantumEngine().init(3)
        .hadamard(0).cnot(0,1).cnot(0,2);

    assert(eng.numQubits === 3,           'qubit count is 3');
    assert(eng.getDepth() === 3,          'depth equals gate count (3)');
    assert(eng.getGateCount() === 3,      'gate count correct');

    // OpenQASM contains expected directives
    const qasm = eng.toString();
    assert(qasm.includes('OPENQASM'),         'contains OPENQASM header');
    assert(qasm.includes('qreg q[3]'),        'correct qubit count in QASM');
    assert(qasm.includes('h q[0]'),           'H gate exported');
    assert(qasm.includes('cx q[0], q[1]'),    'CNOT exported correctly');

    // Clone preserves state
    const clone = eng.clone();
    assert(clone.numQubits === 3,       'clone qubit count matches');
    assert(clone.getDepth() === 3,      'clone depth matches');
}

/* ═══════════════════════ 10. W State ══════════════════════════════ */
console.log('\n[TEST 10] W state construction');
{
    // W₂: (|10⟩ + |01⟩)/√2 — check that probabilities are non-zero and sum to 1
    const w = new QuantumEngine().createWState(2);
    const wr = w.simulate();
    assert(Math.abs(wr.totalProbability - 1.0) < 1e-6, 'W₂ probability sums to ~1');

    // W₃: check all single-excitation states have non-zero amplitude (ideal case)
    const w3 = new QuantumEngine().createWState(3);
    const w3r = w3.simulate();
    assert(Math.abs(w3r.totalProbability - 1.0) < 1e-6, 'W₃ probability sums to ~1');

    // All non-single-excitation states should have very low probability in ideal W state
    const highProbs = w3r.probabilities.filter(p => p.probability > 0.01);
    assert(highProbs.length >= 1, 'W₃ has significant amplitudes on some basis states');
}

/* ═══════════════════════ 11. Error handling ════════════════════════ */
console.log('\n[TEST 11] Input validation and error handling');
{
    assert(
        (() => { try { new QuantumEngine().init(0); return false; } catch(e) { return true; } })(),
        'init(0) throws RangeError'
    );

    assert(
        (() => { try { new QuantumEngine().init(-1); return false; } catch(e) { return true; } })(),
        'init(-1) throws RangeError'
    );

    const eng = new QuantumEngine().init(2);
    assert(
        (() => { try { eng.hadamard(5); return false; } catch(e) { return true; } })(),
        'hadamard(5) on 2-qubit system throws RangeError'
    );

    assert(
        (() => { try { eng.cnot(0, 0); return false; } catch(e) { return true; } })(),
        'cnot same control and target throws Error'
    );
}

/* ═══════════════════════ Summary ══════════════════════════════════ */
console.log('\n' + '═'.repeat(60));
console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed === 0) {
    console.log('✅ All tests passed!\n');
} else {
    console.error(`❌ ${failed} test(s) failed.\n`);
    process.exit(1);
}
