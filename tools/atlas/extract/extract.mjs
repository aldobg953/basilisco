// Lector de TypeScript/JavaScript del Atlas: emite un JSON con módulos, símbolos, referencias, rutas y pruebas.
// Uso: node tools/atlas/extract/extract.mjs <rootDir> <configJsonPath>
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const posix = path.posix;
const atlasDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

let ts;
try {
  ts = createRequire(path.join(atlasDir, "web", "package.json"))("typescript");
} catch {
  process.stderr.write("TypeScript no está instalado: ejecuta npm --prefix tools/atlas/web ci\n");
  process.exit(2);
}

const EXPORT = ts.SyntaxKind.ExportKeyword;
const DEFAULT = ts.SyntaxKind.DefaultKeyword;
const ASYNC = ts.SyntaxKind.AsyncKeyword;
const newObj = () => Object.create(null);
const add = (obj, key, item) => {
  (obj[key] ??= []).push(item);
};
const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
const idOf = (rel) => rel.replace(/\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/, "");
const scriptKind = (rel) => {
  const ext = posix.extname(rel);
  if (ext === ".tsx" || ext === ".jsx") return ts.ScriptKind.TSX;
  if (ext === ".js" || ext === ".mjs" || ext === ".cjs") return ts.ScriptKind.JS;
  return ts.ScriptKind.TS;
};
const startOf = (sf, n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
const endOf = (sf, n) => sf.getLineAndCharacterOfPosition(n.getEnd()).line + 1;
const posLine = (sf, pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;
const hasMod = (n, kind) => Boolean(n.modifiers?.some((m) => m.kind === kind));
const cleanDoc = (raw) =>
  raw
    .split("\n")[0]
    .replace(/^\s*(\/\*\*?|\/\/|\*)?/, "")
    .replace(/\*\/\s*$/, "")
    .trim();
const fileDoc = (text) => {
  const r = ts.getLeadingCommentRanges(text, 0);
  return r?.length ? cleanDoc(text.slice(r[0].pos, r[0].end)) : "";
};

const [rootArg, cfgPath] = process.argv.slice(2);
const root = path.resolve(rootArg);
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
const warnings = [];
const warn = (file, line, message) => warnings.push({ file, line, message });

// Alias de tsconfig: prefijo ("@/") y bases ya unidas al baseUrl.
const aliases = [];
const tsconfigPath = path.join(root, cfg.tsconfig);
if (fs.existsSync(tsconfigPath)) {
  const { config } = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
  const co = config?.compilerOptions ?? {};
  const baseDir = posix.join(posix.dirname(cfg.tsconfig), co.baseUrl ?? ".");
  for (const [pattern, targets] of Object.entries(co.paths ?? {})) {
    if (!pattern.endsWith("/*")) continue;
    aliases.push({
      prefix: pattern.slice(0, -1),
      targets: targets.filter((t) => t.endsWith("/*")).map((t) => posix.join(baseDir, t.slice(0, -1))),
    });
  }
}

const moduleFiles = new Set(cfg.files);
const EXTS = [".ts", ".tsx", ".mts", ".mjs", ".js", ".jsx", ".cts", ".cjs"];
const INDEX_EXTS = ["ts", "tsx", "mjs", "js"];
function candidatesOf(b) {
  const out = [b, ...EXTS.map((e) => b + e), ...INDEX_EXTS.map((e) => `${b}/index.${e}`)];
  const stem = b.replace(/\.(js|mjs|jsx)$/, "");
  if (stem !== b) out.push(`${stem}.ts`, `${stem}.mts`, `${stem}.tsx`);
  return out;
}
const packageName = (spec) => (spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);

function resolveSpec(fromRel, spec) {
  let bases;
  if (spec === "." || spec === ".." || spec.startsWith("./") || spec.startsWith("../")) {
    bases = [posix.join(posix.dirname(fromRel), spec)];
  } else {
    const a = aliases.find((x) => spec.startsWith(x.prefix));
    if (!a) return { module: null, package: packageName(spec), missing: false };
    const rest = spec.slice(a.prefix.length);
    bases = a.targets.map((t) => posix.join(t, rest));
  }
  const cands = bases.flatMap(candidatesOf);
  const hit = cands.find((c) => moduleFiles.has(c));
  if (hit) return { module: idOf(hit), package: null, missing: false };
  const onDisk = cands.some((c) => fs.existsSync(path.join(root, c)));
  return { module: null, package: null, missing: !onDisk };
}

// Pass 0: parse every file in memory.
const parsed = newObj();
for (const rel of [...cfg.files, ...cfg.testFiles]) {
  const text = fs.readFileSync(path.join(root, rel), "utf8");
  const sf = ts.createSourceFile(rel, text, ts.ScriptTarget.Latest, true, scriptKind(rel));
  parsed[rel] = { rel, text, sf };
  if (sf.parseDiagnostics.length) {
    const d = sf.parseDiagnostics[0];
    warn(rel, posLine(sf, d.start ?? 0), `Error de sintaxis: ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`);
  }
}

const byId = new Map();
const unwrap = (e) => {
  while (e && (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isNonNullExpression(e) || ts.isSatisfiesExpression(e))) {
    e = e.expression;
  }
  return e;
};
const isFnExpr = (e) => ts.isArrowFunction(e) || ts.isFunctionExpression(e);
const isFnNode = (e) => isFnExpr(e) || ts.isFunctionDeclaration(e);
function fnOf(e) {
  e = unwrap(e);
  if (!e) return null;
  if (isFnExpr(e)) return e;
  if (ts.isCallExpression(e) && e.arguments.length && isFnExpr(unwrap(e.arguments[0]))) return unwrap(e.arguments[0]);
  return null;
}
const kindFor = (M, name) =>
  M.tsx && /^[A-Z]/.test(name) ? "component" : /^use[A-Z]/.test(name) ? "hook" : M.server ? "action" : "function";
const memberName = (m) =>
  m.name && (ts.isIdentifier(m.name) || ts.isStringLiteral(m.name) || ts.isPrivateIdentifier(m.name)) ? m.name.text : null;
// Nombre local de cada parámetro -> {index, prop}. prop: clave desestructurada de un objeto (null si es identificador simple).
const paramMap = (fn) => {
  const m = new Map();
  fn.parameters.forEach((p, index) => {
    if (ts.isIdentifier(p.name)) m.set(p.name.text, { index, prop: null });
    else if (ts.isObjectBindingPattern(p.name)) {
      for (const el of p.name.elements) {
        const k = el.propertyName ?? el.name;
        if (!el.dotDotDotToken && ts.isIdentifier(el.name) && (ts.isIdentifier(k) || ts.isStringLiteral(k))) m.set(el.name.text, { index, prop: k.text });
      }
    }
  });
  return m;
};

// Zod: root identifier, methods from the root outward (steps[last] is applied to the root).
function chainOf(node) {
  const steps = [];
  let e = unwrap(node);
  for (;;) {
    let call = null;
    if (ts.isCallExpression(e)) {
      call = e;
      e = unwrap(e.expression);
    }
    if (!ts.isPropertyAccessExpression(e)) break;
    steps.push({ name: e.name.text, call });
    e = unwrap(e.expression);
  }
  return { root: ts.isIdentifier(e) ? e.text : null, steps };
}
const isZod = (M, node) => {
  const c = chainOf(node);
  return c.root !== null && M.zod.has(c.root) && c.steps.length > 0;
};
const OPTIONAL = new Set(["optional", "nullable", "nullish", "default"]);
function fieldType(M, expr) {
  const c = chainOf(expr);
  if (!c.root) return null;
  const type = M.zod.has(c.root) ? (c.steps.at(-1)?.name ?? null) : c.root;
  const opt = c.steps.some((s) => OPTIONAL.has(s.name));
  return type && opt ? `${type}?` : type;
}
function zodFields(M, steps) {
  if (steps.at(-1).name !== "object") return [];
  const fields = [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const s = steps[i];
    const isRootObject = i === steps.length - 1 && s.name === "object";
    const lit = s.call?.arguments[0];
    if ((isRootObject || s.name === "extend") && lit && ts.isObjectLiteralExpression(lit)) {
      for (const p of lit.properties) {
        if (ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))) {
          fields.push({ name: p.name.text, type: fieldType(M, p.initializer) });
        }
      }
    }
  }
  return fields;
}

