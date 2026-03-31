import { env, pipeline } from "@xenova/transformers";

env.allowLocalModels = true;
env.useBrowserCache = false;

let extractorPromise: ReturnType<typeof pipeline> | null = null;

function getExtractor() {
  if (!extractorPromise) {
    extractorPromise = pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
      quantized: true,
    });
  }
  return extractorPromise;
}

export async function embedText(text: string): Promise<Float32Array> {
  const truncated = text.slice(0, 8000);
  const extractor = await getExtractor();
  const run = extractor as (
    input: string,
    opts?: { pooling?: string; normalize?: boolean },
  ) => Promise<{ data?: Float32Array }>;
  const output = await run(truncated, { pooling: "mean", normalize: true });
  const raw = output as { data?: Float32Array };
  const data = raw.data;
  if (!data?.length) {
    throw new Error("Empty embedding");
  }
  return data;
}

export function dotProduct(a: Float32Array, b: Float32Array): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}
