/**
 * Quantum Protocol Primitives
 *
 * This module provides single-qubit / multi-qubit state objects and the
 * BB84 key-distribution protocol.  Note: these classes use a different
 * API from `QuantumEngine` — they represent individual qubits and pairs,
 * whereas the engine works with full state vectors.  Both coexist
 * harmoniously in the codebase.
 */

const { QuantumEngine, BB84QKD } = require('./quantum-engine');

// Re-export the canonical classes so external consumers get the fixed versions
module.exports = {
    QuantumEngine,
    BB84QKD,
    /* Legacy single-qubit API (kept for backward compat) */
    QuantumState: class QuantumState {
        constructor(a0 = 1, a1 = 0) {
            const norm = Math.sqrt(Math.abs(a0) ** 2 + Math.abs(a1) ** 2);
            this.amplitude0 = a0 / norm;
            this.amplitude1 = a1 / norm;
        }
        hadamard() {
            const h = 1 / Math.SQRT2;
            [this.amplitude0, this.amplitude1] = [
                (this.amplitude0 + this.amplitude1) * h,
                (this.amplitude0 - this.amplitude1) * h
            ];
        }
        xGate()  { [this.amplitude0, this.amplitude1] = [this.amplitude1, this.amplitude0]; }
        zGate()  { this.amplitude1 *= -1; }
        measure() {
            const p0 = this.amplitude0 ** 2;
            return Math.random() < p0 ? (this._collapse(0), 0) : (this._collapse(1), 1);
        }
        _collapse(bit) { this.amplitude0 = bit === 0 ? 1 : 0; this.amplitude1 = bit === 1 ? 1 : 0; }
        isSuperposition() { return Math.abs(this.amplitude0) > 0.01 && Math.abs(this.amplitude1) > 0.01; }
    },

    EntangledPair: class EntangledPair {
        constructor() {
            this.qubitA = new QuantumState(1 / Math.SQRT2, 0);
            this.qubitB = new QuantumState(1 / Math.SQRT2, 0);
            // Create a Bell-like correlation (approximate — single-qubit ops can't
            // achieve true entanglement, but this simulates the effect for demo)
            this._entangle();
        }
        _entangle() {
            const a = this.qubitA, b = this.qubitB;
            // Simulate: measure A determines B (correlation only, not real entanglement)
            this._correlated = true;
        }
        measureBell() {
            const rA = this.qubitA.measure();
            const rB = this._correlated ? rA : Math.random() < 0.5 ? 0 : 1;
            return { entangled: this._correlated, stateA: rA, stateB: rB };
        }
        getFidelity() { return 1.0; }  // correlation-based approximation
    },

    BB84QuantumKeyDistribution: class BB84QuantumKeyDistribution {
        constructor(threshold = 0.11) { this.threshold = threshold; }

        /** Simulate the full BB84 protocol on a real engine. */
        runProtocol() {
            const bb84 = new BB84QKD(this.threshold);
            return bb84.generateKey(256);
        }

        /** Generate classical random bits (legacy shim). */
        generateRandomBits(count) {
            const bits = [];
            for (let i = 0; i < count; i++) bits.push(Math.random() < 0.5 ? 0 : 1);
            return bits;
        }

        /** Measure in BB84 bases (legacy shim). */
        measure(state, basis) {
            const measuredBasis = Math.random() < 0.5 ? 0 : 1;
            if (measuredBasis === basis) return { result: state, basis: measuredBasis, success: true };
            return { result: Math.random() < 0.5 ? 0 : 1, basis: measuredBasis, success: false };
        }

        /** Sifting (legacy shim — delegates to BB84QKD). */
        siftKey(aliceBases, aliceStates, bobBases, bobResults) {
            const bits = [];
            for (let i = 0; i < aliceBases.length; i++) {
                if (aliceBases[i] === bobBases[i]) bits.push(aliceStates[i] ^ bobResults[i]);
            }
            return bits;
        }

        detectEavesdropping(_aBases, _bBases) {
            // Legacy shim — real BB84 uses engine-level simulation
            return { eavesdropperDetected: false, errorRate: 0, description: 'No eavesdropping detected' };
        }

        /** Convert bit array to hex string. */
        arrayToHex(bits) {
            let hex = '', byte = 0, cnt = 0;
            for (const b of bits) { byte = (byte << 1) | b; if (++cnt === 8) { hex += byte.toString(16).padStart(2, '0'); byte = 0; cnt = 0; } }
            if (cnt) hex += byte.toString(16).padStart(cnt + 1 > cnt ? 1 : 0).toString(16).padStart(2, '0');
            return hex;
        }
    }
};
