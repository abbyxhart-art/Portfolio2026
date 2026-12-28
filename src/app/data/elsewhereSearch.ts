import { ELSEWHERE_GALLERY, PEOPLE, SEARCH_COMPLETIONS, SEARCH_SUGGESTIONS, TAG_ALIASES, itemKey, type GalleryItem } from "./elsewhereGallery";
import { IMAGE_MODEL_ID, MODEL_DTYPE, TEXT_MODEL_ID, type EmbeddingsFile } from "./elsewhereSearchConfig";

// Elsewhere search. Tags win:
// 1. keywordSearch — the whole query is a tag (or an alias, see TAG_ALIASES),
//    or every query word is in a title, subtitle or tag. Instant, no models.
// 2. semanticSearch — only used when keywords find nothing. Matches by
//    caption meaning (MiniLM), then by photo content (CLIP).
// In dev, each AI search logs its scores to the console for tuning these.
export const TEXT_THRESHOLD = 0.35;
export const IMAGE_THRESHOLD = 0.24;
const SEARCH_DEBUG = import.meta.env?.DEV;

let embeddingsPromise: Promise<EmbeddingsFile> | null = null;
const loadEmbeddings = () => (embeddingsPromise ??= import("./elsewhereEmbeddings.json").then(m => m.default as EmbeddingsFile));

type QueryEncoder = (query: string) => Promise<{ text: number[]; image: number[] }>;
let encoderPromise: Promise<QueryEncoder> | null = null;

// Downloads MiniLM (~23MB) and CLIP's text half (~65MB) on first use; the
// browser caches them. Photos are embedded ahead of time by `npm run embed`.
export function preloadSearchModel() {
  void loadEmbeddings();
  encoderPromise ??= (async () => {
    const { AutoTokenizer, CLIPTextModelWithProjection, pipeline } = await import("@huggingface/transformers");
    const [sentence, clipTokenizer, clipText] = await Promise.all([
      pipeline("feature-extraction", TEXT_MODEL_ID, { dtype: MODEL_DTYPE }),
      AutoTokenizer.from_pretrained(IMAGE_MODEL_ID),
      CLIPTextModelWithProjection.from_pretrained(IMAGE_MODEL_ID, { dtype: MODEL_DTYPE }),
    ]);
    return async (query: string) => {
      const textOut = await sentence(query, { pooling: "mean", normalize: true });
      const { text_embeds } = await clipText(clipTokenizer([`a photo of ${query}`], { padding: true, truncation: true }));
      return { text: Array.from(textOut.data as Float32Array), image: normalize(text_embeds.data as Float32Array) };
    };
  })();
  encoderPromise.catch(() => (encoderPromise = null));
  return encoderPromise;
}

function normalize(v: ArrayLike<number>) {
  let n = 0;
  for (let i = 0; i < v.length; i++) n += v[i] * v[i];
  n = Math.sqrt(n) || 1;
  return Array.from(v, x => x / n);
}
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);

const phrase = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.join(" ") ?? "";
// Light plural trim: "photobooths" matches "photobooth".
const stem = (w: string) => (w.length > 3 ? w.replace(/(es|s)$/, "") : w);
const words = (s: string) => phrase(s).split(" ").filter(Boolean).map(stem);

const ALIAS_GROUPS = new Map<string, string[]>();
for (const group of TAG_ALIASES) {
  const g = group.map(phrase);
  for (const name of g) ALIAS_GROUPS.set(name, g);
}
const expandTag = (tag: string) => ALIAS_GROUPS.get(phrase(tag)) ?? [phrase(tag)];

function keywordScore(item: GalleryItem, query: string) {
  const q = phrase(query);
  if (!q) return 0;
  const tags = new Set((item.tags ?? []).flatMap(expandTag));
  if (tags.has(q)) return 3;
  const qWords = words(q);
  const tagWords = new Set([...tags].flatMap(words));
  const textWords = new Set([...words(item.title), ...words(item.subtitle ?? "")]);
  if (!qWords.every(w => tagWords.has(w) || textWords.has(w))) return 0;
  return 1 + qWords.filter(w => tagWords.has(w)).length / qWords.length;
}

