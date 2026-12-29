"use strict";
/* =========================================================
   ACCOUNT · admin girişi (yalnızca veritabanı bağlıyken, adres: #/admin)
   Ziyaretçi hesapları GTA World UCP bağlanınca gelecek; şimdilik kayıt yok.
   ========================================================= */
const Account = (() => {
  /* veritabanı yoksa hesap şartı da yok */
  const can = () => !REMOTE || !!REMOTE.member();

  function gate() {
    return `<div class="signin-gate"><p>Yorum yazma henüz kapalı. GTA World girişi yakında.</p></div>`;
  }

  async function reload() {
    try { await DB.init(); Router.refresh(); } catch (e) { location.reload(); }
  }

  /* Supabase girişi e-posta ister; kullanıcı adının arkasına bu eklenir. Bu adrese posta gitmez. */
  const LOGIN_DOMAIN = "@stamped.local";

  const MESSAGES = {
    invalid_credentials: "Kullanıcı adı ya da şifre yanlış.",
    not_admin: "Bu hesabın panele giriş yetkisi yok.",
    over_request_rate_limit: "Çok fazla deneme. Bir dakika sonra tekrar dene."
  };

  function open() {
    openModal({
      title: "Giriş yap",
      body: `<form class="auth-form" novalidate>
        <div class="field"><label for="auUser">Kullanıcı adı</label><input class="inp" id="auUser" autocomplete="username" autocapitalize="none" spellcheck="false"></div>
        <div class="field"><label for="auPass">Şifre</label><input class="inp" id="auPass" type="password" autocomplete="current-password"></div>
        <p class="auth-err" role="alert"></p>
        <button class="btn accent" type="submit">Giriş yap</button>
      </form>`,
      onMount: (p, close) => {
        const form = p.querySelector("form"), err = p.querySelector(".auth-err"), send = form.querySelector("[type=submit]");
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const user = $("#auUser", p).value.trim().toLowerCase(), pass = $("#auPass", p).value;
          err.textContent = !/^[a-z0-9._-]+$/.test(user) ? "Kullanıcı adını yaz." : !pass ? "Şifreni yaz." : "";
          if (err.textContent) return;
          send.disabled = true;
          try {
            await REMOTE.signIn(user + LOGIN_DOMAIN, pass);
          } catch (ex) {
            err.textContent = MESSAGES[ex.code] || "Bir sorun oldu. Tekrar dene.";
            send.disabled = false;
            return;
          }
          close();
          toast("Giriş yapıldı: " + REMOTE.member().name);
          reload();
        });
      }
    });
  }

  /* #/admin: giriş yoksa ana sayfada giriş penceresini açar; girişliyse panel görünür */
  function adminEntry() {
    if (!REMOTE || REMOTE.member()) return;
    history.replaceState(null, "", "#/home");
    open();
  }

  Actions.signIn = open;
  Actions.signOut = async () => {
    await REMOTE.signOut();
    toast("Çıkış yapıldı");
    location.hash = "#/home";
    reload();
  };

  return { can, gate, open, adminEntry };
})();
