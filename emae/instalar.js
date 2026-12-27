// A capa e a Conta são montadas separadamente. A oferta de instalação pertence à janela.
(() => {
  'use strict';
  if (!window.isSecureContext || window.top !== window) return;

  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker?.register('./sw.js', {updateViaCache:'none'});
    } catch {
      // O jogo e a instalação pelo navegador continuam disponíveis sem a tela de reconexão.
    }
  }, {once:true});

  if (!window.customElements || !window.HTMLDialogElement) return;
  const standalone = matchMedia('(display-mode: standalone), (display-mode: window-controls-overlay)');
  const changes = new EventTarget();
  const update = () => changes.dispatchEvent(new Event('change'));
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(navigator.userAgent);
  let offer = null, pending = false, installed = false;

  window.addEventListener('beforeinstallprompt', event => {
    if (typeof event.prompt !== 'function') return;
    event.preventDefault();
    offer = event;
    update();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    offer = null;
    update();
  });
  standalone.addEventListener?.('change', update);

  class InstallApp extends HTMLElement {
    static get observedAttributes() { return ['lang']; }
    constructor() {
      super();
      this.attachShadow({mode:'open'});
      this.sync = this.sync.bind(this);
    }
    connectedCallback() {
      this.render();
      changes.addEventListener('change', this.sync);
    }
    disconnectedCallback() {
      changes.removeEventListener('change', this.sync);
    }
    attributeChangedCallback() {
      if (this.isConnected) this.render();
    }
    sync() {
      this.hidden = installed || standalone.matches || navigator.standalone === true;
      if (this.hidden && this.dialog.open) this.dialog.close();
      this.confirm.hidden = !offer || pending;
    }
    async install() {
      if (pending || this.hidden) return;
      if (!offer) {
        this.dialog.showModal();
        return;
      }
      // O navegador só aceita uma chamada por oferta, durante o toque do jogador.
      const current = offer;
      offer = null;
      pending = true;
      if (this.dialog.open) this.dialog.close();
      try {
        const result = await current.prompt();
        const choice = result || await current.userChoice;
        if (choice?.outcome === 'accepted') installed = true;
      } catch {
        if (this.isConnected && !this.hidden) this.dialog.showModal();
      } finally {
        pending = false;
        update();
      }
    }
    render() {
      const t = (pt,en) => this.lang === 'en' ? en : pt;
      const label = t('Instalar app','Install app');
      const apple = t(
        '<li>Abra esta página no Safari e toque em <b>Compartilhar</b>.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Se aparecer, ative <b>Abrir como App da Web</b>. Toque em <b>Adicionar</b>.</li>',
        '<li>Open this page in Safari and tap <b>Share</b>.</li><li>Choose <b>Add to Home Screen</b>.</li><li>If available, turn on <b>Open as Web App</b>. Tap <b>Add</b>.</li>');
      const chrome = t(
        '<li>Abra esta página no Chrome e toque no menu <b>⋮</b>.</li><li>Escolha <b>Instalar e criar atalho</b> ou <b>Adicionar à tela inicial</b>.</li><li>Toque em <b>Instalar</b> e confirme.</li>',
        '<li>Open this page in Chrome and tap the <b>⋮</b> menu.</li><li>Choose <b>Install and create shortcut</b> or <b>Add to Home screen</b>.</li><li>Tap <b>Install</b> and confirm.</li>');
      this.shadowRoot.innerHTML = `
        <style>
          :host([hidden]), [hidden] {display:none}
          :host {display:inline-flex;max-width:100%}
          button {display:inline-flex;align-items:center;justify-content:center;gap:.45rem;
            font:700 .95rem/1.2 EmaeSans,Arial,sans-serif;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;
            padding:.7rem 1rem;min-height:46px;border-radius:2rem;
            border:1px solid var(--ea-line,#ced6c9);color:var(--ea-ink,#153f34);background:var(--ea-panel,#fffef9)}
          :host([capa]) .install {background:#102f2666;color:#fffbef;border-color:#fffbefa8;min-height:50px}
          @media(max-width:680px){:host([capa]) .install {min-height:48px;padding-inline:.9rem;font-size:.92rem}}
          @media(max-width:370px){:host([capa]) .install {padding-inline:.65rem;gap:.28rem;font-size:.88rem}}
          @media(max-width:340px){:host([capa]) .install {padding-inline:.4rem}}
          button:hover,button:active {box-shadow:inset 0 0 0 1px currentColor}
          button:focus-visible {outline:3px solid var(--ea-focus,#d79437);outline-offset:3px}
          dialog {box-sizing:border-box;width:min(25rem,calc(100% - 2rem));max-height:90vh;max-height:90dvh;
            padding:1.5rem;border:0;border-radius:22px;overscroll-behavior:contain;
            font:400 1rem/1.5 EmaeSans,Arial,sans-serif;text-align:left;overflow-wrap:anywhere;
            background:var(--ea-paper,var(--paper,#f7f5ed));color:var(--ea-ink,var(--ink,#153f34))}
          @media(max-width:420px), (max-height:460px) {
            dialog {width:calc(100% - 24px);max-width:calc(100% - 24px);padding:16px;overflow:auto}
            .close {top:12px;right:12px}
            h2 {font-size:1.25rem}
            ol {padding-left:1.15em}
            button {max-width:100%;overflow-wrap:anywhere}
          }
          dialog::backdrop {background:#061c17af}
          .close {position:absolute;top:1rem;right:1rem;width:46px;padding:0;background:none;color:inherit;font-size:1.55rem}
          h2 {font:700 1.75rem/1.15 EmaeSerif,Georgia,serif;letter-spacing:-.04em;margin:.7rem 0 0}
          h3 {font-size:1rem;margin:1rem 0 .25rem}
          ol {margin:.6rem 0 1rem;padding-left:1.4rem}
          li {margin:.45rem 0;padding-left:.2rem}
          p {margin:.8rem 0 0;font-size:.92rem;color:var(--ea-soft,var(--soft,#475f54))}
          .confirm {width:100%;margin-top:1rem;color:#153f34;background:#ffce77;border:0}
        </style>
        <button class="install" type="button" aria-haspopup="dialog">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
          </svg>${label}
        </button>
        <dialog aria-labelledby="install-title">
          <button class="close" type="button" aria-label="${t('Fechar','Close')}" autofocus>×</button>
          <img src="emae/folha.svg?v=semente1" width="52" height="52" alt="">
          <h2 id="install-title">${t("Instalar o Ema'ẽ","Install Ema'ẽ")}</h2>
          ${ios || android ? '<ol>'+(ios?apple:chrome)+'</ol>' :
            '<p>'+t('Se o navegador oferecer a opção de instalar na barra de endereço, selecione-a. Para instalar no celular, siga os passos abaixo.','If your browser offers installation in the address bar, select it. To install on your phone, follow these steps.')+'</p><h3>Android</h3><ol>'+chrome+'</ol><h3>iPhone / iPad</h3><ol>'+apple+'</ol>'}
          <p>${t('Você precisa de internet e de acesso ao alfa para jogar.','Playing requires internet and alpha access.')}</p>
          <button type="button" class="confirm" hidden>${t('Instalar agora','Install now')}</button>
        </dialog>`;
      this.dialog = this.shadowRoot.querySelector('dialog');
      this.confirm = this.shadowRoot.querySelector('.confirm');
      this.shadowRoot.querySelector('.install').onclick = () => this.install();
      this.confirm.onclick = () => this.install();
      this.shadowRoot.querySelector('.close').onclick = () => this.dialog.close();
      this.sync();
    }
  }
  customElements.define('emae-instalar', InstallApp);
})();
