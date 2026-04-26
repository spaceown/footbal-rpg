import { Collection } from 'discord.js';
import fs from 'fs';
import path from 'path';
import { Command } from '../types';

export const commands = new Collection<string, Command>();
export const aliases = new Collection<string, string>();

export const loadCommands = (dir: string) => {
  const commandsPath = path.join(__dirname, '..', dir);
  if (!fs.existsSync(commandsPath)) return;

  const readCommands = (dirPath: string) => {
    const files = fs.readdirSync(dirPath);
    for (const file of files) {
      const filePath = path.join(dirPath, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        readCommands(filePath);
      } else if (file.endsWith('.js') || file.endsWith('.ts')) {
        const commandModule = require(filePath);
        const command: Command = commandModule.default || commandModule;
        
        if (command && command.name) {
          commands.set(command.name, command);
          if (command.aliases && Array.isArray(command.aliases)) {
            command.aliases.forEach(alias => aliases.set(alias, command.name));
          }
        }
      }
    }
  };

  readCommands(commandsPath);
  console.log(`Loaded ${commands.size} commands.`);
};