// Pass 1: facts per module.
function buildModule(rel) {
  const { text, sf } = parsed[rel];
  const ext = posix.extname(rel);
  const M = {
    rel,
    id: idOf(rel),
    sf,
    text,
    tsx: ext === ".tsx" || ext === ".jsx",
    client: false,
    server: false,
    special: null,
    doc: fileDoc(text),
    loc: text.split("\n").length,
    imports: [],
    reexports: [],
    bindings: newObj(),
    consts: newObj(),
    fns: newObj(),
    symbols: newObj(),
    exports: newObj(),
    locals: new Set(),
    zod: new Set(),
    entries: [],
    localExports: [],
    refs: newObj(),
    sql: newObj(),
    fetches: newObj(),
    storage: newObj(),
    env: newObj(),
  };
  const leadingDoc = (node) => {
    const r = ts.getLeadingCommentRanges(text, node.getFullStart());
    return r?.length ? cleanDoc(text.slice(r.at(-1).pos, r.at(-1).end)) : "";
  };
  const setSym = (node, qual, props) => {
    M.symbols[qual] = { line: startOf(sf, node), end: endOf(sf, node), doc: leadingDoc(node), ...props };
  };

  for (const st of sf.statements) {
    if (!(ts.isExpressionStatement(st) && ts.isStringLiteral(st.expression))) break;
    if (st.expression.text === "use client") M.client = true;
    if (st.expression.text === "use server") M.server = true;
  }

  const resolveFor = (spec, line) => {
    const r = resolveSpec(rel, spec);
    if (r.missing) warn(rel, line, `No se pudo resolver el import "${spec}"`);
    return r;
  };

  function addImport(st) {
    const spec = st.moduleSpecifier.text;
    const line = startOf(sf, st);
    const r = resolveFor(spec, line);
    const clause = st.importClause;
    const locals = [];
    if (clause?.name) locals.push({ local: clause.name.text, imported: "default", typeOnly: clause.isTypeOnly });
    const nb = clause?.namedBindings;
    if (nb && ts.isNamespaceImport(nb)) {
      locals.push({ local: nb.name.text, imported: "*", typeOnly: clause.isTypeOnly });
    } else if (nb) {
      for (const el of nb.elements) {
        locals.push({ local: el.name.text, imported: (el.propertyName ?? el.name).text, typeOnly: clause.isTypeOnly || el.isTypeOnly });
      }
    }
    const kind = locals.length > 0 && locals.every((l) => l.typeOnly) ? "type" : "static";
    M.imports.push({ module: r.module, package: r.package, spec, names: locals.map((l) => l.imported), line, kind });
    for (const l of locals) {
      M.locals.add(l.local);
      if (r.package === "zod") M.zod.add(l.local);
      if (r.module && !l.typeOnly) M.bindings[l.local] = { module: r.module, imported: l.imported };
    }
  }

  function addExportDecl(st) {
    const clause = st.exportClause;
    const named = clause && ts.isNamedExports(clause) ? clause.elements : null;
    if (!st.moduleSpecifier) {
      for (const el of named ?? []) M.localExports.push({ local: (el.propertyName ?? el.name).text, exported: el.name.text });
      return;
    }
    const spec = st.moduleSpecifier.text;
    const line = startOf(sf, st);
    const r = resolveFor(spec, line);
    const names = named ? named.map((el) => (el.propertyName ?? el.name).text) : ["*"];
    M.imports.push({ module: r.module, package: r.package, spec, names, line, kind: st.isTypeOnly ? "type" : "reexport" });
    if (r.module) {
      const map = named ? Object.fromEntries(named.map((el) => [el.name.text, (el.propertyName ?? el.name).text])) : null;
      M.reexports.push({ module: r.module, names: map, line });
    }
  }

  function addDefaultExport(st) {
    if (ts.isIdentifier(st.expression)) {
      M.localExports.push({ local: st.expression.text, exported: "default" });
      M.entries.push({ qual: "(module)", nodes: [st], fn: null });
      return;
    }
    const fn = fnOf(st.expression);
    M.exports.default = "default";
    setSym(st, "default", { kind: fn ? kindFor(M, "default") : "const", exported: true, async: fn ? hasMod(fn, ASYNC) : false });
    M.entries.push({ qual: "default", nodes: [st.expression], fn });
  }

  function addFunction(st) {
    const name = st.name?.text ?? "default";
    if (hasMod(st, DEFAULT)) M.exports.default = name;
    setSym(st, name, { kind: kindFor(M, name), exported: hasMod(st, EXPORT), async: hasMod(st, ASYNC) });
    M.fns[name] = st;
    M.entries.push({ qual: name, nodes: [st], fn: st });
  }

  function addVariables(st) {
    const isConst = (st.declarationList.flags & ts.NodeFlags.Const) !== 0;
    const exported = hasMod(st, EXPORT);
    for (const d of st.declarationList.declarations) {
      if (!ts.isIdentifier(d.name)) {
        M.entries.push({ qual: "(module)", nodes: [d], fn: null });
        continue;
      }
      const name = d.name.text;
      const init = d.initializer;
      if (isConst && init) M.consts[name] = init;
      if (isConst && init && isFnExpr(init)) M.fns[name] = init;
      const fn = fnOf(init);
      if (fn) {
        setSym(st, name, { kind: kindFor(M, name), exported, async: hasMod(fn, ASYNC) });
        M.entries.push({ qual: name, nodes: [d], fn });
      } else if (init && isZod(M, init)) {
        const steps = chainOf(init).steps;
        setSym(st, name, { kind: "schema", exported, async: false, schema_kind: steps.at(-1).name, fields: zodFields(M, steps) });
        M.entries.push({ qual: name, nodes: [d], fn: null });
      } else {
        setSym(st, name, { kind: "const", exported, async: false });
        M.entries.push({ qual: name, nodes: [d], fn: null });
      }
    }
  }

  function addClass(st) {
    const cls = st.name?.text ?? "default";
    if (hasMod(st, DEFAULT)) M.exports.default = cls;
    setSym(st, cls, { kind: "class", exported: hasMod(st, EXPORT), async: false });
    const rest = [];
    for (const m of st.members) {
      const name = memberName(m);
      const isMethod = ts.isMethodDeclaration(m) || ts.isGetAccessorDeclaration(m) || ts.isSetAccessorDeclaration(m);
      const fn = isMethod ? m : ts.isPropertyDeclaration(m) ? fnOf(m.initializer) : null;
      if (name && fn) {
        const q = `${cls}.${name}`;
        setSym(m, q, { kind: "function", exported: false, async: hasMod(fn, ASYNC) });
        M.entries.push({ qual: q, nodes: [m], fn });
      } else {
        rest.push(m);
      }
    }
    M.entries.push({ qual: cls, nodes: rest, fn: null });
  }

  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st)) addImport(st);
    else if (ts.isExportDeclaration(st)) addExportDecl(st);
    else if (ts.isExportAssignment(st)) addDefaultExport(st);
    else if (ts.isFunctionDeclaration(st)) addFunction(st);
    else if (ts.isVariableStatement(st)) addVariables(st);
    else if (ts.isClassDeclaration(st)) addClass(st);
    else if (ts.isTypeAliasDeclaration(st) || ts.isInterfaceDeclaration(st) || ts.isEnumDeclaration(st)) {
      setSym(st, st.name.text, { kind: "type", exported: hasMod(st, EXPORT), async: false });
    } else M.entries.push({ qual: "(module)", nodes: [st], fn: null });
  }

  // Dynamic imports and require() calls anywhere in the file.
  const scan = (n) => {
    if (ts.isCallExpression(n) && n.arguments.length && ts.isStringLiteral(n.arguments[0])) {
      const isDyn = n.expression.kind === ts.SyntaxKind.ImportKeyword;
      const isReq = ts.isIdentifier(n.expression) && n.expression.text === "require";
      if (isDyn || isReq) {
        const spec = n.arguments[0].text;
        const line = startOf(sf, n);
        const r = resolveFor(spec, line);
        M.imports.push({ module: r.module, package: r.package, spec, names: isDyn ? ["default"] : ["*"], line, kind: isDyn ? "dynamic" : "static" });
      }
    }
    n.forEachChild(scan);
  };
  scan(sf);

  for (const { local, exported } of M.localExports) {
    M.exports[exported] = local;
    if (M.symbols[local]) M.symbols[local].exported = true;
  }
  for (const [name, s] of Object.entries(M.symbols)) if (s.exported) M.exports[name] = name;
  if (["middleware", "proxy", "src/middleware", "src/proxy"].includes(M.id)) M.special = "middleware";
  return M;
}

