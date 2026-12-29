"use strict";
/* =========================================================
   ACCOUNT · admin girişi (yalnızca veritabanı bağlıyken, adres: #/admin)
   Ziyaretçi hesapları GTA World UCP bağlanınca gelecek; şimdilik kayıt yok.
   ========================================================= */
const Account = (() => {
  /* veritabanı yoksa hesap şartı da yok */
  const can = () => !REMOTE || !!REMOTE.member();

  function gate() {
    return `<div class="signin-gate"><p>Posting isn’t open yet. GTA World sign-in is coming soon.</p></div>`;
  }

  async function reload() {
    try { await DB.init(); Router.refresh(); } catch (e) { location.reload(); }
  }

  const MESSAGES = {
    invalid_credentials: "Email or password is incorrect.",
    not_admin: "This account doesn’t have admin access.",
    over_request_rate_limit: "Too many attempts. Wait a minute and try again."
  };

  function open() {
    openModal({
      title: "Admin sign in",
      body: `<form class="auth-form" novalidate>
        <div class="field"><label for="auMail">Email</label><input class="inp" id="auMail" type="email" autocomplete="email"></div>
        <div class="field"><label for="auPass">Password</label><input class="inp" id="auPass" type="password" autocomplete="current-password"></div>
        <p class="auth-err" role="alert"></p>
        <button class="btn accent" type="submit">Sign in</button>
      </form>`,
      onMount: (p, close) => {
        const form = p.querySelector("form"), err = p.querySelector(".auth-err"), send = form.querySelector("[type=submit]");
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const mail = $("#auMail", p).value.trim(), pass = $("#auPass", p).value;
          err.textContent = !/^\S+@\S+\.\S+$/.test(mail) ? "Please enter your email." : !pass ? "Please enter your password." : "";
          if (err.textContent) return;
          send.disabled = true;
          try {
            await REMOTE.signIn(mail, pass);
          } catch (ex) {
            err.textContent = MESSAGES[ex.code] || "Something went wrong. Please try again.";
            send.disabled = false;
            return;
          }
          close();
          toast("Signed in as " + REMOTE.member().name);
          reload();
        });
      }
    });
  }

  /* #/admin: giriş penceresini açar; panel geldiğinde burası panele bağlanacak */
  function adminEntry() {
    if (!REMOTE) return;
    history.replaceState(null, "", "#/home");
    if (!REMOTE.member()) open();
  }

  Actions.account = () => {
    const me = REMOTE.member();
    if (!me) return open();
    openModal({
      title: esc(me.name),
      body: `<p style="margin:0;color:var(--ink-2);font-size:15px">Signed in as ${esc(me.email)}</p>`,
      footer: `<button class="btn quiet" data-close>Close</button><button class="btn" data-out>Sign out</button>`,
      onMount: (p, close) => p.querySelector("[data-out]").addEventListener("click", async () => { close(); await REMOTE.signOut(); toast("Signed out"); reload(); })
    });
  };

  return { can, gate, open, adminEntry };
})();
