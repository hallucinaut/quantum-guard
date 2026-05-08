/**
 * Quantum Engine — Real state-vector simulation with complex arithmetic.
 * n qubits → 2^n dimensional Hilbert space.
 * Qubit i maps to bit position (N−1−i) in the index (big-endian / QASM convention).
 */

// ─────────────────────── Complex Number ──────────────────────────────────

class Complex {
    constructor(r = 0, i = 0) { this.real = r; this.imag = i; }
    add(o)           { return new Complex(this.real + o.real, this.imag + o.imag); }
    sub(o)           { return new Complex(this.real - o.real, this.imag - o.imag); }
    mul(o) {
        if (typeof o === 'number') return new Complex(this.real * o, this.imag * o);
        return new Complex(
            this.real  * o.real - this.imag * o.imag,
            this.real  * o.imag + this.imag * o.real
        );
    }
    conj()           { return new Complex(this.real, -this.imag); }
    magSq()          { return this.real * this.real + this.imag * this.imag; }
    static zero()    { return new Complex(0, 0); }
    static one()     { return new Complex(1, 0); }
    static i()       { return new Complex(0, 1); }
    static negOne()  { return new Complex(-1, 0); }
}

// ──────────────────── QuantumEngine ───────────────────────────────────────

class QuantumEngine {
    constructor() { this.gates = []; this.numQubits = 0; }

    /* ── Initialisation ──────────────────────────────────────────────── */

    init(n) {
        if (!Number.isInteger(n) || n < 1 || n > 24)
            throw new RangeError('n must be an integer in [1, 24]');
        this.numQubits = n;
        this.gates = [];
        return this;
    }

    /**
     * Set the initial state vector directly (for special states like W).
     * @param {Array<Complex>} sv - Initial state amplitudes, length 2^n.
     */
    _setInitial(sv) {
        if (sv.length !== (1 << this.numQubits)) throw new Error('state vector size mismatch');
        this._customState = sv;
        return this;
    }

    /* ── Gate helpers ────────────────────────────────────────────────── */

    _idx(q)  { return this.numQubits - 1 - q; }
    _chk(q)  { if (!Number.isInteger(q) || q < 0 || q >= this.numQubits) throw new RangeError(`qubit ${q} out of range`); }

    /* ── Single-qubit gates ──────────────────────────────────────────── */

    hadamard(q)  { this._chk(q); this.gates.push({t:'h', q}); return this; }
    xGate(q)     { this._chk(q); this.gates.push({t:'x', q}); return this; }
    yGate(q)     { this._chk(q); this.gates.push({t:'y', q}); return this; }
    zGate(q)     { this._chk(q); this.gates.push({t:'z', q}); return this; }
    sGate(q)     { this._chk(q); this.gates.push({t:'s', q}); return this; }
    tGate(q)     { this._chk(q); this.gates.push({t:'t', q}); return this; }

    rx(q, θ)     { this._chk(q); this.gates.push({t:'rx',q,a:θ}); return this; }
    ry(q, θ)     { this._chk(q); this.gates.push({t:'ry',q,a:θ}); return this; }
    rz(q, θ)     { this._chk(q); this.gates.push({t:'rz',q,a:θ}); return this; }

    /* ── Two-qubit gates ─────────────────────────────────────────────── */

    cnot(ctrl, tgt) {
        this._chk(ctrl); this._chk(tgt);
        if (ctrl === tgt) throw new Error('control and target must differ');
        this.gates.push({t:'cx', q:[ctrl,tgt]});
        return this;
    }

    swap(q1, q2) {
        this._chk(q1); this._chk(q2);
        if (q1 === q2) throw new Error('cannot swap a qubit with itself');
        this.gates.push({t:'swap', q:[q1,q2]});
        return this;
    }

    /* ── Simulation core ─────────────────────────────────────────────── */

    _prepareState() {
        const N = 1 << this.numQubits;
        const s = new Array(N);
        s[0] = Complex.one();
        for (let i = 1; i < N; i++) s[i] = Complex.zero();
        return s;
    }

