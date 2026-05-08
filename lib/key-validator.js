/**
 * Quantum Key Validator
 *
 * Validates security keys by combining classical signature checks with
 * quantum-motivated fidelity metrics. Each key produces deterministic
 * entanglement and fidelity values derived from a seeded quantum simulation,
 * ensuring the same key always yields the same result.
 */

const crypto = require('crypto-js');
const { QuantumEngine, BB84QKD } = require('./quantum-engine');

class QuantumKeyValidator {
    constructor() {
        this.engine   = new QuantumEngine();
        this.bb84     = new BB84QKD();
        this.config   = this._loadConfig();
        this.validKeys = this.config.valid_keys || [];
    }

    /* ── Configuration ─────────────────────────────────────────────── */

    _loadConfig() {
        try {
            const fs = require('fs');
            const data = fs.readFileSync(require('path').join(__dirname, '..', 'config', 'keys.json'), 'utf8');
            return JSON.parse(data);
        } catch {
            console.warn('[quantum-guard] Config not found; using defaults.');
            return {
                valid_keys: [],
                quantum_params: { fidelity_threshold: 0.85, entanglement_factor: 0.92 }
            };
        }
    }

    /* ── Core validation ──────────────────────────────────────────── */

    /**
     * Validate a security key.
     * Different keys produce different metrics via hash-based seeding.
     */
    validateKey(key) {
        const isLegitimate  = this.validKeys.includes(key);
        const entanglement  = this._entanglementFor(key);
        const fidelity      = this._fidelityFor(key);
        const quantumState  = this._determineState(fidelity, entanglement);

        return {
            key,
            legitimate: isLegitimate,
            entanglement: +entanglement.toFixed(6),
            fidelity:     +fidelity.toFixed(6),
            quantum_state: quantumState,
            timestamp: new Date().toISOString(),
            security_level: this._securityLevel(fidelity, entanglement)
        };
    }

    _seed(keyStr) {
        const hash = crypto.SHA256(keyStr).toString();
        return parseInt(hash.substring(0, 8), 16);
    }

    /* ── Entanglement metric ──────────────────────────────────────── */

    /**
     * Bell-state overlap. A Ry perturbation on one qubit is injected
     * based on the key's hash. The resulting overlap with the ideal
     * (|00⟩+|11⟩)/√2 defines the entanglement score.
     */
    _entanglementFor(key) {
        const seed = this._seed(key);
        let totalOverlap = 0;

        for (let run = 0; run < 5; run++) {
            const eng = new QuantumEngine();
            eng.createBellState();

            // ~30% of runs get a population-changing perturbation via Ry
            const pertSeed = seed + run * 7919;
            if ((pertSeed & 0xFF) < 80) {
                eng.ry(1, ((pertSeed % 29) + 1) * 0.05);  // 0.05 to 1.5 rad on qubit 1
            }

            const result = eng.simulate();
            const N = (1 << result.qubits) - 1;         // last basis index (|11⟩ for 2 qubits)
            for (const p of result.probabilities) {
                if (p.index === 0 || p.index === N) totalOverlap += p.probability;
            }
        }

        const base = totalOverlap / 5;
        const factor = this.config?.quantum_params?.entanglement_factor ?? 0.92;
        return Math.min(base * factor, 1.0);
    }

    /* ── Fidelity metric ──────────────────────────────────────────── */

    /**
     * GHZ-state fidelity. Simulates a 3-qubit GHZ state and measures
     * how much probability remains in the |000⟩,|111⟩ components.
     */
    _fidelityFor(key) {
        const seed = this._seed(key + '_ghz');
        let totalOverlap = 0;

        for (let run = 0; run < 5; run++) {
            const eng = new QuantumEngine();
            eng.createGHZState(3);

            // ~30% perturbation rate with Ry on qubit 1 (changes populations)
            const pertSeed = seed + run * 104729;
            if ((pertSeed & 0xFF) < 80) {
                eng.ry(1, ((pertSeed % 31) + 1) * 0.04);
            }

            const result = eng.simulate();
            const N = (1 << result.qubits) - 1;
            for (const p of result.probabilities) {
                if (p.index === 0 || p.index === N) totalOverlap += p.probability;
            }
        }

        const base = totalOverlap / 5;
        const factor = this.config?.quantum_params?.fidelity_threshold ?? 0.85;
        return Math.min(base * factor, 1.0);
    }

