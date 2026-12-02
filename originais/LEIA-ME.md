# Originais — fotos e vídeo tal como saem da câmara

Esta pasta **não vai para o git** (é pesada). Faça cópia de segurança à parte (Drive, disco externo).
Depois de colocar ficheiros aqui, corra `npm run fotos` e/ou `npm run video` — as versões
otimizadas aparecem em `site/img/` e `site/media/`.

## Fotos (`fotos/`)

Coloque cada foto na pasta da secção onde vai aparecer:

| Pasta | O quê | No site |
|---|---|---|
| `especialidades/` | Pratos: fritada de camarão, espetada de lombinhos, taco de porco… | 1 foto grande + 2 pequenas |
| `historia/` | Família, sala, fachada, fotos antigas (Entroncamento) | Secção "A nossa história" |
| `galeria/` | Sala, ambiente, pratos, equipa, buffet, carrinho de sobremesas | Grelha de 6 (2 verticais) |
| `geral/` | Fachada, foto para partilhas no Facebook/WhatsApp | Gera também `-og.jpg` 1200×630 |

- **Formato:** JPG, PNG, WebP ou TIFF. Fotos HEIC do iPhone: exporte como JPEG
  (Definições › Câmara › Formatos › "Mais compatível").
- **Tamanho mínimo:** 2000 px no lado maior (fotos de telemóvel atuais servem).
- **Nome do ficheiro:** descritivo, ex. `fritada-camarao-acorda.jpg` — é usado no site.
  Acentos e espaços são convertidos automaticamente.
- Horizontais (3:2 ou 4:3) para pratos e sala; para a galeria, junte **pelo menos 2 verticais**.
- Só fotos **reais** do restaurante (nada de banco de imagens).

## Vídeo (`video/`)

- Entregue o original com a melhor qualidade (MP4/MOV, 1080p ou 4K), com qualquer duração.
- O script corta um trecho (por omissão os primeiros 12 s): `npm run video -- --inicio 5 --duracao 12`
- Resultado: 1280×720, sem som, `hero.mp4` (H.264) + `hero.webm` (VP9), 2–4 MB cada, e `hero-poster.webp`.
- **Para um bom loop:** câmara estável, movimento lento (grelha, pratos a sair, sala),
  sem texto nem logótipos no vídeo, início e fim parecidos. O 1.º frame vira o poster — que seja bonito.
