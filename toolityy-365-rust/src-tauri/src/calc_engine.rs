use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
use std::time::Instant;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CalcRequest {
    pub cells: HashMap<String, String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CalcResponse {
    pub values: HashMap<String, String>,
    pub numeric: HashMap<String, f64>,
    pub evaluated_count: usize,
    pub elapsed_us: u128,
}

#[derive(Debug, Clone)]
enum Val {
    Num(f64),
    Str(String),
    Bool(bool),
    Err(String),
    Empty,
}

impl Val {
    fn as_num(&self) -> f64 {
        match self {
            Val::Num(n) => *n,
            Val::Bool(b) => if *b { 1.0 } else { 0.0 },
            Val::Str(s) => s.trim().replace(',', ".").replace(' ', "").parse::<f64>().unwrap_or(0.0),
            Val::Empty | Val::Err(_) => 0.0,
        }
    }

    fn as_bool(&self) -> bool {
        match self {
            Val::Bool(b) => *b,
            Val::Num(n) => *n != 0.0,
            Val::Str(s) => !s.is_empty() && !s.eq_ignore_ascii_case("false") && !s.eq_ignore_ascii_case("faux"),
            Val::Empty | Val::Err(_) => false,
        }
    }

    fn to_display(&self) -> String {
        match self {
            Val::Num(n) => {
                if n.is_nan() || n.is_infinite() {
                    "#DIV/0!".to_string()
                } else if (n - n.round()).abs() < 1e-10 && n.abs() < 1e15 {
                    format!("{}", n.round() as i64)
                } else {
                    let s = format!("{:.8}", n);
                    s.trim_end_matches('0').trim_end_matches('.').to_string()
                }
            }
            Val::Str(s) => s.clone(),
            Val::Bool(b) => if *b { "VRAI".into() } else { "FAUX".into() },
            Val::Err(e) => e.clone(),
            Val::Empty => String::new(),
        }
    }
}

pub fn col_to_index(col: &str) -> Option<usize> {
    let mut n: usize = 0;
    for ch in col.chars() {
        if !ch.is_ascii_alphabetic() {
            return None;
        }
        n = n * 26 + ((ch.to_ascii_uppercase() as u8 - b'A') as usize + 1);
    }
    if n == 0 { None } else { Some(n - 1) }
}

pub fn index_to_col(mut idx: usize) -> String {
    let mut out = Vec::new();
    let mut n = idx + 1;
    while n > 0 {
        let rem = (n - 1) % 26;
        out.push((b'A' + rem as u8) as char);
        n = (n - 1) / 26;
    }
    out.reverse();
    idx = out.len();
    let _ = idx;
    out.into_iter().collect()
}

fn parse_cell_ref(s: &str) -> Option<(usize, usize)> {
    let cleaned = s.replace('$', "").to_ascii_uppercase();
    let mut split = 0;
    for (i, ch) in cleaned.char_indices() {
        if ch.is_ascii_alphabetic() {
            split = i + 1;
        } else {
            break;
        }
    }
    if split == 0 || split == cleaned.len() {
        return None;
    }
    let col = col_to_index(&cleaned[..split])?;
    let row = cleaned[split..].parse::<usize>().ok()?;
    if row == 0 {
        return None;
    }
    Some((row - 1, col))
}

fn expand_range(a: &str, b: &str) -> Vec<String> {
    let (Some((r1, c1)), Some((r2, c2))) = (parse_cell_ref(a), parse_cell_ref(b)) else {
        return Vec::new();
    };
    let (rmin, rmax) = (r1.min(r2), r1.max(r2));
    let (cmin, cmax) = (c1.min(c2), c1.max(c2));
    let mut out = Vec::with_capacity(((rmax - rmin + 1) * (cmax - cmin + 1)).min(50_000));
    for r in rmin..=rmax {
        for c in cmin..=cmax {
            out.push(format!("{}{}", index_to_col(c), r + 1));
            if out.len() >= 50_000 {
                return out;
            }
        }
    }
    out
}

struct Evaluator<'a> {
    raw: &'a HashMap<String, String>,
    cache: HashMap<String, Val>,
    visiting: HashSet<String>,
}

