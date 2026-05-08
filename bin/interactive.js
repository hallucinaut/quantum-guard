#!/usr/bin/env node
'use strict';
const kv = require('../lib/key-validator');
const readline = require('readline');

const validator = new kv();
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║     QUANTUM SECURITY KEY INTERACTIVE TERMINAL            ║');
console.log('║           Version 1.0 - Quantum-Inspired                 ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

const menu = () => {
    console.log('\n🎯 QUANTUM MENU:');
    console.log('─'.repeat(40));
    console.log('1. Validate a security key');
    console.log('2. Generate quantum key pair');
    console.log('3. View system status (live)');
    console.log('4. Batch validate keys');
    console.log('5. Exit');
    console.log('─'.repeat(40));

    rl.question('\nSelect option (1-5): ', (choice) => {
        switch (choice.trim()) {
            case '1':
                rl.question('Enter key to validate: ', (key) => {
                    displayValidationResult(validator.validateKey(key));
                    menu();
                });
                break;
            case '2':
                const kp = validator.generateQuantumKeyPair();
                console.log('\n🔑 QUANTUM KEY PAIR:');
                console.log('─'.repeat(40));
                console.log(`Public Key:       ${kp.public_key}`);
                console.log(`Private Key:      ${kp.private_key}`);
                console.log(`Signature:        ${kp.quantum_signature}`);
                console.log(`Entanglement Fid: ${(kp.entanglement_fidelity * 100).toFixed(2)}%`);
                console.log('─'.repeat(40));
                menu();
                break;
            case '3':
                const sample = validator.validateKey('SYSTEM-CHECK');
                const kpLive = validator.generateQuantumKeyPair();
                console.log('\n🚀 QUANTUM SYSTEM STATUS (LIVE):');
                console.log('─'.repeat(40));
                console.log(`Entanglement:      ${(sample.entanglement * 100).toFixed(2)}%`);
                console.log(`Fidelity:          ${(sample.fidelity * 100).toFixed(2)}%`);
                console.log(`Security Level:    ${kpLive.security_metrics.isSecure ? 'QUANTUM-SECURE' : 'WARNING'}`);
                console.log('─'.repeat(40));
                menu();
                break;
            case '4':
                rl.question('Enter keys (one per line): ', (keys) => {
                    const keysArray = keys.split('\n').map(k => k.trim()).filter(Boolean);
                    console.log('\n🔍 BATCH VALIDATION RESULTS:');
                    console.log('─'.repeat(40));
                    for (const key of keysArray) {
                        const r = validator.validateKey(key);
                        console.log(`  ${key} → ${r.quantum_state.level} (fid ${(r.fidelity * 100).toFixed(1)}%)`);
                    }
                    menu();
                });
                break;
            case '5':
                console.log('\n👋 Exiting quantum terminal... Goodbye!');
                rl.close();
                process.exit(0);
                break;
            default:
                console.log('\n⚠️  Invalid option.');
                menu();
        }
    });
};

const displayValidationResult = (r) => {
    console.log('\n📊 QUANTUM VALIDATION RESULTS:');
    console.log('─'.repeat(40));
    console.log(`Key:              ${r.key}`);
    console.log(`Legitimate:       ${r.legitimate ? 'YES' : 'NO'}`);
    console.log(`Entanglement:     ${(r.entanglement * 100).toFixed(2)}%`);
    console.log(`Fidelity:         ${(r.fidelity * 100).toFixed(2)}%`);
    console.log(`State:            ${r.quantum_state.state}`);
    console.log(`Security Level:   ${r.quantum_state.level}`);
    console.log(`Description:      ${r.quantum_state.description}`);
};

menu();
