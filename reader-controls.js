(function () {
  const essay = document.querySelector('main.essay');
  const header = document.querySelector('header');
  if (!essay) return;

  const controls = document.createElement('div');
  controls.className = 'reader-controls';
  controls.setAttribute('role', 'region');
  controls.setAttribute('aria-label', 'Reading controls');
  controls.innerHTML =
    '<div class="control-group" aria-label="Text alignment">' +
      '<button type="button" id="align-left" aria-pressed="false">Left</button>' +
      '<button type="button" id="align-justify" class="active" aria-pressed="true">Justify</button>' +
    '</div>' +
    '<span class="control-sep" aria-hidden="true"></span>' +
    '<div class="control-group" aria-label="Page zoom">' +
      '<button type="button" id="zoom-out" title="Zoom out" aria-label="Zoom out">\u2212</button>' +
      '<button type="button" id="zoom-reset" title="Reset zoom to 100%">100%</button>' +
      '<button type="button" id="zoom-in" title="Zoom in" aria-label="Zoom in">+</button>' +
    '</div>';
  document.body.insertBefore(controls, document.body.firstChild);

  const zoomOutBtn = document.getElementById('zoom-out');
  const zoomInBtn = document.getElementById('zoom-in');
  const zoomResetBtn = document.getElementById('zoom-reset');
  const alignLeftBtn = document.getElementById('align-left');
  const alignJustifyBtn = document.getElementById('align-justify');

  const MIN_ZOOM = 60;
  const MAX_ZOOM = 180;
  const STEP = 10;

  let storedZoom = localStorage.getItem('essay-zoom') || localStorage.getItem('op110-zoom');
  let zoomLevel = parseInt(storedZoom, 10);
  if (isNaN(zoomLevel) || zoomLevel < MIN_ZOOM || zoomLevel > MAX_ZOOM) {
    zoomLevel = 100;
  }

  let alignment = localStorage.getItem('essay-align') || localStorage.getItem('op110-align') || 'justify';

  function applyZoom() {
    const scale = (zoomLevel / 100).toString();
    essay.style.zoom = scale;
    if (header) header.style.zoom = scale;
    zoomResetBtn.textContent = zoomLevel + '%';
    localStorage.setItem('essay-zoom', String(zoomLevel));
  }

  function applyAlignment() {
    const isJustify = alignment === 'justify';
    essay.classList.toggle('align-justify', isJustify);
    alignJustifyBtn.classList.toggle('active', isJustify);
    alignJustifyBtn.setAttribute('aria-pressed', String(isJustify));
    alignLeftBtn.classList.toggle('active', !isJustify);
    alignLeftBtn.setAttribute('aria-pressed', String(!isJustify));
    localStorage.setItem('essay-align', alignment);
  }

  zoomOutBtn.addEventListener('click', function () {
    zoomLevel = Math.max(MIN_ZOOM, zoomLevel - STEP);
    applyZoom();
  });

  zoomInBtn.addEventListener('click', function () {
    zoomLevel = Math.min(MAX_ZOOM, zoomLevel + STEP);
    applyZoom();
  });

  zoomResetBtn.addEventListener('click', function () {
    zoomLevel = 100;
    applyZoom();
  });

  alignLeftBtn.addEventListener('click', function () {
    alignment = 'left';
    applyAlignment();
  });

  alignJustifyBtn.addEventListener('click', function () {
    alignment = 'justify';
    applyAlignment();
  });

  applyZoom();
  applyAlignment();
})();
