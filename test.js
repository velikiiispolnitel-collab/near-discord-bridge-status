const fs = require('fs');

let passed = 0, failed = 0;
function assert(cond, msg) {
  if (cond) { passed++; console.log('  ✅ ' + msg); }
  else { failed++; console.log('  ❌ ' + msg); }
}

console.log('=== NEAR Bridge Status Bot Tests ===\n');

// Module loading
console.log('Module loading:');
let bot;
try { bot = require('./bot.js'); } catch(e) { bot = null; }
assert(bot !== null, 'Module loads without error');
assert(typeof bot.getBridgeStatus === 'function', 'getBridgeStatus exported');
assert(typeof bot.formatBridgeMessage === 'function', 'formatBridgeMessage exported');

// File structure
console.log('\nFile structure:');
assert(fs.existsSync('bot.js'), 'bot.js exists');
assert(fs.existsSync('package.json'), 'package.json exists');
assert(fs.existsSync('README.md'), 'README.md exists');

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
assert(pkg.name === 'near-discord-bridge-status', 'Package name correct');

// formatBridgeMessage tests
console.log('\nformatBridgeMessage:');
const msg1 = bot.formatBridgeMessage(null);
assert(msg1.includes('Error'), 'Handles null info');

const fakeInfo = {
  latestBlock: 198287131,
  blockAge: 5,
  isSynced: true,
  chainId: 'mainnet',
  epochHeight: 500,
  protocolVersion: 62
};
const msg2 = bot.formatBridgeMessage(fakeInfo);
assert(msg2.includes('Block'), 'Includes block height label');
assert(msg2.includes('mainnet'), 'Includes chain ID');
assert(msg2.includes('Operational'), 'Shows operational when synced');

const fakeInfo2 = { ...fakeInfo, isSynced: false };
const msg3 = bot.formatBridgeMessage(fakeInfo2);
assert(msg3.includes('Syncing'), 'Shows syncing when not synced');

console.log('\n=== Results: ' + passed + ' passed, ' + failed + ' failed ===');
process.exit(failed > 0 ? 1 : 0);