impl<'a> Evaluator<'a> {
    fn new(raw: &'a HashMap<String, String>) -> Self {
        Self {
            raw,
            cache: HashMap::with_capacity(raw.len()),
            visiting: HashSet::new(),
        }
    }

    fn eval_cell(&mut self, key: &str) -> Val {
        let up = key.replace('$', "").to_ascii_uppercase();
        if let Some(v) = self.cache.get(&up) {
            return v.clone();
        }
        if !self.visiting.insert(up.clone()) {
            return Val::Err("#CIRC!".into());
        }

        let res = match self.raw.get(&up).or_else(|| self.raw.get(key)) {
            None => Val::Empty,
            Some(txt) => {
                let t = txt.trim();
                if t.is_empty() {
                    Val::Empty
                } else if let Some(expr) = t.strip_prefix('=') {
                    self.eval_expr(expr)
                } else if let Ok(n) = t.replace(',', ".").replace(' ', "").parse::<f64>() {
                    Val::Num(n)
                } else {
                    Val::Str(txt.clone())
                }
            }
        };

        self.visiting.remove(&up);
        self.cache.insert(up, res.clone());
        res
    }

    fn eval_expr(&mut self, expr: &str) -> Val {
        let tokens = tokenize(expr);
        let mut p = Parser {
            tokens: &tokens,
            pos: 0,
            eval: self,
        };
        p.parse_comparison()
    }

