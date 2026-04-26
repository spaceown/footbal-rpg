import { Client, Message } from 'discord.js';
import { commands, aliases } from '../handlers/commandHandler';
import { handleStatTraining } from '../services/statService';

export default {
  name: 'messageCreate',
  once: false,
  async execute(client: Client, message: Message) {
    if (message.author.bot || !message.guild) return;

    const prefix = '.';
    
    if (!message.content.startsWith(prefix)) {
        if (message.content.startsWith('+')) {
            const trained = await handleStatTraining(client, message.guild.id, message.author.id, message.channel.id, message.content);
            if (trained) {
                await message.react('✅').catch(() => {});
            }
        }
        return;
    }

    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift()?.toLowerCase();

    if (!commandName) return;

    const command = commands.get(commandName) || commands.get(aliases.get(commandName) || '');

    if (!command) return;

    try {
      await command.execute(client, message, args);
    } catch (error) {
      console.error(error);
      message.reply('There was an error trying to execute that command!').catch(() => {});
    }
  }
}
