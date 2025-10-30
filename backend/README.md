
# Test Report Dashboard — Backend (Fabricated Filesystem)

This repository contains a Node.js (Express) backend that fabricates a local file system on startup and exposes APIs for listing, viewing and downloading files/folders. It's built as the backend for the **Test Report Dashboard** project.

## Quickstart (Docker)
```bash
docker-compose build
docker-compose up
# backend available at http://localhost:3000
```

## Run locally
```bash
cp .env.example .env
npm install
npm run dev
```

## API
- `GET /api/list?path=<virtual_path>` — list directory contents (virtual paths, default `/`)
- `GET /api/file?path=<virtual_file_path>` — stream file contents, text/plain
- `GET /api/download?path=<virtual_path>` — download file or zip a folder dynamically
- `GET /api/metadata?path=<virtual_path>` — metadata for a path

All `path` values are virtual and resolved under `DATA_DIR` (default `/data`).

## Demo script
`test_dashboard.sh` demonstrates usage via `curl`. Make it executable: `chmod +x test_dashboard.sh`

## Design notes
- Path inputs are sanitized to prevent traversal.
- Folders are archived on-the-fly using streaming (no temporary zip files).
- Fabricated filesystem is created at container startup under `DATA_DIR`.

## AI Usage Policy
During development, AI tools were used to generate repository scaffolding and code templates. Prompts and responses (if any) should be included in project documentation as required by your organization's policy.