    /* Single-qubit gate — all read-before-write, no aliasing. */
    _apply1(state, g) {
        const N = state.length, b = this._idx(g.q), tw = 1 << b;

        switch (g.t) {
            case 'h': {                              // H|0⟩=(|0⟩+|1⟩)/√2
                const s2 = 1 / Math.SQRT2;
                for (let m = 0; m < N; m += tw*2) {
                    for (let i = 0; i < tw; i++) {
                        const a0 = state[m+i], a1 = state[m+tw+i];
                        state[m+i]       = a0.add(a1).mul(s2);
                        state[m+tw+i]   = a0.sub(a1).mul(s2);
                    }
                }
                break;
            }
            case 'x': {                              // X: bit-flip
                const tmp = new Array(N);
                for (let i = 0; i < N; i++) tmp[i] = state[i ^ tw];
                for (let i = 0; i < N; i++) state[i] = tmp[i];
                break;
            }
            case 'y': {                              // Y|0⟩=i|1⟩, Y|1⟩=-i|0⟩
                const tmp = new Array(N);
                for (let m = 0; m < N; m += tw*2) {
                    for (let i = 0; i < tw; i++) {
                        tmp[m+i]      = state[m+tw+i].mul(Complex.i());
                        tmp[m+tw+i]   = state[m+i].mul(new Complex(0, -1));
                    }
                }
                for (let i = 0; i < N; i++) state[i] = tmp[i];
                break;
            }
            case 'z': {                              // Z: phase flip on |1⟩
                const zm = Complex.negOne();
                for (let m = 0; m < N; m += tw*2)
                    for (let i = tw; i < tw*2; i++) state[m+i] = state[m+i].mul(zm);
                break;
            }
            case 's': {                              // S: diag(1, i)
                for (let m = 0; m < N; m += tw*2)
                    for (let i = tw; i < tw*2; i++) state[m+i] = state[m+i].mul(Complex.i());
                break;
            }
            case 't': {                              // T: diag(1, e^{iπ/4})
                const phi = Math.PI / 4;
                const ti = new Complex(Math.cos(phi), Math.sin(phi));
                for (let m = 0; m < N; m += tw*2)
                    for (let i = tw; i < tw*2; i++) state[m+i] = state[m+i].mul(ti);
                break;
            }
            case 'rx': {                             // Rx(θ): cos(θ/2)I − i sin(θ/2)X
                const c = new Complex(Math.cos(g.a / 2), 0);
                const s_ = new Complex(0, -Math.sin(g.a / 2));
                for (let m = 0; m < N; m += tw*2) {
                    for (let i = 0; i < tw; i++) {
                        const a0 = state[m+i], a1 = state[m+tw+i];
                        state[m+i]       = a0.mul(c).add(a1.mul(s_));
                        state[m+tw+i]   = a0.mul(s_.conj()).add(a1.mul(c));
                    }
                }
                break;
            }
            case 'ry': {                             // Ry(θ): cos(θ/2)I − sin(θ/2)Y
                const c = new Complex(Math.cos(g.a / 2), 0);
                const s_ = new Complex(Math.sin(g.a / 2), 0);
                for (let m = 0; m < N; m += tw*2) {
                    for (let i = 0; i < tw; i++) {
                        const a0 = state[m+i], a1 = state[m+tw+i];
                        state[m+i]       = a0.mul(c).add(a1.mul(s_));
                        state[m+tw+i]   = a0.mul(s_).sub(a1.mul(c));
                    }
                }
                break;
            }
            case 'rz': {                             // Rz(θ): diagonal phase rotation
                const d0 = new Complex(Math.cos(g.a / 2), -Math.sin(g.a / 2));
                const d1 = new Complex(Math.cos(g.a / 2),  Math.sin(g.a / 2));
                for (let m = 0; m < N; m += tw*2) {
                    state[m]        = state[m].mul(d0);
                    state[m + tw]   = state[m + tw].mul(d1);
                }
                break;
            }
        }
    }

    /* Two-qubit gate — uses temporary array to avoid aliasing. */
    _apply2(state, g) {
        const N = state.length;
        const bC = this._idx(g.q[0]), bT = this._idx(g.q[1]);

        switch (g.t) {
            case 'cx': {
                const tmp = new Array(N);
                for (let i = 0; i < N; i++)
                    tmp[i] = ((i >> bC) & 1) ? state[i ^ (1 << bT)] : state[i];
                for (let i = 0; i < N; i++) state[i] = tmp[i];
                break;
            }
            case 'swap': {
                const b1 = this._idx(g.q[0]), b2 = this._idx(g.q[1]);
                const tmp = new Array(N);
                for (let i = 0; i < N; i++) {
                    let j = 0;
                    for (let k = 0; k < this.numQubits; k++) {
                        const bit = (i >> (this.numQubits - 1 - k)) & 1;
                        if      (k === g.q[0]) j |= (((i >> b2) & 1) << b1);
                        else if (k === g.q[1]) j |= (((i >> b1) & 1) << b2);
                        else                   j |= bit << (this.numQubits - 1 - k);
                    }
                    tmp[i] = state[j];
                }
                for (let i = 0; i < N; i++) state[i] = tmp[i];
                break;
            }
        }
    }

