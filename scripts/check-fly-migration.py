"""Inventory available migration files without exporting data or secrets."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
migrations = sorted((root / "supabase/migrations").glob("*.sql"))
dependencies = {}
for path in migrations:
    text = path.read_text()
    schemas = sorted(set(re.findall(r"\b(auth|storage|realtime)\.", text)))
    if schemas:
        dependencies[str(path.relative_to(root))] = schemas

report = {
    "status": "preparation_only_not_transferred",
    "migration_files": [str(p.relative_to(root)) for p in migrations],
    "managed_schema_dependencies": dependencies,
    "edge_functions": sorted(p.parent.name for p in (root / "supabase/functions").glob("*/index.ts")),
    "frontend_files": [p for p in ["fly.frontend.toml", "Dockerfile.frontend", "nginx.fly.conf"] if (root / p).is_file()],
    "blockers": [
        "No authorized Fly.io connection or identified destination database",
        "Original database records and user exports are not available",
        "Plain PostgreSQL does not provide auth, storage or edge function services",
        "Migration history must be reconciled with the actual source schema before applying SQL"
    ],
}
print(json.dumps(report, indent=2))