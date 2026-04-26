# Discord Football RPG Bot

## Overview

Actel is a Discord bot designed for a football-themed role-playing game experience. It lets players train statistics, take penalty shots, duel opponents, manage inventory, and shop for items in a shared server environment.

## Features

- Train player stats and earn coins.
- Take penalty kicks and earn rewards.
- Challenge other players to duels.
- Purchase items and use consumables.
- View inventories, leaderboards, and player statistics.
- Configure server settings for role-based access and logging.

## Commands

| Command | Description |
| --- | --- |
| `.train` | Train to improve player stats and earn coins. |
| `.penalty` | Take a penalty shot and earn coins. |
| `.duel @user` | Challenge another player to a duel. |
| `.shop` | Browse available items in the market. |
| `.buy <item_id>` | Purchase an item from the shop. |
| `.inventory` | View current inventory and items. |
| `.top` | Show the top players in the server. |
| `.leaderboard` | Show the global leaderboard across servers. |
| `.stats` | Display player statistics. |
| `.settings` | Configure server-specific bot settings. |
| `.add @user +<amount> <stat>` | Add stats to a player (staff only). |
| `.remove @user <amount> <stat>` | Remove stats from a player (staff only). |

## Technology Stack

- **Discord.js**: Provides the bot client, message handling, commands, and interactive components.
- **TypeScript**: Enforces type safety, code structure, and maintainability.
- **Mongoose / MongoDB**: Stores player data, guild settings, inventory, and cooldowns.
- **Custom UI Utilities**: Builds consistent message layouts and component pages for Discord interactions.

## System Architecture

The bot uses a command handler to register and execute commands based on user input. Each command is implemented as a separate module and uses shared utilities for page creation, database access, and business rules.

### Command Handling

- Commands are parsed by the bot and dispatched to command modules.
- Common logic is shared through utility functions and models.

### Data Persistence

- Player data is stored in MongoDB documents, including stats, coins, inventory, and cooldown timestamps.
- Server settings are persisted separately so configuration can be applied per guild.

### Gameplay Systems

- **Training**: Random scenarios award coins and stat increases, with cooldown management.
- **Events**: Random events can affect players during training, including bonuses, injuries, fines, and form drops.
- **Shop**: Items provide permanent stat boosts, consumables, and protective effects. Purchases are reflected immediately in inventory and player stats.
- **Duel**: Simulated duels use player stats to determine match outcomes and update balances accordingly.

## License

This project is licensed under the MIT License.

Developed by (instagram) [@hypecavess](https://instagram.com/hypecavess) - (discord) [@hypecaves](https://discord.com/users/1198654893758623755)