const mods = cfg.files.map((rel) => buildModule(rel));
for (const M of mods) byId.set(M.id, M);

// Evaluates a string expression. Parameters (when given) evaluate to "{}"; spans of templates to "{}".
function templateText(n, mark) {
  return n.head.text + n.templateSpans.map((s) => mark + s.literal.text).join("");
}
function bodyExpr(fn) {
  if (!fn.body) return null;
  if (!ts.isBlock(fn.body)) return fn.body;
  const st = fn.body.statements;
  return st.length === 1 && ts.isReturnStatement(st[0]) && st[0].expression ? st[0].expression : null;
}
const plusParts = (e) =>
  ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.PlusToken ? [...plusParts(e.left), ...plusParts(e.right)] : [e];
function evalIdent(name, M, depth, params) {
  if (params?.has(name)) return "{}";
  if (M.consts[name]) return evalString(M.consts[name], M, depth + 1);
  const b = M.bindings[name];
  const m2 = b && byId.get(b.module);
  if (!m2) return null;
  let n2 = b.imported;
  if (!m2.consts[n2] && m2.exports[n2] && m2.consts[m2.exports[n2]]) n2 = m2.exports[n2];
  return m2.consts[n2] ? evalString(m2.consts[n2], m2, depth + 1) : null;
}
function evalCall(node, M, depth) {
  const name = node.expression.text;
  let fm = M;
  let fn = M.fns[name];
  const b = M.bindings[name];
  if (!fn && b) {
    fm = byId.get(b.module);
    fn = fm?.fns[b.imported];
  }
  if (!fn || !fm) return null;
  const body = bodyExpr(fn);
  const params = new Set(fn.parameters.filter((p) => ts.isIdentifier(p.name)).map((p) => p.name.text));
  return body ? evalString(body, fm, depth + 1, params) : null;
}
function evalString(node, M, depth = 0, params = null) {
  if (!node || depth > 5) return null;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) return templateText(node, "{}");
  if (ts.isIdentifier(node)) return evalIdent(node.text, M, depth, params);
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const vals = plusParts(node).map((p) => evalString(p, M, depth, params));
    return vals.every((v) => v === null) ? null : vals.map((v) => v ?? "{}").join("");
  }
  if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) return evalCall(node, M, depth);
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isNonNullExpression(node) || ts.isSatisfiesExpression(node)) {
    return evalString(node.expression, M, depth, params);
  }
  return null;
}

