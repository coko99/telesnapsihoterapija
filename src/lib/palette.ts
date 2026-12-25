export const palettes = [
  "krem",
  "zelena-svetla",
  "zelena-jaka",
  "lavanda-svetla",
  "lavanda",
  "lavanda-jaka",
  "bela-zelena",
  "bela-lavanda",
  "bela-lavanda-jaka",
  "cigla",
] as const;

export type Palette = (typeof palettes)[number];

export const defaultPalette: Palette = "lavanda";

export function isPalette(value: string | null | undefined): value is Palette {
  return palettes.includes(value as Palette);
}
