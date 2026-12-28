// Runs once a day (see vercel.json) so the free Supabase project does not go to sleep from lack of use.
const URL_ = "https://pzkmeypinqrslytmdlib.supabase.co", KEY = "sb_publishable_oKBjkb2yq_hGnRBQ_wRjSw_9rQNUUlW";
module.exports = async (req, res) => {
  try { const r = await fetch(URL_ + "/rest/v1/rpc/st_image", { method: "POST", headers: { apikey: KEY, "content-type": "application/json" }, body: JSON.stringify({ p_id: "ping" }) }); res.status(200).json({ ok: r.ok }); }
  catch { res.status(200).json({ ok: false }); }
};
