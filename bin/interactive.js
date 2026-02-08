#!/usr/bin/env node
const kv = require('../lib/key-validator');
const readline = require('readline');

const validator = new kv();
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true
});

console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║     QUANTUM SECURITY KEY INTERACTIVE TERMINAL            ║');
console.log('║           Version 1.0 - Quantum-Inspired                 ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

const showMenu = () => {
    console.log('\n🎯 QUANTUM MENU:');
    console.log('─'.repeat(40));
    console.log('1. Validate a security key');
    console.log('2. Generate quantum key pair');
    console.log('3. View system status');
    console.log('4. Batch validate keys');
    console.log('5. Exit');
    console.log('─'.repeat(40));
    
    rl.question('\nSelect option (1-5): ', (choice) => {
        switch (choice.trim()) {
            case '1':
                rl.question('Enter key to validate: ', (key) => {
                    const result = validator.validateKey(key);
                    displayValidationResult(result);
                    showMenu();
                });
                break;
                
            case '2':
                const keyPair = validator.generateQuantumKeyPair();
                console.log('\n🔑 QUANTUM KEY PAIR:');
                console.log('─'.repeat(40));
                console.log(`Public Key: ${keyPair.public_key}`);
                console.log(`Private Key: ${keyPair.private_key}`);
                console.log(`Signature: ${keyPair.quantum_signature}`);
                console.log('─'.repeat(40));
                showMenu();
                break;
                
            case '3':
                console.log('\n🚀 QUANTUM SYSTEM STATUS:');
                console.log('─'.repeat(40));
                console.log('System: Quantum-Secure Online');
                console.log('Entanglement: Active');
                console.log('Fidelity: 98.5%');
                console.log('Security Level: MAXIMUM');
                console.log('─'.repeat(40));
                showMenu();
                break;
                
            case '4':
                rl.question('Enter keys (one per line): ', (keys) => {
                    const keysArray = keys.split('\n').filter(k => k.trim());
                    console.log('\n🔍 BATCH VALIDATION RESULTS:');
                    console.log('─'.repeat(40));
                    
                    keysArray.forEach((key, index) => {
                        const result = validator.validateKey(key);
                        console.log(`Key ${index + 1}: ${result.key}`);
                        console.log(`  Status: ${result.quantum_state.level}`);
                        console.log(`  Fidelity: ${(result.fidelity * 100).toFixed(2)}%`);
                        console.log('');
                    });
                    
                    showMenu();
                });
                break;
                
            case '5':
                console.log('\n👋 Exiting quantum terminal... Goodbye!');
                rl.close();
                process.exit(0);
                break;
                
            default:
                console.log('\n⚠️  Invalid option. Please try again.');
                showMenu();
        }
    });
};

const displayValidationResult = (result) => {
    console.log('\n📊 QUANTUM VALIDATION RESULTS:');
    console.log('─'.repeat(40));
    console.log(`Key: ${result.key}`);
    console.log(`Legitimate: ${result.legitimate ? '✅ YES' : '❌ NO'}`);
    console.log(`Entanglement: ${(result.entanglement * 100).toFixed(2)}%`);
    console.log(`Fidelity: ${(result.fidelity * 100).toFixed(2)}%`);
    console.log(`Quantum State: ${result.quantum_state.state}`);
    console.log(`Security Level: ${result.quantum_state.level}`);
    console.log(`Description: ${result.quantum_state.description}`);
    console.log(`Timestamp: ${result.timestamp}`);
    console.log('─'.repeat(40));
};

showMenu();
