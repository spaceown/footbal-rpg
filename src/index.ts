import { ShardingManager } from 'discord.js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

if (! process.env.BOT_TOKEN) {
  console.error("Missing valid BOT_TOKEN in .env");
  process.exit(1);
}

const botPath = path.join(__dirname, __filename.endsWith('.ts') ? 'bot.ts' : 'bot.js');

const manager = new ShardingManager(botPath, {
  token: process.env.BOT_TOKEN,
  execArgv: __filename.endsWith('.ts') ? ['-r', 'ts-node/register'] : [],
});

manager.on('shardCreate', shard => console.log(`Launched shard ${shard.id}`));

manager.spawn();