    fn eval_function(&mut self, name: &str, args: Vec<ArgItem>) -> Val {
        let up = name.to_ascii_uppercase();
        let collect_vals = |eval: &mut Self, items: &[ArgItem]| -> Vec<Val> {
            let mut out = Vec::new();
            for item in items {
                match item {
                    ArgItem::Value(v) => out.push(v.clone()),
                    ArgItem::Range(keys) => {
                        for k in keys {
                            out.push(eval.eval_cell(k));
                        }
                    }
                }
            }
            out
        };
        let collect_nums = |eval: &mut Self, items: &[ArgItem]| -> Vec<f64> {
            collect_vals(eval, items)
                .into_iter()
                .filter_map(|v| match v {
                    Val::Num(n) => Some(n),
                    Val::Bool(b) => Some(if b { 1.0 } else { 0.0 }),
                    Val::Str(s) => s.trim().replace(',', ".").parse::<f64>().ok(),
                    _ => None,
                })
                .collect()
        };

        match up.as_str() {
            "SUM" | "SOMME" => {
                let nums = collect_nums(self, &args);
                Val::Num(nums.iter().sum())
            }
            "AVERAGE" | "AVG" | "MOYENNE" => {
                let nums = collect_nums(self, &args);
                if nums.is_empty() { Val::Err("#DIV/0!".into()) } else { Val::Num(nums.iter().sum::<f64>() / nums.len() as f64) }
            }
            "MIN" => {
                let nums = collect_nums(self, &args);
                Val::Num(nums.into_iter().fold(f64::INFINITY, f64::min).min(if nums_empty_guard(&args) { 0.0 } else { f64::INFINITY }))
            }
            "MAX" => {
                let nums = collect_nums(self, &args);
                if nums.is_empty() { Val::Num(0.0) } else { Val::Num(nums.into_iter().fold(f64::NEG_INFINITY, f64::max)) }
            }
            "PRODUCT" | "PRODUIT" => {
                let nums = collect_nums(self, &args);
                if nums.is_empty() { Val::Num(0.0) } else { Val::Num(nums.iter().product()) }
            }
            "MEDIAN" | "MEDIANE" => {
                let mut nums = collect_nums(self, &args);
                if nums.is_empty() { return Val::Num(0.0); }
                nums.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
                let mid = nums.len() / 2;
                if nums.len() % 2 == 1 { Val::Num(nums[mid]) } else { Val::Num((nums[mid - 1] + nums[mid]) / 2.0) }
            }
            "STDEV" | "ECARTYPE" => {
                let nums = collect_nums(self, &args);
                if nums.len() < 2 { return Val::Err("#DIV/0!".into()); }
                let mean = nums.iter().sum::<f64>() / nums.len() as f64;
                let var = nums.iter().map(|x| (x - mean).powi(2)).sum::<f64>() / (nums.len() - 1) as f64;
                Val::Num(var.sqrt())
            }
            "COUNT" | "NB" => Val::Num(collect_nums(self, &args).len() as f64),
            "COUNTA" | "NBVAL" => {
                let cnt = collect_vals(self, &args)
                    .into_iter()
                    .filter(|v| !matches!(v, Val::Empty) && !v.to_display().is_empty())
                    .count();
                Val::Num(cnt as f64)
            }
            "IF" | "SI" => {
                let cond = args.first().map(|a| self.arg_to_val(a).as_bool()).unwrap_or(false);
                if cond {
                    args.get(1).map(|a| self.arg_to_val(a)).unwrap_or(Val::Bool(true))
                } else {
                    args.get(2).map(|a| self.arg_to_val(a)).unwrap_or(Val::Bool(false))
                }
            }
            "AND" | "ET" => {
                let vals = collect_vals(self, &args);
                Val::Bool(!vals.is_empty() && vals.iter().all(|v| v.as_bool()))
            }
            "OR" | "OU" => {
                let vals = collect_vals(self, &args);
                Val::Bool(vals.iter().any(|v| v.as_bool()))
            }
            "COUNTIF" | "NB.SI" => {
                if args.len() < 2 { return Val::Err("#ARGS!".into()); }
                let vals = collect_vals(self, &args[0..1]);
                let crit = self.arg_to_val(&args[1]).to_display();
                let count = vals.iter().filter(|v| matches_criteria(v, &crit)).count();
                Val::Num(count as f64)
            }
            "SUMIF" | "SOMME.SI" => {
                if args.len() < 2 { return Val::Err("#ARGS!".into()); }
                let vals = collect_vals(self, &args[0..1]);
                let crit = self.arg_to_val(&args[1]).to_display();
                let sum_vals = if args.len() >= 3 { collect_vals(self, &args[2..3]) } else { vals.clone() };
                let mut total = 0.0;
                for (i, v) in vals.iter().enumerate() {
                    if matches_criteria(v, &crit) {
                        if let Some(sv) = sum_vals.get(i) {
                            total += sv.as_num();
                        }
                    }
                }
                Val::Num(total)
            }
            "ROUND" | "ARRONDI" => {
                let n = args.first().map(|a| self.arg_to_val(a).as_num()).unwrap_or(0.0);
                let d = args.get(1).map(|a| self.arg_to_val(a).as_num() as i32).unwrap_or(0);
                let f = 10_f64.powi(d);
                Val::Num((n * f).round() / f)
            }
            "ABS" => Val::Num(args.first().map(|a| self.arg_to_val(a).as_num().abs()).unwrap_or(0.0)),
            "INT" | "ENT" => Val::Num(args.first().map(|a| self.arg_to_val(a).as_num().floor()).unwrap_or(0.0)),
            "SQRT" | "RACINE" => {
                let n = args.first().map(|a| self.arg_to_val(a).as_num()).unwrap_or(0.0);
                if n < 0.0 { Val::Err("#NUM!".into()) } else { Val::Num(n.sqrt()) }
            }
            "POWER" | "PUISSANCE" => {
                let a = args.first().map(|x| self.arg_to_val(x).as_num()).unwrap_or(0.0);
                let b = args.get(1).map(|x| self.arg_to_val(x).as_num()).unwrap_or(1.0);
                Val::Num(a.powf(b))
            }
            "MOD" => {
                let a = args.first().map(|x| self.arg_to_val(x).as_num()).unwrap_or(0.0);
                let b = args.get(1).map(|x| self.arg_to_val(x).as_num()).unwrap_or(1.0);
                if b == 0.0 { Val::Err("#DIV/0!".into()) } else { Val::Num(a % b) }
            }
            "CONCAT" | "CONCATENER" => {
                let s: String = collect_vals(self, &args).into_iter().map(|v| v.to_display()).collect();
                Val::Str(s)
            }
            "UPPER" | "MAJUSCULE" => Val::Str(args.first().map(|a| self.arg_to_val(a).to_display().to_uppercase()).unwrap_or_default()),
            "LOWER" | "MINUSCULE" => Val::Str(args.first().map(|a| self.arg_to_val(a).to_display().to_lowercase()).unwrap_or_default()),
            "LEN" | "NBCAR" => Val::Num(args.first().map(|a| self.arg_to_val(a).to_display().chars().count() as f64).unwrap_or(0.0)),
            "PI" => Val::Num(std::f64::consts::PI),
            "TODAY" | "AUJOURDHUI" => Val::Str(chrono::Local::now().format("%d/%m/%Y").to_string()),
            "NOW" | "MAINTENANT" => Val::Str(chrono::Local::now().format("%d/%m/%Y %H:%M").to_string()),
            _ => Val::Err(format!("#NOM?({})", up)),
        }
    }