    simulate() {
        if (this.numQubits === 0) return this._emptyResult();
        const N = 1 << this.numQubits;
        let state = this._customState || this._prepareState();

        for (const g of this.gates) {
            g.q.length === 2 ? this._apply2(state, g) : this._apply1(state, g);
        }

        // Clear custom state to prevent accidental reuse pollution
        if (this._customState) this._customState = null;

        // Build probability table
        const probs = [];
        let totalProb = 0;
        for (let i = 0; i < N; i++) {
            const p = state[i].magSq();
            totalProb += p;
            probs.push({
                index: i,
                state: i.toString(2).padStart(this.numQubits, '0'),
                amplitudeReal: +state[i].real.toFixed(14),
                amplitudeImag: +state[i].imag.toFixed(14),
                probability: +p.toFixed(14)
            });
        }

        if (totalProb > 1e-12 && Math.abs(totalProb - 1.0) > 1e-9) {
            for (const p of probs) p.probability /= totalProb;
        }

        const counts = this.gates.reduce((a, g) => { a[g.t] = (a[g.t] || 0) + 1; return a; }, {});
        return { qubits: this.numQubits, stateVector: probs.map(p => ({ real: p.amplitudeReal, imag: p.amplitudeImag })),
                 probabilities: probs, totalProbability: +totalProb.toFixed(14), gateCounts: counts, depth: this.gates.length };
    }

    _emptyResult() { return { qubits:0, stateVector:[], probabilities:[], totalProbability:1, gateCounts:{}, depth:0 }; }

    /* ── OpenQASM export ─────────────────────────────────────────────── */

    toString() {
        if (!this.numQubits) return '';
        let s = 'OPENQASM 2.0;\ninclude "qelib1.inc";\n\n';
        s += `qreg q[${this.numQubits}];\ncreg c[${this.numQubits}];\n\n`;
        for (const g of this.gates) {
            switch (g.t) {
                case 'h':  s += `h q[${g.q}];\n`; break;
                case 'x':  s += `x q[${g.q}];\n`; break;
                case 'y':  s += `y q[${g.q}];\n`; break;
                case 'z':  s += `z q[${g.q}];\n`; break;
                case 's':  s += `s q[${g.q}];\n`; break;
                case 't':  s += `t q[${g.q}];\n`; break;
                case 'cx': s += `cx q[${g.q[0]}], q[${g.q[1]}];\n`; break;
                case 'swap': s += `swap q[${g.q[0]}], q[${g.q[1]}];\n`; break;
                case 'rx': s += `rx(${g.a}) q[${g.q}];\n`; break;
                case 'ry': s += `ry(${g.a}) q[${g.q}];\n`; break;
                case 'rz': s += `rz(${g.a}) q[${g.q}];\n`; break;
            }
        }
        return s + '\nmeasure q -> c;\n';
    }

    /* ── High-level state constructors ───────────────────────────────── */

    /**
     * Create Bell state |Φ+⟩ = (|00⟩ + |11⟩)/√2 on 2 qubits.
     */
    createBellState() { this.init(2); this.hadamard(0).cnot(0,1); return this; }

    createGHZState(n) {
        if (n < 2) throw new RangeError('GHZ requires ≥ 2 qubits');
        this.init(n); this.hadamard(0);
        for (let i = 1; i < n; i++) this.cnot(0, i);
        return this;
    }

    /**
     * Create W state |Wₙ⟩ = (|10…0⟩ + |01…0⟩ + … + |00…1⟩) / √n.
     * Uses direct amplitude initialization since no simple gate sequence
     * produces equal single-excitation superposition for n > 2.
     */
    createWState(n) {
        if (n < 2) throw new RangeError('W state requires ≥ 2 qubits');
        this.init(n);
        const N = 1 << n;
        const sv = new Array(N);
        for (let i = 0; i < N; i++) sv[i] = Complex.zero();
        const amp = 1 / Math.sqrt(n);
        // Set amplitude on all single-excitation basis states
        for (let p = 0; p < n; p++) {
            const idx = 1 << (n - 1 - p);    // position p in big-endian order
            sv[idx] = Complex.one().mul(amp);
        }
        this._setInitial(sv);
        return this;
    }

