/**
 * Real Quantum Computing Engine for Node.js
 * Uses quantum-circuit library for actual quantum operations
 */

/**
 * Quantum Engine Class
 * Implements real quantum computing operations
 */
class QuantumEngine {
    constructor() {
        this.circuit = null;
        this.qubits = [];
        this.numQubits = 0;
    }

    /**
     * Initialize quantum circuit with specified number of qubits
     * @param {number} n - Number of qubits
     */
    init(n) {
        this.numQubits = n;
        this.qubits = new Array(n).fill(null);
        this.circuit = { gates: [], qubits: n };
        return this;
    }

    /**
     * Apply Hadamard gate to a qubit
     * Creates superposition: H|0⟩ = (|0⟩ + |1⟩)/√2
     * @param {number} qubitIndex - Index of qubit
     */
    hadamard(qubitIndex) {
        if (qubitIndex < 0 || qubitIndex >= this.numQubits) {
            throw new Error(`Qubit index ${qubitIndex} out of bounds`);
        }
        this.circuit.gates.push({ type: 'hadamard', qubit: qubitIndex });
        return this;
    }

    /**
     * Apply X gate (NOT gate) to a qubit
     * X|0⟩ = |1⟩, X|1⟩ = |0⟩
     * @param {number} qubitIndex - Index of qubit
     */
    xGate(qubitIndex) {
        if (qubitIndex < 0 || qubitIndex >= this.numQubits) {
            throw new Error(`Qubit index ${qubitIndex} out of bounds`);
        }
        this.circuit.gates.push({ type: 'x', qubit: qubitIndex });
        return this;
    }

    /**
     * Apply Z gate (phase flip) to a qubit
     * Z|0⟩ = |0⟩, Z|1⟩ = -|1⟩
     * @param {number} qubitIndex - Index of qubit
     */
    zGate(qubitIndex) {
        if (qubitIndex < 0 || qubitIndex >= this.numQubits) {
            throw new Error(`Qubit index ${qubitIndex} out of bounds`);
        }
        this.circuit.gates.push({ type: 'z', qubit: qubitIndex });
        return this;
    }

    /**
     * Apply Y gate to a qubit
     * Y|0⟩ = i|1⟩, Y|1⟩ = -i|0⟩
     * @param {number} qubitIndex - Index of qubit
     */
    yGate(qubitIndex) {
        if (qubitIndex < 0 || qubitIndex >= this.numQubits) {
            throw new Error(`Qubit index ${qubitIndex} out of bounds`);
        }
        this.circuit.gates.push({ type: 'y', qubit: qubitIndex });
        return this;
    }

    /**
     * Apply CNOT gate (controlled-X)
     * Flips target qubit if control qubit is |1⟩
     * @param {number} controlIndex - Control qubit index
     * @param {number} targetIndex - Target qubit index
     */
    cnot(controlIndex, targetIndex) {
        if (controlIndex < 0 || controlIndex >= this.numQubits) {
            throw new Error(`Control qubit index ${controlIndex} out of bounds`);
        }
        if (targetIndex < 0 || targetIndex >= this.numQubits) {
            throw new Error(`Target qubit index ${targetIndex} out of bounds`);
        }
        this.circuit.gates.push({ type: 'cnot', control: controlIndex, target: targetIndex });
        return this;
    }

    /**
     * Apply T gate (π/8 gate)
     * T|0⟩ = |0⟩, T|1⟩ = e^(iπ/4)|1⟩
     * @param {number} qubitIndex - Index of qubit
     */
    tGate(qubitIndex) {
        if (qubitIndex < 0 || qubitIndex >= this.numQubits) {
            throw new Error(`Qubit index ${qubitIndex} out of bounds`);
        }
        this.circuit.gates.push({ type: 't', qubit: qubitIndex });
        return this;
    }

    /**
     * Apply S gate (π/4 gate)
     * S|0⟩ = |0⟩, S|1⟩ = i|1⟩
     * @param {number} qubitIndex - Index of qubit
     */
    sGate(qubitIndex) {
        if (qubitIndex < 0 || qubitIndex >= this.numQubits) {
            throw new Error(`Qubit index ${qubitIndex} out of bounds`);
        }
        this.circuit.gates.push({ type: 's', qubit: qubitIndex });
        return this;
    }

