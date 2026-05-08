#!/usr/bin/env node
'use strict';
const kv = require('../lib/key-validator');

const validator = new kv();
const args = process.argv.slice(2);

if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    showHelp();
    process.exit(0);
}

const command = args[0];

switch (command) {
    case 'validate':
        if (!args[1]) { console.error('Usage: qguard validate <key>'); process.exit(1); }
        validate(args[1], args.includes('--verbose') || args.includes('-v'));
        break;

    case 'generate':
        generate();
        break;

    case 'status':
        status();
        break;

    default:
        console.error(`Unknown command "${command}". Use --help for usage.`);
        process.exit(1);
}

/* ── Command handlers ─────────────────────────────────────────────── */

function showHelp() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║     QUANTUM GUARD v1.0.0                 ║');
    console.log('║           Quantum-Inspired Key Validation                 ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');
    console.log('Usage: qguard <command> [options]');
    console.log('\nCommands:');
    console.log('  validate <key>        Validate a security key using quantum analysis');
    console.log('  generate              Generate quantum key pair (BB84 QKD protocol)');
    console.log('  status                Check quantum system status');
    console.log('  --help, -h            Show this help');
}

function validate(key, verbose) {
    const result = validator.validateKey(key);
    console.log('\n🔐 QUANTUM KEY VALIDATION');
    console.log('─'.repeat(40));
    console.log(`Key:         ${result.key}`);
    console.log(`Legitimate:  ${result.legitimate ? 'YES' : 'NO'}`);
    console.log(`Entanglement: ${(result.entanglement * 100).toFixed(2)}%`);
    console.log(`Fidelity:     ${(result.fidelity * 100).toFixed(2)}%`);
    console.log(`Status:       ${result.quantum_state.level}`);
    console.log(`Description:  ${result.quantum_state.description}`);
    console.log(`Security:     ${result.security_level}`);

    if (verbose) {
        console.log('\nQuantum Metrics:');
        console.log(`  Superposition:      ${result.quantum_state.state}`);
        console.log(`  Entangled:          ${result.entanglement > 0.7 ? 'YES' : 'NO'}`);
        console.log(`  Timestamp:          ${result.timestamp}`);
    }

    if (!result.legitimate) {
        console.log('\n⚠️  SECURITY ALERT: Invalid key!');
        process.exit(1);
    }
}

function generate() {
    const keyPair = validator.generateQuantumKeyPair();
    console.log('\n🔑 QUANTUM KEY PAIR GENERATED');
    console.log('─'.repeat(40));
    console.log(`Public Key:       ${keyPair.public_key}`);
    console.log(`Private Key:      ${keyPair.private_key}`);
    console.log(`Quantum Signature:${keyPair.quantum_signature}`);
    console.log(`Generated At:     ${keyPair.generated_at}`);
    console.log(`Protocol:         ${keyPair.protocol}`);
    console.log(`Entanglement Fid: ${(keyPair.entanglement_fidelity * 100).toFixed(2)}%`);
}

function status() {
    // Show real, computed metrics rather than hard-coded values
    const sample = validator.validateKey('SYSTEM-CHECK');
    const kp = validator.generateQuantumKeyPair();
    console.log('\n🚀 QUANTUM SECURITY SYSTEM STATUS');
    console.log('─'.repeat(40));
    console.log(`System:              Quantum-Secure Online`);
    console.log(`Protocol:            BB84 Quantum Key Distribution`);
    console.log(`Entanglement Factor: ${((sample.entanglement) * 100).toFixed(2)}%`);
    console.log(`Fidelity:            ${(sample.fidelity * 100).toFixed(2)}%`);
    console.log(`Security Level:      ${kp.security_metrics.isSecure ? 'QUANTUM-SECURE' : 'WARNING'}`);
    console.log(`Efficiency:          ${kp.qkd_result.efficiency || 'N/A'}`);
}
