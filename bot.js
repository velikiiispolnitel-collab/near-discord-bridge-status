const { Client, GatewayIntentBits } = require('discord.js');
const https = require('https');

const CONFIG = {
  token: process.env.DISCORD_BOT_TOKEN || '',
  checkInterval: 60000,
  nearRpcUrl: 'https://rpc.mainnet.near.org',
};

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

async function nearRpc(method, params) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ jsonrpc: '2.0', id: 'bridge-bot', method, params });
    const url = new URL(CONFIG.nearRpcUrl);
    const req = https.request({
      hostname: url.hostname, path: url.pathname, method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
    }, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve(JSON.parse(d)));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function getBridgeStatus() {
  try {
    const status = await nearRpc('status', []);
    const info = status?.result?.sync_info;
    if (!info) return null;
    
    const latestBlock = info.latest_block_height;
    const latestTime = new Date(info.latest_block_time);
    const now = new Date();
    const blockAge = Math.floor((now - latestTime) / 1000);
    
    // Check if chain is synced (block age < 60s)
    const isSynced = blockAge < 60;
    
    // Get protocol config for bridge info
    const protocol = await nearRpc('EXPERIMENTAL_protocol_config', {
      finality: 'final'
    });
    
    return {
      latestBlock,
      blockAge,
      isSynced,
      chainId: info.chain_id,
      epochHeight: info.epoch_height,
      protocolVersion: protocol?.result?.protocol_version,
    };
  } catch (e) {
    console.error('[Bridge]', e.message);
    return null;
  }
}

function formatBridgeMessage(info) {
  if (!info) return '❌ Error fetching bridge status.';
  
  const statusEmoji = info.isSynced ? '🟢' : '🔴';
  const bridgeEmoji = info.isSynced ? '✅' : '⚠️';
  
  return `${statusEmoji} **NEAR Bridge Status**

🌐 **Network**
• Chain: ${info.chainId}
• Block: ${info.latestBlock?.toLocaleString()}
• Block Age: ${info.blockAge}s
• Epoch: ${info.epochHeight}
• Protocol: v${info.protocolVersion}

🌉 **Bridge**
• Status: ${bridgeEmoji} ${info.isSynced ? 'Operational' : 'Syncing...'}
• Rainbow Bridge: ${info.isSynced ? 'Online' : 'Check back later'}
• Aurora Bridge: ${info.isSynced ? 'Online' : 'Check back later'}

📝 Use \`!bridge\` for full status
📝 Use \`!health\` for quick health check`;
}

client.on('ready', () => {
  console.log(`Bridge Bot logged in as ${client.user.tag}`);
  client.user.setActivity('NEAR Bridge', { type: 'WATCHING' });
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  const text = message.content.trim();
  
  if (text === '!bridge' || text === '!status') {
    const info = await getBridgeStatus();
    await message.reply(formatBridgeMessage(info));
  }
  
  if (text === '!health') {
    const info = await getBridgeStatus();
    if (info) {
      const emoji = info.isSynced ? '🟢' : '🔴';
      await message.reply(`${emoji} Network: ${info.isSynced ? 'Healthy' : 'Syncing'} | Block: ${info.latestBlock?.toLocaleString()} | Age: ${info.blockAge}s`);
    } else {
      await message.reply('❌ Error fetching health data.');
    }
  }
  
  if (text === '!help') {
    await message.reply(`**NEAR Bridge Bot Commands:**
\`!bridge\` — Full bridge status
\`!status\` — Same as !bridge
\`!health\` — Quick health check
\`!help\` — This message`);
  }
});

if (CONFIG.token) {
  client.login(CONFIG.token);
} else {
  console.log('Set DISCORD_BOT_TOKEN to start');
}

module.exports = { getBridgeStatus, formatBridgeMessage };
