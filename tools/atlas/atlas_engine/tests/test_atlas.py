"""Pruebas del motor del Atlas (unittest de la biblioteca estándar).

Cada clase construye un repositorio mínimo en tools/atlas/data/test-fixture/<único>/ con la
configuración de prueba y lo borra al terminar la clase. Correr desde tools/atlas:
    python3 -m unittest discover -s atlas_engine/tests -t . -v
"""

from __future__ import annotations

import dataclasses
import shutil
import unittest
import uuid
from pathlib import Path
from unittest import mock

from atlas_engine import config, dbaccess, dbschema, extract, knowledge, trace
from atlas_engine.knowledge import Index

FIXTURE_BASE = config.ATLAS_DIR / "data" / "test-fixture"
ROUTE = "app/api/x/[id]/route"
LAYERS = {"app/**/page.tsx": "page", "app/**/route.ts": "api", "lib/**": "service"}
TEST_CFG = dataclasses.replace(
    config.CFG,
    code=["app", "lib"],
    pages="app",
    schema=["db/esquema.sql"],
    docs=[],
    tests=[],
    env_example="",
    layers=LAYERS,
    services={},
    acknowledged=[],
)

ESQUEMA = """\
-- Tablas de prueba: a y b (clave foránea compuesta).
create table a (
  id integer primary key,
  k1 integer not null,
  k2 integer not null,
  unique (k1, k2)
);

create table b (
  id integer primary key,
  a_k1 integer not null,
  a_k2 integer not null,
  constraint b_a_fk foreign key (a_k1, a_k2) references a (k1, k2)
);

create view v_a as select id from a;

create function f_auditar() returns trigger language plpgsql as $$
begin
  return new;
end;
$$;

create trigger a_auditoria after insert on a for each row execute function f_auditar();
"""


def fixture_files(nombre: str) -> dict[str, str]:
    """Archivos del repositorio de prueba; `nombre` es el símbolo que exporta lib/svc.ts."""
    return {
        "tsconfig.json": '{"compilerOptions": {"baseUrl": ".", "paths": {"@/*": ["./*"]}}}\n',
        "app/page.tsx": "export default function Inicio() {\n  return <main>Inicio</main>;\n}\n",
        "app/api/x/[id]/route.ts": (
            'import { registro } from "@/lib/ruta";\n'
            f'import {{ {nombre} }} from "@/lib/svc";\n\n'
            "export const maxDuration = 120;\n\n"
            "export async function GET(_req: Request, { params }: { params: { id: string } }) {\n"
            f"  return registro(() => {nombre}(params.id));\n"
            "}\n\n"
            "export async function POST(_req: Request) {\n"
            "  return Response.json({ ok: true });\n"
            "}\n"
        ),
        "lib/ruta.ts": "export function registro<T>(fn: () => T): T {\n  return fn();\n}\n",
        "lib/svc.ts": (
            "const SQL_TEXTO = `select id, nombre from a`;\n\n"
            f"export function {nombre}(id: string): string {{\n"
            "  return `${SQL_TEXTO} where id = '${id}'`;\n"
            "}\n"
        ),
        "db/esquema.sql": ESQUEMA,
    }


def declarations(evidence: list[str]) -> dict:
    """Declaraciones mínimas: un dominio que cita `evidence` en una sola capacidad."""
    return {
        "domains": [
            {
                "domain": {"id": "svc", "name": "Servicio", "owns": ["lib"]},
                "capabilities": [{"id": "leer-filas", "name": "Leer filas", "evidence": evidence}],
                "rules": [],
                "relationships": [],
                "flows": [],
                "_source": "knowledge/domains/prueba.toml",
            }
        ],
        "system": {},
        "product": {},
        "plan": {"items": [], "decisions": []},
        "problems": {"problems": []},
    }


def _write(root: Path, files: dict[str, str]) -> None:
    for rel, text in files.items():
        path = root / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")


def _setup_fixture(cls, nombre: str) -> None:
    """Crea el repositorio de prueba y parchea CFG en los módulos que lo importan; todo se limpia al cerrar la clase."""
    cls.root = FIXTURE_BASE / uuid.uuid4().hex
    cls.addClassCleanup(shutil.rmtree, cls.root, ignore_errors=True)
    for module in (config, extract, dbschema, trace):
        patcher = mock.patch.object(module, "CFG", TEST_CFG)
        patcher.start()
        cls.addClassCleanup(patcher.stop)
    _write(cls.root, fixture_files(nombre))


