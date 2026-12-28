// ===== Full-screen presenting: used by the editor and by /studio/screen =====
function present(host, onEnd) {
  const root = document.createElement("div"); root.id = "show"; root.innerHTML = `<div class="box" id="live"></div><form id="hand" hidden><input id="handIn" maxlength="120" autocomplete="off" aria-label="اكتب مشاركة"><button>ضيف</button></form><div id="bar"><button data-a="prev" aria-label="السابقة">‹</button><span id="sPos"></span><button data-a="next" aria-label="التالية">›</button><button data-a="show" id="sShow">اكشف</button><button data-a="spin" id="sSpin">اسحب</button><button data-a="clear" id="sClear">صفّر</button><button data-a="full">ملء الشاشة</button><button data-a="end">خروج</button></div><div id="net" hidden>النت واقف، بيحاول يرجع…</div>`;
  document.body.append(root); const $ = (q) => root.querySelector(q), box = $("#live");
  const size = () => { const w = Math.min(innerWidth, innerHeight * 16 / 9); box.style.cssText = `width:${w}px;height:${w * 9 / 16}px`; root.querySelectorAll(".stage").forEach((s) => { s.style.transform = `scale(${w / 1600})`; }); };
  size(); const pl = new Player(box, host); size();
  const bar = () => { const s = host.slide, st = host.state, t = s.type; $("#sPos").textContent = `${digits(st.cur + 1, 1)} من ${digits(host.deck.slides.length, 1)}`; $("#sShow").hidden = !(["quiz", "guess", "tap"].includes(t) || s.hide); $("#sShow").textContent = st.shown?.[s.id] ? "اخفي" : "اكشف"; $("#sSpin").hidden = t !== "wheel"; $("#sClear").hidden = !TYPES[t].live; $("#hand").hidden = !(host.local && ["cloud", "wall", "qa"].includes(t)); $("#net").hidden = host.ok; };
  host.on(bar); bar();
  let ht; const wake = () => { $("#bar").classList.add("on"); root.style.cursor = ""; clearTimeout(ht); ht = setTimeout(() => { $("#bar").classList.remove("on"); root.style.cursor = "none"; }, 2600); }; wake(); root.addEventListener("pointermove", wake); root.addEventListener("pointerdown", wake);
  let tog = false; const full = () => { tog = true; setTimeout(() => { tog = false; }, 600); try { document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen?.()?.catch(() => {}); } catch {} }; if (onEnd) full();
  let lock; navigator.wakeLock?.request("screen").then((l) => { lock = l; }).catch(() => {});
  const reveal = () => host.mark("shown", !host.state.shown?.[host.slide.id]);
  const end = () => { removeEventListener("keydown", key, true); removeEventListener("resize", size); document.removeEventListener("fullscreenchange", fsc); host.close(); pl.stop(); lock?.release?.(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); root.remove(); onEnd ? onEnd(host.state.cur) : location.reload(); };
  const act = { prev: () => host.go(-1), next: () => host.go(1), show: reveal, spin: () => host.spin(), clear: () => host.clear(), full, end };
  $("#bar").onclick = (e) => { const a = e.target.closest("button")?.dataset.a; if (a) { act[a](); e.target.blur(); } };
  $("#hand").onsubmit = (e) => { e.preventDefault(); const v = $("#handIn").value.trim(); if (v) host.say(v); $("#handIn").value = ""; };
  box.addEventListener("click", (e) => { const v = e.target.closest("[data-vote]"); if (host.local && v) host.hand(+v.dataset.vote, e.shiftKey ? -1 : 1); });
  const key = (e) => { const ty = e.target.id === "handIn"; if (e.key === "Escape") { if (ty) return e.target.blur(); if (onEnd) end(); return; } if (ty) return; const r = host.deck.dir !== "ltr", d = { ArrowLeft: r ? 1 : -1, ArrowRight: r ? -1 : 1, ArrowDown: 1, ArrowUp: -1, " ": 1, PageDown: 1, PageUp: -1 }[e.key];
    if (d) { e.preventDefault(); host.go(d); } else if (e.code === "KeyB") host.set({ black: !host.state.black }); else if (e.code === "KeyR") reveal(); else if (e.code === "KeyF") full(); }; addEventListener("keydown", key, true); addEventListener("resize", size); const fsc = () => { if (!document.fullscreenElement && !tog && onEnd && root.isConnected) end(); }; document.addEventListener("fullscreenchange", fsc);
  return { end };
}
