import { SCOUT_DEMO_URL } from "@/content/projects";

/* GET /api/scout-status → { up: boolean }: does the Scout demo answer? The
   Work carousel asks, and shows a logged example run when it doesn't. Checked
   from the server because the CSP lets the page contact no other site. No
   input is read and no visitor data is sent. One check serves everyone: 5
   minutes when up, 1 when down (CDN cache, plus this instance's memory for
   requests that get past it), so it can't be used to flood the demo. */

export const dynamic = "force-dynamic";
export const maxDuration = 30;

let last: { until: number; up: Promise<boolean> } | undefined;
const ttl = (up: boolean) => (up ? 300 : 60);

async function check(): Promise<boolean> {
  try {
    // long timeout: an idle demo has to wake up first
    const res = await fetch(`${SCOUT_DEMO_URL}/health`, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(25_000),
    });
    return res.ok && (await res.json())?.status === "ok";
  } catch {
    return false;
  }
}

export async function GET() {
  if (!last || Date.now() > last.until) {
    const entry = { until: Infinity, up: check() };
    last = entry;
    entry.until = Date.now() + ttl(await entry.up) * 1000;
  }
  const up = await last.up;
  return Response.json({ up }, { headers: { "Cache-Control": `public, max-age=0, s-maxage=${ttl(up)}` } });
}
