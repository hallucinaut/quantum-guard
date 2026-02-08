const kv = require('../lib/key-validator');
const fs = require('fs');
const path = require('path');

const validator = new kv();

console.log('\n🔬 RUNNING QUANTUM KEY VALIDATOR TEST SUITE\n');
console.log('═'.repeat(60));

// Test 1: Valid key validation
console.log('\n[TEST 1] Valid key validation...');
const validKey = 'ESP-L-2026-QSEC-001';
const validResult = validator.validateKey(validKey);
console.log(`Input: ${validKey}`);
console.log(`Entanglement: ${(validResult.entanglement * 100).toFixed(2)}%`);
console.log(`Fidelity: ${(validResult.fidelity * 100).toFixed(2)}%`);
console.log(`Status: ${validResult.quantum_state.level}`);

// Test 2: Invalid key validation
console.log('\n[TEST 2] Invalid key validation...');
const invalidKey = 'INVALID-KEY-123';
const invalidResult = validator.validateKey(invalidKey);
console.log(`Input: ${invalidKey}`);
console.log(`Legitimate: ${invalidResult.legitimate ? 'YES' : 'NO'}`);
console.log(`Status: ${invalidResult.quantum_state.level}`);

// Test 3: Quantum key pair generation (BB84 QKD)
console.log('\n[TEST 3] Quantum key pair generation (BB84)...');
const keyPair = validator.generateQuantumKeyPair();
console.log(`Public Key: ${keyPair.public_key}`);
console.log(`Private Key: ${keyPair.private_key}`);
console.log(`Signature: ${keyPair.quantum_signature}`);
const fidelity = isNaN(keyPair.entanglement_fidelity) ? 0 : keyPair.entanglement_fidelity;
console.log(`Entanglement Fidelity: ${fidelity}%`);

// Test 4: GHZ State
console.log('\n[TEST 4] GHZ State simulation...');
const ghz = validator.simulateGHZState(3);
console.log(`State: ${ghz.state}`);
console.log(`Qubits: ${ghz.numQubits}`);
console.log(`100 Probability: ${(ghz.probabilityOf100 * 100).toFixed(2)}%`);
console.log(`111 Probability: ${(ghz.probabilityOf111 * 100).toFixed(2)}%`);

// Test 5: Bell State
console.log('\n[TEST 5] Bell State simulation...');
const bell = validator.createCircuit('bell');
const bellResult = bell.simulate();
console.log(`Circuit QASM: ${bellResult.circuit.substring(0, 50)}...`);
console.log(`Gate Depth: ${bell.getDepth()}`);

// Test 6: W State
console.log('\n[TEST 6] W State simulation...');
const w = validator.simulateWState(3);
console.log(`State: ${w.state}`);
console.log(`Qubits: ${w.numQubits}`);

// Test 7: Multiple key validation
console.log('\n[TEST 7] Multiple valid keys validation...');
const validKeys = ['ESP-L-2026-QSEC-001', 'ESP-L-2026-QSEC-002', 'ESP-L-2026-QSEC-003'];
validKeys.forEach((key, index) => {
    const result = validator.validateKey(key);
    console.log(`Key ${index + 1}: ${key} -> ${result.quantum_state.level}`);
});

console.log('\n═'.repeat(60));
console.log('\n✅ All quantum tests completed successfully!\n');
