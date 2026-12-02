// Converte o vídeo de originais/video/ nos ficheiros do hero em site/media/
// Uso: npm run video
//      npm run video -- --inicio 5 --duracao 12          (segundos)
//      npm run video -- --ficheiro "sala.mov" --crf-mp4 28 --crf-webm 36
import { spawnSync } from 'node:child_process';
import { readdir, stat, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGEM = path.join(RAIZ, 'originais', 'video');
const DESTINO = path.join(RAIZ, 'site', 'media');
const LIMITE = 4 * 1024 * 1024;

const arg = (nome, padrao) => {
  const i = process.argv.indexOf(`--${nome}`);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : padrao;
};
const inicio = arg('inicio', '0');
const duracao = arg('duracao', '12');
const crfMp4 = arg('crf-mp4', '26');
const crfWebm = arg('crf-webm', '34');
const mb = (n) => `${(n / 1024 / 1024).toFixed(2)} MB`;

function ffmpeg(args, rotulo) {
  process.stdout.write(`… ${rotulo}\n`);
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
  if (r.error) throw new Error('ffmpeg não encontrado. Instale com: winget install ffmpeg');
  if (r.status !== 0) throw new Error(`ffmpeg falhou (${rotulo})`);
}

const videos = (await readdir(ORIGEM).catch(() => []))
  .filter((f) => /\.(mp4|mov|m4v|mkv|webm|avi)$/i.test(f));
const escolhido = arg('ficheiro', videos[0]);
if (!escolhido) {
  console.error(`Coloque o vídeo original em ${path.relative(RAIZ, ORIGEM)}/ e volte a correr.`);
  process.exit(1);
}
if (videos.length > 1 && !process.argv.includes('--ficheiro')) {
  console.warn(`Há ${videos.length} vídeos; a usar "${escolhido}". Escolha outro com --ficheiro "nome".`);
}
const entrada = path.join(ORIGEM, escolhido);
await mkdir(DESTINO, { recursive: true });

// Corta/enquadra para 16:9 a 1280×720, 25 fps, sem som
const VF = 'scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=25,format=yuv420p';
const corte = ['-ss', inicio, '-t', duracao, '-i', entrada];

const mp4 = path.join(DESTINO, 'hero.mp4');
const webm = path.join(DESTINO, 'hero.webm');
const poster = path.join(DESTINO, 'hero-poster.webp');
const passlog = path.join(os.tmpdir(), `hero-vp9-${process.pid}`);

console.log(`Vídeo: ${escolhido}  (início ${inicio}s, duração ${duracao}s)`);
try {
  ffmpeg([...corte, '-an', '-vf', VF, '-c:v', 'libx264', '-preset', 'slow', '-crf', crfMp4,
    '-profile:v', 'high', '-movflags', '+faststart', mp4], 'MP4 (H.264)');

  const vp9 = ['-an', '-vf', VF, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', crfWebm,
    '-row-mt', '1', '-deadline', 'good', '-passlogfile', passlog];
  ffmpeg([...corte, ...vp9, '-pass', '1', '-cpu-used', '4', '-f', 'null', os.platform() === 'win32' ? 'NUL' : '/dev/null'], 'WebM (VP9) 1.ª passagem');
  ffmpeg([...corte, ...vp9, '-pass', '2', '-cpu-used', '2', webm], 'WebM (VP9) 2.ª passagem');

  ffmpeg(['-ss', inicio, '-i', entrada, '-frames:v', '1', '-vf', VF.replace(',fps=25,format=yuv420p', ''),
    '-c:v', 'libwebp', '-quality', '72', poster], 'Poster (1.º frame, WebP)');
} finally {
  for (const f of await readdir(os.tmpdir())) {
    if (f.startsWith(path.basename(passlog))) await rm(path.join(os.tmpdir(), f), { force: true });
  }
}

console.log('\nResultado em site/media/:');
for (const f of [mp4, webm, poster]) {
  const t = (await stat(f)).size;
  const limite = f === poster ? 120 * 1024 : LIMITE;
  const aviso = t > limite ? '  ⚠ acima do recomendado' : '';
  console.log(`  ${path.basename(f).padEnd(18)} ${mb(t)}${aviso}`);
}
const grande = (await stat(mp4)).size > LIMITE || (await stat(webm)).size > LIMITE;
if (grande) {
  console.log('\nDica: reduza a duração (--duracao 10) ou aumente a compressão (--crf-mp4 28 --crf-webm 37).');
}