    fn arg_to_val(&mut self, arg: &ArgItem) -> Val {
        match arg {
            ArgItem::Value(v) => v.clone(),
            ArgItem::Range(keys) => keys.first().map(|k| self.eval_cell(k)).unwrap_or(Val::Empty),
        }
    }
}

fn nums_empty_guard(args: &[ArgItem]) -> bool {
    args.is_empty()
}

fn matches_criteria(v: &Val, crit: &str) -> bool {
    let c = crit.trim();
    if let Some(rest) = c.strip_prefix(">=") {
        return rest.trim().replace(',', ".").parse::<f64>().map(|x| v.as_num() >= x).unwrap_or(false);
    }
    if let Some(rest) = c.strip_prefix("<=") {
        return rest.trim().replace(',', ".").parse::<f64>().map(|x| v.as_num() <= x).unwrap_or(false);
    }
    if let Some(rest) = c.strip_prefix("<>").or_else(|| c.strip_prefix("!=")) {
        return !v.to_display().eq_ignore_ascii_case(rest.trim());
    }
    if let Some(rest) = c.strip_prefix('>') {
        return rest.trim().replace(',', ".").parse::<f64>().map(|x| v.as_num() > x).unwrap_or(false);
    }
    if let Some(rest) = c.strip_prefix('<') {
        return rest.trim().replace(',', ".").parse::<f64>().map(|x| v.as_num() < x).unwrap_or(false);
    }
    if let Some(rest) = c.strip_prefix('=') {
        return v.to_display().eq_ignore_ascii_case(rest.trim());
    }
    v.to_display().eq_ignore_ascii_case(c)
}

#[derive(Debug, Clone)]
enum ArgItem {
    Value(Val),
    Range(Vec<String>),
}

#[derive(Debug, Clone, PartialEq)]
enum Tok {
    Num(f64),
    Str(String),
    Ident(String),
    Op(String),
    LParen,
    RParen,
    Sep,
    Colon,
}

