const form = document.getElementById("form");
const fileInput = document.getElementById("cv");
const drop = document.getElementById("drop");
const dropText = document.getElementById("drop-text");
const goBtn = document.getElementById("go");
const regenBtn = document.getElementById("regen");
const copyBtn = document.getElementById("copy");
const result = document.getElementById("result");
const output = document.getElementById("output");
const errorBox = document.getElementById("error");
const passwordRow = document.getElementById("password-row");
const passwordInput = document.getElementById("password");

fetch("/api/config")
  .then((r) => r.json())
  .then((cfg) => {
    if (cfg.passwordRequired) {
      passwordRow.hidden = false;
      passwordInput.value = sessionStorage.getItem("appPassword") || "";
    }
  })
  .catch(() => {});

function showFile() {
  const f = fileInput.files[0];
  if (f) {
    drop.classList.add("has-file");
    dropText.innerHTML = "";
    const strong = document.createElement("strong");
    strong.textContent = f.name;
    dropText.append(strong, document.createElement("br"));
    const small = document.createElement("small");
    small.textContent = "Click to choose a different file";
    dropText.append(small);
  }
}
fileInput.addEventListener("change", showFile);

["dragenter", "dragover"].forEach((e) =>
  drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add("over"); })
);
["dragleave", "drop"].forEach((e) =>
  drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.remove("over"); })
);
drop.addEventListener("drop", (ev) => {
  if (ev.dataTransfer.files.length) {
    fileInput.files = ev.dataTransfer.files;
    showFile();
  }
});

function setBusy(busy) {
  goBtn.disabled = busy;
  regenBtn.disabled = busy;
  goBtn.textContent = busy ? "Reading CV and writing summary…" : "Write summary";
}

async function generate() {
  errorBox.hidden = true;
  if (!fileInput.files[0]) {
    errorBox.textContent = "Please choose a CV file first.";
    errorBox.hidden = false;
    return;
  }
  setBusy(true);
  try {
    const data = new FormData(form);
    const headers = {};
    if (!passwordRow.hidden) {
      headers["x-app-password"] = passwordInput.value;
      sessionStorage.setItem("appPassword", passwordInput.value);
    }
    const res = await fetch("/api/summarise", { method: "POST", body: data, headers });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
    output.value = body.summary;
    showWarnings(body);
    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.hidden = false;
  } finally {
    setBusy(false);
  }
}

const hint = document.getElementById("hint");
const warningsBox = document.getElementById("warnings");

function showWarnings(body) {
  hint.textContent = body.anonymous
    ? "Anonymous draft: read it carefully to make sure nothing identifies the candidate before sending."
    : "Check it against the CV and edit as needed before sending.";
  warningsBox.replaceChildren();
  const leaks = body.warnings || [];
  warningsBox.hidden = leaks.length === 0;
  if (!leaks.length) return;
  const p = document.createElement("p");
  p.textContent = "This draft may still identify the candidate. Remove or reword these before sending:";
  const ul = document.createElement("ul");
  for (const leak of leaks) {
    const li = document.createElement("li");
    li.textContent = leak;
    ul.append(li);
  }
  warningsBox.append(p, ul);
}

form.addEventListener("submit", (e) => { e.preventDefault(); generate(); });
regenBtn.addEventListener("click", generate);

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.value);
  } catch {
    output.select();
    document.execCommand("copy");
  }
  copyBtn.textContent = "Copied!";
  setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
});