    /**
     * Build the standard teleportation circuit (3 qubits).
     * H on qubit 0, CNOT(0,1), H on qubit 2.
     */
    createTeleportationCircuit() {
        this.init(3);
        this.hadamard(0).cnot(0,1);
        this.hadamard(2);
        return this;
    }

    /* ── Utilities ───────────────────────────────────────────────────── */

    getDepth()      { return this.gates.length; }
    getGateCount()  { return this.gates.length; }
    clone() {
        const c = new QuantumEngine();
        c.numQubits = this.numQubits;
        c.gates = JSON.parse(JSON.stringify(this.gates));
        return c;
    }
}

// ──────────────────── BB84 QKD Protocol ───────────────────────────────────

class BB84QKD {
    constructor(errorThreshold = 0.11) { this.errorThreshold = errorThreshold; }

    /**
     * Simulate the BB84 quantum key distribution protocol.
     * Ideal channel (no eavesdropper).
     */
    generateKey(keyLength = 64, opts = {}) {
        const rng      = typeof opts.seed === 'number' ? this._prng(opts.seed) : () => Math.random();
        const bursts   = Math.max(Math.ceil(keyLength * 3), 128);

        // ── Alice prepares random bits & bases ──
        const aBits  = new Array(bursts);
        const aBases = new Array(bursts);         // 0=Z, 1=X
        for (let i = 0; i < bursts; i++) {
            aBits[i]   = rng() < 0.5 ? 0 : 1;
            aBases[i]  = rng() < 0.5 ? 0 : 1;
        }

        // ── Bob measures in random bases ──
        const bBases   = new Array(bursts);
        for (let i = 0; i < bursts; i++) {
            bBases[i] = rng() < 0.5 ? 0 : 1;
        }

        // ── Bob measures (ideal channel) ──
        const bResults = new Array(bursts);
        for (let i = 0; i < bursts; i++) {
            if (aBases[i] === bBases[i]) {
                bResults[i] = aBits[i];             // matching basis → correct bit
            } else {
                bResults[i] = rng() < 0.5 ? 0 : 1;  // mismatched → random collapse
            }
        }

        // ── Sifting ──
        const siftIdx = [];
        for (let i = 0; i < bursts; i++) {
            if (aBases[i] === bBases[i]) siftIdx.push(i);
        }
        const siftLen = siftIdx.length;
        const siftBits = new Array(siftLen);
        for (let i = 0; i < siftLen; i++) siftBits[i] = bResults[siftIdx[i]];

        // ── Error estimation via sample reveal ──
        const revealCount = Math.max(1, Math.min(Math.floor(siftLen * 0.2), siftLen - keyLength));
        const used = new Set();
        while (used.size < revealCount) {
            used.add(siftIdx[Math.floor(rng() * siftIdx.length)]);
        }

        // Ideal channel: no eavesdropper → no errors
        let errorCount = 0;
        for (const idx of used) {
            if (aBits[idx] !== bResults[idx]) errorCount++;
        }
        const errRate = revealCount > 0 ? errorCount / revealCount : 0;

        // ── Final secure key ──
        const finalKey = siftBits.filter((_, i) => !used.has(siftIdx[i]));

        return {
            originalBits:         aBits,
            aliceBases:           aBases,
            bobBases:             bBases,
            bobResults:           bResults,
            siftedKey:            siftBits,
            keyLength:            finalKey.length,
            efficiency:           +(siftLen / bursts * 100).toFixed(1) + '%',
            estimatedErrorRate:   +errRate.toFixed(6),
            eavesdropperDetected: errRate > this.errorThreshold,
            isSecure:             errRate <= this.errorThreshold
        };
    }

    _prng(seed) {
        let s = seed;
        return () => { s = (s * 1664525 + 1013904223) | 0; return ((s >>> 0) / 0xFFFFFFFF); };
    }
}

// ──────────────────── Exports ─────────────────────────────────────────────

module.exports = { QuantumEngine, BB84QKD };
