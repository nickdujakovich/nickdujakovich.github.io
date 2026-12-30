import { createServer } from "node:http";
import { readFileSync, mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import {
  schema,
  write,
  read,
  parse,
  activitySchema,
  insertActivity,
  saveSnapshot,
  prune,
  recent,
} from "./events.mjs";
import { homedir } from "node:os";
const folder = homedir() + "/.portfolio-insights";
mkdirSync(folder, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(folder + "/preview.sqlite");
db.exec(schema);
db.exec(activitySchema);
if (
  !db
    .prepare("PRAGMA table_info(activity)")
    .all()
    .some((col) => col.name === "place")
)
  db.exec("ALTER TABLE activity ADD COLUMN place TEXT");
db.exec(prune);
const add = db.prepare(write);
const port = 5191;
const origins = ["http://localhost:5190", "http://127.0.0.1:5190"];
function listen(host) {
  createServer(async (req, res) => {
    const send = (code, body = "", type = "text/plain") => {
      res.writeHead(code, {
        "Content-Type": type + "; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Frame-Options": "DENY",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(body);
    };
    if (
      !["localhost:5191", "127.0.0.1:5191", "[::1]:5191"].includes(
        req.headers.host,
      )
    )
      return send(403);
    if (
      req.url === "/event" &&
      req.method === "POST" &&
      origins.includes(req.headers.origin)
    ) {
      res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
      let event = "";
      for await (const chunk of req) {
        event += chunk;
        if (event.length > 100) return send(400);
      }
      const hit = parse(event);
      if (!hit) return send(400);
      if (hit.snapshot) {
        db.prepare(saveSnapshot).run(...hit.snapshot, null);
        db.exec(prune);
        return send(204);
      }
      if (
        !hit.params ||
        db.prepare(insertActivity).run(...hit.params, null).changes
      )
        add.run(hit.event);
      db.exec(prune);
      return send(204);
    }
    if (
      req.method !== "GET" ||
      (req.headers["sec-fetch-site"] === "cross-site" &&
        req.headers["sec-fetch-mode"] !== "navigate")
    )
      return send(403);
    if (req.url === "/atlas.json")
      return send(
        200,
        readFileSync(new URL("atlas.json", import.meta.url)),
        "application/json",
      );
    if (req.url === "/selects.css")
      return send(
        200,
        readFileSync(new URL("../src/selects.css", import.meta.url)),
        "text/css",
      );
    if (req.url === "/")
      return send(
        200,
        readFileSync(new URL("dashboard.html", import.meta.url)),
        "text/html",
      );
    if (req.url === "/production") {
      try {
        const key = readFileSync(folder + "/read-key", "utf8").trim();
        const result = await fetch(
          "https://nd-portfolio-insights.nikolasdujakovich.workers.dev/data",
          { headers: { Authorization: "Bearer " + key }, redirect: "error" },
        );
        if (result.ok)
          return send(200, await result.text(), "application/json");
      } catch {}
      return send(503);
    }
    if (req.url === "/data")
      return send(
        200,
        JSON.stringify({
          totals: db.prepare(read).all(),
          activity: db.prepare(recent).all(),
        }),
        "application/json",
      );
    return send(404);
  }).listen(port, host);
}
listen("127.0.0.1");
listen("::1");
console.log("Portfolio insights at http://localhost:5191");