// Pass 2: refs, sql, fetch, storage, env per symbol.
const WRAP = newObj();
const CALLS = [];
const SQL_A = /\b(select|insert\s+into|update|delete\s+from)\b/i;
const SQL_B = /\b(from|into|set|values|where|returning)\b/i;
const STORES = new Set(["localStorage", "sessionStorage"]);
const STORE_MODE = { getItem: "R", setItem: "W", removeItem: "W" };
const ITER = new Set(["forEach", "map", "some", "every"]);

function isRef(n) {
  const p = n.parent;
  if (ts.isPropertyAccessExpression(p) && p.name === n) return false;
  if (ts.isPropertyAssignment(p) && p.name === n) return false;
  if (ts.isBindingElement(p) && p.propertyName === n) return false;
  if (ts.isImportSpecifier(p) || ts.isExportSpecifier(p) || ts.isJsxAttribute(p) || ts.isLabeledStatement(p)) return false;
  if (ts.isBreakStatement(p) || ts.isContinueStatement(p)) return false;
  if (!ts.isShorthandPropertyAssignment(p) && p.name === n) return false;
  return true;
}
function kindOf(r) {
  const p = r.parent;
  if (ts.isCallExpression(p) && p.expression === r) return "call";
  if (ts.isNewExpression(p) && p.expression === r) return "new";
  let top = r;
  while (ts.isPropertyAccessExpression(top.parent) && top.parent.expression === top) top = top.parent;
  const tp = top.parent;
  if (tp && (ts.isJsxOpeningElement(tp) || ts.isJsxSelfClosingElement(tp)) && tp.tagName === top) return "jsx";
  return "ref";
}
function targetOf(M, name) {
  const b = M.bindings[name];
  if (b) return b.imported === "*" ? null : `${b.module}:${b.imported}`;
  const s = M.symbols[name];
  return s && s.kind !== "type" ? `${M.id}:${name}` : null;
}
function identRef(M, n, qual) {
  if (!isRef(n)) return;
  let r = n;
  let target;
  if (M.bindings[n.text]?.imported === "*") {
    const p = n.parent;
    if (!ts.isPropertyAccessExpression(p) || p.expression !== n) return;
    r = p;
    target = `${M.bindings[n.text].module}:${p.name.text}`;
  } else {
    target = targetOf(M, n.text);
  }
  if (target) add(M.refs, qual, { target, kind: kindOf(r), line: startOf(M.sf, r) });
}
function apiPath(s) {
  if (s.startsWith("{}/api/")) s = s.slice(2); // an unknown origin before the path (server or browser)
  if (!s.startsWith("/api/")) return null;
  return s.split("?")[0].replace(/\/$/, "");
}
function fetchMethod(M, obj) {
  const prop = obj && ts.isObjectLiteralExpression(obj)
    ? obj.properties.find((p) => ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === "method")
    : undefined;
  const v = prop ? evalString(prop.initializer, M) : null;
  return v ? v.toUpperCase() : "GET";
}
// WRAP[<module>:<qual>] = [{kind, qual, target, paramIndex, prop, method, modes}]. Returns true when something new was registered.
function registerWrapper(M, top, paramName, kind, value) {
  const target = `${M.id}:${top.qual}`;
  const { index, prop } = top.params.get(paramName);
  const list = (WRAP[target] ??= []);
  let w = list.find((x) => x.kind === kind && x.paramIndex === index && x.prop === prop && (kind === "storage" || x.method === value));
  let changed = false;
  if (!w) {
    w = { kind, qual: top.qual, target, paramIndex: index, prop, method: value, modes: [] };
    list.push(w);
    changed = true;
  }
  if (kind === "storage" && !w.modes.includes(value)) {
    w.modes.push(value);
    changed = true;
  }
  return changed;
}
function fetchCall(M, n, qual, top) {
  const arg = n.arguments[0];
  const p = arg ? evalString(arg, M) : null;
  const route = p === null ? null : apiPath(p);
  if (route) {
    add(M.fetches, qual, { method: fetchMethod(M, n.arguments[1]), path: route, line: startOf(M.sf, n) });
    return;
  }
  if (p !== null && p.startsWith("http")) return;
  if (arg && ts.isIdentifier(arg) && top?.params.has(arg.text)) {
    registerWrapper(M, top, arg.text, "fetch", fetchMethod(M, n.arguments[1]));
    return;
  }
  warn(M.rel, startOf(M.sf, n), "La llamada fetch no tiene una ruta literal");
}
function storageMode(n) {
  const c = n.expression;
  if (!ts.isPropertyAccessExpression(c) || !Object.hasOwn(STORE_MODE, c.name.text)) return null;
  const o = c.expression;
  const store = ts.isIdentifier(o)
    ? o.text
    : ts.isPropertyAccessExpression(o) && ts.isIdentifier(o.expression) && o.expression.text === "window"
      ? o.name.text
      : null;
  return STORES.has(store) ? STORE_MODE[c.name.text] : null;
}
// Array callback (forEach/map/some/every on an array literal) whose first parameter is the key.
function iterElements(n, arg) {
  let f = n.parent;
  while (f && !isFnNode(f)) f = f.parent;
  const p = f?.parameters[0]?.name;
  if (!p || !arg || !ts.isIdentifier(arg) || !ts.isIdentifier(p) || p.text !== arg.text) return null;
  const call = f.parent;
  if (!ts.isCallExpression(call) || call.arguments[0] !== f) return null;
  const callee = call.expression;
  if (!ts.isPropertyAccessExpression(callee) || !ITER.has(callee.name.text) || !ts.isArrayLiteralExpression(callee.expression)) return null;
  return callee.expression.elements;
}
function storageCall(M, n, qual, top, mode) {
  const arg = n.arguments[0];
  const key = arg ? evalString(arg, M) : null;
  const line = startOf(M.sf, n);
  if (key !== null) {
    add(M.storage, qual, { key, mode, line });
    return;
  }
  if (arg && ts.isIdentifier(arg) && top?.params.has(arg.text)) {
    registerWrapper(M, top, arg.text, "storage", mode);
    return;
  }
  const items = iterElements(n, arg);
  if (items) {
    for (const el of items) {
      const k = evalString(el, M);
      if (k === null) warn(M.rel, line, "La clave de localStorage no es literal");
      else add(M.storage, qual, { key: k, mode, line });
    }
    return;
  }
  warn(M.rel, line, "La clave de localStorage no es literal");
}
const isProcessEnv = (e) =>
  Boolean(e) && ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression) && e.expression.text === "process" && e.name.text === "env";
