import {
  ContainerBuilder,
  SectionBuilder,
  TextDisplayBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags,
  ActionRowBuilder,
} from 'discord.js';

export const Colors = {
  primary: 0x5865F2,    // Discord blurple
  success: 0x57F287,    // Green
  danger: 0xED4245,     // Red
  warning: 0xFEE75C,    // Yellow
  info: 0x5865F2,       // Blue
  neutral: 0x2B2D31,    // Dark
  gold: 0xF1C40F,       // Gold
  premium: 0xE91E63,    // Pink
};

export function createPage(options: {
  accentColor?: number;
  title: string;
  subtitle?: string;
  sections: { label?: string; content: string }[];
  footer?: string;
  components?: ActionRowBuilder<any>[];
}) {
  const container = new ContainerBuilder().setAccentColor(options.accentColor ?? Colors.neutral);

  const titleText = options.subtitle
    ? `### ${options.title}\n${options.subtitle}`
    : `### ${options.title}`;
  container.addTextDisplayComponents(new TextDisplayBuilder().setContent(titleText));

  container.addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small));

  for (let i = 0; i < options.sections.length; i++) {
    const section = options.sections[i];
    const text = section.label
      ? `-# ${section.label}\n${section.content}`
      : section.content;
    container.addTextDisplayComponents(new TextDisplayBuilder().setContent(text));

    if (i < options.sections.length - 1) {
      container.addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small));
    }
  }

  if (options.footer) {
    container.addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small));
    container.addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ${options.footer}`));
  }

  if (options.components && options.components.length > 0) {
    container.addActionRowComponents(...options.components);
  }

  return container;
}

/**
 * Wraps components in the V2 message payload format.
 */
export function v2Message(components: ContainerBuilder[]) {
  return {
    components,
    flags: MessageFlags.IsComponentsV2 as any,
  };
}
