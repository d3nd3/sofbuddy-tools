/**
 * Edit the entities of one map on a game server. A server manager that hosts this page opens it as
 * `?server=<name>&map=dm/<map>` and answers these requests under `/api/servers/<name>/`:
 *
 * - `GET map-file?map=`: the BSP file
 * - `GET map-entities?map=`: see `ServerMap`
 * - `POST map-entities` with `{ map, text }`: save, or undo all changes to the map if `text` is null
 *
 * JSON answers are `{ ok, data, error }`. Texts hold one character per byte (see `bytes.ts`).
 */
export type ServerMap = {
  /** Entity set the map is saved to. */
  set: string;
  /** True if that set is not the one the server uses yet; saving changes that. */
  new_set: boolean;
  /** Entities from the set in use, or null if the server uses those of the BSP. */
  text: string | null;
  /** True if this page changed the map before, so that there is something to undo. */
  changed: boolean;
  /** What else to know about this server. */
  notes: string[];
};

const query = new URLSearchParams(window.location.search);
const server = query.get("server") ?? "";
const map = query.get("map") ?? "";

export const serverSession = server && map ? { server, map } : null;

const api = `/api/servers/${encodeURIComponent(server)}`;
const mapQuery = `map=${encodeURIComponent(map)}`;

async function answer(r: Response): Promise<ServerMap> {
  const body = await r.json().catch(() => null);
  if (!body?.ok) throw new Error(body?.error ?? `The server manager answered with status ${r.status}`);
  return body.data;
}

export async function fetchServerBsp(): Promise<ArrayBuffer> {
  const r = await fetch(`${api}/map-file?${mapQuery}`);
  if (!r.ok) await answer(r);
  return r.arrayBuffer();
}

export async function fetchServerMap(): Promise<ServerMap> {
  return answer(await fetch(`${api}/map-entities?${mapQuery}`));
}

export async function saveServerMap(text: string | null): Promise<ServerMap> {
  return answer(
    await fetch(`${api}/map-entities`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Sofctl-Gui": "1" },
      body: JSON.stringify({ map, text }),
    }),
  );
}