fn tokenize(src: &str) -> Vec<Tok> {
    let chars: Vec<char> = src.chars().collect();
    let mut i = 0;
    let mut out = Vec::new();
    while i < chars.len() {
        let ch = chars[i];
        if ch.is_whitespace() {
            i += 1;
            continue;
        }
        if ch == '"' {
            i += 1;
            let mut s = String::new();
            while i < chars.len() && chars[i] != '"' {
                s.push(chars[i]);
                i += 1;
            }
            if i < chars.len() { i += 1; }
            out.push(Tok::Str(s));
            continue;
        }
        if ch.is_ascii_digit() || (ch == '.' && i + 1 < chars.len() && chars[i + 1].is_ascii_digit()) {
            let mut s = String::new();
            while i < chars.len() && (chars[i].is_ascii_digit() || chars[i] == '.') {
                s.push(chars[i]);
                i += 1;
            }
            if i < chars.len() && chars[i] == '%' {
                i += 1;
                out.push(Tok::Num(s.parse::<f64>().unwrap_or(0.0) / 100.0));
            } else {
                out.push(Tok::Num(s.parse::<f64>().unwrap_or(0.0)));
            }
            continue;
        }
        if ch.is_ascii_alphabetic() || ch == '$' || ch == '_' {
            let mut s = String::new();
            while i < chars.len() && (chars[i].is_ascii_alphanumeric() || chars[i] == '$' || chars[i] == '.' || chars[i] == '_') {
                s.push(chars[i]);
                i += 1;
            }
            out.push(Tok::Ident(s));
            continue;
        }
        if ch == '(' { out.push(Tok::LParen); i += 1; continue; }
        if ch == ')' { out.push(Tok::RParen); i += 1; continue; }
        if ch == ';' || ch == ',' { out.push(Tok::Sep); i += 1; continue; }
        if ch == ':' { out.push(Tok::Colon); i += 1; continue; }

        if i + 1 < chars.len() {
            let two: String = [ch, chars[i + 1]].iter().collect();
            if matches!(two.as_str(), ">=" | "<=" | "<>" | "!=" | "==") {
                out.push(Tok::Op(two));
                i += 2;
                continue;
            }
        }
        out.push(Tok::Op(ch.to_string()));
        i += 1;
    }
    out
}

struct Parser<'a, 'b> {
    tokens: &'a [Tok],
    pos: usize,
    eval: &'a mut Evaluator<'b>,
}

impl<'a, 'b> Parser<'a, 'b> {
    fn peek(&self) -> Option<&Tok> {
        self.tokens.get(self.pos)
    }

    fn next(&mut self) -> Option<Tok> {
        let t = self.tokens.get(self.pos).cloned();
        if t.is_some() { self.pos += 1; }
        t
    }

    fn parse_comparison(&mut self) -> Val {
        let mut left = self.parse_concat();
        while let Some(Tok::Op(op)) = self.peek().cloned() {
            if !matches!(op.as_str(), "=" | "==" | "<>" | "!=" | "<" | "<=" | ">" | ">=") {
                break;
            }
            self.next();
            let right = self.parse_concat();
            let b = match op.as_str() {
                "=" | "==" => match (&left, &right) {
                    (Val::Num(a), Val::Num(b)) => (a - b).abs() < 1e-10,
                    _ => left.to_display().eq_ignore_ascii_case(&right.to_display()),
                },
                "<>" | "!=" => match (&left, &right) {
                    (Val::Num(a), Val::Num(b)) => (a - b).abs() >= 1e-10,
                    _ => !left.to_display().eq_ignore_ascii_case(&right.to_display()),
                },
                "<" => left.as_num() < right.as_num(),
                "<=" => left.as_num() <= right.as_num(),
                ">" => left.as_num() > right.as_num(),
                ">=" => left.as_num() >= right.as_num(),
                _ => false,
            };
            left = Val::Bool(b);
        }
        left
    }

    fn parse_concat(&mut self) -> Val {
        let mut left = self.parse_add_sub();
        while matches!(self.peek(), Some(Tok::Op(op)) if op == "&") {
            self.next();
            let right = self.parse_add_sub();
            left = Val::Str(format!("{}{}", left.to_display(), right.to_display()));
        }
        left
    }

    fn parse_add_sub(&mut self) -> Val {
        let mut left = self.parse_mul_div();
        while let Some(Tok::Op(op)) = self.peek().cloned() {
            if op != "+" && op != "-" { break; }
            self.next();
            let right = self.parse_mul_div();
            left = if op == "+" {
                Val::Num(left.as_num() + right.as_num())
            } else {
                Val::Num(left.as_num() - right.as_num())
            };
        }
        left
    }

