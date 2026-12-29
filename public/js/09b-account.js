"use strict";
/* =========================================================
   ACCOUNT · giriş / kayıt penceresi (yalnızca veritabanı bağlıyken)
   Yorum ve yanıt için hesap gerekir; oy vermek için gerekmez.
   ========================================================= */
const Account = (() => {
  /* veritabanı yoksa hesap şartı da yok */
  const can = () => !REMOTE || !!REMOTE.member();

  function gate(text) {
    return `<div class="signin-gate"><p>${esc(text)}</p><button type="button" class="btn sm" data-act="signIn">${icon("user", "sm")} Sign in</button></div>`;
  }

  async function reload() {
    try { await DB.init(); Router.refresh(); } catch (e) { location.reload(); }
  }

  const MESSAGES = {
    invalid_credentials: "Email or password is incorrect.",
    user_already_exists: "That email already has an account. Sign in instead.",
    weak_password: "Please choose a stronger password.",
    email_address_invalid: "Please use a real email address.",
    over_request_rate_limit: "Too many attempts. Wait a minute and try again.",
    confirm_email: "Check your inbox to confirm your email, then sign in."
  };

  function open(mode = "in") {
    const up = mode === "up";
    openModal({
      title: up ? "Create account" : "Sign in",
      body: `<form class="auth-form" novalidate>
        ${up ? `<div class="field"><label for="auName">Display name</label><input class="inp" id="auName" maxlength="40" autocomplete="nickname"></div>` : ""}
        <div class="field"><label for="auMail">Email</label><input class="inp" id="auMail" type="email" autocomplete="email"></div>
        <div class="field"><label for="auPass">Password</label><input class="inp" id="auPass" type="password" autocomplete="${up ? "new-password" : "current-password"}">${up ? `<span class="hint">At least 8 characters.</span>` : ""}</div>
        <p class="auth-err" role="alert"></p>
        <button class="btn accent" type="submit">${up ? "Create account" : "Sign in"}</button>
        <p class="meta auth-swap">${up ? "Already have an account?" : "New here?"} <button type="button" class="link">${up ? "Sign in" : "Create an account"}</button></p>
      </form>`,
      onMount: (p, close) => {
        const form = p.querySelector("form"), err = p.querySelector(".auth-err"), send = form.querySelector("[type=submit]");
        p.querySelector(".auth-swap button").addEventListener("click", () => { close(); open(up ? "in" : "up"); });
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const name = up ? $("#auName", p).value.trim() : "", mail = $("#auMail", p).value.trim(), pass = $("#auPass", p).value;
          err.textContent = up && !name ? "Please add a display name." : !/^\S+@\S+\.\S+$/.test(mail) ? "Please enter your email." : !pass ? "Please enter your password." : up && pass.length < 8 ? "Use at least 8 characters." : "";
          if (err.textContent) return;
          send.disabled = true;
          try {
            if (up) await REMOTE.signUp(name, mail, pass); else await REMOTE.signIn(mail, pass);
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

  Actions.signIn = () => open("in");
  Actions.account = () => {
    const me = REMOTE.member();
    if (!me) return open("in");
    openModal({
      title: esc(me.name),
      body: `<p style="margin:0;color:var(--ink-2);font-size:15px">Signed in as ${esc(me.email)}</p>`,
      footer: `<button class="btn quiet" data-close>Close</button><button class="btn" data-out>Sign out</button>`,
      onMount: (p, close) => p.querySelector("[data-out]").addEventListener("click", async () => { close(); await REMOTE.signOut(); toast("Signed out"); reload(); })
    });
  };

  return { can, gate, open };
})();
