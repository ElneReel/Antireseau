import { LoadedFontFace, rustApi } from './tauriBridge';

const injectedKeySet = new Set<string>();
let styleTag: HTMLStyleElement | null = null;

function ensureStyleTag(): HTMLStyleElement {
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = 't365-dynamic-fonts';
    document.head.appendChild(styleTag);
  }
  return styleTag;
}

export function injectFontFaces(faces: LoadedFontFace[]): void {
  const tag = ensureStyleTag();
  let cssToAdd = '';
  for (const f of faces) {
    // Register under BOTH the real family name AND the requested document font name (e.g. Calibri -> Carlito alias!)
    const aliases = new Set([f.family, f.requestedFamily].filter(Boolean));
    for (const fam of aliases) {
      const k = `${fam.toLowerCase()}|${f.weight}|${f.style}`;
      if (injectedKeySet.has(k)) continue;
      injectedKeySet.add(k);
      const safeFam = fam.replace(/'/g, "\\'");
      cssToAdd += `@font-face{font-family:'${safeFam}';font-weight:${f.weight};font-style:${f.style};font-display:swap;src:url('data:font/ttf;base64,${f.data_base64}') format('${f.format}');}\n`;
    }
  }
  if (cssToAdd) tag.textContent = (tag.textContent || '') + cssToAdd;
}

export async function preloadCachedFonts(): Promise<void> {
  try {
    const cached = await rustApi.fontsLoadCached();
    injectFontFaces(cached);
  } catch {}
}

export async function ensureDocumentFonts(
  fontNames: string[],
  onNotice?: (msg: string) => void
): Promise<string[]> {
  const unique = Array.from(new Set(fontNames.map((f) => f.trim()).filter(Boolean)));
  const downloaded: string[] = [];
  for (const name of unique) {
    try {
      const res = await rustApi.fontsEnsure(name);
      if (res.faces?.length) injectFontFaces(res.faces);
      if (res.status === 'downloaded') {
        downloaded.push(res.resolved);
      } else if (res.status === 'fallback' && res.resolved) {
        downloaded.push(`${name} (${res.resolved})`);
      }
    } catch {}
  }
  if (downloaded.length && onNotice) {
    onNotice(`Police(s) installée(s) automatiquement : ${downloaded.slice(0, 3).join(', ')}${downloaded.length > 3 ? '…' : ''}`);
  }
  return downloaded;
}

export async function populateFontSelect(
  selectEl: HTMLSelectElement,
  onFontReady?: (fontName: string) => void
): Promise<void> {
  const catalog = await rustApi.fontsListCatalog();
  const byCat = new Map<string, typeof catalog>();
  for (const f of catalog) {
    if (!byCat.has(f.category)) byCat.set(f.category, []);
    byCat.get(f.category)!.push(f);
  }

  selectEl.innerHTML = '';
  // Classic local fallbacks first
  const sysGroup = document.createElement('optgroup');
  sysGroup.label = 'Polices classiques';
  for (const s of ['Segoe UI', 'Arial', 'Georgia', 'Times New Roman', 'Verdana', 'Courier New']) {
    const opt = document.createElement('option');
    opt.value = s;
    opt.textContent = s;
    sysGroup.appendChild(opt);
  }
  selectEl.appendChild(sysGroup);

  for (const [cat, list] of byCat.entries()) {
    const grp = document.createElement('optgroup');
    grp.label = `Polices libres — ${cat}`;
    for (const item of list) {
      const opt = document.createElement('option');
      opt.value = item.name;
      opt.textContent = `${item.name}${item.cached ? ' ✓' : ''}`;
      opt.title = item.hint;
      grp.appendChild(opt);
    }
    selectEl.appendChild(grp);
  }

  selectEl.addEventListener('change', async () => {
    const chosen = selectEl.value;
    if (!chosen) return;
    const res = await rustApi.fontsEnsure(chosen);
    if (res.faces?.length) injectFontFaces(res.faces);
    if (onFontReady) onFontReady(chosen);
  });
}