function envCheck(M, n, qual) {
  if (ts.isPropertyAccessExpression(n) && isProcessEnv(n.expression)) {
    add(M.env, qual, { name: n.name.text, line: startOf(M.sf, n) });
  } else if (ts.isElementAccessExpression(n) && isProcessEnv(n.expression)) {
    const v = evalString(n.argumentExpression, M);
    if (v === null) warn(M.rel, startOf(M.sf, n), "Variable de entorno con nombre dinámico");
    else add(M.env, qual, { name: v, line: startOf(M.sf, n) });
  } else if (ts.isVariableDeclaration(n) && ts.isObjectBindingPattern(n.name) && n.initializer && isProcessEnv(unwrap(n.initializer))) {
    for (const el of n.name.elements) {
      const k = el.propertyName ?? el.name;
      if (ts.isIdentifier(k) || ts.isStringLiteral(k)) add(M.env, qual, { name: k.text, line: startOf(M.sf, el) });
    }
  }
}
function sqlCheck(M, n, qual) {
  const text = ts.isTemplateExpression(n) ? templateText(n, "$") : n.text;
  if (text.length >= 12 && SQL_A.test(text) && SQL_B.test(text)) {
    add(M.sql, qual, { line: startOf(M.sf, n), text: text.slice(0, 4000) });
  }
}
function importRef(M, n, qual) {
  const arg = n.arguments[0];
  if (!arg || !ts.isStringLiteral(arg)) return;
  const m = resolveSpec(M.rel, arg.text).module;
  if (m) add(M.refs, qual, { target: `${m}:default`, kind: "ref", line: startOf(M.sf, n) });
}
function callCheck(M, n, qual, top) {
  if (n.expression.kind === ts.SyntaxKind.ImportKeyword) return importRef(M, n, qual);
  if (ts.isIdentifier(n.expression) && n.expression.text === "fetch" && !M.locals.has("fetch")) return fetchCall(M, n, qual, top);
  const mode = storageMode(n);
  if (mode) storageCall(M, n, qual, top, mode);
}
function walk(M, root, qual, top) {
  const visit = (n) => {
    if (ts.isTypeNode(n)) return;
    if (ts.isIdentifier(n)) identRef(M, n, qual);
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n)) sqlCheck(M, n, qual);
    if (ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n) || ts.isVariableDeclaration(n)) envCheck(M, n, qual);
    if (ts.isCallExpression(n) || ts.isNewExpression(n)) CALLS.push({ M, n, qual, top });
    if (ts.isCallExpression(n)) callCheck(M, n, qual, top);
    n.forEachChild(visit);
  };
  visit(root);
}
for (const M of mods) {
  for (const e of M.entries) {
    const top = e.fn ? { qual: e.qual, params: paramMap(e.fn) } : null;
    for (const node of e.nodes) walk(M, node, e.qual, top);
  }
}

