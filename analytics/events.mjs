export const schema =
  "CREATE TABLE IF NOT EXISTS totals(day TEXT,event TEXT,count INTEGER, PRIMARY KEY(day,event))";
export const write =
  "INSERT INTO totals VALUES(date('now'),?,1) ON CONFLICT(day,event) DO UPDATE SET count=count+1";
export const read =
  "SELECT day,event,count FROM totals WHERE day >= date('now','-89 days') ORDER BY day";
export const valid = (event) =>
  /^(ask-open|ask-question|match-open|match-analyze|overview-open|incident-open|nav-[0-6]|node-[1-5]-[0-3]|agent-step-[0-7]|agent-(prompt|output|pause|resume|reset|duration|close)|storm-(open|region|business|size|close)|menu|back|visit|finish|contact|linkedin|resume|storm|agent-open|agent-run|agent-approved|case-[1-5]|chapter-[1-5]|role-(platform|frontend|backend|ai|lead|founder))$/.test(
    event,
  );

export const activitySchema =
  "CREATE TABLE IF NOT EXISTS activity(id INTEGER PRIMARY KEY, at INTEGER, visit TEXT, seq INTEGER, event TEXT, source TEXT, tag TEXT, place TEXT, UNIQUE(visit,seq))";
export const insertActivity =
  "INSERT OR IGNORE INTO activity(at,visit,seq,event,source,tag,place) VALUES(unixepoch(),?,?,?,?,?,?)";
// Sequence zero holds a single cumulative snapshot per visit. The fixed-width
// generation number prevents a delayed POST from replacing newer measurements.
export const saveSnapshot =
  "INSERT INTO activity(at,visit,seq,event,source,tag,place) VALUES(unixepoch(),?,0,?,?,?,?) ON CONFLICT(visit,seq) DO UPDATE SET at=excluded.at,event=excluded.event WHERE excluded.event>activity.event";
export const prune =
  "DELETE FROM activity WHERE at < unixepoch('now','-7 days') OR id <= (SELECT max(id)-10000 FROM activity)";
export const recent =
  "SELECT at,visit,seq,event,source,tag,place FROM activity WHERE at >= unixepoch('now','-7 days') ORDER BY id DESC LIMIT 2000";
export function parse(body) {
  if (valid(body)) return { event: body };
  const parts = body.split("|");
  if (parts.length !== 5) return;
  const [event, visit, seq, source, tag] = parts;
  if (
    (!valid(event) &&
      !/^active:[0-9]{1,3}(?:,[0-9a-z]{1,3}){7}$/.test(event)) ||
    !/^[0-9a-f]{24}$/.test(visit) ||
    !/^\d{1,7}$/.test(seq) ||
    !/^(direct|linkedin|github|search|external)$/.test(source) ||
    (tag !== "" && !/^[0-9a-f]{16}$/.test(tag))
  )
    return;
  if (event.startsWith("active:")) {
    const payload = event.slice(7);
    if (Number(payload.split(",")[0]) > 100) return;
    return {
      snapshot: [visit, seq.padStart(7, "0") + ":" + payload, source, tag],
    };
  }
  if (Number(seq) === 0) return;
  return { event, params: [visit, Number(seq), event, source, tag] };
}

export function requestPlace(cf = {}) {
  const country = ["XX", "T1"].includes(cf.country) ? null : cf.country;
  const region =
    country === "US" ? cf.regionCode || cf.region : cf.region || cf.regionCode;
  return (
    [...new Set([cf.city, region, country].filter(Boolean))].join(", ") || null
  );
}
