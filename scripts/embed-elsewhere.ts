// `npm run embed`: precomputes search embeddings for the Elsewhere gallery
// into src/app/data/elsewhereEmbeddings.json. Unchanged photos/captions are reused.
import { readFile, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { AutoProcessor, CLIPVisionModelWithProjection, RawImage, pipeline } from "@huggingface/transformers";
import { ELSEWHERE_GALLERY, itemKey, itemSearchText } from "../src/app/data/elsewhereGallery";
import { IMAGE_MODEL_ID, MODEL_DTYPE, MODELS_KEY, TEXT_MODEL_ID, type EmbeddingsFile } from "../src/app/data/elsewhereSearchConfig";

const ROOT = path.resolve(import.meta.dirname, "..");
const MEDIA_DIR = path.join(ROOT, "src/assets/project/elsewhere");
const OUT = path.join(ROOT, "src/app/data/elsewhereEmbeddings.json");
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;

const round = (v: number[]) => v.map(x => Math.round(x * 1e4) / 1e4);
function normalize(v: ArrayLike<number>) {
  let n = 0;
  for (let i = 0; i < v.length; i++) n += v[i] * v[i];
  n = Math.sqrt(n) || 1;
  return Array.from(v, x => x / n);
}

async function main() {
  let prev: EmbeddingsFile | null = null;
  try {
    prev = JSON.parse(await readFile(OUT, "utf8"));
    if (prev?.model !== MODELS_KEY) prev = null;
  } catch {}

  const embedText = await pipeline("feature-extraction", TEXT_MODEL_ID, { dtype: MODEL_DTYPE });
  let vision: { processor: Awaited<ReturnType<typeof AutoProcessor.from_pretrained>>; model: Awaited<ReturnType<typeof CLIPVisionModelWithProjection.from_pretrained>> } | null = null;

  const out: EmbeddingsFile = { model: MODELS_KEY, items: {} };
  const items = ELSEWHERE_GALLERY.flatMap(s => s.items);
  let embeddedText = 0, embeddedImages = 0;

  for (const item of items) {
    const key = itemKey(item);
    if (out.items[key]) continue;
    const old = prev?.items[key];
    const text = itemSearchText(item);

    let textEmb = old?.text === text ? old.textEmb : undefined;
    if (!textEmb) {
      const output = await embedText(text, { pooling: "mean", normalize: true });
      textEmb = round(Array.from(output.data as Float32Array));
      embeddedText++;
    }

    let image: EmbeddingsFile["items"][string]["image"];
    if (item.media && IMAGE_EXT.test(item.media)) {
      const file = path.join(MEDIA_DIR, item.media);
      const st = await stat(file).catch(() => null);
      if (!st) {
        console.warn(`  ! ${item.media} not found in src/assets/project/elsewhere/ — skipped`);
      } else {
        const sig = `${st.size}:${Math.round(st.mtimeMs)}`;
        if (old?.image?.sig === sig) {
          image = old.image;
        } else {
          vision ??= {
            processor: await AutoProcessor.from_pretrained(IMAGE_MODEL_ID),
            model: await CLIPVisionModelWithProjection.from_pretrained(IMAGE_MODEL_ID, { dtype: MODEL_DTYPE }),
          };
          const img = await RawImage.read(file);
          const { image_embeds } = await vision.model(await vision.processor(img));
          image = { sig, emb: round(normalize(image_embeds.data)) };
          embeddedImages++;
          console.log(`  embedded ${item.media}`);
        }
      }
    }
    out.items[key] = { text, textEmb, ...(image && { image }) };
  }

  await writeFile(OUT, JSON.stringify(out) + "\n");
  console.log(`Done: ${items.length} items (${embeddedImages} photos, ${embeddedText} captions newly embedded) → ${path.relative(ROOT, OUT)}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
