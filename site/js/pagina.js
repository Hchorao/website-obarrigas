// O Barrigas — comportamento mínimo da página temporária (sem dependências)

const reduzMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

document.addEventListener('DOMContentLoaded', () => {
  // Ano no rodapé
  const ano = document.querySelector('[data-ano]');
  if (ano) ano.textContent = new Date().getFullYear();

  // Revelar secções ao fazer scroll (uma vez só)
  const alvos = document.querySelectorAll('.revelar');
  if (!('IntersectionObserver' in window) || reduzMovimento.matches) {
    alvos.forEach((el) => el.classList.add('visivel'));
  } else {
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) { e.target.classList.add('visivel'); obs.unobserve(e.target); }
      }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    alvos.forEach((el) => obs.observe(el));
  }
});

// Vídeo do hero: só depois de a página carregar, e nunca com movimento reduzido ou poupança de dados.
// Sem vídeo, fica a fotografia da sala.
window.addEventListener('load', () => {
  const video = document.querySelector('.hero-video');
  const botao = document.querySelector('.hero-pausa');
  if (!video) return;
  const poupaDados = navigator.connection && navigator.connection.saveData;
  if (reduzMovimento.matches || poupaDados) return;

  video.querySelectorAll('source[data-src]').forEach((s) => { s.src = s.dataset.src; });
  video.load();
  video.addEventListener('playing', () => {
    video.classList.add('a-tocar');
    if (botao) botao.hidden = false;
  }, { once: true });
  const p = video.play();
  if (p && p.catch) p.catch(() => {});

  if (botao) {
    botao.addEventListener('click', () => {
      const pausar = !video.paused;
      if (pausar) video.pause(); else video.play();
      botao.setAttribute('aria-pressed', String(pausar));
      botao.setAttribute('aria-label', pausar ? 'Retomar o vídeo de fundo' : 'Pausar o vídeo de fundo');
    });
  }

  // Se o utilizador ativar o movimento reduzido com a página aberta
  reduzMovimento.addEventListener?.('change', (e) => { if (e.matches) video.pause(); });
});
