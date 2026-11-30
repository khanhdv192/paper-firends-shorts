// Schedule Facebook + Instagram image posts of one comic channel through the Buffer API (the channel's own Buffer organization).
// Used by Ngoại và tui (CHANNEL_DIR=ngoai-va-tui, secret BUFFER_API_KEY_NVT); any other channel copies the folder layout
// and the workflow (see ngoai-va-tui/README.md). Node 20+, no dependencies. Key env: BUFFER_KEY.
//
//   MODE=channels  list the organization's channels (check Facebook + Instagram are connected)
//   MODE=dry-run   show what would be scheduled now; changes nothing in Buffer
//   MODE=schedule  create the approved posts due within window_days that are not in state.json yet
//   ONLY=<key>     limit to one post; CHANNELS=facebook,instagram limits the networks
//
// Rules (same as Paper Friends): only posts with approved:true; images come from this public repo through links pinned
// to media_commit and are checked against ngoai-va-tui/fbig/manifest.json (SHA-256) before a post is created; Buffer's
// free plan holds at most queue_max posts per channel, so a post waits until its channel has room.
import fs from "node:fs";
import crypto from "node:crypto";

const API = "https://api.buffer.com";
const KEY = process.env.BUFFER_KEY || process.env.BUFFER_API_KEY_NVT;
const MODE = process.env.MODE || "dry-run";
const ONLY = (process.env.ONLY || "").trim();
const CHANNELS = (process.env.CHANNELS || "").split(",").map((s) => s.trim()).filter(Boolean);
const DIR = process.env.CHANNEL_DIR || "ngoai-va-tui";
const cfg = JSON.parse(fs.readFileSync(`${DIR}/posts.json`, "utf8"));
const STATE = `${DIR}/state.json`;
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, "utf8")) : {};
const manifest = Object.fromEntries(Object.values(JSON.parse(fs.readFileSync(`${DIR}/fbig/manifest.json`, "utf8"))).flat().map((e) => [e.file, e]));
const REPO = "khanhdv192/paper-firends-shorts";
const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

async function gql(query, variables = {}) {
  if (!KEY) throw new Error("Buffer key secret is not set for this channel (repo Settings -> Secrets and variables -> Actions)");
  const r = await fetch(API, { method: "POST", headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors) throw new Error(`Buffer API ${r.status}: ${JSON.stringify(j.errors || j).slice(0, 600)}`);
  return j.data;
}

async function queued(channelId) {
  const d = await gql(`query($o: OrganizationId!, $c: [ChannelId!]) { posts(input: { organizationId: $o, filter: { status: [scheduled], channelIds: $c } }, first: 50) { edges { node { id } } } }`,
    { o: cfg.organization, c: [channelId] });
  return d.posts.edges.length;
}

async function imageUrls(p, n) {
  const urls = [];
  const files = p[n]?.images || p.images, commit = p[n]?.media_commit || p.media_commit;
  for (const f of files) {
    const m = manifest[f];
    if (!m) throw new Error(`${p.key}: ${f} is not in fbig/manifest.json`);
    const url = `https://raw.githubusercontent.com/${REPO}/${commit}/${f}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${p.key}: ${f} HTTP ${r.status}`);
    if (sha(Buffer.from(await r.arrayBuffer())) !== m.sha256) throw new Error(`${p.key}: ${f} does not match its SHA-256`);
    urls.push(url);
  }
  return urls;
}

const CREATE = `mutation($input: CreatePostInput!) { createPost(input: $input) { __typename
  ... on PostActionSuccess { post { id status dueAt } } ... on MutationError { message } } }`;

async function main() {
  if (MODE === "channels") {
    const d = await gql(`query($id: OrganizationId!) { channels(input: { organizationId: $id }) { id name service } }`, { id: cfg.organization });
    for (const c of d.channels) console.log(`${c.service.padEnd(10)} ${c.id}  ${c.name}`);
    return;
  }
  const now = Date.now(), until = now + cfg.window_days * 864e5;
  const nets = Object.keys(cfg.channels).filter((n) => !CHANNELS.length || CHANNELS.includes(n));
  const room = {};
  for (const n of nets) room[n] = KEY ? cfg.queue_max - (await queued(cfg.channels[n])) : Infinity;
  if (KEY) console.log("room in Buffer queue:", JSON.stringify(room));
  let made = 0, errors = 0;
  for (const p of cfg.posts.filter((x) => !ONLY || x.key === ONLY).sort((a, b) => Date.parse(a.publish_at) - Date.parse(b.publish_at))) {
    const t = Date.parse(p.publish_at);
    if (t < now + 10 * 60e3 || t > until) continue;
    for (const n of nets) {
      if (state[p.key]?.[n]) continue;
      if (!p.approved) { console.log(`- ${p.key} ${n}: not approved yet`); continue; }
      if (!p[n]?.text) { console.log(`! ${p.key} ${n}: no caption`); continue; }
      if (room[n] <= 0) { console.log(`- ${p.key} ${n}: Buffer queue full, waits`); continue; }
      try {
        const urls = await imageUrls(p, n);
        if (MODE !== "schedule") { console.log(`would schedule ${p.key} ${n} ${p.publish_at} (${urls.length} images)`); continue; }
        const input = { channelId: cfg.channels[n], text: p[n].text, needsApproval: false, schedulingType: "automatic",
          mode: "customScheduled", dueAt: new Date(t).toISOString(),
          assets: urls.map((url) => ({ image: { url, metadata: { altText: "" } } })),
          metadata: n === "facebook" ? { facebook: { type: "post" } } : { instagram: { type: "post", shouldShareToFeed: true } } };
        const r = (await gql(CREATE, { input })).createPost;
        if (!r.post) throw new Error(r.message || JSON.stringify(r));
        (state[p.key] ||= {})[n] = r.post.id; room[n]--; made++;
        fs.writeFileSync(STATE, JSON.stringify(state, null, 1) + "\n");
        console.log(`scheduled ${p.key} ${n} ${r.post.dueAt} ${r.post.id}`);
      } catch (e) { errors++; console.log(`!! ${p.key} ${n}: ${e.message}`); }
    }
  }
  console.log(`${MODE}: ${made} created, ${errors} error(s)`);
  if (errors) process.exit(1);
}
main().catch((e) => { console.error(e.message); process.exit(1); });
