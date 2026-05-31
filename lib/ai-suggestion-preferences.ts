import { z } from 'zod';

export const defaultAiSuggestionPreferences = {
  avoidBackToBack: false,
  keepMorningsClear: false,
  keepAfternoonsClear: false,
  preferEarlierHours: false,
  preferLaterHours: false,
  customInstructions: '',
} as const;

export const aiSuggestionPreferencesSchema = z.object({
  avoidBackToBack: z.boolean().default(defaultAiSuggestionPreferences.avoidBackToBack),
  keepMorningsClear: z.boolean().default(defaultAiSuggestionPreferences.keepMorningsClear),
  keepAfternoonsClear: z.boolean().default(defaultAiSuggestionPreferences.keepAfternoonsClear),
  preferEarlierHours: z.boolean().default(defaultAiSuggestionPreferences.preferEarlierHours),
  preferLaterHours: z.boolean().default(defaultAiSuggestionPreferences.preferLaterHours),
  customInstructions: z
    .string()
    .trim()
    .max(500, 'Keep custom instructions under 500 characters')
    .default(defaultAiSuggestionPreferences.customInstructions),
});

export type AiSuggestionPreferences = z.infer<typeof aiSuggestionPreferencesSchema>;

export const aiSuggestionPromptSuggestions = [
  'Leave a 30 minute buffer before and after every meeting.',
  'Try to keep Fridays as light as possible.',
  'Prefer Tuesday through Thursday over Monday or Friday.',
  'Keep lunch hours open between 12pm and 1pm.',
  'Favor late-morning slots over early mornings.',
  'Avoid stacking calls after 3pm.',
] as const;

export function normalizeAiSuggestionPreferences(value: unknown): AiSuggestionPreferences {
  const parsed = aiSuggestionPreferencesSchema.safeParse(value);
  if (parsed.success) {
    return parsed.data;
  }

  return { ...defaultAiSuggestionPreferences };
}
