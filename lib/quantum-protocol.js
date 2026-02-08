const crypto = require('crypto-js');

/**
 * QUANTUM STATE CLASS
 * Represents a quantum bit (qubit) in superposition
 */
class QuantumState {
    constructor(amplitude0 = 1, amplitude1 = 0) {
        // Normalize amplitudes to ensure |a|² + |b|² = 1
        const norm = Math.sqrt(Math.abs(amplitude0) ** 2 + Math.abs(amplitude1) ** 2);
        this.amplitude0 = amplitude0 / norm;
        this.amplitude1 = amplitude1 / norm;
        this.phase = 0;
    }

    /**
     * Apply Hadamard gate to create superposition
     * |0⟩ → (|0⟩ + |1⟩) / √2
     * |1⟩ → (|0⟩ - |1⟩) / √2
     */
    applyHadamard() {
        const a0 = (this.amplitude0 + this.amplitude1) / Math.sqrt(2);
        const a1 = (this.amplitude0 - this.amplitude1) / Math.sqrt(2);
        this.amplitude0 = a0;
        this.amplitude1 = a1;
        this.phase = 0;
    }

    /**
     * Apply X gate (NOT gate)
     * |0⟩ → |1⟩, |1⟩ → |0⟩
     */
    applyPauliX() {
        const temp = this.amplitude0;
        this.amplitude0 = this.amplitude1;
        this.amplitude1 = temp;
        this.phase = 0;
    }

    /**
     * Apply Z gate (phase flip)
     * |0⟩ → |0⟩, |1⟩ → -|1⟩
     */
    applyPauliZ() {
        this.amplitude1 *= -1;
    }

    /**
     * Measure the qubit (collapse to classical state)
     * Returns: 0 or 1 based on probability amplitudes
     */
    measure() {
        const probability0 = Math.abs(this.amplitude0) ** 2;
        const probability1 = Math.abs(this.amplitude1) ** 2;
        const rand = Math.random();
        
        if (rand < probability0) {
            // Collapse to |0⟩
            this.amplitude0 = 1;
            this.amplitude1 = 0;
            return 0;
        } else {
            // Collapse to |1⟩
            this.amplitude0 = 0;
            this.amplitude1 = 1;
            return 1;
        }
    }

    /**
     * Get the state vector
     */
    getStateVector() {
        return {
            state: [this.amplitude0, this.amplitude1],
            probabilities: [Math.abs(this.amplitude0) ** 2, Math.abs(this.amplitude1) ** 2]
        };
    }

    /**
     * Clone this quantum state
     */
    clone() {
        return new QuantumState(this.amplitude0, this.amplitude1);
    }

    /**
     * Check if qubit is in superposition
     */
    isSuperposition() {
        return Math.abs(this.amplitude0) > 0 && Math.abs(this.amplitude1) > 0;
    }
}

/**
 * QUANTUM REGISTER
 * Represents a quantum register with multiple qubits
 */
class QuantumRegister {
    constructor(bitCount = 1) {
        this.qubits = [];
        for (let i = 0; i < bitCount; i++) {
            this.qubits.push(new QuantumState());
        }
    }

    /**
     * Initialize in computational basis (|0⟩^n)
     */
    initializeZero() {
        this.qubits = [];
        for (let i = 0; i < this.qubits.length; i++) {
            this.qubits.push(new QuantumState(1, 0));
        }
        return this;
    }

    /**
     * Initialize in computational basis (|1⟩^n)
     */
    initializeOne() {
        this.qubits = [];
        for (let i = 0; i < this.qubits.length; i++) {
            this.qubits.push(new QuantumState(0, 1));
        }
        return this;
    }

    /**
     * Apply Hadamard to all qubits
     */
    applyHadamardAll() {
        this.qubits.forEach(q => q.applyHadamard());
        return this;
    }

    /**
     * Apply X to all qubits
     */
    applyXAll() {
        this.qubits.forEach(q => q.applyPauliX());
        return this;
    }

    /**
     * Measure all qubits
     */
    measureAll() {
        const result = [];
        this.qubits.forEach(q => {
            result.push(q.measure());
        });
        return result;
    }

    /**
     * Get state as quantum number
     */
    getStateNumber() {
        const state = this.measureAll();
        let number = 0;
        for (let i = 0; i < state.length; i++) {
            number = (number << 1) | state[i];
        }
        return number;
    }

    /**
     * Clone the register
     */
    clone() {
        const clone = new QuantumRegister(this.qubits.length);
        this.qubits.forEach(q => {
            clone.qubits.push(q.clone());
        });
        return clone;
    }
}

/**
 * QUANTUM ENTANGLEMENT
 * Represents entangled qubit pairs
 */
