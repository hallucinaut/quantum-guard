#!/usr/bin/env node
'use strict';
const kv = require('../lib/key-validator');
const readline = require('readline');

const validator = new kv();
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║     QUANTUM GUARD SYSTEM v1.0.0         ║');
console.log('║           Quantum-Inspired Key Validation                 ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

rl.question('\nEnter security key to validate: ', (key) => {
    const result = validator.validateKey(key);
    console.log('\n📊 QUANTUM ANALYSIS RESULTS:');
    console.log('─'.repeat(50));
    console.log(`🔑 Key:                ${result.key}`);
    console.log(`✅ Legitimate:         ${result.legitimate ? 'YES' : 'NO'}`);
    console.log(`🌀 Entanglement:       ${(result.entanglement * 100).toFixed(2)}%`);
    console.log(`💫 Fidelity:           ${(result.fidelity * 100).toFixed(2)}%`);
    console.log(`⚡ Quantum State:      ${result.quantum_state.state}`);
    console.log(`🛡️  Security Level:     ${result.quantum_state.level}`);
    console.log(`📋 Description:        ${result.quantum_state.description}`);
    console.log(`🕐 Timestamp:          ${result.timestamp}`);
    console.log('─'.repeat(50));

    if (!result.legitimate || result.quantum_state.level === 'CRITICAL') {
        console.log('\n⚠️  SECURITY ALERT: Key validation failed!');
    } else if (result.quantum_state.level === 'WARNING') {
        console.log('\n⚠️  KEY WARNING: Coherence reduced, consider key rotation');
    } else {
        console.log('\n✅ KEY VALIDATED: Quantum security protocols passed');
    }

    rl.close();
});

process.on('SIGINT', () => { rl.close(); process.exit(0); });