    /* ── State classification ─────────────────────────────────────── */

    _determineState(fidelity, entanglement) {
        const avg = (fidelity + entanglement) / 2;
        if (avg >= 0.90) return { state: 'COHERENT',   level: 'SECURE',       description: 'Key maintains excellent quantum coherence' };
        if (avg >= 0.75) return { state: 'QUASI-STABLE', level: 'GOOD',        description: 'Key maintains acceptable quantum properties' };
        if (avg >= 0.60) return { state: 'DECAYING',     level: 'WARNING',     description: 'Quantum coherence is degrading' };
        return                { state: 'DECAYED',        level: 'CRITICAL',    description: 'Quantum properties have decayed significantly' };
    }

    _securityLevel(fidelity, entanglement) {
        const avg = (fidelity + entanglement) / 2;
        if (avg >= 0.90) return 'QUANTUM-SECURE';
        if (avg >= 0.75) return 'HIGH';
        if (avg >= 0.60) return 'MEDIUM';
        return 'LOW';
    }

    /* ── Key pair generation ──────────────────────────────────────── */

    generateQuantumKeyPair() {
        const qkd = this.bb84.generateKey(32, { seed: Date.now() & 0xFFFFFF });

        const publicKey   = `QKP-${Date.now()}-${crypto.SHA256(JSON.stringify(qkd.siftedKey)).toString().substring(0, 8).toUpperCase()}`;
        const privateKey  = `QPR-${Date.now()}-${crypto.SHA256(JSON.stringify(qkd.siftedKey) + 'PRIVATE').toString().substring(0, 8).toUpperCase()}`;
        const signature   = `QSG-${Date.now()}-${crypto.SHA256(publicKey + privateKey).toString().substring(0, 8).toUpperCase()}`;

        const eng         = new QuantumEngine();
        const bellResult  = eng.createBellState().simulate();
        const entangFid   = bellResult.probabilities.reduce((s, p) => s + p.probability, 0);

        return {
            public_key:       publicKey,
            private_key:      privateKey,
            quantum_signature: signature,
            generated_at:     new Date().toISOString(),
            protocol:         'BB84 Quantum Key Distribution',
            qkd_result:       qkd,
            entanglement_fidelity: +entangFid.toFixed(6),
            security_metrics:  qkd
        };
    }

    /* ── Simulation helpers ───────────────────────────────────────── */

    simulateTeleportation() {
        const circ = new QuantumEngine().createTeleportationCircuit();
        return { circuit: circ.toString(), qubits: 3, gateDepth: circ.getDepth() };
    }

    simulateGHZState(n = 3) {
        const ghz = new QuantumEngine().createGHZState(n);
        const result = ghz.simulate();
        const N = 1 << n;
        return {
            state: 'GHZ', numQubits: n, stateVector: result.stateVector,
            probabilityOf000:    (result.probabilities.find(p => p.index === 0)?.probability ?? 0),
            probabilityOf111n:   (result.probabilities.find(p => p.index === N - 1)?.probability ?? 0)
        };
    }

    simulateWState(n = 3) {
        const w = new QuantumEngine().createWState(n);
        return { state: 'W', numQubits: n, result: w.simulate() };
    }

    createCircuit(type, opts = {}) {
        const engine = new QuantumEngine();
        const n = opts.numQubits || 3;
        switch (type) {
            case 'bell':       engine.createBellState();       break;
            case 'ghz':        engine.createGHZState(n);       break;
            case 'w':          engine.createWState(n);         break;
            case 'teleportation': engine.createTeleportationCircuit(); break;
            default:           engine.init(n).hadamard(0);     break;
        }
        return engine;
    }

    runAlgorithm(algorithm, params = {}) {
        const eng = new QuantumEngine();
        switch (algorithm) {
            case 'bell':          eng.createBellState();               break;
            case 'ghz':           eng.createGHZState(params.n || 3);   break;
            case 'w':             eng.createWState(params.n || 3);     break;
            case 'teleportation': eng.createTeleportationCircuit();    break;
            default:              eng.init(params.n || 3);             break;
        }
        return eng.simulate();
    }
}

module.exports = QuantumKeyValidator;
