// Local opt-in benchmark for GitHub Pages. No pool connection, no BTC rewards.
const $ = id => document.getElementById(id);
let active = false, hashes = 0, job = null;
function goal() {
  const custom = $("goal").value === "custom";
  $("custom").hidden = !custom;
  const value = Number(custom ? $("custom").value : $("goal").value);
  const valid = Number.isSafeInteger(value) && value > 0 && value <= 2100000000000000;
  $("btc").textContent = valid ? (value / 1e8).toFixed(8) + " BTC (meta ilustrativa)" : "Meta inválida";
  $("start").disabled = active || !valid || !$("consent").checked;
}
function stop(text = "Interrompido") {
  active = false; job = null; $("stop").disabled = true; goal(); $("status").textContent = text;
}
$("goal").addEventListener("change", goal);
$("custom").addEventListener("input", goal);
$("consent").addEventListener("change", () => {
  if (!$("consent").checked && active) stop("Autorização retirada");
  goal();
});
$("stop").addEventListener("click", () => stop("Interrompido pelo usuário."));
document.addEventListener("visibilitychange", () => {
  if (document.hidden && active) stop("Interrompido ao sair da página.");
});
$("start").addEventListener("click", async () => {
  if (active || !$("consent").checked) return;
  active = true; hashes = 0; $("hashes").textContent = "0"; $("stop").disabled = false; goal();
  $("status").textContent = "Calculando hashes locais SHA-256 duplo. Não é mineração de Bitcoin na pool.";
  const payload = new Uint8Array(80);
  const start = performance.now();
  job = {};
  const current = job;
  try {
    while (active && job === current && performance.now() - start < 30000) {
      for (let i = 0; i < 10 && active; i++) {
        new DataView(payload.buffer).setUint32(76, hashes >>> 0, true);
        const first = await crypto.subtle.digest("SHA-256", payload);
        await crypto.subtle.digest("SHA-256", first);
        hashes++;
      }
      $("hashes").textContent = hashes.toLocaleString("pt-BR");
      await new Promise(resolve => setTimeout(resolve, 60));
    }
    if (active) stop("Teste concluído. Nenhum BTC foi gerado; a Braiins não está conectada.");
  } catch (error) {
    stop("Falha no teste local: " + error.message);
  }
});
goal();
