# O Barrigas Restaurante — Design do website

Instruções para quem (pessoa ou agente) vai construir o site em código.
Este ficheiro é a fonte de verdade do design. O desenho de referência está no canvas
"O Barrigas — Website" (exportar em Share › Export para ver o HTML de referência).

---

## 0. Regras para agentes (ler primeiro)

1. **Não inventar informação.** Datas, preços, horários, testemunhos, nomes ou características
   do restaurante só entram se estiverem neste ficheiro ou forem dados pelo cliente.
   O que falta fica como marcador visível: `[HORÁRIO]`, `[TEXTO DA HISTÓRIA]`, etc.
2. **Não redesenhar o logótipo** nem alterar as cores da marca. Usar os ficheiros em `site/assets/`.
3. **Não usar fotografias genéricas** (banco de imagens) apresentadas como se fossem do restaurante.
   Sem foto real → espaço reservado com legenda.
4. **Evitar:** gradientes genéricos, glassmorphism, cantos arredondados em cartões e botões,
   estética de dashboard/SaaS, emojis, ícones decorativos desnecessários, ar de restaurante de luxo.
5. **Desempenho primeiro:** o site tem vídeo no hero; tudo o resto deve ser leve
   (sem frameworks de animação, sem bibliotecas de carrossel, imagens otimizadas e lazy).
6. Língua do site: **português de Portugal** (`<html lang="pt-PT">`).

---

## 1. Conceito

**Retro Ribatejano Contemporâneo** — editorial gastronómico, identidade portuguesa,
inspiração gráfica retro, composição contemporânea, ambiente familiar.

- Assinatura: **"Há 30 anos a servir tradição."**
- Conceito de comunicação: **"Todas as barrigas são diferentes."** — diferentes formas de usufruir
  da refeição (Menu do dia, Menu Barrigas, Barriguinha, Barriguinha a dois, à carta).

---

## 2. Cores (tokens)

```css
:root {
  --bege:          #FBF4EC; /* fundo base — é o bege exato do padrão */
  --bege-escuro:   #F2E8D8; /* fundo alternativo (galeria) */
  --coral:         #F4604C; /* padrão, elementos grandes, decorativo */
  --coral-escuro:  #D23C2A; /* fundos coral COM texto (contraste AA com branco) */
  --vermelho:      #B91D22; /* botão principal, rótulos, destaques */
  --bordo:         #7E1416; /* títulos, secção Menu Barrigas, padrão */
  --carvao:        #191919; /* texto, rodapé, fundo do hero */
  --texto-suave:   #3B2A26; /* parágrafos sobre bege */
  --texto-meta:    #6B5642; /* legendas, meta-informação */
  --coral-claro:   #FF9B8A; /* rótulos pequenos sobre bordô */
  --linha:         #E2D2BB; /* divisórias sobre bege */
}
```