// Pass 3: calls to wrappers. Propagation first (fixpoint, cap 10), then emission.
function calleeTarget(M, c) {
  if (ts.isIdentifier(c)) return targetOf(M, c.text);
  if (ts.isPropertyAccessExpression(c) && ts.isIdentifier(c.expression)) {
    const b = M.bindings[c.expression.text];
    if (b?.imported === "*") return `${b.module}:${c.name.text}`;
  }
  return null;
}
const wrappersOf = (M, n) => {
  const t = calleeTarget(M, n.expression);
  return t ? (WRAP[t] ?? []) : [];
};
// Node that carries the value for wrapper w: the argument, or the property `w.prop` of an object-literal argument.
function wrapperValueNode(n, w) {
  const arg = n.arguments?.[w.paramIndex];
  if (!arg || w.prop === null) return arg ?? null;
  if (!ts.isObjectLiteralExpression(arg)) return null;
  for (const p of arg.properties) {
    if (ts.isPropertyAssignment(p) && memberName(p) === w.prop) return p.initializer;
    if (ts.isShorthandPropertyAssignment(p) && p.name.text === w.prop) return p.name;
  }
  return null;
}
const modesOf = (w) => (w.kind === "storage" ? w.modes : [w.method]);
for (let iter = 0, changed = true; changed && iter < 10; iter++) {
  changed = false;
  for (const { M, n, top } of CALLS) {
    if (!top) continue;
    for (const w of wrappersOf(M, n)) {
      const node = wrapperValueNode(n, w);
      if (!node || !ts.isIdentifier(node) || !top.params.has(node.text)) continue;
      for (const v of modesOf(w)) changed = registerWrapper(M, top, node.text, w.kind, v) || changed;
    }
  }
}
for (const { M, n, qual, top } of CALLS) {
  const line = startOf(M.sf, n);
  let warned = false;
  for (const w of wrappersOf(M, n)) {
    const node = wrapperValueNode(n, w);
    const v = node ? evalString(node, M) : null;
    if (v === null) {
      const isParam = node && ts.isIdentifier(node) && top?.params.has(node.text);
      if (!isParam && !warned) warn(M.rel, line, `Llamada a ${w.qual} con una ruta o clave que no es literal`);
      warned = true;
    } else if (w.kind === "fetch") {
      const p = apiPath(v);
      if (p) add(M.fetches, qual, { method: w.method, path: p, line });
    } else {
      for (const mode of w.modes) add(M.storage, qual, { key: v, mode, line });
    }
  }
}