    fn parse_mul_div(&mut self) -> Val {
        let mut left = self.parse_pow();
        while let Some(Tok::Op(op)) = self.peek().cloned() {
            if op != "*" && op != "/" { break; }
            self.next();
            let right = self.parse_pow();
            left = if op == "*" {
                Val::Num(left.as_num() * right.as_num())
            } else {
                let d = right.as_num();
                if d == 0.0 { Val::Err("#DIV/0!".into()) } else { Val::Num(left.as_num() / d) }
            };
        }
        left
    }

    fn parse_pow(&mut self) -> Val {
        let left = self.parse_unary();
        if matches!(self.peek(), Some(Tok::Op(op)) if op == "^") {
            self.next();
            let right = self.parse_pow();
            return Val::Num(left.as_num().powf(right.as_num()));
        }
        left
    }

    fn parse_unary(&mut self) -> Val {
        if let Some(Tok::Op(op)) = self.peek().cloned() {
            if op == "-" {
                self.next();
                return Val::Num(-self.parse_unary().as_num());
            }
            if op == "+" {
                self.next();
                return Val::Num(self.parse_unary().as_num());
            }
        }
        self.parse_primary()
    }

    fn parse_primary(&mut self) -> Val {
        match self.next() {
            Some(Tok::Num(n)) => Val::Num(n),
            Some(Tok::Str(s)) => Val::Str(s),
            Some(Tok::LParen) => {
                let v = self.parse_comparison();
                if matches!(self.peek(), Some(Tok::RParen)) { self.next(); }
                v
            }
            Some(Tok::Ident(id)) => {
                if matches!(self.peek(), Some(Tok::LParen)) {
                    self.next(); // consume '('
                    let mut args = Vec::new();
                    if !matches!(self.peek(), Some(Tok::RParen)) {
                        loop {
                            // Check if this argument is a Range A1:B5
                            if let (Some(Tok::Ident(a)), Some(Tok::Colon), Some(Tok::Ident(b))) = (
                                self.tokens.get(self.pos).cloned(),
                                self.tokens.get(self.pos + 1).cloned(),
                                self.tokens.get(self.pos + 2).cloned(),
                            ) {
                                self.pos += 3;
                                args.push(ArgItem::Range(expand_range(&a, &b)));
                            } else {
                                let v = self.parse_comparison();
                                args.push(ArgItem::Value(v));
                            }
                            if matches!(self.peek(), Some(Tok::Sep)) {
                                self.next();
                            } else {
                                break;
                            }
                        }
                    }
                    if matches!(self.peek(), Some(Tok::RParen)) { self.next(); }
                    self.eval.eval_function(&id, args)
                } else if id.eq_ignore_ascii_case("TRUE") || id.eq_ignore_ascii_case("VRAI") {
                    Val::Bool(true)
                } else if id.eq_ignore_ascii_case("FALSE") || id.eq_ignore_ascii_case("FAUX") {
                    Val::Bool(false)
                } else if parse_cell_ref(&id).is_some() {
                    self.eval.eval_cell(&id)
                } else {
                    Val::Err(format!("#NOM?({})", id))
                }
            }
            _ => Val::Empty,
        }
    }
}

pub fn evaluate_sheet_rust(req: CalcRequest) -> CalcResponse {
    let t0 = Instant::now();
    // Normalize keys to uppercase
    let mut normalized = HashMap::with_capacity(req.cells.len());
    for (k, v) in req.cells {
        normalized.insert(k.to_ascii_uppercase(), v);
    }
    let keys: Vec<String> = normalized.keys().cloned().collect();
    let mut evaluator = Evaluator::new(&normalized);

    let mut values = HashMap::with_capacity(keys.len());
    let mut numeric = HashMap::new();
    for k in &keys {
        let v = evaluator.eval_cell(k);
        if let Val::Num(n) = &v {
            if n.is_finite() {
                numeric.insert(k.clone(), *n);
            }
        }
        values.insert(k.clone(), v.to_display());
    }

    CalcResponse {
        evaluated_count: keys.len(),
        values,
        numeric,
        elapsed_us: t0.elapsed().as_micros(),
    }
}