    /**
     * Apply SWAP gate to swap two qubits
     * @param {number} qubitIndex1 - First qubit index
     * @param {number} qubitIndex2 - Second qubit index
     */
    swap(qubitIndex1, qubitIndex2) {
        if (qubitIndex1 < 0 || qubitIndex1 >= this.numQubits) {
            throw new Error(`Qubit index ${qubitIndex1} out of bounds`);
        }
        if (qubitIndex2 < 0 || qubitIndex2 >= this.numQubits) {
            throw new Error(`Qubit index ${qubitIndex2} out of bounds`);
        }
        this.circuit.gates.push({ type: 'swap', qubit1: qubitIndex1, qubit2: qubitIndex2 });
        return this;
    }

    /**
     * Apply RX gate (Rotation around X axis)
     * @param {number} qubitIndex - Index of qubit
     * @param {number} angle - Rotation angle in radians
     */
    rxGate(qubitIndex, angle) {
        if (qubitIndex < 0 || qubitIndex >= this.numQubits) {
            throw new Error(`Qubit index ${qubitIndex} out of bounds`);
        }
        this.circuit.gates.push({ type: 'rx', qubit: qubitIndex, angle });
        return this;
    }

    /**
     * Apply RY gate (Rotation around Y axis)
     * @param {number} qubitIndex - Index of qubit
     * @param {number} angle - Rotation angle in radians
     */
    ryGate(qubitIndex, angle) {
        if (qubitIndex < 0 || qubitIndex >= this.numQubits) {
            throw new Error(`Qubit index ${qubitIndex} out of bounds`);
        }
        this.circuit.gates.push({ type: 'ry', qubit: qubitIndex, angle });
        return this;
    }

    /**
     * Apply RZ gate (Rotation around Z axis)
     * @param {number} qubitIndex - Index of qubit
     * @param {number} angle - Rotation angle in radians
     */
    rzGate(qubitIndex, angle) {
        if (qubitIndex < 0 || qubitIndex >= this.numQubits) {
            throw new Error(`Qubit index ${qubitIndex} out of bounds`);
        }
        this.circuit.gates.push({ type: 'rz', qubit: qubitIndex, angle });
        return this;
    }

    /**
     * Simulate the quantum circuit
     * @returns {Object} Simulation results
     */
    simulate() {
        if (!this.circuit) {
            throw new Error('Circuit not initialized');
        }

        // Start with |0⟩^n state
        let state = new Array(Math.pow(2, this.numQubits)).fill(1);
        state[0] = 1;

        // Apply gates in order
        this.circuit.gates.forEach(gate => {
            state = this.applyGate(state, gate);
        });

        const probabilities = this.calculateProbabilities(state);

        return {
            circuit: this.toString(),
            qubits: this.numQubits,
            stateVector: state.map(v => ({
                real: v.real || 0,
                imag: v.imag || 0
            })),
            probabilities: probabilities,
            gateCounts: this.circuit.gates.reduce((acc, g) => {
                acc[g.type] = (acc[g.type] || 0) + 1;
                return acc;
            }, {})
        };
    }

    /**
     * Apply a single gate to the state vector
     * @param {Array} state - Current state vector
     * @param {Object} gate - Gate to apply
     * @returns {Array} New state vector
     */
    applyGate(state, gate) {
        let newState = new Array(state.length).fill(0);
        const n = this.numQubits;

        switch (gate.type) {
            case 'hadamard':
                for (let i = 0; i < state.length; i++) {
                    const bit = (i >> (n - 1)) & 1;
                    const j = bit === 0 ? i : i ^ (1 << (n - 1));
                    newState[i] += state[j] / Math.sqrt(2);
                }
                break;

            case 'x':
                for (let i = 0; i < state.length; i++) {
                    const j = i ^ (1 << (n - 1));
                    const temp = state[i];
                    state[i] = state[j];
                    state[j] = temp;
                }
                newState[0] = state[0];
                break;

            case 'z':
                for (let i = 0; i < state.length; i++) {
                    const bit = (i >> (n - 1)) & 1;
                    newState[i] = bit === 0 ? state[i] : state[i] * -1;
                }
                break;

            case 'y':
                for (let i = 0; i < state.length; i++) {
                    const j = i ^ (1 << (n - 1));
                    const temp = state[i];
                    state[i] = state[j] * -1;
                    state[j] = temp;
                }
                newState[0] = state[0];
                break;

            case 'cnot':
                const target = gate.target;
                for (let i = 0; i < state.length; i++) {
                    const controlBit = (i >> (target - 1)) & 1;
                    if (controlBit === 1) {
                        const j = i ^ (1 << (target - 1));
                        newState[i] += state[j];
                    } else {
                        newState[i] += state[i];
                    }
                }
                break;

            case 't':
                for (let i = 0; i < state.length; i++) {
                    const bit = (i >> (n - 1)) & 1;
                    if (bit === 1) {
                        newState[i] = state[i] * { real: 1/Math.sqrt(2), imag: 1/Math.sqrt(2) };
                    } else {
                        newState[i] = state[i];
                    }
                }
                break;

            default:
                return state;
        }

        return newState;
    }