// Output: modules.
function dedupeRefs(list) {
  const best = new Map();
  for (const r of list) {
    const k = `${r.target}|${r.kind}`;
    const b = best.get(k);
    if (!b || r.line < b.line) best.set(k, r);
  }
  return [...best.values()].sort((a, b) => a.line - b.line);
}
function finishModule(M) {
  const refs = {};
  for (const q of Object.keys(M.symbols)) refs[q] = [];
  for (const [q, list] of Object.entries(M.refs)) refs[q] = dedupeRefs(list);
  const out = {
    path: M.rel,
    doc: M.doc,
    loc: M.loc,
    client: M.client,
    server: M.server,
    imports: M.imports.sort((a, b) => a.line - b.line),
    exports: M.exports,
    reexports: M.reexports,
    symbols: M.symbols,
    refs,
    sql: M.sql,
    fetches: M.fetches,
    storage: M.storage,
    env: M.env,
  };
  if (M.special) out.special = M.special;
  return out;
}

// Routes (Next app router).
const PAGE_BASES = new Set(["page", "layout", "not-found", "loading", "error", "global-error", "template", "default", "route"]);
const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];
const up = (d) => (d.includes("/") ? d.slice(0, d.lastIndexOf("/")) : "");
const toParam = (s) =>
  s.replace(/^\[\[\.\.\.(.+)\]\]$/, "{...$1}").replace(/^\[\.\.\.(.+)\]$/, "{...$1}").replace(/^\[(.+)\]$/, "{$1}");
const isExportedConst = (M, k) => M.symbols[k]?.exported === true && M.consts[k] !== undefined;

