// ===== Talking to the database, and one live talk (Host). LocalHost is the same thing without a database. =====
const sb = window.supabase ? supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false } }) : null;
async function rpc(fn, args = {}) { if (!sb) throw new Error("offline"); const { data, error } = await sb.rpc(fn, args); if (error) throw error; return data; }
IMG.load = (id) => rpc("st_image", { p_id: id });
const keep = { get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const readHash = () => { const m = location.hash.slice(1).match(/^(\w+)\.(\w+)$/); return m ? { a: m[1], b: m[2] } : null; };
const REACT = { heart: `<svg viewBox="0 0 24 24" fill="#E5384F"><path d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/></svg>`, like: `<svg viewBox="0 0 24 24" fill="#2F6FE0"><path d="M2 10h4v11H2zM8 21V10l4-8c2 0 3 1.500 2.500 4L14 9h6c1.500 0 2.300 1.300 2 2.700l-1.800 7.600C19.900 20.300 19 21 18 21z"/></svg>`, star: `<svg viewBox="0 0 24 24" fill="#F2B01E"><path d="M12 2l3 6.700 7.200.8-5.400 4.900 1.500 7.200L12 18l-6.300 3.600 1.500-7.200L1.800 9.500 9 8.700z"/></svg>`, ask: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#1F7A74"/><path d="M8.500 9.200a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1-1.500 2.100M12 17.600v.1" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/></svg>` };

class Host {
  constructor(code, key) { Object.assign(this, { code, key, state: { cur: 0 }, all: {}, names: [], people: 0, skew: 0, ok: true, subs: [], n: 0 }); this.joinUrl = `${location.origin}/j/${code}`; }
  arg(x) { return { p_code: this.code, p_key: this.key, ...x }; }
  on(f) { this.subs.push(f); } emit(e, d) { this.subs.forEach((f) => f(e, d)); }
  get slide() { return this.deck.slides[this.state.cur] || this.deck.slides[0]; }
  now() { return Date.now() + this.skew; }
  take(r) { if (r.now) this.skew = r.now - Date.now(); if (r.people !== undefined) this.people = r.people; if (r.deck) this.deck = r.deck; const old = this.state; if (!r.state || (r.state.rev || 0) < (old.rev || 0)) return; this.state = r.state; if ((r.state.rev || 0) !== (old.rev || 0) || r.deck) this.emit("state", old); }
  async open() {
    this.take(await rpc("st_host_get", this.arg({ p_full: true }))); if (!this.deck) throw new Error("no deck");
    try { const id = await sha(this.key + this.code); this.ch = sb.channel("st-h-" + id.slice(0, 32), { config: { broadcast: { self: false } } });
      this.ch.on("broadcast", { event: "s" }, (m) => this.take({ state: m.payload.state })).on("broadcast", { event: "l" }, (m) => this.emit("laser", m.payload)).subscribe();
      this.rc = sb.channel("st-r-" + this.code); this.rc.on("broadcast", { event: "r" }, (m) => this.state.react && REACT[m.payload?.k] && this.emit("react", m.payload.k)).subscribe(); } catch {}
    await this.pull(); this.timer = setInterval(() => this.beat(), 1300); return this;
  }
  close() { clearInterval(this.timer); try { sb.removeChannel(this.ch); sb.removeChannel(this.rc); } catch {} }
  async beat() { if (this.busy || document.hidden) return; this.busy = true; try { if (this.n++ % 2 === 0) this.take(await rpc("st_host_get", this.arg({ p_full: false }))); await this.pull(); if (!this.ok) { this.ok = true; this.emit("net"); } } catch { if (this.ok) { this.ok = false; this.emit("net"); } } this.busy = false; }
  need() { const s = this.slide, i = this.state.cur; return s.type === "board" ? this.deck.slides.slice(0, i).filter((x) => x.type === "quiz").map((x) => x.id) : s.type === "compare" ? [s.id, s.ref].filter(Boolean) : TYPES[s.type]?.live ? [s.id] : []; }
  async pull() { const ids = this.need(), s = this.slide; if (s.type === "wheel") { const own = String(s.names || "").split("\n").map((x) => x.trim()).filter(Boolean); this.names = own.length ? own : await rpc("st_host_people", this.arg()); this.emit("rows"); } else if (ids.length) { const r = await rpc("st_host_rows", this.arg({ p_slides: ids })); ids.forEach((id) => { this.all[id] = r[id] || []; }); this.emit("rows"); } else if (s.type === "join") this.emit("rows"); }
  // show the change at once, tell the other screen directly, then let the server confirm it
  async set(p) { try { const r = await rpc("st_host_set", this.arg({ p_patch: p })); this.take(r); this.ch?.send({ type: "broadcast", event: "s", payload: { state: r.state } }); if ("cur" in p) this.pull().catch(() => {}); if (!this.ok) { this.ok = true; this.emit("net"); } } catch { this.ok = false; this.emit("net"); } }
  go(d) { const c = Math.max(0, Math.min(this.deck.slides.length - 1, this.state.cur + d)); return c === this.state.cur ? null : this.set({ cur: c, qr: false }); }
  mark(k, v) { return this.set({ [k]: { [this.slide.id]: v } }); }
  async clear() { this.all[this.slide.id] = []; this.take(await rpc("st_host_clear", this.arg({ p_slide: this.slide.id }))); this.ch?.send({ type: "broadcast", event: "s", payload: { state: this.state } }); this.pull().catch(() => {}); }
  async mod(id, x, d) { await rpc("st_host_mod", this.arg({ p_id: id, p_hidden: x, p_done: d })); await this.pull(); }
  laser(p) { this.ch?.send({ type: "broadcast", event: "l", payload: p }); }
  async spin() { await this.pull(); if (!this.names.length) return; await this.set({ spin: { [this.slide.id]: { w: this.names[Math.floor(Math.random() * this.names.length)], at: Math.round(this.now()) } } }); }
}
class LocalHost extends Host {
  constructor(deck, cur) { super("", ""); this.local = true; this.deck = deck; this.state = { cur, rev: 1 }; this.joinUrl = ""; this.enter(); }
  async open() { return this; } close() {}
  enter() { const s = this.slide, o = this.state.opened ||= {}; if (!o[s.id]) { o[s.id] = Date.now(); if (s.type === "quiz") (this.state.ends ||= {})[s.id] = Date.now() + 1000 * clamp(toNum(s.secs), 5, 300, 20); } }
  async pull() { const s = this.slide; if (s.type === "wheel") this.names = String(s.names || "").split("\n").map((x) => x.trim()).filter(Boolean); this.emit("rows"); }
  async set(p) { const old = this.state, n = { ...old, rev: old.rev + 1 }; for (const [k, v] of Object.entries(p)) n[k] = v && typeof v === "object" ? { ...(old[k] || {}), ...v } : v; if (p.countdown) (n.ends = { ...n.ends })[this.slide.id] = Date.now() + p.countdown * 1000; this.state = n; this.enter(); this.emit("state", old); this.pull(); }
  async clear() { const id = this.slide.id; this.all[id] = []; ["opened", "ends", "shown", "spin"].forEach((k) => { if (this.state[k]) delete this.state[k][id]; }); this.set({}); }
  hand(k, d) { const s = this.slide, a = this.all[s.id] ||= []; if (d < 0) { const i = a.findIndex((r) => (r.v.is ? r.v.is[0] : r.v.i) === k); if (i >= 0) a.splice(i, 1); } else a.push({ v: ["poll", "compare"].includes(s.type) ? { is: [k] } : { i: k }, h: "h" + a.length, n: "", t: 0, up: 0 }); this.emit("rows"); }
  say(t) { const a = this.all[this.slide.id] ||= []; a.push({ v: { t }, h: "h" + a.length, n: "", up: 0 }); this.emit("rows"); }
}

// Draws a Host onto a box: the projector, or the small preview on the remote
class Player {
  constructor(box, host) { this.box = box; this.host = host; this.sig = ""; host.on((e, d) => e === "laser" ? this.laser(d) : e === "react" ? this.react(d) : e === "state" ? this.draw() : e === "rows" ? this.update() : 0); this.tick = setInterval(() => this.clock(), 200); this.draw(); }
  stop() { clearInterval(this.tick); this.box.innerHTML = ""; }
  opts() { const h = this.host, s = h.slide; return { mode: "live", rows: h.all[s.id] || [], all: h.all, state: h.state, people: h.people, joinUrl: h.joinUrl, code: h.code, names: h.names }; }
  draw() { const h = this.host, s = h.slide, st = h.state, sig = JSON.stringify([st.cur, !!st.shown?.[s.id], st.ends?.[s.id], st.opened?.[s.id], st.spin?.[s.id], !!st.locked?.[s.id]]);
    if (sig !== this.sig) { const same = this.sig && JSON.parse(this.sig)[0] === st.cur; this.sig = sig; this.box.querySelectorAll(":scope>.stage").forEach((x) => x.remove()); const t = document.createElement("div"); t.style.cssText = `width:${this.box.clientWidth}px`; const el = mount(Object.defineProperty(t, "clientWidth", { value: this.box.clientWidth }), s, h.deck, st.cur, this.opts()); if (same) el.classList.add("still"); this.box.prepend(el); fit(el); this.st = el; this.reel(); const nx = h.deck.slides[st.cur + 1]; if (nx) { imgSrc(nx.image); (nx.items || []).forEach((x) => imgSrc(x.image)); } }
    let o = this.box.querySelector(".over"), want = st.black ? "black" : st.qr && h.code ? "qr" : ""; if ((o?.dataset.k || "") !== want) { o?.remove(); if (want) { o = document.createElement("div"); o.className = "over " + want; o.dataset.k = want; this.box.append(o); if (want === "qr") { const j = h.deck.slides.find((x) => x.type === "join") || { type: "join", ...SAMPLE.join }; mount(o, j, h.deck, st.cur, this.opts()); } } }
    this.clock(); }
  update() { const h = this.host, s = h.slide, st = this.st; if (!st) return; const t = document.createElement("div"); t.innerHTML = slideHTML(s, h.deck, h.state.cur, this.opts()); const pairs = () => t.querySelectorAll("[data-k]").forEach((n) => { const o = st.querySelector(`[data-k="${n.dataset.k}"]`); if (!o || n.dataset.k === "reel") return; if (n.classList.contains("fill")) { o.style.width = n.style.width; o.style.height = n.style.height; } else if (n.dataset.k === "dots") { if (o.childElementCount !== n.childElementCount || h.state.cur !== this.dc) { o.innerHTML = n.innerHTML; this.dc = h.state.cur; } } else if (o.textContent !== n.textContent) o.textContent = n.textContent; });
    if (["poll", "compare", "scale", "join", "tap", "quiz"].includes(s.type) || (s.type === "guess" && !h.state.shown?.[s.id])) return pairs();
    const a = t.querySelector(".in").innerHTML; if (a === this.last && st === this.lastSt) return; const foc = document.activeElement; this.last = a; this.lastSt = st; if (s.type === "wheel") { const x = st.querySelector(".tot"), y = t.querySelector(".tot"); if (x && y) x.textContent = y.textContent; return; }
    st.classList.add("still"); st.querySelector(".in").innerHTML = a; fit(st); }
  clock() { this.box.querySelectorAll("[data-ends]").forEach((c) => { const e = +c.dataset.ends, f = +c.dataset.from, left = Math.max(0, e - this.host.now()), tot = Math.max(1000, e - Math.max(f, e - 600000)); c.style.setProperty("--p", Math.min(100, left / tot * 100) + "%"); c.firstElementChild.textContent = digits(Math.ceil(left / 1000), this.host.deck.dir !== "ltr"); }); }
  reel() { const el = this.st.querySelector("[data-spin]"), at = +el?.dataset.spin; if (!at || this.host.now() - at > 3500 || matchMedia("(prefers-reduced-motion:reduce)").matches) return; const win = el.textContent, n = this.host.names.length ? this.host.names : [win], end = performance.now() + 2600, go = () => { const left = end - performance.now(); if (!el.isConnected) return; if (left <= 0) { el.textContent = win; fit(this.st); el.animate([{ transform: "scale(.7)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 450 }); return; } el.textContent = n[Math.floor(Math.random() * n.length)]; setTimeout(go, 50 + 260 * Math.pow(1 - left / 2600, 3)); }; go(); }
  laser(p) { let l = this.st?.querySelector(".laser"); clearTimeout(this.lt); if (!p || p.x === undefined || !this.st) return l?.remove(); if (!l) { l = document.createElement("div"); l.className = "laser"; this.st.append(l); } l.style.left = clamp(p.x, 0, 1, 0) * 1600 + "px"; l.style.top = clamp(p.y, 0, 1, 0) * 900 + "px"; this.lt = setTimeout(() => l.remove(), 2500); }
  react(k) { if (this.box.querySelectorAll(".fly").length > 40) return; const f = document.createElement("div"); f.className = "fly"; f.innerHTML = REACT[k]; f.style.left = 4 + Math.random() * 88 + "%"; this.box.append(f); setTimeout(() => f.remove(), 3300); }
}
