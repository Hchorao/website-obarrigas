// Otimiza as fotos de originais/fotos/** para site/img/**
// Uso: npm run fotos            (só processa o que mudou)
//      npm run fotos -- --tudo  (refaz tudo)
import sharp from 'sharp';
import { readdir, stat, mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGEM = path.join(RAIZ, 'originais', 'fotos');
const DESTINO = path.join(RAIZ, 'site', 'img');
const MANIFESTO = path.join(DESTINO, 'manifest.json');
const TUDO = process.argv.includes('--tudo');

// Larguras geradas por pasta (nunca se amplia além do original)
const LARGURAS = {
  especialidades: [800, 1200, 1600],
  historia: [800, 1200, 1600],
  galeria: [600, 1000, 1400],
  geral: [1200, 1920],
};
const LARGURAS_PADRAO = [800, 1200, 1600];
const EXTENSOES = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff', '.avif', '.heic', '.heif']);
const QUALIDADE = { avif: { quality: 50, effort: 6 }, webp: { quality: 78, effort: 5 }, jpeg: { quality: 80, mozjpeg: true } };

const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const kb = (n) => `${Math.round(n / 1024)} KB`;

async function* percorrer(dir) {
  let entradas;
  try { entradas = await readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entradas) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* percorrer(p);
    else if (EXTENSOES.has(path.extname(e.name).toLowerCase())) yield p;
  }
}

async function maisRecente(saida, origemMtime) {
  try { return (await stat(saida)).mtimeMs >= origemMtime; } catch { return false; }
}

let manifesto = {};
try { manifesto = JSON.parse(await readFile(MANIFESTO, 'utf8')); } catch {}

let processadas = 0, saltadas = 0, erros = 0;
for await (const ficheiro of percorrer(ORIGEM)) {
  const rel = path.relative(ORIGEM, ficheiro);
  const subpastas = path.dirname(rel).split(path.sep).filter((p) => p !== '.').map(slug);
  const categoria = subpastas[0] ?? '';
  const nome = slug(path.parse(ficheiro).name);
  const pastaSaida = path.join(DESTINO, ...subpastas);
  const chave = [...subpastas, nome].join('/');
  const infoOrigem = await stat(ficheiro);

  const fallback = path.join(pastaSaida, `${nome}.jpg`);
  if (!TUDO && manifesto[chave] && await maisRecente(fallback, infoOrigem.mtimeMs)) { saltadas++; continue; }

  try {
    // .rotate() aplica a orientação EXIF; o sharp não copia metadados (GPS incluído) por omissão
    const base = sharp(ficheiro, { failOn: 'none' }).rotate();
    const meta = await base.metadata();
    const rodada = (meta.orientation ?? 1) >= 5;
    const larguraOrig = rodada ? meta.height : meta.width;
    const alturaOrig = rodada ? meta.width : meta.height;

    const pedidas = LARGURAS[categoria] ?? LARGURAS_PADRAO;
    let larguras = pedidas.filter((w) => w <= larguraOrig);
    if (larguras.length === 0) larguras = [larguraOrig];
    if (larguraOrig < pedidas.at(-1)) {
      console.warn(`  ! ${rel}: só tem ${larguraOrig}px de largura (ideal ≥ ${pedidas.at(-1)}px)`);
    }

    await mkdir(pastaSaida, { recursive: true });
    let total = 0;
    for (const w of larguras) {
      const redim = base.clone().resize({ width: w, withoutEnlargement: true });
      for (const [fmt, opts] of [['avif', QUALIDADE.avif], ['webp', QUALIDADE.webp]]) {
        const out = path.join(pastaSaida, `${nome}-${w}.${fmt}`);
        const info = await redim.clone().toFormat(fmt, opts).toFile(out);
        total += info.size;
      }
    }
    const maior = larguras.at(-1);
    const infoJpg = await base.clone().resize({ width: maior, withoutEnlargement: true })
      .flatten({ background: '#FBF4EC' }).jpeg(QUALIDADE.jpeg).toFile(fallback);
    total += infoJpg.size;

    // Imagem para partilha em redes sociais (Facebook/WhatsApp)
    if (categoria === 'geral') {
      await base.clone().resize(1200, 630, { fit: 'cover', position: 'attention' })
        .flatten({ background: '#FBF4EC' }).jpeg(QUALIDADE.jpeg)
        .toFile(path.join(pastaSaida, `${nome}-og.jpg`));
    }

    manifesto[chave] = {
      caminho: `/img/${chave}`,
      larguras,
      largura: maior,
      altura: Math.round(maior * alturaOrig / larguraOrig),
    };
    processadas++;
    console.log(`✓ ${rel}  ${kb(infoOrigem.size)} → ${larguras.join('/')}px (jpg ${kb(infoJpg.size)}, total ${kb(total)})`);
  } catch (err) {
    erros++;
    const dica = /heic|heif/i.test(path.extname(ficheiro))
      ? ' — exporte esta foto como JPEG (no iPhone: Definições › Câmara › Formatos › "Mais compatível")' : '';
    console.error(`✗ ${rel}: ${err.message}${dica}`);
  }
}

await mkdir(DESTINO, { recursive: true });
const ordenado = Object.fromEntries(Object.entries(manifesto).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(MANIFESTO, JSON.stringify(ordenado, null, 2) + '\n');
console.log(`\nFeito: ${processadas} otimizadas, ${saltadas} sem alterações, ${erros} com erro.`);
if (processadas + saltadas + erros === 0) console.log(`Nenhuma foto encontrada em ${path.relative(RAIZ, ORIGEM)}/`);
process.exitCode = erros ? 1 : 0;
