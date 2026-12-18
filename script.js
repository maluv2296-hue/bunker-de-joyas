/* ============================================================
   BUNKER DE JOYAS — script.js
   Contenido: efecto typewriter + movimiento del carrusel
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------
     1. TYPEWRITER — "UN ESPACIO PARA CREAR"
     Escribe letra por letra al cargar. Al terminar, el cursor
     (definido en styles.css como .cursor) queda parpadeando
     infinito porque es un elemento aparte, siempre al final.
  ------------------------------------------------------------ */
  (function typewriter(){
    const el = document.getElementById('typewriterText');
    if(!el) return;

    const text = 'UN ESPACIO PARA CREAR';
    const speed = 55; // ms por letra

    if(reduceMotion){
      el.textContent = text;
      return;
    }

    let i = 0;
    el.textContent = '';

    function typeNext(){
      if(i < text.length){
        el.textContent += text.charAt(i);
        i++;
        setTimeout(typeNext, speed);
      }
    }
    typeNext();
  })();


  /* ------------------------------------------------------------
     2. CARRUSEL — movimiento continuo controlado por JS
     - Se mueve solo, en loop infinito (el track tiene el set
       de imágenes duplicado x2 en el HTML para el loop parejo).
     - Se detiene por completo al pasar el cursor o tocar (mobile).
     - El cambio de color de la imagen puntual bajo el cursor
       sigue resuelto por CSS (:hover en .carousel-item img).
  ------------------------------------------------------------ */
  (function carousel(){
    const track = document.querySelector('.carousel-track');
    if(!track) return;

    // Apagamos la animación CSS: a partir de acá el movimiento
    // lo maneja este script vía requestAnimationFrame.
    track.style.animation = 'none';

    if(reduceMotion){
      track.style.transform = 'translateX(0)';
      return;
    }

    const SPEED = 40; // píxeles por segundo
    let offset = 0;
    let paused = false;
    let lastTimestamp = null;
    let halfWidth = track.scrollWidth / 2; // el set está duplicado x2

    function recalcHalfWidth(){
      halfWidth = track.scrollWidth / 2;
    }
    window.addEventListener('resize', recalcHalfWidth);

    function step(timestamp){
      if(lastTimestamp === null) lastTimestamp = timestamp;
      const delta = (timestamp - lastTimestamp) / 1000; // segundos
      lastTimestamp = timestamp;

      if(!paused){
        offset += SPEED * delta;
        if(offset >= halfWidth){
          offset -= halfWidth; // loop perfecto e invisible
        }
        track.style.transform = `translateX(${-offset}px)`;
      }

      requestAnimationFrame(step);
    }

    function pause(){ paused = true; }
    function resume(){ paused = false; }

    // Desktop
    track.addEventListener('mouseenter', pause);
    track.addEventListener('mouseleave', resume);

    // Mobile / touch (no hay hover real)
    track.addEventListener('touchstart', pause, { passive: true });
    track.addEventListener('touchend', resume, { passive: true });

    requestAnimationFrame(step);
  })();

});
// ====== MODAL DE PIEZA ======
(function () {
  const modal = document.getElementById('pieza-modal');
  if (!modal) return;

  const overlay = modal.querySelector('.pieza-modal-overlay');
  const closeBtn = modal.querySelector('.pieza-modal-close');
  const modalImg = document.getElementById('modal-img');
  const modalNum = document.getElementById('modal-num');
  const modalName = document.getElementById('modal-name');
  const modalMaterial = document.getElementById('modal-material');
  const modalPrecio = document.getElementById('modal-precio');
  const modalDesc = document.getElementById('modal-desc');
    const modalWhatsapp = document.getElementById('modal-whatsapp');

  const prevBtn = modal.querySelector('.pieza-modal-nav.prev');
  const nextBtn = modal.querySelector('.pieza-modal-nav.next');

  let fotos = [];
  let indice = 0;

  function actualizarFoto() {
   

    modalImg.src = fotos[indice] || '';
    const mostrarFlechas = fotos.length > 1;
    prevBtn.classList.toggle('visible', mostrarFlechas);
    nextBtn.classList.toggle('visible', mostrarFlechas);
  }

  function abrirModal(pieza) {
    const img = pieza.querySelector('img');
    const num = pieza.querySelector('.num')?.textContent.trim() || '';
    const name = pieza.querySelector('.name')?.textContent.trim() || '';
    const material = pieza.querySelector('.material')?.textContent.trim() || '';
    const precio = pieza.dataset.precio || '';
    const desc = pieza.dataset.desc || '';

    fotos = pieza.dataset.fotos
      ? pieza.dataset.fotos.split(',').map((f) => f.trim()).filter(Boolean)
      : (img ? [img.getAttribute('src')] : []);
    indice = 0;

    modalNum.textContent = num;
    modalName.textContent = name;
    modalMaterial.textContent = material;
    modalPrecio.textContent = precio;
    modalPrecio.style.display = precio ? 'block' : 'none';
    modalDesc.textContent = desc;
    modalDesc.style.display = desc ? 'block' : 'none';
    modalImg.alt = name;

    actualizarFoto();
        if (modalWhatsapp) {
      const texto = `Hola! Quiero consultar/encargar la pieza ${num} - ${name}${precio ? ` (${precio})` : ''}.`;
      modalWhatsapp.href = `https://wa.me/5491163547874?text=${encodeURIComponent(texto)}`;
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function cerrarModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.pieza').forEach((pieza) => {
    pieza.addEventListener('click', () => abrirModal(pieza));
  });

  prevBtn.addEventListener('click', () => {
    indice = (indice - 1 + fotos.length) % fotos.length;
    actualizarFoto();
  });

  nextBtn.addEventListener('click', () => {
    indice = (indice + 1) % fotos.length;
    actualizarFoto();
  });

  closeBtn.addEventListener('click', cerrarModal);
  overlay.addEventListener('click', cerrarModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      cerrarModal();
    }
  });
})();