export type SearchResult = { item: GalleryItem; tier: 1 | 2 | 3; score: number };

// Best first, each item once.
function rank(results: SearchResult[]) {
  const seen = new Set<string>();
  return results
    .sort((a, b) => a.tier - b.tier || b.score - a.score)
    .filter(r => (seen.has(itemKey(r.item)) ? false : (seen.add(itemKey(r.item)), true)));
}

export function keywordSearch(items: GalleryItem[], query: string): SearchResult[] {
  return rank(
    items.flatMap(item => {
      const score = keywordScore(item, query);
      return score ? [{ item, tier: 1 as const, score }] : [];
    })
  );
}

// Rejects if the models can't load (e.g. offline).
export async function semanticSearch(items: GalleryItem[], query: string): Promise<SearchResult[]> {
  const encode = await preloadSearchModel();
  const [{ text: qText, image: qImage }, embeddings] = await Promise.all([encode(query), loadEmbeddings()]);
  const debug: Record<string, unknown>[] = [];
  const results = items.flatMap((item): SearchResult[] => {
    const entry = embeddings.items[itemKey(item)];
    const textSim = entry ? dot(qText, entry.textEmb) : 0;
    const imageSim = entry?.image ? dot(qImage, entry.image.emb) : 0;
    if (SEARCH_DEBUG) debug.push({ item: item.title, text: +textSim.toFixed(3), image: entry?.image ? +imageSim.toFixed(3) : "—" });
    if (textSim >= TEXT_THRESHOLD) return [{ item, tier: 2, score: textSim }];
    if (imageSim >= IMAGE_THRESHOLD) return [{ item, tier: 3, score: imageSim }];
    return [];
  });
  if (SEARCH_DEBUG) {
    console.groupCollapsed(`[Elsewhere search] "${query}" — text ≥ ${TEXT_THRESHOLD}, image ≥ ${IMAGE_THRESHOLD}`);
    console.table(debug);
    console.groupEnd();
  }
  return rank(results);
}

// ─── Autocomplete ────────────────────────────────────────────────────────
// Grey "ghost" completion for the search bar: the best phrase that starts
// with what's typed ("fo" -> "food", "rochester inst" -> "rochester
// institute of technology"). Ranked by source (SEARCH_COMPLETIONS first,
// then tags/aliases/suggestions, then titles/people, then single caption
// words), then by how many photos use it, then shortest.
const MIN_COMPLETE_CHARS = 2;
const COMPLETIONS = (() => {
  const best = new Map<string, { rank: number; count: number }>();
  const add = (text: string, rank: number) => {
    const p = text.toLowerCase().replace(/\s+/g, " ").trim();
    if (p.length < MIN_COMPLETE_CHARS) return;
    const cur = best.get(p);
    if (!cur) best.set(p, { rank, count: 1 });
    else best.set(p, { rank: Math.min(cur.rank, rank), count: cur.count + 1 });
  };
  SEARCH_COMPLETIONS.forEach(c => add(c, 0));
  SEARCH_SUGGESTIONS.forEach(c => add(c, 1));
  TAG_ALIASES.flat().forEach(c => add(c, 1));
  Object.keys(PEOPLE).forEach(c => add(c, 2));
  for (const section of ELSEWHERE_GALLERY) {
    if (section.layout === "featured") add(section.title, 2);
    for (const item of section.items) {
      (item.tags ?? []).forEach(t => add(t, 1));
      add(item.title, 2);
      // Single caption words, so "museu" still finds "museum".
      for (const w of `${item.title} ${item.subtitle ?? ""}`.match(/[\p{L}\p{N}]{4,}/gu) ?? []) add(w, 3);
    }
  }
  return [...best.entries()]
    .sort(([a, x], [b, y]) => x.rank - y.rank || y.count - x.count || a.length - b.length)
    .map(([p]) => p);
})();

/** The text to show after `query` in grey, or "" if there's no guess. */
export function completionSuffix(query: string): string {
  const q = query.toLowerCase().replace(/\s+/g, " ");
  if (q.trim().length < MIN_COMPLETE_CHARS) return "";
  const match = COMPLETIONS.find(c => c.length > q.length && c.startsWith(q));
  return match ? match.slice(q.length) : "";
}
