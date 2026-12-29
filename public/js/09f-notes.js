"use strict";
/* =========================================================
   PLAN ve NOTLAR · #/admin/plan, #/admin/notes (yalnızca yönetici)
   ========================================================= */
const AdminNotes = (() => {
  let items = null, loading = false, failed = false, editing = "", kind = "plan";

  async function load() {
    loading = true;
    try { items = await REMOTE.list("admin_notes?select=*&order=created_at.desc"); failed = false; }
    catch (e) { console.error(e); failed = true; }
    loading = false;
    Router.refresh();
  }

  /* plan: bitmeyenler üstte, tarihi yakın olan önce, tarihsizler sonda */
  const ordered = () => {
    const list = items.filter((x) => x.kind === kind);
    return kind === "plan" ? list.sort((a, b) => a.done - b.done || (a.dueDate || "9999").localeCompare(b.dueDate || "9999")) : list;
  };
  const btn = (act, id, label) => `<button class="btn quiet sm" type="button" data-act="${act}" data-id="${esc(id)}">${label}</button>`;
  const row = (x) => `<li class="adm-comment${x.done ? " note-done" : ""}">
    ${kind === "plan" ? `<label class="check"><input type="checkbox" data-done="${esc(x.id)}"${x.done ? " checked" : ""}> <b>${esc(x.title)}</b></label>` : `<b>${esc(x.title)}</b>`}
    ${x.dueDate ? `<div class="meta">${fmtDate(x.dueDate)}</div>` : ""}${x.body ? `<p class="note-body">${esc(x.body)}</p>` : ""}
    <div class="adm-actions">${btn("noteEdit", x.id, "Düzenle")}${btn("noteDelete", x.id, "Sil")}</div></li>`;

  function render(which) {
    if (which !== kind) { kind = which; editing = ""; }
    if (failed) { failed = false; return emptyState("Açılamadı", "sql/10_plan.sql dosyasının çalıştırıldığından emin ol, sonra sayfayı yenile."); }
    if (!items) { if (!loading) load(); return `<p class="meta adm-note">Yükleniyor…</p>`; }
    const x = items.find((i) => i.id === editing) || {}, list = ordered(), plan = kind === "plan";
    return `<form id="noteForm" class="adm-form adm-note">
        <div class="field"><label for="noteTitle">${plan ? "Yapılacak iş" : "Not başlığı"}</label><input class="inp" id="noteTitle" maxlength="120" value="${esc(x.title || "")}"></div>
        ${plan ? `<div class="field"><label for="noteDate">Tarih (isteğe bağlı)</label><input class="inp" id="noteDate" type="date" value="${esc(x.dueDate || "")}"></div>` : ""}
        <div class="field"><label for="noteBody">Ayrıntı</label><textarea class="inp" id="noteBody" maxlength="5000" rows="${plan ? 2 : 5}">${esc(x.body || "")}</textarea></div>
        <div class="adm-actions"><button class="btn sm" type="submit">${x.id ? "Kaydet" : "Ekle"}</button>${x.id ? btn("noteCancel", "", "Vazgeç") : ""}</div></form>
      ${list.length ? `<ul class="adm-list">${list.map(row).join("")}</ul>` : emptyState("Burası boş", plan ? "İlk işi yukarıdan ekle." : "İlk notu yukarıdan ekle.")}`;
  }

  async function change(work, message) {
    try { await work(); toast(message); } catch (e) { console.error(e); toast("İşlem yapılamadı. Tekrar dene.", "err"); return false; }
    await load();
    return true;
  }

  document.addEventListener("submit", async (e) => {
    if (e.target.id !== "noteForm") return;
    e.preventDefault();
    const title = $("#noteTitle").value.trim();
    if (!title) return toast("Başlık yaz.", "err");
    const data = { title, body: $("#noteBody").value.trim(), dueDate: $("#noteDate")?.value || null };
    const id = editing, send = $("[type=submit]", e.target);
    send.disabled = true;
    editing = "";
    const ok = await change(() => id ? REMOTE.patch("admin_notes", id, data) : REMOTE.upsert("admin_notes", { id: uid("nt"), kind, ...data }), "Kaydedildi");
    if (!ok) { editing = id; send.disabled = false; }
  });
  document.addEventListener("change", (e) => {
    const id = e.target.dataset.done;
    if (id) change(() => REMOTE.patch("admin_notes", id, { done: e.target.checked }), "Güncellendi");
  });
  Actions.noteEdit = (b) => { editing = b.dataset.id; Router.refresh(); $("#noteTitle").focus(); };
  Actions.noteCancel = () => { editing = ""; Router.refresh(); };
  Actions.noteDelete = async (b) => {
    if (!(await confirmDialog({ title: "Silinsin mi?", text: "Bu işlem geri alınamaz.", confirm: "Sil", danger: true }))) return;
    if (editing === b.dataset.id) editing = "";
    await change(() => REMOTE.remove("admin_notes", b.dataset.id), "Silindi");
  };

  return { render };
})();
