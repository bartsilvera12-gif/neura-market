/* Portada "sin foto": los <image-slot> de productos cuya foto no está descargada
   muestran assets/sin-foto.jpg en lugar del ícono de imagen rota.

   El <img> real vive dentro del shadow root del componente y su evento `error`
   no sale de ahí, así que le colgamos nuestro propio listener desde afuera y
   repasamos los slots nuevos con un MutationObserver. */
(function () {
  'use strict';
  var SIN = 'assets/sin-foto.jpg';

  function rota(img) {
    return img.complete && img.naturalWidth === 0 && img.currentSrc !== '' ;
  }

  function cuidar(slot) {
    var raiz = slot.shadowRoot;
    if (!raiz) return;
    var img = raiz.querySelector('img');
    if (!img || img.dataset.nmSinFoto) return;
    img.dataset.nmSinFoto = '1';
    var caer = function () {
      if (img.getAttribute('src') !== SIN) img.setAttribute('src', SIN);
    };
    img.addEventListener('error', caer);
    if (rota(img)) caer();
  }

  function repasar() {
    var slots = document.querySelectorAll('image-slot');
    for (var i = 0; i < slots.length; i++) cuidar(slots[i]);
  }

  var pendiente = 0;
  function pedirRepaso() {
    if (pendiente) return;
    pendiente = requestAnimationFrame(function () { pendiente = 0; repasar(); });
  }

  function arrancar() {
    repasar();
    new MutationObserver(pedirRepaso).observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
