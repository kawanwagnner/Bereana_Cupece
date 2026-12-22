/* Animações do site. Sem dependências. */
(function () {
  "use strict";
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Barra de progresso da leitura
  var barra = document.createElement("div");
  barra.className = "plus-progress";
  document.body.appendChild(barra);
  function progresso() {
    var max = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = "scaleX(" + (max > 0 ? Math.min(1, scrollY / max) : 0) + ")";
  }
  addEventListener("scroll", progresso, { passive: true });
  progresso();

  // Títulos entram palavra por palavra (o texto continua inteiro pro leitor de tela)
  $$("[data-palavras]").forEach(function (t) {
    var i = 0;
    Array.prototype.slice.call(t.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (p) {
        if (!p.trim()) { f.appendChild(document.createTextNode(p ? " " : "")); return; }
        var s = document.createElement("span");
        s.className = "palavra";
        s.style.setProperty("--d", i++ * 70 + "ms");
        s.textContent = p;
        f.appendChild(s);
      });
      t.replaceChild(f, n);
    });
  });

  var alvos = $$(".rv, [data-palavras]");
  if (!("IntersectionObserver" in window)) alvos.forEach(function (e) { e.classList.add("on"); });
  else {
    var olho = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); olho.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    alvos.forEach(function (e) { olho.observe(e); });
  }

  // Fitas aceleram junto com a rolagem e voltam ao normal sozinhas
  var fitas = $$(".fita > div").map(function (d) { return d.getAnimations ? d.getAnimations()[0] : null; }).filter(Boolean);
  if (fitas.length && !calmo) {
    var ultimo = scrollY, ritmo = 1, solto = true;
    var acalma = function () {
      ritmo += (1 - ritmo) * 0.06;
      if (ritmo < 1.02) { ritmo = 1; solto = true; }
      fitas.forEach(function (a) { a.playbackRate = ritmo; });
      if (!solto) requestAnimationFrame(acalma);
    };
    addEventListener("scroll", function () {
      ritmo = Math.min(6, Math.max(ritmo, 1 + Math.abs(scrollY - ultimo) / 14));
      ultimo = scrollY;
      if (solto) { solto = false; requestAnimationFrame(acalma); }
    }, { passive: true });
  }

  // Celular do sistema: troca de tela sozinho
  var vistas = $$(".vista"), atual = 0;
  if (vistas.length && !calmo) setInterval(function () {
    vistas[atual].classList.remove("on");
    atual = (atual + 1) % vistas.length;
    vistas[atual].classList.add("on");
  }, 3400);

  // Cartões inclinam com o mouse
  if (!calmo && matchMedia("(hover: hover) and (pointer: fine)").matches) $$(".feature-item, .blog-item").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 7 + "deg");
      c.style.setProperty("--rx", (0.5 - (e.clientY - r.top) / r.height) * 7 + "deg");
    });
    c.addEventListener("pointerleave", function () { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); });
  });

  // Brasas subindo na abertura
  var tela = document.querySelector(".hero-brasas");
  if (!tela || calmo) return;
  var x = tela.getContext("2d"), brasas = [], L, A, visivel = true, rodando = false;
  function medir() { L = tela.width = tela.offsetWidth; A = tela.height = tela.offsetHeight; }
  function nova(y) { return { x: Math.random() * L, y: y, r: 0.8 + Math.random() * 2.2, v: 0.25 + Math.random() * 0.8, f: Math.random() * 6.3 }; }
  medir();
  addEventListener("resize", medir);
  for (var i = 0; i < (innerWidth < 768 ? 26 : 60); i++) brasas.push(nova(Math.random() * A));
  function quadro() {
    if (!visivel) { rodando = false; return; }
    x.clearRect(0, 0, L, A);
    brasas.forEach(function (b, k) {
      b.y -= b.v; b.f += 0.02; b.x += Math.sin(b.f) * 0.35;
      if (b.y < -5) brasas[k] = nova(A + 5);
      x.globalAlpha = Math.max(0, Math.min(1, b.y / A)) * (0.45 + 0.4 * Math.sin(b.f * 2));
      if (x.globalAlpha < 0) x.globalAlpha = 0;
      x.fillStyle = k % 5 ? "#ff6a2b" : "#ffcd12";
      x.beginPath(); x.arc(b.x, b.y, b.r, 0, 6.3); x.fill();
    });
    requestAnimationFrame(quadro);
  }
  function ligar() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel) ligar(); }).observe(tela);
  else ligar();
})();
