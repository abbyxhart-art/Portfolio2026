// Shared by scripts/embed-elsewhere.ts and the in-browser search. Changing a
// model means re-running `npm run embed`.
export const TEXT_MODEL_ID = "Xenova/all-MiniLM-L6-v2";
export const IMAGE_MODEL_ID = "Xenova/clip-vit-base-patch32";
export const MODEL_DTYPE = "q8" as const;
export const MODELS_KEY = `${TEXT_MODEL_ID}+${IMAGE_MODEL_ID}`;

export type EmbeddingsFile = {
  model: string;
  items: Record<string, { text: string; textEmb: number[]; image?: { sig: string; emb: number[] } }>;
};
