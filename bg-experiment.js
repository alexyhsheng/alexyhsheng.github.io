(function () {
  const HOME_PRESETS = [
    { label: 'Warm white', color: '#faf8f5' },
    { label: 'Lavender fog', color: '#efecf4' },
    { label: 'Slate', color: '#1f242b' }
  ];

  const ESSAY_PRESETS = [
    { label: 'Warm white', color: '#faf8f5' },
    { label: 'Apricot mist', color: '#f6eee4' },
    { label: 'Slate', color: '#1f242b' }
  ];

  const isEssay = !!document.querySelector('main.essay');
  const PRESETS = isEssay ? ESSAY_PRESETS : HOME_PRESETS;
  const DEFAULT_BG = PRESETS[0].color;
  const STORAGE_KEY = isEssay ? 'essay-bg-experiment' : 'home-bg-experiment';

  const PRESET_MAP = {};
  PRESETS.forEach(function (p) {
    PRESET_MAP[p.color] = p.label;
  });

  function isDarkColor(hex) {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) < 130;
  }

  function injectStyles() {
    if (document.getElementById('bg-experiment-styles')) return;
    const style = document.createElement('style');
    style.id = 'bg-experiment-styles';
    style.textContent = [
      'body { transition: background-color 0.2s ease, color 0.2s ease; }',
      'body.theme-tinted .essay img[src^="110_pics/"][src$=".png"] { mix-blend-mode: multiply; }',
      'body.theme-dark { color: #e4e4e7; }',
      'body.theme-dark a { color: #b794f4; }',
      'body.theme-dark hr { border: 0; border-top: 1px solid #3c3c42; }',
      'body.theme-dark .essay figcaption, body.theme-dark .essay .epigraph-divider { color: #a1a1aa; }',
      'body.theme-dark .quote-translation, body.theme-dark .parallel-poem td[style*="color"], body.theme-dark li span[style*="color"] { color: #a1a1aa !important; }',
      'body.theme-dark .essay img[src^="110_pics/"][src$=".png"], body.theme-dark .essay img[src^="110_pics/"][src$=".svg"] { filter: invert(0.88) contrast(0.95); border-radius: 4px; }',
      'body.theme-dark .reader-controls { background: rgba(32, 32, 36, 0.92); border-color: #44444c; color: #e4e4e7; box-shadow: 0 1px 6px rgba(0, 0, 0, 0.35); }',
      'body.theme-dark .reader-controls .control-sep { background: #44444c; }',
      'body.theme-dark .reader-controls button { color: #d4d4d8; }',
      'body.theme-dark .reader-controls button:hover { background: #3a3a42; color: #fff; }',
      'body.theme-dark .reader-controls button.active { background: #2c2638; border-color: #7c5cbf; color: #d8c4ff; }',
      'body.theme-dark .reader-controls #zoom-reset { color: #c4c4cc; }',
      // Non-essay header layout
      'header.has-theme-toggle { max-width: 1250px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }',
      // Shared minimal circular theme button (no text)
      '.theme-cycle-btn, .reader-controls .theme-cycle-btn, .reader-controls .theme-cycle-btn:hover, body.theme-dark .reader-controls .theme-cycle-btn, body.theme-dark .reader-controls .theme-cycle-btn:hover { appearance: none; width: 18px; height: 18px; padding: 0; border-radius: 50%; background: var(--swatch); border: 1.5px solid rgba(0, 0, 0, 0.28); cursor: pointer; flex-shrink: 0; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.45); transition: transform 0.12s ease, border-color 0.15s ease, box-shadow 0.15s ease; }',
      'header.has-theme-toggle .theme-cycle-btn { width: 20px; height: 20px; }',
      '.theme-cycle-btn:hover, .reader-controls .theme-cycle-btn:hover { transform: scale(1.12); border-color: #410595; }',
      'body.theme-dark .theme-cycle-btn, body.theme-dark .reader-controls .theme-cycle-btn { border-color: rgba(255, 255, 255, 0.45); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.25); }',
      'body.theme-dark .theme-cycle-btn:hover, body.theme-dark .reader-controls .theme-cycle-btn:hover { border-color: #b794f4; }',
      // Thin vertical separator inside the zoom row on essays
      '.reader-controls .control-vsep { width: 1px; height: 14px; background: #ddd; margin: 0 4px 0 3px; flex-shrink: 0; }',
      'body.theme-dark .reader-controls .control-vsep { background: #44444c; }',
      '@media print { .theme-cycle-btn, .control-vsep { display: none; } }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function applyBackground(hex) {
    const candidate = (hex || '').toLowerCase();
    const normalized = PRESET_MAP[candidate] ? candidate : DEFAULT_BG;
    const dark = isDarkColor(normalized);
    document.body.style.backgroundColor = normalized;
    document.body.classList.toggle('theme-dark', dark);
    document.body.classList.toggle('theme-tinted', !dark && normalized !== '#f9f9f9');
    localStorage.setItem(STORAGE_KEY, normalized);
    return normalized;
  }

  injectStyles();
  const initialStored = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('site-bg-experiment') || DEFAULT_BG;
  let currentBg = applyBackground(initialStored);

  function createCycleButton() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-cycle-btn';

    function syncButton() {
      const idx = PRESETS.findIndex(function (p) { return p.color === currentBg; });
      const current = PRESETS[idx >= 0 ? idx : 0];
      const next = PRESETS[(idx + 1) % PRESETS.length];
      btn.style.setProperty('--swatch', current.color);
      btn.title = current.label + ' (click for ' + next.label + ')';
      btn.setAttribute('aria-label', 'Background: ' + current.label + '. Click to switch to ' + next.label);
    }

    btn.addEventListener('click', function () {
      const idx = PRESETS.findIndex(function (p) { return p.color === currentBg; });
      const next = PRESETS[(idx + 1) % PRESETS.length];
      currentBg = applyBackground(next.color);
      syncButton();
    });

    syncButton();
    return btn;
  }

  function mount() {
    if (isEssay) {
      const zoomGroup = document.querySelector('.reader-controls [aria-label="Page zoom"]');
      if (!zoomGroup) return;
      const vsep = document.createElement('span');
      vsep.className = 'control-vsep';
      vsep.setAttribute('aria-hidden', 'true');
      zoomGroup.appendChild(vsep);
      zoomGroup.appendChild(createCycleButton());
    } else {
      const header = document.querySelector('header');
      if (!header) return;
      header.classList.add('has-theme-toggle');
      header.appendChild(createCycleButton());
    }
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
