const placeholder = '[Replace with slide text]';

// Replace any value below with your copy to add a text slide in that position.
// Leave it unchanged to keep that text slide hidden.
export const slideText = {
  title: { before: placeholder, after: placeholder },
  room: { before: placeholder, after: placeholder },
  river: { before: placeholder, after: placeholder },
  'genie-footage': { before: placeholder, after: placeholder },
  'marble-video': { before: placeholder, after: placeholder },
  language: { before: placeholder, after: placeholder },
  jepa: { before: placeholder, after: placeholder },
  expectation: { before: placeholder, after: placeholder },
  push: { before: placeholder, after: placeholder },
} as const;

export function hasSlideText(text: string) {
  return text.trim().length > 0 && text.trim() !== placeholder;
}
