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
      eyebrow: 'MATERIAL • 01',
      title: 'Otimizar PC com IA',
      subtitle:
        'Copie e cole os prompts abaixo na sua IA favorita (ChatGPT, Claude ou Gemini) para diagnosticar gargalos e melhorar a performance do seu computador com segurança.',
      blocks: [
        {
          type: 'prompt',
          tag: 'PROMPT 01',
          title: 'Diagnóstico completo de performance (Windows)',
          content:
            'Atue como um engenheiro especialista em otimização de Windows. Meu PC tem a seguinte configuração: [CPU, RAM, GPU, SSD/HD e versão do Windows]. Meu objetivo principal é [jogos / programação / edição / uso geral]. Liste um passo a passo seguro e reversível para reduzir uso de RAM/CPU em segundo plano, otimizar inicialização e configurar energia sem quebrar recursos essenciais do sistema.'
        },
        {
          type: 'prompt',
          tag: 'PROMPT 02',
          title: 'Script PowerShell seguro de limpeza',
          content:
            'Gere um script PowerShell comentado e 100% seguro para limpar arquivos temporários, cache do Windows Update e logs antigos, exibindo antes e depois quanto espaço foi liberado. Não remova arquivos pessoais e inclua uma confirmação antes de executar cada etapa.'
        },
        {
          type: 'callout',
          title: 'Espaço reservado para novos conteúdos:',
          text:
            'este bloco é um exemplo pronto. Você pode adicionar novos prompts, links de ferramentas ou guias completos editando o objeto MODAL_CONTENTS em assets/js/main.js.'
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
  const modalEyebrow = document.getElementById('modalEyebrow');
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
    })
      .to(
        '[data-reveal]',
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.055
        },
        '-=0.55'
      );

    // Subtle continuous rotation on the royal-blue avatar ring
    gsap.to('.cm-avatar__ring', {
      rotation: 360,
      duration: 22,
      repeat: -1,
      ease: 'none'
    });

    // Gentle ambient glow drift
    gsap.to('.cm-ambient__glow--primary', {
      y: 18,
      scale: 1.06,
      duration: 7,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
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

  function renderBlock(block, index) {
    if (block.type === 'prompt') {
      return `
        <article class="cm-prompt-card" data-modal-animate>
          <div class="cm-prompt-card__head">
            <div class="cm-prompt-card__info">
              <span class="cm-prompt-card__tag">${escapeHtml(block.tag || `PROMPT 0${index + 1}`)}</span>
              <h3 class="cm-prompt-card__title">${escapeHtml(block.title)}</h3>
            </div>
            <button
              type="button"
              class="cm-copy-btn"
              data-copy-text="${escapeHtml(block.content)}"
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

    modalEyebrow.textContent = data.eyebrow || 'MATERIAL';
    modalTitle.textContent = data.title || '';
    modalSubtitle.textContent = data.subtitle || '';
    modalSubtitle.style.display = data.subtitle ? 'block' : 'none';

    modalContent.innerHTML = (data.blocks || [])
      .map((block, index) => renderBlock(block, index))
      .join('');

    bindCopyButtons();
    return true;
  }

  /* Copy-to-Clipboard Action inside Prompt Cards
     ====================================================================== */
  function bindCopyButtons() {
    const copyBtns = modalContent.querySelectorAll('[data-copy-text]');

    copyBtns.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.getAttribute('data-copy-text') || '';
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
  initMagneticElements();
})();