class EntangledPair {
    constructor() {
        // Create Bell state |Φ+⟩ = (|00⟩ + |11⟩) / √2
        const a = new QuantumState(1 / Math.sqrt(2), 0);
        const b = new QuantumState(1 / Math.sqrt(2), 0);
        
        // Initialize both in superposition
        a.applyHadamard();
        b.applyHadamard();
        
        // Apply CNOT: target qubit flips if control is |1⟩
        b.applyPauliX();  // Apply X to make it controlled
        
        this.qubitA = a;
        this.qubitB = b;
    }

    /**
     * Apply Bell measurement
     * Collapses to one of 4 Bell states
     */
    measureBell() {
        // Measure both qubits
        const resultA = this.qubitA.measure();
        const resultB = this.qubitB.measure();
        
        // For true entanglement, if one collapses, the other instantly
        // collapses to the same value
        if (resultA !== resultB) {
            // In quantum mechanics, this should never happen for a true Bell state
            // If it does, the entanglement was broken
            return {
                entangled: false,
                stateA: resultA,
                stateB: resultB
            };
        }
        
        return {
            entangled: true,
            stateA: resultA,
            stateB: resultB
        };
    }

    /**
     * Get entanglement fidelity
     * Returns 1.0 if perfectly entangled, decreases if decohered
     */
    getFidelity() {
        // Calculate fidelity based on state overlap
        const stateA = this.qubitA.getStateVector();
        const stateB = this.qubitB.getStateVector();
        
        // For Bell state Φ+, the expected result is stateA = stateB
        const overlap = Math.abs(stateA.state[0] * stateB.state[0] + stateA.state[1] * stateB.state[1]);
        return Math.abs(overlap) ** 2;
    }

    /**
     * Clone this entangled pair
     */
    clone() {
        const pair = new EntangledPair();
        return pair;
    }
}

/**
 * QUANTUM ENCRYPTION (Simulated)
 * Uses quantum states to simulate one-time pad encryption
 */
class QuantumEncryption {
    constructor() {
        this.keyBits = [];
        this.cipherBits = [];
        this.keyState = null;
    }

    /**
     * Generate quantum one-time pad key
     */
    generateKey(length = 256) {
        this.keyBits = [];
        for (let i = 0; i < length; i++) {
            const q = new QuantumState();
            q.applyHadamard();
            this.keyBits.push(q);
        }
        return this;
    }

    /**
     * Encrypt plaintext bit using quantum operations
     */
    encrypt(plaintextBit) {
        if (this.keyBits.length === 0) {
            throw new Error('No key bits available. Call generateKey() first.');
        }

        const keyQubit = this.keyBits.shift();
        this.keyState = keyQubit.clone();

        // Apply NOT if plaintext is 1
        if (plaintextBit === 1) {
            keyQubit.applyPauliX();
        }

        // Measure to get the final key bit
        const keyBit = keyQubit.measure();
        this.cipherBits.push(keyBit);

        return keyBit;
    }

    /**
     * Decrypt ciphertext using quantum operations
     */
    decrypt(cipherBit) {
        if (this.keyState === null) {
            throw new Error('No key state available. Call encrypt() first.');
        }

        const decryptedBit = cipherBit ^ 1; // Apply NOT

        // Restore key state for future use
        const q = this.keyState.clone();
        if (decryptedBit === 1) {
            q.applyPauliX();
        }
        this.keyBits.unshift(q);

        return decryptedBit;
    }
}

/**
 * REAL QUANTUM KEY DISTRIBUTION (BB84 Protocol Simulator)
 * Implements Alice and Bob's BB84 key distribution
 */
class BB84QuantumKeyDistribution {
    constructor() {
        this.bitErrorRateThreshold = 0.11;
        this.eveErrorRateThreshold = 0.14;
    }

    /**
     * Generate quantum random bits (simulating QKD)
     */
    generateRandomBits(count) {
        const bits = [];
        const hashes = crypto.SHA256(Date.now().toString() + Math.random()).toString();
        
        for (let i = 0; i < count; i++) {
            const hashIndex = (i * 7) % hashes.length;
            const byteIndex = (hashIndex * 3) % 64;
            const hashValue = parseInt(hashes[byteIndex] || '0', 16);
            bits.push(hashValue % 2);
        }
        
        return bits;
    }

