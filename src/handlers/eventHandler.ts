import { Client } from 'discord.js';
import fs from 'fs';
import path from 'path';

export const loadEvents = (client: Client, dir: string) => {
  const eventsPath = path.join(__dirname, '..', dir);
  if (!fs.existsSync(eventsPath)) return;

  const files = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js') || file.endsWith('.ts'));

  let count = 0;
  for (const file of files) {
    const eventModule = require(path.join(eventsPath, file));
    const event = eventModule.default || eventModule;
    
    if (event && event.name && event.execute) {
      if (event.once) {
        client.once(event.name, (...args) => event.execute(client, ...args));
      } else {
        client.on(event.name, (...args) => event.execute(client, ...args));
      }
      count++;
    }
  }
  console.log(`Loaded ${count} events.`);
};
