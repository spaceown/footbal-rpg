import { Collection } from 'discord.js';
import fs from 'fs';
import path from 'path';
import { Component } from '../types';

export const components = new Collection<string, Component>();

export const loadComponents = (dir: string) => {
  const componentsPath = path.join(__dirname, '..', dir);
  if (!fs.existsSync(componentsPath)) return;

  const readComponents = (dirPath: string) => {
    const files = fs.readdirSync(dirPath);
    for (const file of files) {
      const filePath = path.join(dirPath, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        readComponents(filePath);
      } else if (file.endsWith('.js') || file.endsWith('.ts')) {
        const componentModule = require(filePath);
        const component: Component = componentModule.default || componentModule;
        
        if (component && component.customId) {
          components.set(component.customId, component);
        }
      }
    }
  };

  readComponents(componentsPath);
  console.log(`Loaded ${components.size} components.`);
};