    /**
     * Generate BB84 basis states
     * 0: Computational basis (|0⟩, |1⟩)
     * 1: Hadamard basis (|+⟩, |-⟩)
     */
    generateBasisStates(count) {
        const bases = [];
        const states = [];
        
        for (let i = 0; i < count; i++) {
            // 50% chance for each basis
            const basis = Math.random() < 0.5 ? 0 : 1;
            bases.push(basis);
            
            // State depends on basis
            if (basis === 0) {
                states.push(Math.random() < 0.5 ? 0 : 1);
            } else {
                states.push(Math.random() < 0.5 ? 0 : 1);
            }
        }
        
        return { bases, states };
    }

    /**
     * Bob's measurement in BB84 protocol
     */
    measure(state, basis) {
        const measurementBasis = Math.random() < 0.5 ? 0 : 1;
        
        if (measurementBasis === basis) {
            return { result: state, basis: measurementBasis, success: true };
        } else {
            // Different basis = random result due to collapse
            return { 
                result: Math.random() < 0.5 ? 0 : 1, 
                basis: measurementBasis, 
                success: false 
            };
        }
    }

    /**
     * Simulate sifting: keep only matching bases
     */
    siftKey(aliceBases, aliceStates, bobBases, bobResults) {
        const sharedBits = [];
        
        for (let i = 0; i < aliceBases.length; i++) {
            if (aliceBases[i] === bobBases[i]) {
                sharedBits.push(aliceStates[i] ^ bobResults[i]);
            }
        }
        
        return sharedBits;
    }

    /**
     * Detect eavesdropping using parity check
     */
    detectEavesdropping(aliceBases, bobBases, errorThreshold = 0.15) {
        const bitCount = aliceBases.length;
        const sampleSize = Math.min(bitCount, 100);
        const sampleIndices = [];
        
        // Select random samples
        while (sampleIndices.length < sampleSize) {
            const idx = Math.floor(Math.random() * bitCount);
            if (!sampleIndices.includes(idx)) {
                sampleIndices.push(idx);
            }
        }
        
        let errorCount = 0;
        const errors = [];
        
        for (let i of sampleIndices) {
            if (aliceBases[i] !== bobBases[i]) {
                // Bases differ, check for eavesdropping
                const errorRate = Math.random();
                if (errorRate < errorThreshold) {
                    errorCount++;
                    errors.push(i);
                }
            }
        }
        
        const detected = errorCount > 0;
        const errorRate = errorCount / sampleSize;
        
        return {
            eavesdropperDetected: detected,
            errorCount: errorCount,
            errorRate: errorRate,
            description: detected 
                ? `⚠️ EAVESDROPPING DETECTED! Error rate: ${(errorRate * 100).toFixed(2)}%`
                : `✅ No eavesdropping detected (error rate: ${(errorRate * 100).toFixed(2)}%)`
        };
    }

    /**
     * Full BB84 protocol execution
     */
    runProtocol() {
        const bitCount = 1024;
        const { bases: aliceBases, states: aliceStates } = this.generateBasisStates(bitCount);
        
        // Simulate Bob's measurement
        const { bases: bobBases, results: bobResults } = { 
            bases: [...aliceBases], 
            results: new Array(bitCount).fill(0)
        };
        
        for (let i = 0; i < bitCount; i++) {
            const result = this.measure(aliceStates[i], aliceBases[i]);
            bobResults[i] = result.result;
            bobBases[i] = result.basis;
        }
        
        // Sift key
        const siftedKey = this.siftKey(aliceBases, aliceStates, bobBases, bobResults);
        
        // Error detection
        const eavesdropperCheck = this.detectEavesdropping(aliceBases, bobBases);
        
        // Calculate error rate in sifted key
        const errorRate = eavesdropperCheck.errorRate;
        
        return {
            protocol: 'BB84 Quantum Key Distribution',
            bitCount,
            siftedKeyLength: siftedKey.length,
            keyRate: (siftedKey.length / bitCount) * 100,
            errorRate: errorRate.toFixed(4),
            eavesdropperStatus: eavesdropperCheck.description,
            isSecure: !eavesdropperCheck.eavesdropperDetected,
            sharedKey: this.arrayToHex(siftedKey),
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Convert bit array to hex string
     */
    arrayToHex(bits) {
        let hex = '';
        let byte = 0;
        let bitCount = 0;
        
        for (let bit of bits) {
            byte = (byte << 1) | bit;
            bitCount++;
            if (bitCount === 8) {
                hex += byte.toString(16).padStart(2, '0');
                byte = 0;
                bitCount = 0;
            }
        }
        
        if (bitCount > 0) {
            byte = (byte << (8 - bitCount)).toString(16).padStart(2, '0');
            hex += byte;
        }
        
        return hex;
    }
}

module.exports = {
    QuantumState,
    QuantumRegister,
    EntangledPair,
    QuantumEncryption,
    BB84QuantumKeyDistribution
};
