/* Login compartilhado do bmp.dev.br: toda página que precisa de conta carrega este arquivo. */
(function () {
  if (!window.supabase || !window.supabase.createClient) return;
  var sb = window.supabase.createClient(
    "https://woafnemdudmfkhagshte.supabase.co",
    "sb_publishable_jd34X9S6KStFzP7fZlPbPg_GrALQF3u"
  );
  async function exigir() {
    var r = await sb.auth.getSession();
    var ses = r && r.data && r.data.session;
    if (!ses) {
      location.href = "/login?volta=" + encodeURIComponent(location.pathname + location.hash);
      return new Promise(function () {});
    }
    try { localStorage.setItem("bmp-ultima", location.pathname); } catch (e) {}
    return ses;
  }
  async function sair() {
    await sb.auth.signOut();
    location.href = "/login";
  }
  window.bmpAuth = { sb: sb, exigir: exigir, sair: sair };
})();
