/**
 * Minimal typed walkthrough of the AppScreenDesign REST API.
 *
 * Node 18+ (global fetch). Run with:
 *   APPSCREENDESIGN_API_KEY=asd_live_... npx tsx examples/typescript.ts
 */
const BASE = process.env.APPSCREENDESIGN_API_URL ?? 'https://appscreendesign.com';
const KEY = process.env.APPSCREENDESIGN_API_KEY;

type Family = { key: string; label: string; canvas: { width: number; height: number } };
type Template = { id: string; name: string; category?: string };
type Project = { id: string; name: string; revision: number };
type Scene = { canvas: unknown; layers: Array<{ id: string; type: string }>; version?: number };

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };
  if (KEY) headers.Authorization = `Bearer ${KEY}`;
  if (init.body) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${BASE}${path}`, { ...init, headers });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`${response.status} ${path}: ${detail.slice(0, 300)}`);
  }
  return (await response.json()) as T;
}

async function main() {
  // Public: no credential needed.
  const families = await call<{ families: Family[] }>('/v1/families');
  const iphone = families.families.find((family) => family.key === 'iphone');
  console.log(`${families.families.length} families; iphone canvas ${iphone?.canvas.width}×${iphone?.canvas.height}`);

  const templates = await call<{ templates: Template[] }>('/v1/templates?family=iphone');
  console.log(`${templates.templates.length} iPhone templates, first: ${templates.templates[0]?.name}`);

  if (!KEY) {
    console.log('APPSCREENDESIGN_API_KEY not set — stopping before the authenticated calls.');
    return;
  }

  const me = await call<{ access?: { scopes?: string[] } }>('/v1/auth/me');
  console.log('scopes:', me.access?.scopes?.join(', ') ?? '(none reported)');

  const project = await call<Project>('/v1/projects', {
    method: 'POST',
    body: JSON.stringify({ name: 'Launch set', templateId: 'headline-device', family: 'iphone' }),
  });
  console.log(`project ${project.id} at revision ${project.revision}`);

  // Read before writing: the scene carries the revision the API expects back.
  const scene = await call<Scene>(`/v1/projects/${project.id}/panels/0/scene`);
  console.log(`panel 0 has ${scene.layers.length} editable layers`);

  // A write must present the revision it was built from, so a concurrent browser edit wins
  // instead of being silently overwritten.
  await call(`/v1/projects/${project.id}/panels/0/preview`, { method: 'POST', body: JSON.stringify({ revision: project.revision }) });
  console.log('preview requested');
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
