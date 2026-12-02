export interface TemplateStarter {
  id: string;
  name: string;
  html: string;
  css: string;
  js: string;
}

export const TEMPLATE_STARTERS: Record<string, TemplateStarter> = {
  portfolio: {
    id: "portfolio",
    name: "Portfolio Website",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Developer Portfolio</title>
</head>
<body>
  <header class="hero">
    <h1>Alex Rivera</h1>
    <p>Full-Stack Developer & UI Engineer</p>
    <a href="#projects" class="cta">View Projects</a>
  </header>
  <section id="projects" class="grid">
    <div class="card"><h3>DevMirror IDE</h3><p>Browser-based collaborative code editor.</p></div>
    <div class="card"><h3>CloudSync</h3><p>Real-time file synchronization service.</p></div>
    <div class="card"><h3>DesignKit</h3><p>Accessible UI component library.</p></div>
  </section>
</body>
</html>`,
    css: `body { margin: 0; font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; }
.hero { text-align: center; padding: 5rem 1.5rem; background: linear-gradient(135deg, #0ea5e9, #6366f1); }
.hero h1 { font-size: 2.75rem; margin: 0 0 0.5rem; }
.cta { display: inline-block; margin-top: 1.5rem; padding: 0.75rem 1.5rem; background: #0f172a; color: #fff; text-decoration: none; border-radius: 8px; font-weight: 600; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem; padding: 3rem 1.5rem; max-width: 960px; margin: 0 auto; }
.card { background: #1e293b; padding: 1.5rem; border-radius: 12px; border: 1px solid #334155; }`,
    js: `console.log("Portfolio template loaded!");`,
  },
  "cyber-portfolio": {
    id: "cyber-portfolio",
    name: "Cyber Portfolio",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Cyber Portfolio</title>
</head>
<body>
  <div class="cyber-wrap">
    <span class="badge">SYSTEM ONLINE</span>
    <h1>CYBER_DEV // 2026</h1>
    <p>Building futuristic web experiences with neon aesthetics.</p>
    <button id="scanBtn" class="neon-btn">Initialize Scan</button>
    <p id="status" class="status"></p>
  </div>
</body>
</html>`,
    css: `body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #050816; color: #e2e8f0; font-family: monospace; }
.cyber-wrap { text-align: center; padding: 3rem; border: 1px solid #06b6d4; border-radius: 16px; box-shadow: 0 0 30px rgba(6, 182, 212, 0.25); max-width: 520px; }
.badge { color: #22d3ee; border: 1px solid #22d3ee; padding: 4px 10px; border-radius: 999px; font-size: 0.75rem; }
.neon-btn { margin-top: 1.5rem; padding: 0.75rem 1.75rem; background: transparent; color: #22d3ee; border: 2px solid #22d3ee; border-radius: 8px; cursor: pointer; font-weight: bold; }
.neon-btn:hover { background: #22d3ee; color: #050816; }
.status { margin-top: 1rem; color: #34d399; }`,
    js: `document.getElementById("scanBtn")?.addEventListener("click", () => {
  const el = document.getElementById("status");
  if (el) el.textContent = ">> All systems operational.";
});`,
  },
  landing: {
    id: "landing",
    name: "SaaS Landing Page",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SaaS Landing</title>
</head>
<body>
  <main class="container">
    <h1>Ship products 10x faster</h1>
    <p>All-in-one cloud workspace for modern engineering teams.</p>
    <button class="primary" onclick="alert('Started free trial!')">Start Free Trial</button>
  </main>
</body>
</html>`,
    css: `body { margin: 0; font-family: system-ui, sans-serif; background: #111827; color: #f9fafb; display: flex; min-height: 100vh; align-items: center; justify-content: center; }
.container { text-align: center; max-width: 600px; padding: 2rem; }
h1 { font-size: 3rem; margin-bottom: 1rem; }
p { color: #9ca3af; font-size: 1.15rem; margin-bottom: 2rem; }
.primary { padding: 0.9rem 2rem; border: none; border-radius: 10px; background: linear-gradient(90deg, #06b6d4, #3b82f6); color: #fff; font-size: 1rem; font-weight: 600; cursor: pointer; }`,
    js: `console.log("SaaS Landing ready");`,
  },
  "neon-landing": {
    id: "neon-landing",
    name: "Neon Landing Page",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Neon Landing</title>
</head>
<body>
  <section class="neon-hero">
    <h1>Launch Into The Future</h1>
    <p>High-converting cyberpunk landing page template.</p>
    <button class="btn">Get Early Access</button>
  </section>
</body>
</html>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: radial-gradient(circle at top, #3b0764, #09090b); color: #fff; font-family: system-ui, sans-serif; }
.neon-hero { text-align: center; padding: 3rem; }
h1 { font-size: 2.75rem; text-shadow: 0 0 20px #e879f9; }
.btn { margin-top: 1.5rem; padding: 0.85rem 2rem; background: #d946ef; border: none; border-radius: 999px; color: #fff; font-weight: 700; cursor: pointer; box-shadow: 0 0 20px rgba(217, 70, 239, 0.6); }`,
    js: `console.log("Neon Landing initialized");`,
  },
  dashboard: {
    id: "dashboard",
    name: "Admin Dashboard",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Admin Dashboard</title>
</head>
<body>
  <div class="dash">
    <h2>Analytics Overview</h2>
    <div class="stats">
      <div class="stat"><span>Users</span><strong>12,480</strong></div>
      <div class="stat"><span>Revenue</span><strong>$48,920</strong></div>
      <div class="stat"><span>Uptime</span><strong>99.98%</strong></div>
    </div>
  </div>
</body>
</html>`,
    css: `body { margin: 0; font-family: system-ui, sans-serif; background: #0f172a; color: #e2e8f0; padding: 2rem; }
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin-top: 1.5rem; }
.stat { background: #1e293b; padding: 1.5rem; border-radius: 12px; border: 1px solid #334155; display: flex; flex-direction: column; gap: 0.5rem; }
.stat span { color: #94a3b8; font-size: 0.875rem; }
.stat strong { font-size: 1.75rem; color: #38bdf8; }`,
    js: `console.log("Dashboard loaded");`,
  },
  blog: {
    id: "blog",
    name: "Blog Template",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Modern Blog</title>
</head>
<body>
  <article class="post">
    <span class="tag">ENGINEERING</span>
    <h1>Building Resilient Offline-First Web Apps</h1>
    <p>Learn how local caching and graceful fallbacks keep your users productive anywhere.</p>
  </article>
</body>
</html>`,
    css: `body { margin: 0; font-family: Georgia, serif; background: #18181b; color: #f4f4f5; padding: 3rem 1.5rem; }
.post { max-width: 680px; margin: 0 auto; line-height: 1.8; }
.tag { font-family: system-ui, sans-serif; font-size: 0.75rem; letter-spacing: 0.1em; color: #38bdf8; }
h1 { font-size: 2.25rem; margin: 0.5rem 0 1rem; }`,
    js: `console.log("Blog template loaded");`,
  },
  ecommerce: {
    id: "ecommerce",
    name: "E-commerce Store",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Storefront</title>
</head>
<body>
  <div class="store">
    <div class="product">
      <h2>Wireless Studio Headphones</h2>
      <p class="price">$199.00</p>
      <button id="addCart">Add to Cart (<span id="count">0</span>)</button>
    </div>
  </div>
</body>
</html>`,
    css: `body { margin: 0; font-family: system-ui, sans-serif; background: #09090b; color: #fafafa; display: grid; place-items: center; min-height: 100vh; }
.product { background: #18181b; border: 1px solid #27272a; padding: 2rem; border-radius: 16px; text-align: center; }
.price { font-size: 1.5rem; color: #4ade80; font-weight: bold; }
button { padding: 0.75rem 1.5rem; background: #2563eb; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }`,
    js: `let count = 0;
document.getElementById("addCart")?.addEventListener("click", () => {
  count++;
  const el = document.getElementById("count");
  if (el) el.textContent = String(count);
});`,
  },
  mobile: {
    id: "mobile",
    name: "Mobile App Landing",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mobile App</title>
</head>
<body>
  <div class="app-hero">
    <h1>PocketFlow App</h1>
    <p>Track tasks, habits, and focus sessions on iOS and Android.</p>
    <div class="actions">
      <button class="store-btn">App Store</button>
      <button class="store-btn">Google Play</button>
    </div>
  </div>
</body>
</html>`,
    css: `body { margin: 0; font-family: system-ui, sans-serif; background: #0f172a; color: #fff; display: grid; place-items: center; min-height: 100vh; text-align: center; }
.actions { display: flex; gap: 1rem; justify-content: center; margin-top: 1.5rem; }
.store-btn { padding: 0.75rem 1.5rem; border-radius: 10px; border: 1px solid #38bdf8; background: rgba(56, 189, 248, 0.15); color: #fff; cursor: pointer; font-weight: 600; }`,
    js: `console.log("Mobile App Landing loaded");`,
  },
};
