/* Porta da área 3D: só abre com a conta do bmp.dev.br. Para abrir a todos, troque para true. */
(function () {
  var ABERTO = false;
  var raiz = document.documentElement;
  function abrir() { raiz.classList.remove("espera"); }
  if (ABERTO) return abrir();
  if (window.bmpAuth) return void window.bmpAuth.exigir().then(abrir);
  document.addEventListener("DOMContentLoaded", function () {
    document.body.textContent = "Não consegui carregar o login. Confira a internet e recarregue.";
    abrir();
  });
})();