const routable = [];
for (const M of mods) {
  if (!M.id.startsWith(`${cfg.pagesDir}/`)) continue;
  const segs = M.id.slice(cfg.pagesDir.length + 1).split("/");
  const base = segs.pop();
  if (!PAGE_BASES.has(base) || segs.some((s) => s.startsWith("_"))) continue;
  routable.push({ M, base, dirs: segs });
}
const layoutByDir = newObj();
for (const r of routable) if (r.base === "layout") layoutByDir[r.dirs.join("/")] = r.M.id;
function nearestLayout(dir) {
  for (let d = dir; ; d = up(d)) {
    if (Object.hasOwn(layoutByDir, d)) return layoutByDir[d];
    if (d === "") return null;
  }
}
function routeEndpoints(M, route) {
  const config = {};
  for (const k of ["dynamic", "runtime"]) {
    const v = isExportedConst(M, k) ? evalString(M.consts[k], M) : null;
    if (v !== null) config[k] = v;
  }
  const maxNode = isExportedConst(M, "maxDuration") ? M.consts.maxDuration : null;
  const maxDuration = maxNode && ts.isNumericLiteral(maxNode) ? Number(maxNode.text) : null;
  const out = [];
  for (const method of METHODS) {
    const symName = M.exports[method];
    const sym = symName && M.symbols[symName];
    if (!sym) continue;
    const e = {
      method,
      path: route,
      module: M.id,
      function: method,
      file: M.rel,
      line: sym.line,
      summary: sym.doc || M.doc,
      max_duration: maxDuration,
    };
    if (Object.keys(config).length) e.config = config;
    out.push(e);
  }
  return out;
}
const endpoints = [];
const pages = [];
for (const { M, base, dirs } of routable) {
  const dirKey = dirs.join("/");
  const route = `/${dirs.filter((s) => !(s.startsWith("(") && s.endsWith(")")) && !s.startsWith("@")).map(toParam).join("/")}`;
  if (base === "route") {
    endpoints.push(...routeEndpoints(M, route));
    continue;
  }
  const layout = base === "layout" ? (dirKey === "" ? null : nearestLayout(up(dirKey))) : nearestLayout(dirKey);
  pages.push({ route, kind: base === "global-error" ? "error" : base, module: M.id, file: M.rel, line: 1, client: M.client, layout });
}
endpoints.sort((a, b) => cmp(a.path, b.path) || cmp(a.method, b.method));
pages.sort((a, b) => cmp(a.route, b.route));

// Tests.
const TEST_FNS = new Set(["test", "it", "describe", "suite"]);
function testCall(sf, n) {
  const c = n.expression;
  let base;
  let mod = null;
  if (ts.isIdentifier(c)) {
    base = c.text;
  } else if (ts.isPropertyAccessExpression(c) && ts.isIdentifier(c.expression) && ["skip", "only", "todo"].includes(c.name.text)) {
    base = c.expression.text;
    mod = c.name.text;
  }
  if (!TEST_FNS.has(base)) return null;
  const first = n.arguments[0];
  if (!first || !(ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first))) return null;
  const optSkip = n.arguments.slice(1).some(
    (a) =>
      ts.isObjectLiteralExpression(a) &&
      a.properties.some((p) => ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === "skip" && p.initializer.kind === ts.SyntaxKind.TrueKeyword),
  );
  return {
    name: first.text,
    line: startOf(sf, n),
    kind: base === "describe" || base === "suite" ? "describe" : "test",
    skipped: mod === "skip" || mod === "todo" || optSkip,
  };
}
function testFileOut(rel) {
  const { text, sf } = parsed[rel];
  const all = [];
  const urls = [];
  const visit = (n) => {
    if (ts.isCallExpression(n)) {
      const t = testCall(sf, n);
      if (t) all.push(t);
    }
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n)) {
      const s = ts.isTemplateExpression(n) ? templateText(n, "{}") : n.text;
      if (s.startsWith("/api/")) urls.push(s.split("?")[0]);
    }
    n.forEachChild(visit);
  };
  visit(sf);
  const imports = sf.statements
    .filter((st) => ts.isImportDeclaration(st))
    .map((st) => resolveSpec(rel, st.moduleSpecifier.text).module)
    .filter(Boolean);
  return {
    path: rel,
    tests: all.filter((t) => t.kind === "test"),
    urls,
    imports,
    doc: fileDoc(text),
  };
}

// Markers: comments with TODO, FIXME, HACK or XXX.
const MARK = /\b(TODO|FIXME|HACK|XXX)\b/;
function markersOf(rel) {
  const { text, sf } = parsed[rel];
  const out = [];
  const seen = new Set();
  const visit = (n) => {
    const ranges = [...(ts.getLeadingCommentRanges(text, n.getFullStart()) ?? []), ...(ts.getTrailingCommentRanges(text, n.getEnd()) ?? [])];
    for (const r of ranges) {
      if (seen.has(r.pos)) continue;
      seen.add(r.pos);
      const raw = text.slice(r.pos, r.end);
      if (MARK.test(raw)) out.push({ file: rel, line: posLine(sf, r.pos), text: raw.replace(/\s+/g, " ").trim().slice(0, 200) });
    }
    n.forEachChild(visit);
  };
  visit(sf);
  return out;
}
const markers = [...cfg.files, ...cfg.testFiles].flatMap((rel) => markersOf(rel));

const modules = {};
for (const id of [...byId.keys()].sort()) modules[id] = finishModule(byId.get(id));
const out = {
  typescript: ts.version,
  modules,
  endpoints,
  pages,
  tests: cfg.testFiles.map((rel) => testFileOut(rel)),
  markers,
  warnings,
};
process.stdout.write(`${JSON.stringify(out)}\n`);
