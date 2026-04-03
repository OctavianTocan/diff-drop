import { mkdir, readFile, writeFile, unlink, readdir } from "fs/promises";
import { join } from "path";

const STORE_DIR = join(process.cwd(), ".diff-store");

async function ensureDir() {
  try {
    await mkdir(STORE_DIR, { recursive: true });
  } catch {}
}

export async function writeStore(
  id: string,
  data: Record<string, string | number>
) {
  await ensureDir();
  await writeFile(join(STORE_DIR, `${id}.json`), JSON.stringify(data));
}

export async function readStore(
  id: string
): Promise<Record<string, string | number> | null> {
  try {
    const raw = await readFile(join(STORE_DIR, `${id}.json`), "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// Cleanup diffs older than 30 days (call periodically)
export async function cleanup() {
  await ensureDir();
  const files = await readdir(STORE_DIR);
  const now = Date.now();
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;

  for (const file of files) {
    if (!file.endsWith(".json")) continue;
    try {
      const raw = await readFile(join(STORE_DIR, file), "utf-8");
      const data = JSON.parse(raw);
      if (now - data.createdAt > thirtyDays) {
        await unlink(join(STORE_DIR, file));
      }
    } catch {}
  }
}
