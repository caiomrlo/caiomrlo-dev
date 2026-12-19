/* ==========================================================================
   CAIO MURILLO DEV — Main Interactions & Reusable Modal Engine
   Powered by GSAP + CustomEase
   ========================================================================== */

(() => {
  'use strict';

  /**
   * REGISTRO REUTILIZÁVEL DE CONTEÚDO DOS MODAIS
   * ------------------------------------------------------------------------
   * Para adicionar um novo botão/material no futuro:
   * 1. No index.html, adicione um botão com data-modal-trigger="id-do-material"
   * 2. Cadastre o mesmo "id-do-material" aqui no objeto MODAL_CONTENTS
   *
   * Tipos de bloco suportados em `blocks`:
   * - { type: 'prompt', tag: 'PROMPT 01', title: '...', content: '...' }
   * - { type: 'callout', title: '...', text: '...' }
   * - { type: 'link', title: '...', meta: '...', url: 'https://...' }
   */
  const MODAL_CONTENTS = {
    'otimizar-pc-ia': {
      title: 'Otimizar PC com IA',
      subtitle:
        'Copie e cole os prompts abaixo no ChatGPT, Antigravity ou Claude. Comece pelo prompt de armazenamento e depois rode o de desempenho.',
      blocks: [
        {
          type: 'prompt',
          title: '1. Análise e limpeza de armazenamento (Windows)',
          content: `Analise o armazenamento deste computador Windows e me ajude a liberar espaço.

1. Comece só com leitura: discos, espaço livre, maiores pastas e arquivos, caches, temporários, versões antigas de programas, Docker/WSL e arquivos de sistema.
2. Verifique a saúde dos discos (SMART, TRIM, chkdsk /scan) e a integridade do Windows (DISM e SFC).
3. Mostre uma tabela com item, espaço recuperável, risco e efeito de apagar. Separe o seguro do que depende do meu uso e inclua truques, como compactar ou mover para outro disco.
4. Peça minha permissão antes de apagar, mover ou alterar qualquer coisa. Nunca toque em arquivos pessoais, bancos de dados ou itens essenciais do Windows.
5. Se precisar de administrador, agrupe os comandos em um único pedido do UAC.
6. Para o que o terminal não resolve, pergunte se quero o passo a passo ou que você use o computador.

No final, compare o espaço antes e depois.`
        },
        {
          type: 'prompt',
          title: '2. Análise e otimização de desempenho (programas e jogos)',
          content: `Analise o desempenho deste computador Windows e me ajude a melhorá-lo em programas e jogos.

1. Comece só com leitura: processador, RAM, placa de vídeo, drivers, inicialização, serviços, processos pesados e erros.
2. Confira o que afeta jogos: plano de energia, taxa de atualização dos monitores, Modo de Jogo, HAGS, drivers desatualizados.
3. Mostre uma tabela por impacto, com ganho esperado, risco e como desfazer. Diga qual peça é o gargalo e não prometa ganhos sem base.
4. Peça minha permissão antes de alterar qualquer coisa. Avise se reduzir a segurança. Evite overclock, "otimizadores" e limpeza de registro.
5. Se precisar de administrador, agrupe os comandos em um único pedido do UAC.

No final, confira cada ajuste e diga se preciso reiniciar.`
        },
        {
          type: 'callout',
          title: 'Dica do vídeo:',
          text:
            'para uma análise mais rápida, informe no prompt qual disco deseja verificar (ex.: "analise apenas o disco C:"). A IA sempre vai listar os riscos e pedir sua permissão antes de alterar qualquer arquivo.'
        }
      ]
    }
  };

  /* DOM References
     ====================================================================== */
  const body = document.body;
  const yearEl = document.getElementById('currentYear');
  const modal = document.getElementById('resourceModal');
  const modalScrollArea = document.getElementById('modalScrollArea');
  const modalTitle = document.getElementById('modalTitle');
  const modalSubtitle = document.getElementById('modalSubtitle');
  const modalContent = document.getElementById('modalContent');
  const triggerButtons = document.querySelectorAll('[data-modal-trigger]');
  const closeButtons = document.querySelectorAll('[data-modal-close]');

  let activeTrigger = null;
  let isModalOpen = false;
  let isAnimatingModal = false;

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* GSAP Setup & Custom Ease
     ====================================================================== */
  const hasGSAP = typeof window.gsap !== 'undefined';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let editorialEase = 'power4.out';
  if (hasGSAP && typeof window.CustomEase !== 'undefined') {
    gsap.registerPlugin(CustomEase);
    editorialEase = CustomEase.create('editorial', '0.16, 1, 0.3, 1');
  }

  /* Initial Page Choreography
     ====================================================================== */
  function initEntranceAnimation() {
    if (!hasGSAP || prefersReducedMotion) return;

    const tl = gsap.timeline({ defaults: { ease: editorialEase } });

    gsap.set('[data-reveal]', { y: 24, opacity: 0 });
    gsap.set('[data-reveal-avatar]', { scale: 0.88, opacity: 0 });

    tl.to('[data-reveal-avatar]', {
      scale: 1,
      opacity: 1,
      duration: 0.8
    }).to(
      '[data-reveal]',
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
        stagger: 0.055
      },
      '-=0.55'
    );

    // Subtle ambient breathing on background photo
    gsap.to('.cm-ambient__img', {
      scale: 1.08,
      duration: 12,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    });
  }

  /* Solid Royal-Blue Organic Wave Corona Behind Avatar (GSAP Ticker + Spline)
     ====================================================================== */
  function initAvatarCurves() {
    const avatar = document.getElementById('profileAvatar');
    const svgEl = avatar ? avatar.querySelector('.cm-avatar__svg') : null;
    const frameEl = avatar ? avatar.querySelector('.cm-avatar__frame') : null;
    const blobPath = document.getElementById('avatarWaveBlob');

    if (!avatar || !svgEl || !blobPath) return;

    const CX = 120;
    const CY = 120;
    const LOBES = 8; // 8 ondas amplas e bem arredondadas (menos pontudas)
    const NUM_POINTS = LOBES * 2;
    const VALLEY_BASE = 80; // levemente fora do raio da foto (~70.2 no viewBox 240)
    const PEAK_BASE = 89;

    // Perfil orgânico suave para cada onda
    const pointSeeds = Array.from({ length: NUM_POINTS }, (_, i) => {
      const isPeak = i % 2 === 0;
      const lobeIndex = Math.floor(i / 2);
      const peakWeights = [1.18, 0.94, 1.08, 0.9, 1.14, 0.96, 1.1, 0.92];
      return {
        isPeak,
        baseR: isPeak ? PEAK_BASE + (peakWeights[lobeIndex % peakWeights.length] - 1) * 14 : VALLEY_BASE,
        amp1: isPeak ? 3.8 + (lobeIndex % 3) * 1.1 : 1.5,
        amp2: isPeak ? 2.2 + ((lobeIndex + 1) % 3) * 0.8 : 0.85,
        speed1: 0.65 + (lobeIndex % 4) * 0.12,
        speed2: 1.08 + ((lobeIndex + 2) % 3) * 0.14,
        phase1: i * 1.42,
        phase2: i * 2.35
      };
    });

    // Estado interativo suavizado com GSAP
    const state = {
      time: 0,
      rotation: 0,
      mouseAngle: 0,
      mouseInfluence: 0,
      clickRipple: 0,
      clickPhase: 0
    };

    // Converte pontos em path SVG fechado ultra-suave (Catmull-Rom -> Cubic Bézier)
    function buildSmoothClosedPath(pts) {
      const len = pts.length;
      const tension = 0.25;
      let d = `M ${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)}`;

      for (let i = 0; i < len; i++) {
        const p0 = pts[(i - 1 + len) % len];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % len];
        const p3 = pts[(i + 2) % len];

        const cp1x = p1.x + (p2.x - p0.x) * tension;
        const cp1y = p1.y + (p2.y - p0.y) * tension;
        const cp2x = p2.x - (p3.x - p1.x) * tension;
        const cp2y = p2.y - (p3.y - p1.y) * tension;

        d += ` C ${cp1x.toFixed(2)},${cp1y.toFixed(2)} ${cp2x.toFixed(2)},${cp2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
      }

      return `${d} Z`;
    }

    function renderBlobFrame() {
      const pts = [];
      const angleStep = (Math.PI * 2) / NUM_POINTS;

      for (let i = 0; i < NUM_POINTS; i++) {
        const seed = pointSeeds[i];
        const angle = i * angleStep + state.rotation;

        // Oscilação suave contínua de cada onda/montanha
        const wave =
          Math.sin(state.time * seed.speed1 + seed.phase1) * seed.amp1 +
          Math.cos(state.time * seed.speed2 + seed.phase2) * seed.amp2;

        // Interação suave com a direção do mouse (ondas voltadas ao ponteiro crescem suavemente)
        let mousePull = 0;
        if (state.mouseInfluence > 0.001) {
          let diff = angle - state.mouseAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const focus = Math.pow(Math.max(0, Math.cos(diff)), 1.8);
          mousePull = focus * state.mouseInfluence * (seed.isPeak ? 9.5 : 4.5);
        }

        // Onda suave ao clicar/tocar
        const ripple =
          state.clickRipple > 0.001
            ? Math.sin(angle * 3 - state.clickPhase) * state.clickRipple * (seed.isPeak ? 6.5 : 3.2)
            : 0;

        const r = Math.max(74, seed.baseR + wave + mousePull + ripple);
        pts.push({
          x: CX + Math.cos(angle) * r,
          y: CY + Math.sin(angle) * r
        });
      }

      blobPath.setAttribute('d', buildSmoothClosedPath(pts));
    }

    // Desenha o estado inicial imediatamente
    renderBlobFrame();

    if (!hasGSAP || prefersReducedMotion) return;

    // Loop 60fps gerenciado pelo GSAP Ticker
    gsap.ticker.add((_, deltaTime) => {
      const dt = Math.min(deltaTime, 50) / 1000;
      state.time += dt;
      state.rotation += dt * 0.085; // rotação orgânica bem lenta e suave
      renderBlobFrame();
    });

    // Parallax e resposta suave ao mouse (em toda a área próxima ao avatar)
    const svgXTo = gsap.quickTo(svgEl, 'x', { duration: 0.7, ease: 'power3.out' });
    const svgYTo = gsap.quickTo(svgEl, 'y', { duration: 0.7, ease: 'power3.out' });

    function updateMouseAngle(clientX, clientY) {
      const rect = avatar.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);

      // Reage suavemente quando o mouse se aproxima até ~210px do centro da foto
      const maxDist = 210;
      if (dist < maxDist) {
        const proximity = 1 - dist / maxDist;
        state.mouseAngle = Math.atan2(dy, dx);
        gsap.to(state, {
          mouseInfluence: Math.min(1, proximity * 1.25),
          duration: 0.55,
          ease: 'power2.out',
          overwrite: 'auto'
        });
        svgXTo((dx / maxDist) * 7);
        svgYTo((dy / maxDist) * 7);
      } else if (state.mouseInfluence > 0.005) {
        gsap.to(state, {
          mouseInfluence: 0,
          duration: 0.85,
          ease: 'power2.out',
          overwrite: 'auto'
        });
        svgXTo(0);
        svgYTo(0);
      }
    }

    if (window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('mousemove', (event) => {
        updateMouseAngle(event.clientX, event.clientY);
      });

      document.addEventListener('mouseleave', () => {
        gsap.to(state, { mouseInfluence: 0, duration: 0.8, ease: 'power2.out' });
        svgXTo(0);
        svgYTo(0);
      });
    }

    // Clique / toque: pulso orgânico suave nas ondas
    function triggerBlobRipple() {
      gsap.killTweensOf(state, 'clickRipple,clickPhase');
      state.clickPhase = 0;
      gsap.fromTo(
        state,
        { clickRipple: 1 },
        { clickRipple: 0, clickPhase: Math.PI * 3.5, duration: 1.25, ease: 'power3.out' }
      );

      if (frameEl) {
        gsap.fromTo(
          frameEl,
          { scale: 0.96 },
          { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' }
        );
      }
    }

    avatar.addEventListener('click', triggerBlobRipple);
    avatar.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        triggerBlobRipple();
      }
    });
  }

  /* Subtle Magnetic Hover (Desktop Fine Pointer)
     ====================================================================== */
  function initMagneticElements() {
    if (!hasGSAP || prefersReducedMotion) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const magnetics = document.querySelectorAll('[data-magnetic]');

    magnetics.forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });

      el.addEventListener('mousemove', (event) => {
        const rect = el.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;
        xTo(relX * 8);
        yTo(relY * 6);
      });

      el.addEventListener('mouseleave', () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  /* Modal Content Renderer (Modular & Reusable)
     ====================================================================== */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderBlock(block) {
    if (block.type === 'prompt') {
      return `
        <article class="cm-prompt-card" data-modal-animate>
          <div class="cm-prompt-card__head">
            <div class="cm-prompt-card__info">
              <h3 class="cm-prompt-card__title">${escapeHtml(block.title)}</h3>
            </div>
            <button
              type="button"
              class="cm-copy-btn"
              data-copy-prompt
              aria-label="Copiar prompt: ${escapeHtml(block.title)}"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="9" y="9" width="11" height="11" rx="2.2" stroke="currentColor" stroke-width="1.75"/>
                <path d="M5 15H4.8C3.8 15 3 14.2 3 13.2V4.8C3 3.8 3.8 3 4.8 3H13.2C14.2 3 15 3.8 15 4.8V5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
              </svg>
              <span>Copiar</span>
            </button>
          </div>
          <div class="cm-prompt-card__body">
            <pre class="cm-prompt-card__code">${escapeHtml(block.content)}</pre>
          </div>
        </article>
      `;
    }

    if (block.type === 'callout') {
      return `
        <div class="cm-callout" data-modal-animate>
          <span class="cm-callout__dot" aria-hidden="true"></span>
          <p class="cm-callout__text">
            ${block.title ? `<strong>${escapeHtml(block.title)}</strong> ` : ''}${escapeHtml(block.text)}
          </p>
        </div>
      `;
    }

    if (block.type === 'link') {
      return `
        <a
          href="${escapeHtml(block.url)}"
          target="_blank"
          rel="noopener noreferrer"
          class="cm-modal-link"
          data-modal-animate
        >
          <span class="cm-action-card__body">
            <span class="cm-action-card__title">${escapeHtml(block.title)}</span>
            ${block.meta ? `<span class="cm-action-card__meta">${escapeHtml(block.meta)}</span>` : ''}
          </span>
          <span class="cm-action-card__arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M7 17L17 7M17 7H8.5M17 7V15.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
        </a>
      `;
    }

    return '';
  }

  function populateModal(contentKey) {
    const data = MODAL_CONTENTS[contentKey];
    if (!data) return false;

    modalTitle.textContent = data.title || '';
    modalSubtitle.textContent = data.subtitle || '';
    modalSubtitle.style.display = data.subtitle ? 'block' : 'none';

    modalContent.innerHTML = (data.blocks || [])
      .map((block) => renderBlock(block))
      .join('');

    bindCopyButtons();
    return true;
  }

  /* Copy-to-Clipboard Action inside Prompt Cards
     ====================================================================== */
  function bindCopyButtons() {
    const copyBtns = modalContent.querySelectorAll('[data-copy-prompt]');

    copyBtns.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const card = btn.closest('.cm-prompt-card');
        const codeEl = card ? card.querySelector('.cm-prompt-card__code') : null;
        const text = codeEl ? codeEl.textContent : '';
        const label = btn.querySelector('span');

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const temp = document.createElement('textarea');
            temp.value = text;
            temp.style.position = 'fixed';
            temp.style.opacity = '0';
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            document.body.removeChild(temp);
          }

          btn.classList.add('is-copied');
          if (label) label.textContent = 'Copiado ✓';

          window.setTimeout(() => {
            btn.classList.remove('is-copied');
            if (label) label.textContent = 'Copiar';
          }, 2000);
        } catch (err) {
          if (label) label.textContent = 'Erro ao copiar';
        }
      });
    });
  }

  /* Full-Screen Modal Open & Close (GSAP Curtain Transition)
     ====================================================================== */
  function openModal(contentKey, triggerEl) {
    if (isModalOpen || isAnimatingModal) return;
    if (!populateModal(contentKey)) return;

    activeTrigger = triggerEl || document.activeElement;
    isModalOpen = true;
    isAnimatingModal = true;

    body.classList.add('is-modal-open');
    modal.classList.add('is-active');
    modal.setAttribute('aria-hidden', 'false');
    if (modalScrollArea) modalScrollArea.scrollTop = 0;

    const animTargets = modal.querySelectorAll('[data-modal-animate]');
    const topbar = modal.querySelector('.cm-modal__topbar');

    if (!hasGSAP || prefersReducedMotion) {
      modal.style.clipPath = 'inset(0% 0% 0% 0%)';
      isAnimatingModal = false;
      const backBtn = modal.querySelector('.cm-modal__back');
      if (backBtn) backBtn.focus();
      return;
    }

    gsap.killTweensOf([modal, topbar, animTargets]);
    gsap.set(topbar, { y: -16, opacity: 0 });
    gsap.set(animTargets, { y: 26, opacity: 0 });

    const tl = gsap.timeline({
      defaults: { ease: editorialEase },
      onComplete: () => {
        isAnimatingModal = false;
        const backBtn = modal.querySelector('.cm-modal__back');
        if (backBtn) backBtn.focus();
      }
    });

    tl.fromTo(
      modal,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.72 }
    )
      .to(
        topbar,
        { y: 0, opacity: 1, duration: 0.55 },
        '-=0.38'
      )
      .to(
        animTargets,
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.07 },
        '-=0.4'
      );
  }

  function closeModal() {
    if (!isModalOpen || isAnimatingModal) return;
    isAnimatingModal = true;

    if (!hasGSAP || prefersReducedMotion) {
      finishCloseModal();
      return;
    }

    const animTargets = modal.querySelectorAll('[data-modal-animate]');
    const topbar = modal.querySelector('.cm-modal__topbar');

    const tl = gsap.timeline({
      onComplete: finishCloseModal
    });

    tl.to([animTargets, topbar], {
      y: 12,
      opacity: 0,
      duration: 0.25,
      ease: 'power2.in'
    }).to(
      modal,
      {
        clipPath: 'inset(100% 0% 0% 0%)',
        duration: 0.55,
        ease: 'power4.inOut'
      },
      '-=0.12'
    );
  }

  function finishCloseModal() {
    modal.classList.remove('is-active');
    modal.setAttribute('aria-hidden', 'true');
    body.classList.remove('is-modal-open');
    isModalOpen = false;
    isAnimatingModal = false;

    if (activeTrigger && typeof activeTrigger.focus === 'function') {
      activeTrigger.focus();
    }
  }

  /* Event Listeners
     ====================================================================== */
  triggerButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-modal-trigger');
      openModal(key, btn);
    });
  });

  closeButtons.forEach((btn) => {
    btn.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isModalOpen) {
      closeModal();
    }
  });

  /* Boot
     ====================================================================== */
  initEntranceAnimation();
  initAvatarCurves();
  initMagneticElements();
})();