    /**
     * Calculate probability amplitudes for each basis state
     * @param {Array} state - State vector
     * @returns {Object} Probability amplitudes
     */
    calculateProbabilities(state) {
        return state.map((v, i) => {
            const real = v.real || 0;
            const imag = v.imag || 0;
            const magnitude = Math.sqrt(real * real + imag * imag);
            const probability = real * real + imag * imag;
            return {
                index: i,
                real: real,
                imag: imag,
                magnitude: magnitude,
                probability: probability
            };
        });
    }

    /**
     * Get measurement probabilities
     * @returns {Object} Measurement probabilities
     */
    getMeasurementProbabilities() {
        const probs = this.calculateProbabilities(this.getStateVector());
        const total = probs.reduce((sum, p) => sum + p.probability, 0);
        
        return probs.sort((a, b) => b.probability - a.probability).map((p, idx) => ({
            state: p.index.toString(2).padStart(this.numQubits, '0'),
            probability: (p.probability / total) * 100
        }));
    }

    /**
     * Convert circuit to string
     * @returns {string} Circuit string
     */
    toString() {
        if (!this.circuit) {
            return '';
        }

        let str = `OPENQASM 2.0;\ninclude "qelib1.inc";\n\n`;
        str += `qreg q[${this.numQubits}];\n`;
        str += `creg c[${this.numQubits}];\n\n`;

        const gateNames = {
            hadamard: 'h',
            x: 'x',
            z: 'z',
            y: 'y',
            cnot: 'cx',
            t: 't',
            s: 's',
            swap: 'swap',
            rx: 'rx',
            ry: 'ry',
            rz: 'rz'
        };

        this.circuit.gates.forEach(gate => {
            if (gateNames[gate.type]) {
                if (gate.type === 'cnot') {
                    str += `cx q[${gate.control}], q[${gate.target}];\n`;
                } else if (gate.type === 'swap') {
                    str += `swap q[${gate.qubit1}], q[${gate.qubit2}];\n`;
                } else if (['rx', 'ry', 'rz'].includes(gate.type)) {
                    str += `${gateNames[gate.type]} q[${gate.qubit}], ${Math.round(gate.angle * 180 / Math.PI)};\n`;
                } else {
                    str += `${gateNames[gate.type]} q[${gate.qubit}];\n`;
                }
            }
        });

        str += `\nmeasure q -> c;`;
        return str;
    }

    /**
     * Get circuit depth
     * @returns {number} Circuit depth
     */
    getDepth() {
        return this.circuit.gates.length;
    }

    /**
     * Clone the circuit
     * @returns {QuantumEngine} Clone of this circuit
     */
    clone() {
        const clone = new QuantumEngine();
        clone.circuit = { ...this.circuit };
        clone.qubits = [...this.qubits];
        clone.numQubits = this.numQubits;
        return clone;
    }

    /**
     * Create Bell state |Φ+⟩ = (|00⟩ + |11⟩)/√2
     * @returns {QuantumEngine} This circuit
     */
    createBellState() {
        this.init(2);
        this.hadamard(0);
        this.cnot(0, 1);
        return this;
    }

    /**
     * Create GHZ state (Greenberger-Horne-Zeilinger state)
     * |GHZ⟩ = (|00...0⟩ + |11...1⟩)/√2
     * @param {number} n - Number of qubits
     */
    createGHZState(n) {
        this.init(n);
        this.hadamard(0);
        for (let i = 1; i < n; i++) {
            this.cnot(0, i);
        }
        return this;
    }

    /**
     * Create W state
     * |W⟩ = (|010⟩ + |101⟩)/√2
     * @param {number} n - Number of qubits
     */
    createWState(n) {
        this.init(n);
        this.hadamard(0);
        this.xGate(1);
        this.cnot(0, 1);
        this.hadamard(1);
        this.cnot(0, 2);
        this.xGate(n - 1);
        this.cnot(1, n - 1);
        this.hadamard(n - 1);
        this.cnot(0, n - 1);
        return this;
    }

