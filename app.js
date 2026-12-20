const $ = id => document.getElementById(id);
let latest = null;

function chips(id, values) {
  $(id).innerHTML = "";
  for (const value of values || []) {
    const el = document.createElement("span");
    el.className = "chip";
    el.textContent = value;
    $(id).appendChild(el);
  }
}

$("analyze").addEventListener("click", async () => {
  $("status").textContent = "Analyse en cours…";
  $("result").classList.add("hidden");
  try {
    const res = await fetch("/api/analyze", {
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify({topic:$("topic").value,audience:$("audience").value,tone:$("tone").value})
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Erreur");
    latest = data;
    $("hook").textContent = data.hook;
    $("draft").value = data.draft + "\n\n" + data.hashtags.join(" ");
    $("score").textContent = "Indice éditorial : " + data.score + "/100";
    $("note").textContent = data.note;
    chips("keywords", data.keywords);
    chips("hashtags", data.hashtags);
    $("result").classList.remove("hidden");
    $("status").textContent = "Analyse terminée. Relis et personnalise avant publication.";
  } catch (e) { $("status").textContent = e.message; }
});

$("copy").addEventListener("click", async () => {
  await navigator.clipboard.writeText($("draft").value);
  $("status").textContent = "Texte copié.";
});

$("save").addEventListener("click", async () => {
  if (!latest) return;
  $("status").textContent = "Enregistrement…";
  const res = await fetch("/api/posts", {method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({topic:$("topic").value,audience:$("audience").value,tone:$("tone").value,
      draft:$("draft").value,hashtags:latest.hashtags,score:latest.score})});
  const data = await res.json();
  $("status").textContent = data.ok ? "Publication enregistrée." : (data.error || "Erreur");
  if (data.ok) loadHistory();
});

async function loadHistory() {
  try {
    const res = await fetch("/api/posts");
    const items = await res.json();
    $("history").innerHTML = "";
    if (!items.length) { $("history").textContent = "Aucune publication enregistrée."; return; }
    for (const item of items) {
      const box = document.createElement("div"); box.className = "history-item";
      const title = document.createElement("strong"); title.textContent = item.topic;
      const meta = document.createElement("small"); meta.textContent = `${item.audience} · Indice ${item.score}/100 · ${item.created_at}`;
      const body = document.createElement("p"); body.textContent = item.draft;
      box.append(title,meta,body); $("history").appendChild(box);
    }
  } catch { $("history").textContent = "Historique indisponible pour le moment."; }
}
$("refresh").addEventListener("click", loadHistory);
loadHistory();
