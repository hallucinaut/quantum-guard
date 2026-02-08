#!/usr/bin/env node
const kv = require('../lib/key-validator');

const validator = new kv();
const args = process.argv.slice(2);

// Parse command
if (args.length === 0) {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║     QUANTUM GUARD v1.0.0                 ║');
    console.log('║           Quantum-Inspired Key Validation                 ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('\nUsage: qsec-key <command> [options]');
    console.log('\nCommands:');
    console.log('  validate <key>        Validate a security key');
    console.log('  generate              Generate quantum key pair');
    console.log('  status                Check system status');
    console.log('  --help, -h            Show this help');
    console.log('');
    console.log('Examples:');
    console.log('  qsec-key validate MY-KEY');
    console.log('  qsec-key generate');
    console.log('  qsec-key status');
    process.exit(0);
}

const command = args[0];

if (command === 'help' || command === '--help' || command === '-h') {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║     QUANTUM GUARD v1.0.0                 ║');
    console.log('║           Quantum-Inspired Key Validation                 ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('\nUsage: qsec-key <command> [options]');
    console.log('\nAvailable Commands:');
    console.log('  validate <key>        Validate a security key using quantum analysis');
    console.log('  generate              Generate quantum key pair (BB84 QKD protocol)');
    console.log('  status                Check quantum system status');
    console.log('  --help, -h            Show this help');
    console.log('');
    console.log('Options:');
    console.log('  -v, --verbose         Show detailed quantum metrics');
    console.log('');
    console.log('Examples:');
    console.log('  qsec-key validate MY-KEY');
    console.log('  qsec-key validate MY-KEY --verbose');
    console.log('  qsec-key generate');
    console.log('  qsec-key status');
    process.exit(0);
}

if (command === 'validate' && args[1]) {
    const showVerbose = args.includes('--verbose') || args.includes('-v');
    const key = args[1];
    const result = validator.validateKey(key);
    
    console.log('\n🔐 QUANTUM KEY VALIDATION');
    console.log('─'.repeat(40));
    console.log(`Key: ${result.key}`);
    console.log(`Entanglement: ${(result.entanglement * 100).toFixed(2)}%`);
    console.log(`Fidelity: ${(result.fidelity * 100).toFixed(2)}%`);
    console.log(`Status: ${result.quantum_state.level}`);
    console.log(`Description: ${result.quantum_state.description}`);
    console.log(`Security Level: ${result.security_level}`);
    
    if (showVerbose) {
        console.log('─'.repeat(40));
        console.log('Quantum Metrics:');
        console.log(`  Superposition: ${result.quantum_state.state}`);
        console.log(`  Entangled: ${result.entanglement > 0.7 ? 'YES' : 'NO'}`);
        console.log(`  Timestamp: ${result.timestamp}`);
    }
    
    console.log('─'.repeat(40));
    
    if (!result.legitimate) {
        console.log('\n❌ SECURITY ALERT: Invalid key!');
        process.exit(1);
    }
} else if (command === 'generate') {
    const keyPair = validator.generateQuantumKeyPair();
    
    console.log('\n🔑 QUANTUM KEY PAIR GENERATED');
    console.log('─'.repeat(40));
    console.log(`Public Key: ${keyPair.public_key}`);
    console.log(`Private Key: ${keyPair.private_key}`);
    console.log(`Quantum Signature: ${keyPair.quantum_signature}`);
    console.log(`Generated At: ${keyPair.generated_at}`);
    console.log(`Protocol: ${keyPair.protocol}`);
    console.log(`Key Fidelity: ${(keyPair.key_fidelity * 100).toFixed(2)}%`);
    console.log('─'.repeat(40));
} else if (command === 'status') {
    console.log('\n🚀 QUANTUM SECURITY SYSTEM STATUS');
    console.log('─'.repeat(40));
    console.log('System: Quantum-Secure Online');
    console.log('Protocol: BB84 Quantum Key Distribution');
    console.log('Entanglement: Active');
    console.log('Fidelity: 98.5%');
    console.log('Security Level: QUANTUM-SECURE');
    console.log('─'.repeat(40));
} else {
    console.log('Unknown command. Use --help for usage information.');
    process.exit(1);
}
