import { DurableObject } from "cloudflare:workers";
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
  requestPlace,
} from "./events.mjs";
export class PortfolioCounts extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(schema);
    this.sql.exec(activitySchema);
    if (
      !this.sql
        .exec("PRAGMA table_info(activity)")
        .toArray()
        .some((col) => col.name === "place")
    )
      this.sql.exec("ALTER TABLE activity ADD COLUMN place TEXT");
  }
  async increment({ event, params, snapshot }, place) {
    if (params || snapshot) {
      const result = snapshot
        ? this.sql.exec(saveSnapshot, ...snapshot, place)
        : this.sql.exec(insertActivity, ...params, place);
      if (!result.rowsWritten) return;
      this.sql.exec(prune);
      if ((await this.ctx.storage.getAlarm()) === null)
        await this.ctx.storage.setAlarm(Date.now() + 3600000);
    }
    if (!snapshot) this.sql.exec(write, event);
  }
  async alarm() {
    this.sql.exec(prune);
    if (this.sql.exec("SELECT 1 FROM activity LIMIT 1").toArray().length)
      await this.ctx.storage.setAlarm(Date.now() + 3600000);
  }
  report() {
    this.sql.exec(prune);
    return {
      totals: this.sql.exec(read).toArray(),
      activity: this.sql.exec(recent).toArray(),
    };
  }
}
const portfolioOrigins = new Set([
  "https://nickdujakovich.github.io",
  "https://nickdujakovich.pages.dev",
]);
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const path = new URL(request.url).pathname;
    const db = env.COUNTS.getByName("portfolio");
    if (
      path === "/event" &&
      request.method === "POST" &&
      portfolioOrigins.has(origin)
    ) {
      if (Number(request.headers.get("content-length") ?? 101) > 100)
        return new Response(null, { status: 400 });
      const event = parse(await request.text());
      if (!event) return new Response(null, { status: 400 });
      await db.increment(event, requestPlace(request.cf));
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin,
          Vary: "Origin",
        },
      });
    }
    if (path === "/data" && request.method === "GET") {
      const auth = request.headers.get("Authorization") || "";
      const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(auth),
      );
      const fingerprint = Array.from(new Uint8Array(digest), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("");
      if (fingerprint !== env.READ_HASH)
        return new Response(null, { status: 401 });
      return Response.json(await db.report(), {
        headers: { "Cache-Control": "no-store" },
      });
    }
    return new Response(null, { status: 404 });
  },
};
