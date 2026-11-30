# AppScreenDesign API

REST API for [AppScreenDesign](https://appscreendesign.com): create projects, edit App Store and
Google Play screenshots as layered scene documents, localize them, preview, then export store PNGs.

- Base URL: `https://appscreendesign.com`
- Reference: <https://appscreendesign.com/docs/api/>
- Spec: [`openapi.json`](openapi.json) (OpenAPI 3.1)
- Remote MCP alternative: `https://appscreendesign.com/mcp`

## Authentication

Server-to-server calls use a scoped API key:

```bash
export APPSCREENDESIGN_API_KEY="***"
curl -fsS https://appscreendesign.com/v1/auth/me \
  -H "Authorization: Bearer $APPSCREENDESIGN_API_KEY"
```

`GET /v1/auth/me` returns the scopes and project ids the key can touch. Check it before writing.
Keys are created in the workspace under API keys; the secret is shown once.

| Scope | Grants |
|---|---|
| `projects:read` | Read projects, panels, asset metadata, renders |
| `projects:create` | Create projects, with all-project access |
| `projects:write` | Edit panels, scenes, project copy |
| `assets:write` | Upload and delete project assets |
| `candidates:create` | Create and apply template candidates |
| `renders:create` | Start server-side exports |
| `renders:read` | Read render status, download panels |

Public endpoints need no key: `/v1/families`, `/v1/templates`, `/v1/templates/{id}`,
`/v1/templates/{id}/inputs`, `/v1/localizations`.

## Example

```bash
# 1. Which output families exist, and at what canvas size
curl -fsS https://appscreendesign.com/v1/families

# 2. Templates authored for the iPhone family
curl -fsS "https://appscreendesign.com/v1/templates?family=iphone" \
  -H "Authorization: Bearer $APPSCREENDESIGN_API_KEY"

# 3. Create a project from a template
curl -fsS -X POST https://appscreendesign.com/v1/projects \
  -H "Authorization: Bearer $APPSCREENDESIGN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"Launch set","templateId":"headline-device","family":"iphone"}'
```

Then read a panel, edit its scene, preview it, and render:

```bash
GET  /v1/projects/{id}/panels/0/scene
PUT  /v1/projects/{id}/panels/0/scene      # requires expectedRevision
POST /v1/projects/{id}/panels/0/preview
POST /v1/projects/{id}/render
GET  /v1/renders/{id}
```

## Revisions

Every write to a project, panel order or scene requires `expectedRevision`. If the same project is
open in the browser and someone saves, your write is rejected instead of overwriting their work.
Reread the panel, reconcile, retry with the new revision.

## Working with scenes

A scene is a document, not an image: `canvas`, `background`, `backgroundLayers`, `panorama`,
`studio`, and an ordered layer list. Layer order is paint order. Keep layer ids stable and unique
(`device-main`, `headline`, `badge`) so later edits address the same layer.

## Language clients

- TypeScript SDK: in the product repo, `packages/sdk` (`uploadAsset`, project and scene helpers).
- MCP: `claude mcp add --transport http appscreendesign https://appscreendesign.com/mcp`
- Agent skill bundle: <https://appscreendesign.com/downloads/appscreendesign-agent/SKILL.md>

## License

Documentation and examples in this repository are MIT licensed. The API itself is a hosted commercial
service; API keys and the remote server are not redistributable.
