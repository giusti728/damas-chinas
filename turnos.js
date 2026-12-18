/* Damas chinas - aviso de turnos v1. Complemento para la version 4. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const turnLabel = get('turnName');
  const statusLabel = get('status');
  const roomLabel = get('roomStatus');
  const modeSelect = get('mode');
  const board = get('board');
  if (!turnLabel || !statusLabel || !modeSelect || !board) return;

  const colors = {
    Verde: '#42e76a', Amarillo: '#ffe65a', Naranja: '#ffa653',
    Rojo: '#ff5368', Violeta: '#d383ff', Azul: '#7c9bff'
  };
  const css = document.createElement('style');
  css.textContent = `
    #dc-turn-bar { display:flex; align-items:center; justify-content:center; gap:9px;
      padding:10px 14px; margin:0 0 10px; background:#123451;
      border:1px solid #4b718d; border-radius:12px; color:#e9f8ff;
      font:700 15px/1.4 system-ui,sans-serif; min-height:45px; }
    #dc-turn-bar .dc-dot { width:16px; height:16px; flex:none;
      border-radius:50%; background:var(--dc-accent,#73ddc6); }
    #dc-turn-bar.dc-mine { border-color:#9cffe6; background:#11515a;
      box-shadow:0 0 0 2px #79ffe522, 0 0 20px #55eccc33; }
    #dc-turn-bar.dc-mine .dc-dot { animation:dc-beat .8s ease-in-out infinite alternate;
      box-shadow:0 0 14px var(--dc-accent,#73ddc6); }
    #dc-turn-toast { position:absolute; z-index:4; left:50%; top:50%;
      transform:translate(-50%,-50%); pointer-events:none;
      text-align:center; width:min(84%,350px); padding:20px 18px;
      border-radius:22px; border:2px solid var(--dc-accent,#73ddc6);
      background:#0b2035ef; box-shadow:0 16px 42px #000b,0 0 32px #9cffda55;
      color:#fff; font:800 clamp(20px,4vw,29px)/1.2 system-ui,sans-serif;
      opacity:0; visibility:hidden; transition:opacity .24s ease,visibility .24s; }
    #dc-turn-toast.dc-visible { opacity:1; visibility:visible; }
    #dc-turn-toast small { display:block; margin-top:9px; font-size:14px;
      font-weight:600; color:#c3eee6; }
    @keyframes dc-beat { from {transform:scale(.78);opacity:.6}
      to {transform:scale(1.18);opacity:1} }
    @media(prefers-reduced-motion:reduce) {
      #dc-turn-bar.dc-mine .dc-dot { animation:none; }
      #dc-turn-toast { transition:none; }
    }
  `;
  document.head.appendChild(css);

  const boardCard = board.closest('.boardCard') || board.parentElement;
  if (getComputedStyle(boardCard).position === 'static') boardCard.style.position = 'relative';
  const bar = document.createElement('div');
  bar.id = 'dc-turn-bar'; bar.setAttribute('role', 'status');
  const dot = document.createElement('span'); dot.className = 'dc-dot';
  const text = document.createElement('span');
  bar.append(dot,text);
  boardCard.insertBefore(bar, board);
  // El aviso no bloquea la interaccion con el tablero.
  const toast = document.createElement('div'); toast.id = 'dc-turn-toast';
  toast.setAttribute('aria-live','polite');
  boardCard.appendChild(toast);

  let lastKey = null;
  let hideTimer = null;
  let debounceTimer = null;
  const colorOf = value => Object.keys(colors).find(name =>
    value.toLocaleLowerCase('es').includes(name.toLocaleLowerCase('es')));

  function refresh() {
    const label = turnLabel.textContent.trim();
    const stat = statusLabel.textContent.trim().toLocaleLowerCase('es');
    const rawColor = colorOf(label);
    const inactive = !rawColor || /^gan[oó]\b/i.test(label) ||
      /sin movimientos/i.test(label) || /esperando a los participantes|crea una sala|únete con un código/.test(stat);
    if (inactive) {
      bar.hidden = true;
      toast.classList.remove('dc-visible');
      lastKey = null;
      return;
    }
    bar.hidden = false;
    const online = modeSelect.value === 'online';
    const own = online ? colorOf((roomLabel?.textContent || '').split('Tu color:')[1] || '') : null;
    const mine = online && own === rawColor;
    const ai = /\bIA\b/i.test(label);
    const accent = colors[rawColor];
    bar.style.setProperty('--dc-accent', accent);
    toast.style.setProperty('--dc-accent', accent);
    bar.classList.toggle('dc-mine', mine);
    text.textContent = mine ? `🟢 ¡ES TU TURNO! Juegas con ${rawColor}` :
      `Turno: ${rawColor}${ai ? ' 🤖 IA' : ''}`;
    const key = `${modeSelect.value}:${rawColor}:${ai}`;
    if (key === lastKey) return;
    lastKey = key;
    clearTimeout(hideTimer);
    toast.replaceChildren();
    const title = document.createElement('div');
    title.textContent = mine ? '🎯 ¡ES TU TURNO!' : `Turno de ${rawColor}`;
    const desc = document.createElement('small');
    desc.textContent = mine ? '¡A mover tus canicas!' : ai ? 'La IA está jugando…' : 'Prepara tu jugada';
    toast.append(title,desc);
    toast.classList.add('dc-visible');
    hideTimer = setTimeout(() => toast.classList.remove('dc-visible'), 2300);
  }

  const observer = new MutationObserver(() => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(refresh, 35);
  });
  observer.observe(turnLabel,{childList:true,characterData:true,subtree:true});
  observer.observe(statusLabel,{childList:true,characterData:true,subtree:true});
  if (roomLabel) observer.observe(roomLabel,{childList:true,characterData:true,subtree:true});
  modeSelect.addEventListener('change',() => {lastKey=null;refresh()});
  refresh();
})();