Regras de contraste (WCAG AA):
- Texto branco sobre `--coral` (#F4604C) **não passa** em tamanho normal → usar `--coral-escuro` como fundo
  quando há texto, ou reservar o coral para títulos grandes (≥ 24 px) e decoração.
- Rótulos pequenos sobre `--bordo` → `--coral-claro`, não `--coral`.
- Corpo de texto sobre `--bege` → `--carvao` ou `--texto-suave`.

---

## 3. Tipografia

| Uso | Fonte | Notas |
|---|---|---|
| Títulos (h1–h3) | **Alegreya** 800 | serifada, editorial |
| Corpo | **Alegreya** 400 | 19–22 px, line-height 1.5–1.6 |
| Assinatura / destaques | **Alegreya** itálico | |
| Rótulos, navegação, botões | **Alegreya Sans** 700 | MAIÚSCULAS, letter-spacing 0.08–0.14em, 14–15 px |

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400;0,700;0,800;1,400&family=Alegreya+Sans:wght@500;700&display=swap" rel="stylesheet">
```
(Em produção, preferir alojar as fontes localmente em WOFF2.)

**Letra manuscrita:** a fonte da identidade é a **Selima** (comercial). Neste momento o site
**não usa letra manuscrita** — o cliente não gostou dos substitutos gratuitos (Kaushan Script,
Caveat Brush). Se a Selima for disponibilizada com licença webfont (WOFF2), usar apenas em
pontos de identidade (assinatura, "Menu Barrigas"), com `font-display: swap` e Alegreya itálico como fallback.

Escala de títulos: `h2` → `clamp(40px, 4.8vw, 64px)`, line-height 1.05.

---

## 4. Elementos gráficos (`site/assets/`)

| Ficheiro | Uso |
|---|---|
| `logo/logo-branco.svg` | Sobre fundos escuros (navegação sobre o vídeo, rodapé) |
| `logo/logo-cor.svg` | Sobre fundos claros |
| `logo/selo30.svg` | Selo dos 30 anos (secção de assinatura) |
| `padrao/padrao.svg` | Tile do padrão geométrico (repete sem costuras) |
| `ilustracoes/*-creme.svg` | Ilustrações vintage em bege, sobre fundos bege/bordô/escuros |
| `ilustracoes/*-coral.svg` | Mesmas ilustrações em coral, sobre fundos coral/vermelho |

Ilustrações disponíveis: milho, beterraba, pimento, cenoura, cebola, panela.

### Padrão geométrico — regras
- Usar em **faixas grandes** (≈168 px de altura, tile a 84×84 px → duas filas completas)
  ou como **fundo de secção inteira**.
- **Não** usar em faixas finas (perde-se o desenho).
- **Nunca** colar duas zonas de padrão uma à outra.
- Sobre o padrão, o conteúdo vai num **retângulo `--bege` com 90% de opacidade**
  (`rgba(251,244,236,.9)`), sem cantos arredondados.

```css
.padrao { background: url(/assets/padrao/padrao.svg) repeat; background-size: 84px 84px; }
```

### Ilustrações — regras
- Sempre decorativas: `alt=""` + `aria-hidden="true"`, posicionadas em absoluto, a sangrar para fora.
- No máximo 2 por secção. Sobre fundos escuros, opacidade 0.07–0.18.

---

## 5. Layout e componentes

- Contentor: `max-width: 1180px` (navegação 1280px), padding lateral `6%`.
- Espaço vertical entre secções: 112–120 px (desktop).
- Layouts com `flex-wrap` / `grid repeat(auto-fit, minmax(…))` — tudo empilha naturalmente em telemóvel.
- **Botões:** retangulares, sem raio, min-height 44 px, Alegreya Sans 700 maiúsculas.
  - Principal: fundo `--vermelho`, texto branco; hover `--bordo`.
  - Secundário: contorno 1.5 px na cor do texto; hover inverte.
- **Rótulo (eyebrow):** Alegreya Sans 700, 14 px, maiúsculas, `letter-spacing: .14em`, cor `--vermelho`.
- **Links de texto com seta:** sublinhado de 2 px por baixo + seta (SVG de traço).
- **Ícones:** SVG inline de traço (1.6–1.8 px), nunca emoji.
- **Espaços reservados de foto:** fundo `#EADCC6`, contorno tracejado `#B9A68A`, legenda em Alegreya Sans maiúsculas.

---

## 6. Estrutura da página inicial (ordem)

1. **Navegação** (sobre o vídeo): logótipo branco à esquerda · A nossa história · Ementas ▾
   (À carta, Menu do dia, Menu Barrigas, Fim de semana) · Especialidades · Galeria · Contactos ·
   botão **Reservar**. Abaixo de 960 px → botão de menu (hambúrguer) que abre painel bege.
2. **Hero com vídeo** (min-height ~820 px, fundo `--carvao`, véu `rgba(20,10,10,.45)`).
   Centro: **em aberto** — o logótipo grande duplica o da navegação. Proposta preferida:
   título "Todas as barrigas são diferentes." + "Há 30 anos a servir tradição." (itálico)
   + botões Reservar mesa / Ver ementas + atalhos Menu do dia · Menu Barrigas · À carta.
3. **Faixa de padrão** grande (168 px).
4. **Assinatura 30 anos:** selo + "Todas as barrigas são diferentes. A tradição é a mesma." +
   texto curto (Entroncamento → Golegã em 2008 → 30 anos).
5. **As nossas ementas** (fundo `--coral-escuro`): lista editorial numerada 01–04 —
   Menu Barrigas · Barriguinha & Barriguinha a dois · Menu do dia · À carta. Link "Ver todas as ementas".
6. **Especialidades** (bege): 1 foto grande + 2 pequenas — Fritada de camarão com açorda,
   Espetada de lombinhos, Taco de porco no carvão.
7. **Menu Barrigas** (fundo `--bordo`): 1 Buffet de entradas (à descrição) + 2 Um prato à escolha
   (servido à mesa) + 3 Carrinho de sobremesas; lista de pratos; nota Barriguinha / Barriguinha a dois.
8. **A nossa história:** foto (família/sala) + texto `[a escrever pela família]` + cronologia
   Início (Entroncamento) · 2008 (Golegã) · Hoje (30 anos).
9. **Galeria** (`--bege-escuro`): grelha de 6 com 2 verticais.
10. **Avaliações:** 3 espaços para avaliações **reais** (TripAdvisor/Google), com nome e fonte.
11. **Contactos** (bege): morada, horário, telefone, email + mapa (carregado só ao clicar).
12. **Reserva:** secção com o padrão em fundo inteiro + retângulo bege 90% com
    "Guardamos-lhe a mesa", texto e botões Ligar / Pedir por email.
13. **Rodapé** (`--carvao`, sem faixa de padrão): logótipo branco, assinatura, links, contactos, Facebook.

---

## 7. Conteúdo verificado

- Morada: **Largo 5 de Outubro, 55/56, Golegã**
- Telefone: **249 717 631** (`tel:+351249717631`)
- Email: **restaurante@obarrigas.com**
- Facebook: https://www.facebook.com/RestBarrigas
- História: 30 anos; começou no Entroncamento; mudou para a Golegã em 2008.
- Menus: Menu do dia (terça a sexta), Menu Barrigas, Barriguinha, Barriguinha a dois, à carta,
  buffet de entradas, carrinho de sobremesas.
- Pratos (Menu Barrigas): Fritada de camarão com açorda · Caril de camarão · Feijoada de camarão ·
  Espetada de lombinhos · Taco de porco no carvão · Bifinhos à Barrigas.

**Por preencher:** horários e dia de descanso, texto da história, avaliações reais, fotos, vídeo, preços.

---

## 8. Vídeo do hero (desempenho)

```html
<video class="hero-video" autoplay muted loop playsinline preload="none"
       poster="/media/hero-poster.webp" aria-hidden="true">
  <source data-src="/media/hero.webm" type="video/webm">
  <source data-src="/media/hero.mp4"  type="video/mp4">
</video>
```
- 8–15 s em loop, sem som, 1280×720, WebM + MP4 H.264, **2–4 MB**.
- Poster (1.º frame) em WebP ~80 KB — é o que aparece primeiro (LCP).
- Atribuir os `src` só depois do `load` da página.
- **Não carregar o vídeo** se `prefers-reduced-motion: reduce` ou `navigator.connection.saveData` → fica o poster.
- `object-fit: cover` a ocupar o hero; véu escuro por cima para o texto/logótipo branco.

---

## 9. Animações (discretas)

- Hero: frase e botões entram com fade + 12 px para cima, depois de o vídeo arrancar.
- Secções: reveal ao fazer scroll com `IntersectionObserver`, **uma vez só**.
- Ilustrações: parallax lento (translateY ≤ 40 px).
- Faixas de padrão: deslizamento horizontal muito lento (`background-position`).
- Menu Barrigas: passos 1 + 2 + 3 em sequência (stagger ~120 ms).
- Navegação: fica fixa com fundo `--carvao` depois de sair do hero.
- Botões/links: transição de cor 150 ms; seta avança 4 px no hover.
- **Tudo desligado com `@media (prefers-reduced-motion: reduce)`.** Só CSS + JS simples, sem bibliotecas.

---

## 10. Responsivo e acessibilidade

- Mobile-first; ponto de quebra principal 960 px (navegação).
- Alvos de toque ≥ 44 px; telefone e email como links `tel:` / `mailto:`.
- HTML semântico: `header`, `nav`, `main`, `section` com `id`, `footer`; um só `h1`.
- Botões reais (`<button>`) para ações, `<a href>` para navegação; `aria-expanded` no botão de menu.
- Contraste AA em todo o texto (ver secção 2).

---

## 11. Páginas interiores (a seguir)

A nossa história · Ementa à carta · Menu do dia · Menu Barrigas · Grupos e eventos · Galeria ·
Reservas e contactos. O submenu "Ementas" deve passar a apontar para a página de ementas
quando ela existir (hoje aponta para `#ementas`).