class ExtractTest(unittest.TestCase):
    """Extracción sobre el repositorio de prueba (solo lectura)."""

    @classmethod
    def setUpClass(cls) -> None:
        _setup_fixture(cls, "leer")
        cls.x = extract.extract(cls.root)
        cls.idx = Index(cls.x, cls.root)

    def test_route_and_page_found(self) -> None:
        eps = {(e["method"], e["path"]): e for e in self.x["endpoints"]}
        self.assertEqual(set(eps), {("GET", "/api/x/{id}"), ("POST", "/api/x/{id}")})
        self.assertEqual(eps[("GET", "/api/x/{id}")]["module"], ROUTE)
        self.assertEqual(eps[("GET", "/api/x/{id}")]["max_duration"], 120)
        pages = {p["route"]: p for p in self.x["pages"]}
        self.assertEqual(pages["/"]["kind"], "page")
        self.assertEqual(pages["/"]["file"], "app/page.tsx")
        self.assertTrue(self.idx.resolve("endpoint:GET /api/x/{id}")["ok"])
        self.assertTrue(self.idx.resolve("page:/")["ok"])

    def test_alias_import_resolves_to_module(self) -> None:
        self.assertIn("lib/svc", self.x["modules"])
        self.assertIn("lib/svc", [i["module"] for i in self.x["modules"][ROUTE]["imports"]])
        self.assertEqual(self.idx.canonical("lib/svc", "leer"), ("lib/svc", "leer"))

    def test_wrapped_callback_refers_to_leer(self) -> None:
        targets = [r["target"] for r in self.x["modules"][ROUTE]["refs"]["GET"]]
        self.assertIn("lib/svc:leer", targets)
        self.assertIn("lib/ruta:registro", targets)

    def test_sql_template_reads_table_a(self) -> None:
        reads, writes = dbaccess.symbol_access(self.idx, "lib/svc", "SQL_TEXTO")
        self.assertIn("a", reads)
        self.assertEqual(writes, set())

    def test_const_folds_into_step_and_is_not_a_node(self) -> None:
        ep = {"module": ROUTE, "function": "GET"}
        trace_out = trace.trace_endpoint(self.idx, ep)
        quals = [n["qual"] for n in trace_out["nodes"]]
        self.assertNotIn("SQL_TEXTO", quals)
        for n in trace_out["nodes"]:
            self.assertEqual(self.idx.modules[n["module"]]["symbols"][n["qual"]]["kind"], "function")
        leer_node = next(n for n in trace_out["nodes"] if n["qual"] == "leer")
        self.assertIn("a", leer_node["tables"])

    def test_composite_foreign_key_has_two_columns(self) -> None:
        b = next(t for t in self.x["tables"] if t["table"] == "b")
        fk = next(f for f in b["foreign_keys"] if f["target_table"] == "a")
        self.assertEqual(fk["columns"], ["a_k1", "a_k2"])
        self.assertEqual(fk["target_columns"], ["k1", "k2"])

    def test_route_without_capability_is_undeclared(self) -> None:
        kb = knowledge.build_knowledge(self.x, declarations(["symbol:lib/svc:leer"]), None, Index(self.x, self.root))
        undeclared = [i["message"] for i in kb["issues"] if i["severity"] == "undeclared"]
        self.assertIn("Ninguna capacidad cita GET /api/x/{id}", undeclared)
        cap = next(c for c in kb["capabilities"] if c["id"] == "leer-filas")
        self.assertTrue(cap["evidence"][0]["ok"])


class RenameTest(unittest.TestCase):
    """Renombrar un símbolo citado por una capacidad deja la evidencia sin resolver."""

    @classmethod
    def setUpClass(cls) -> None:
        _setup_fixture(cls, "leer")
        cls.antes = Index(extract.extract(cls.root), cls.root)
        _write(cls.root, fixture_files("leer_fila"))
        cls.despues = Index(extract.extract(cls.root), cls.root)

    def test_renamed_symbol_stops_resolving(self) -> None:
        self.assertTrue(self.antes.resolve("symbol:lib/svc:leer")["ok"])
        self.assertFalse(self.despues.resolve("symbol:lib/svc:leer")["ok"])
        self.assertTrue(self.despues.resolve("symbol:lib/svc:leer_fila")["ok"])

    def test_capability_evidence_turns_unresolved(self) -> None:
        def evidence_ok(idx: Index) -> bool:
            kb = knowledge.build_knowledge(idx.x, declarations(["symbol:lib/svc:leer"]), None, idx)
            return next(c for c in kb["capabilities"] if c["id"] == "leer-filas")["evidence"][0]["ok"]

        self.assertTrue(evidence_ok(self.antes))
        self.assertFalse(evidence_ok(self.despues))


class GlobMatchTest(unittest.TestCase):
    def test_glob_match_cases(self) -> None:
        pattern = "app/**/page.tsx"
        self.assertTrue(config.glob_match(pattern, "app/page.tsx"))
        self.assertTrue(config.glob_match(pattern, "app/a/b/page.tsx"))
        self.assertFalse(config.glob_match(pattern, "app/x.tsx"))


if __name__ == "__main__":
    unittest.main()
