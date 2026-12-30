/**
 * Tiny safe expression evaluator for interactive illustrations (no eval/new Function,
 * so it runs under strict content security policies).
 * Supports: numbers, variables, + - * / ^, unary -, comparisons (< <= > >= == !=), parentheses,
 * functions: min max abs round(x,d) pow sqrt if(c,a,b) npv(rate, cf1, cf2…) irr(cf0, cf1…)
 * pv(rate,n,pmt[,fv]) fv(rate,n,pmt[,pv]) pmt(rate,n,pv[,fv]) sum(…)
 * Finance functions follow Excel's sign and timing conventions.
 */
type Tok = { t: "num"; v: number } | { t: "id"; v: string } | { t: "op"; v: string } | { t: "(" } | { t: ")" } | { t: "," };

function tokenize(s: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      const m = s.slice(i).match(/^(?:\d[\d_]*)?\.?\d*(?:[eE][+-]?\d+)?/)!;
      out.push({ t: "num", v: Number(m[0].replace(/_/g, "")) }); i += m[0].length; continue;
    }
    if (/[A-Za-z_]/.test(c)) { let j = i; while (j < s.length && /[A-Za-z0-9_]/.test(s[j])) j++; out.push({ t: "id", v: s.slice(i, j) }); i = j; continue; }
    const two = s.slice(i, i + 2);
    if (["<=", ">=", "==", "!="].includes(two)) { out.push({ t: "op", v: two }); i += 2; continue; }
    if ("+-*/^<>".includes(c)) { out.push({ t: "op", v: c }); i++; continue; }
    if (c === "(") { out.push({ t: "(" }); i++; continue; }
    if (c === ")") { out.push({ t: ")" }); i++; continue; }
    if (c === ",") { out.push({ t: "," }); i++; continue; }
    throw new Error(`Unexpected "${c}" in expression: ${s}`);
  }
  return out;
}

export function npv(rate: number, ...cfs: number[]): number { return cfs.reduce((a, cf, k) => a + cf / Math.pow(1 + rate, k + 1), 0); }
export function irr(...cfs: number[]): number {
  const f = (r: number) => cfs.reduce((a, cf, k) => a + cf / Math.pow(1 + r, k), 0);
  let lo = -0.99, hi = 10;
  if (f(lo) * f(hi) > 0) return NaN;
  for (let k = 0; k < 200; k++) { const mid = (lo + hi) / 2; if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid; }
  return (lo + hi) / 2;
}
export function pv(rate: number, n: number, pmt: number, fv = 0): number {
  if (rate === 0) return -(pmt * n + fv);
  return -(pmt * (1 - Math.pow(1 + rate, -n)) / rate + fv * Math.pow(1 + rate, -n));
}
export function fv(rate: number, n: number, pmt: number, pvv = 0): number {
  if (rate === 0) return -(pvv + pmt * n);
  return -(pvv * Math.pow(1 + rate, n) + pmt * (Math.pow(1 + rate, n) - 1) / rate);
}
export function pmt(rate: number, n: number, pvv: number, fvv = 0): number {
  if (rate === 0) return -(pvv + fvv) / n;
  const f = Math.pow(1 + rate, n);
  return -(rate * (pvv * f + fvv)) / (f - 1);
}

const FN: Record<string, (...a: number[]) => number> = {
  min: Math.min, max: Math.max, abs: Math.abs, pow: Math.pow, sqrt: Math.sqrt,
  round: (x, d = 0) => { const m = Math.pow(10, d); return Math.round(x * m) / m; },
  if: (c, a, b) => (c ? a : b), sum: (...a) => a.reduce((x, y) => x + y, 0),
  npv, irr, pv, fv, pmt,
};
const PREC: Record<string, number> = { "<": 1, "<=": 1, ">": 1, ">=": 1, "==": 1, "!=": 1, "+": 2, "-": 2, "*": 3, "/": 3, "^": 4 };

type Node = { k: "n"; v: number } | { k: "v"; n: string } | { k: "u"; a: Node } | { k: "b"; op: string; l: Node; r: Node } | { k: "f"; n: string; args: Node[] };

function parse(tokens: Tok[]): Node {
  let p = 0;
  const peek = () => tokens[p];
  function primary(): Node {
    const tk = tokens[p++];
    if (!tk) throw new Error("Unexpected end of expression");
    if (tk.t === "num") return { k: "n", v: tk.v };
    if (tk.t === "op" && tk.v === "-") return { k: "u", a: expr(4) };
    if (tk.t === "(") { const e = expr(0); if (tokens[p++]?.t !== ")") throw new Error("Missing )"); return e; }
    if (tk.t === "id") {
      if (peek()?.t === "(") {
        p++;
        const args: Node[] = [];
        if (peek()?.t !== ")") { for (;;) { args.push(expr(0)); if (peek()?.t === ",") { p++; continue; } break; } }
        if (tokens[p++]?.t !== ")") throw new Error(`Missing ) after ${tk.v}(`);
        if (!FN[tk.v]) throw new Error(`Unknown function ${tk.v}`);
        return { k: "f", n: tk.v, args };
      }
      return { k: "v", n: tk.v };
    }
    throw new Error("Unexpected token");
  }
  function expr(minPrec: number): Node {
    let left = primary();
    for (;;) {
      const tk = peek();
      if (!tk || tk.t !== "op") break;
      const prec = PREC[tk.v];
      if (prec < minPrec || prec === undefined) break;
      p++;
      const right = expr(tk.v === "^" ? prec : prec + 1);
      left = { k: "b", op: tk.v, l: left, r: right };
    }
    return left;
  }
  const e = expr(0);
  if (p !== tokens.length) throw new Error("Unexpected trailing tokens");
  return e;
}

function run(n: Node, vars: Record<string, number>): number {
  switch (n.k) {
    case "n": return n.v;
    case "v": { if (!(n.n in vars)) throw new Error(`Unknown variable ${n.n}`); return vars[n.n]; }
    case "u": return -run(n.a, vars);
    case "f": return FN[n.n](...n.args.map((a) => run(a, vars)));
    case "b": {
      const l = run(n.l, vars), r = run(n.r, vars);
      switch (n.op) {
        case "+": return l + r; case "-": return l - r; case "*": return l * r; case "/": return l / r; case "^": return Math.pow(l, r);
        case "<": return +(l < r); case "<=": return +(l <= r); case ">": return +(l > r); case ">=": return +(l >= r);
        case "==": return +(Math.abs(l - r) < 1e-9); case "!=": return +(Math.abs(l - r) >= 1e-9);
      }
    }
  }
  throw new Error("Bad node");
}

const cache = new Map<string, Node>();
export function evaluate(src: string, vars: Record<string, number>): number {
  let ast = cache.get(src);
  if (!ast) { ast = parse(tokenize(src)); cache.set(src, ast); }
  return run(ast, vars);
}

/** Evaluate a list of named formulas in order, so later ones can use earlier ones. */
export function evaluateAll(defs: { id: string; expr: string }[], inputs: Record<string, number>): Record<string, number> {
  const vars = { ...inputs };
  for (const d of defs) vars[d.id] = evaluate(d.expr, vars);
  return vars;
}
