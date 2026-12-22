const REPO = "betabeeswax/ACard-Studio";
const API = "https://api.github.com";
const memoryLimit = new Map();

function headers(token) {
  return { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
}

async function github(url, token, options={}) {
  const response = await fetch(url, { ...options, headers: { ...headers(token), ...(options.headers||{}) } });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error("Build service returned " + response.status + (detail ? ": " + detail.slice(0,300) : ""));
  }
  return response;
}

function extractBin(zip) {
  // Read the ZIP central directory so files with data descriptors are handled correctly.
  let eocd = -1;
  for (let i = zip.length - 22; i >= Math.max(0, zip.length - 65557); i--) {
    if (zip.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("The build download was not a valid ZIP archive.");
  const entries = zip.readUInt16LE(eocd + 10);
  let cursor = zip.readUInt32LE(eocd + 16);
  for (let i = 0; i < entries; i++) {
    if (zip.readUInt32LE(cursor) !== 0x02014b50) break;
    const method = zip.readUInt16LE(cursor + 10);
    const compressed = zip.readUInt32LE(cursor + 20);
    const nameLength = zip.readUInt16LE(cursor + 28);
    const extraLength = zip.readUInt16LE(cursor + 30);
    const commentLength = zip.readUInt16LE(cursor + 32);
    const localOffset = zip.readUInt32LE(cursor + 42);
    const name = zip.subarray(cursor + 46, cursor + 46 + nameLength).toString("utf8");
    if (name.endsWith(".bin")) {
      if (zip.readUInt32LE(localOffset) !== 0x04034b50) throw new Error("Invalid firmware ZIP entry.");
      const localNameLength = zip.readUInt16LE(localOffset + 26);
      const localExtraLength = zip.readUInt16LE(localOffset + 28);
      const dataStart = localOffset + 30 + localNameLength + localExtraLength;
      const data = zip.subarray(dataStart, dataStart + compressed);
      if (method === 0) return data;
      if (method === 8) return require("node:zlib").inflateRawSync(data);
      throw new Error("Unknown compression used for the firmware file.");
    }
    cursor += 46 + nameLength + extraLength + commentLength;
  }
  throw new Error("The build artifact did not contain a .bin file.");
}

module.exports = async function handler(req, res) {
  const token = process.env.ACARD_GITHUB_TOKEN;
  if (!token) return res.status(503).json({ error: "The build service needs its GitHub connection set up once by the site owner." });
  try {
    if (req.method === "POST") {
      const ip = (req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
      const now = Date.now();
      const recent = (memoryLimit.get(ip) || []).filter(t => now - t < 15 * 60 * 1000);
      if (recent.length >= 2) return res.status(429).json({ error: "Please wait a little before starting another build." });
      const body = req.body || {};
      if (!/^[a-zA-Z0-9-]{8,80}$/.test(body.requestId || "")) return res.status(400).json({ error: "Invalid build request." });
      const raw = JSON.stringify(body.program || {});
      if (raw.length > 45000 || !Array.isArray(body.program?.blocks) || !body.program.blocks.length || body.program.blocks.length > 300) {
        return res.status(400).json({ error: "This project is empty or too large to build." });
      }
      memoryLimit.set(ip, [...recent, now]);
      await github(API + "/repos/" + REPO + "/actions/workflows/acard-program.yml/dispatches", token, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: "main", inputs: { request_id: body.requestId, program: raw } })
      });
      return res.status(202).json({ ok: true, requestId: body.requestId });
    }
    if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed." });
    const id = String(req.query.id || "");
    if (!/^[a-zA-Z0-9-]{8,80}$/.test(id)) return res.status(400).json({ error: "Invalid build ID." });
    const runsResponse = await github(API + "/repos/" + REPO + "/actions/workflows/acard-program.yml/runs?event=workflow_dispatch&per_page=30", token);
    const runs = (await runsResponse.json()).workflow_runs || [];
    const run = runs.find(item => item.name === "ACARD_BUILD_" + id || item.display_title === "ACARD_BUILD_" + id);
    if (!run) return res.status(200).json({ status: "queued" });
    if (run.status !== "completed") return res.status(200).json({ status: run.status });
    if (run.conclusion !== "success") return res.status(200).json({ status: "completed", conclusion: run.conclusion, message: "The firmware build failed. Check that all blocks are supported and try again." });
    if (req.query.download === "1") {
      const artifactsResponse = await github(API + "/repos/" + REPO + "/actions/runs/" + run.id + "/artifacts", token);
      const artifacts = (await artifactsResponse.json()).artifacts || [];
      const artifact = artifacts.find(item => item.name === "acard-cardputer-adv-bin" && !item.expired);
      if (!artifact) return res.status(404).json({ error: "The .bin file could not be found for this build." });
      const zipResponse = await fetch(API + "/repos/" + REPO + "/actions/artifacts/" + artifact.id + "/zip", { headers: headers(token), redirect: "follow" });
      if (!zipResponse.ok) throw new Error("Could not retrieve the finished firmware file.");
      const bin = extractBin(new Uint8Array(await zipResponse.arrayBuffer()));
      res.setHeader("Content-Type", "application/octet-stream");
      res.setHeader("Content-Disposition", 'attachment; filename="acard-cardputer-adv.bin"');
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).send(Buffer.from(bin));
    }
    return res.status(200).json({ status: "completed", conclusion: "success" });
  } catch (error) {
    console.error("ACARD build API:", error);
    return res.status(500).json({ error: error.message || "Build service error." });
  }
};
