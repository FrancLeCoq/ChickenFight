/* Porte d'entrée de la 3D : charge la bibliothèque seulement quand La Street
   s'ouvre, et rend la main au décor 2D si l'appareil ne suit pas. */
(() => {
  'use strict';
  const FILES = ['lib/three.min.js', 'js/3d/core.js', 'js/3d/gfx.js', 'js/3d/models.js', 'js/3d/city.js', 'js/3d/scene.js'];
  let job = null, cv = null, off = false;
  const script = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });
  function webgl() { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; const e = g.getExtension('WEBGL_lose_context'); e && e.loseContext(); return true; } catch { return false; } }
  const api = window.CFStreet3D = {
    supported: () => !off && (api._gl ??= webgl()),
    /** Charge puis prépare la scène ; résout à vrai si la 3D est prête. */
    load() {
      if (!api.supported()) return Promise.resolve(false);
      return job ||= Promise.all(FILES.map(script)).then(() => document.fonts ? Promise.race([document.fonts.load('40px Bangers', 'BAR'), new Promise(r => setTimeout(r, 1200))]).catch(() => 0) : 0).then(() => {
        cv = document.createElement('canvas'); cv.className = 'gl3d'; const host = document.querySelector('.rt-stage'); host.insertBefore(cv, host.firstChild); window.CFScene3D.init(cv); window.CFScene3D.warm(['rat', 'raton', 'chat', 'renard', 'chien', 'singe', 'sanglier', 'gorille', 'ours']); return true;
      }).catch(e => { console.warn('[Street3D] retour au décor 2D :', e); api.disable(); return false; });
    },
    begin() { if (off || !cv || !window.CFScene3D || !window.CFScene3D.ready) return null; cv.parentElement.classList.add('on3d'); window.CFScene3D.reset(); return window.CFScene3D; },
    end() { if (cv && cv.parentElement) cv.parentElement.classList.remove('on3d'); if (window.CFScene3D && window.CFScene3D.ready) window.CFScene3D.reset(); },
    disable() { off = true; job = null; if (cv) { cv.parentElement && cv.parentElement.classList.remove('on3d'); cv.remove(); cv = null; } }
  };
})();
