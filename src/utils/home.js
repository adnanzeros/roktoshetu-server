const drops = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
  .map((g, i) => `<li style="--d:${i * 0.25}s"><span><b>${g}</b></span></li>`).join("");

export const homePage = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>RoktoSetu API</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{min-height:100vh;display:grid;place-items:center;padding:24px;font-family:system-ui,sans-serif;color:#fff;text-align:center;background:radial-gradient(circle at 50% 0,#8e1540,#2a0e1c 70%)}
h1{font-size:clamp(2rem,6vw,3.5rem);margin:12px 0}
.status{display:inline-flex;align-items:center;gap:10px;background:#ffffff1a;padding:8px 18px;border-radius:99px}
.status i{width:10px;height:10px;border-radius:50%;background:#4ade80;animation:ping 1.6s infinite}
svg{width:min(520px,90vw);height:70px;margin:20px 0}
path{fill:none;stroke:#ff5c8a;stroke-width:3;stroke-linejoin:round;stroke-dasharray:700;animation:beat 2.8s linear infinite}
ul{list-style:none;display:grid;grid-template-columns:repeat(4,72px);gap:26px;justify-content:center;margin-top:16px}
li{animation:float 2.6s ease-in-out var(--d) infinite}
li span{display:grid;place-items:center;width:72px;height:72px;border-radius:50% 0 50% 50%;transform:rotate(-45deg);background:linear-gradient(135deg,#ff3d71,#a50f3b);box-shadow:0 12px 30px -8px #ff3d71}
li b{transform:rotate(45deg);font-size:1.3rem}
p{opacity:.75;margin-top:32px}
@keyframes float{50%{transform:translateY(-12px)}}
@keyframes beat{from{stroke-dashoffset:700}to{stroke-dashoffset:-700}}
@keyframes ping{0%{box-shadow:0 0 0 0 #4ade80aa}100%{box-shadow:0 0 0 12px #4ade8000}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style></head><body><main>
<div class="status"><i></i>API is running</div>
<h1>RoktoSetu API</h1>
<svg viewBox="0 0 520 70" aria-hidden="true"><path d="M0 35H180l18-25 26 52 22-40 14 13H520"/></svg>
<ul aria-label="Blood groups">${drops}</ul>
<p>Every drop connects a life.</p>
</main></body></html>`;