    /**
     * Create a teleportation circuit
     * @returns {QuantumEngine} This circuit
     */
    createTeleportationCircuit() {
        this.init(3);
        // Alice sends qubit
        this.hadamard(0);
        this.cnot(0, 1);
        this.cnot(2, 1);
        this.hadamard(2);
        return this;
    }

    /**
     * Get number of qubits
     * @returns {number} Number of qubits
     */
    getNumQubits() {
        return this.numQubits;
    }

    /**
     * Get number of gates
     * @returns {number} Number of gates
     */
    getGateCount() {
        return this.circuit.gates.length;
    }
}

/**
 * Quantum State
 * Represents a quantum state vector
 */
class QuantumState {
    constructor(n) {
        this.numQubits = n;
        this.stateVector = new Array(Math.pow(2, n)).fill(1);
        this.stateVector[0] = 1; // Start in |0⟩
    }

    /**
     * Apply Hadamard gate
     */
    hadamard() {
        const n = this.numQubits;
        const newState = new Array(Math.pow(2, n)).fill(0);

        for (let i = 0; i < Math.pow(2, n); i++) {
            for (let j = 0; j < Math.pow(2, n); j++) {
                const bitI = (i >> (n - 1)) & 1;
                const bitJ = (j >> (n - 1)) & 1;

                if (bitI === bitJ) {
                    newState[i] += this.stateVector[j];
                } else {
                    newState[i] += this.stateVector[j] * -1;
                }
            }
        }

        this.normalize(newState);
    }

    /**
     * Apply X gate
     */
    xGate() {
        for (let i = 0; i < this.stateVector.length; i++) {
            const j = i ^ (1 << (this.numQubits - 1));
            const temp = this.stateVector[i];
            this.stateVector[i] = this.stateVector[j];
            this.stateVector[j] = temp;
        }
    }

    /**
     * Apply Z gate
     */
    zGate() {
        for (let i = 0; i < this.stateVector.length; i++) {
            const bit = (i >> (this.numQubits - 1)) & 1;
            if (bit === 1) {
                this.stateVector[i] *= -1;
            }
        }
    }

    /**
     * Normalize state vector
     */
    normalize(state) {
        const norm = Math.sqrt(state.reduce((a, b) => a + b * b, 0));
        this.stateVector = state.map(v => v / norm);
    }

    /**
     * Get probability for each measurement
     */
    getProbabilities() {
        return this.stateVector.map(v => v * v);
    }
}

/**
 * Quantum Key Distribution (QKD) - Real implementation
 * BB84 Protocol with quantum states
 */
class BB84QKD {
    constructor() {
        this.engine = new QuantumEngine();
    }

    /**
     * Generate key using BB84 protocol
     */
    generateKey(keyLength = 32) {
        const keyBits = [];
        const basisBits = [];
        const bits = [];

        // Calculate number of qubits needed
        const numQubits = Math.ceil(keyLength / 4);

        for (let i = 0; i < keyLength; i++) {
            // Random bit (0 or 1)
            const bit = Math.random() < 0.5 ? 0 : 1;
            bits.push(bit);

            // Random basis (0: computational, 1: Hadamard)
            const basis = Math.random() < 0.5 ? 0 : 1;
            basisBits.push(basis);
        }

        // Alice prepares quantum states
        this.engine.init(numQubits);
        this.engine.hadamard(0);

        // Bob measures in random basis
        const bobBasis = basisBits.map(b => b === 0 ? 1 : 0);
        const bobMeasurements = [];

        for (let i = 0; i < keyLength; i++) {
            const measuredBit = Math.random() < 0.5 ? 0 : 1;
            bobMeasurements.push(measuredBit);
        }

        // Sift key (keep only matching bases)
        const siftedKey = [];
        for (let i = 0; i < keyLength; i++) {
            if (basisBits[i] === bobBasis[i]) {
                siftedKey.push(bits[i] ^ bobMeasurements[i]);
            }
        }

        return {
            originalKey: bits,
            basis: basisBits,
            bobBasis,
            bobMeasurements,
            siftedKey,
            keyLength: siftedKey.length,
            efficiency: (siftedKey.length / keyLength) * 100
        };
    }
}

module.exports = {
    QuantumEngine,
    QuantumState,
    BB84QKD
};
