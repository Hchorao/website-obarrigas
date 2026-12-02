// Gera favicons, imagem de partilha (Open Graph) e foto do hero a partir dos ficheiros da marca
// e de um frame do vídeo original.
// Uso: npm run marca                 (frame aos 18 s do primeiro vídeo em originais/video/)
//      npm run marca -- --frame 18.5
import sharp from 'sharp';
import { spawnSync } from 'node:child_process';
import { readdir, mkdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(RAIZ, 'site');
const BEGE = '#FBF4EC';
const i = process.argv.indexOf('--frame');
const segundo = i > -1 ? process.argv[i + 1] : '18.05';

// ---------- Ícones ----------
const fav = path.join(SITE, 'favicon.svg');
const icone = (px) => sharp(fav, { density: 1200 }).resize(px, px).png();
await mkdir(path.join(SITE, 'img', 'marca'), { recursive: true });
await icone(180).toFile(path.join(SITE, 'apple-touch-icon.png'));
await icone(192).toFile(path.join(SITE, 'img', 'marca', 'icone-192.png'));
await icone(512).toFile(path.join(SITE, 'img', 'marca', 'icone-512.png'));

// favicon.ico com PNG embutido (32×32)
const png32 = await icone(32).toBuffer();
const ico = Buffer.alloc(22);
ico.writeUInt16LE(0, 0); ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4);
ico.writeUInt8(32, 6); ico.writeUInt8(32, 7); ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(png32.length, 14); ico.writeUInt32LE(22, 18);
await writeFile(path.join(SITE, 'favicon.ico'), Buffer.concat([ico, png32]));
console.log('✓ favicon.ico, apple-touch-icon.png, icone-192/512.png');

// ---------- Frame do vídeo ----------
const videos = (await readdir(path.join(RAIZ, 'originais', 'video')).catch(() => []))
  .filter((f) => /\.(mp4|mov|m4v|mkv|webm)$/i.test(f));
if (!videos.length) {
  console.log('Sem vídeo em originais/video/ — foto do hero e imagem de partilha não foram geradas.');
  process.exit(0);
}
const frame = path.join(os.tmpdir(), `frame-hero-${process.pid}.png`);
const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', segundo,
  '-i', path.join(RAIZ, 'originais', 'video', videos[0]), '-frames:v', '1', frame], { stdio: 'inherit' });
if (r.status !== 0) throw new Error('ffmpeg não conseguiu extrair o frame');

// Foto alternativa do hero (vista antes do vídeo, em movimento reduzido e em poupança de dados)
const pastaHero = path.join(SITE, 'img', 'hero');
await mkdir(pastaHero, { recursive: true });
for (const w of [828, 1280, 1920]) {
  const base = sharp(frame).resize({ width: w });
  await base.clone().avif({ quality: 50, effort: 6 }).toFile(path.join(pastaHero, `sala-${w}.avif`));
  await base.clone().webp({ quality: 74 }).toFile(path.join(pastaHero, `sala-${w}.webp`));
}
await sharp(frame).resize({ width: 1920 }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(pastaHero, 'sala.jpg'));
// Versão vertical para telemóvel (recorte centrado)
for (const w of [640, 900]) {
  const base = sharp(frame).resize(w, Math.round(w * 16 / 9 / 1.0), { fit: 'cover', position: 'centre' });
  await base.clone().avif({ quality: 50, effort: 6 }).toFile(path.join(pastaHero, `sala-vertical-${w}.avif`));
  await base.clone().webp({ quality: 74 }).toFile(path.join(pastaHero, `sala-vertical-${w}.webp`));
}
console.log('✓ img/hero/sala-*');

// Imagem de partilha 1200×630: frame + véu + logótipo branco
const logo = await sharp(path.join(SITE, 'assets', 'logo', 'logo-branco.svg'), { density: 600 })
  .resize({ width: 420 }).png().toBuffer();
const veu = Buffer.from('<svg width="1200" height="630"><rect width="1200" height="630" fill="rgb(20,10,10)" fill-opacity=".5"/></svg>');
await sharp(frame).resize(1200, 630, { fit: 'cover' })
  .composite([{ input: veu }, { input: logo, gravity: 'centre' }])
  .flatten({ background: BEGE }).jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.join(SITE, 'img', 'marca', 'partilha.jpg'));
console.log('✓ img/marca/partilha.jpg (1200×630)');
await rm(frame, { force: true });
