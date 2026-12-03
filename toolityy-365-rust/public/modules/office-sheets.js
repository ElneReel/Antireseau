/* Toolityy Sheets — Tableur complet façon Excel / Google Sheets
 * 100 % local, moteur de formules FR/EN, graphiques HD, multi-feuilles, import CSV/JSON, export vrai .XLSX (OOXML via JSZip) / CSV / JSON / PDF.
 */
(() => {
  'use strict';

  const AUTOSAVE_KEY = 'toolityy_office_sheets_v1';
  const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
  const escXml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function colToLetter(c) {
    let s = '', n = c + 1;
    while (n > 0) {
      const rem = (n - 1) % 26;
      s = String.fromCharCode(65 + rem) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }
  function letterToCol(str) {
    let n = 0;
    const up = str.toUpperCase();
    for (let i = 0; i < up.length; i++) n = n * 26 + (up.charCodeAt(i) - 64);
    return n - 1;
  }
  function cellKey(r, c) { return `${colToLetter(c)}${r + 1}`; }
  function parseRef(ref) {
    const m = String(ref).toUpperCase().match(/^\$?([A-Z]+)\$?(\d+)$/);
    if (!m) return null;
    return { r: parseInt(m[2], 10) - 1, c: letterToCol(m[1]) };
  }

  // Formula evaluation engine (supports French & English Excel functions!)
  function evaluateSheet(sheet) {
    const cache = {};
    const visiting = new Set();

    const getRaw = (r, c) => {
      const cell = sheet.cells[cellKey(r, c)];
      return cell ? (cell.v ?? '') : '';
    };

    const expandRange = (a, b) => {
      const p1 = parseRef(a), p2 = parseRef(b);
      if (!p1 || !p2) return [];
      const vals = [];
      for (let r = Math.min(p1.r, p2.r); r <= Math.max(p1.r, p2.r); r++) {
        for (let c = Math.min(p1.c, p2.c); c <= Math.max(p1.c, p2.c); c++) {
          vals.push(evalCell(r, c));
        }
      }
      return vals;
    };

    const toNum = (v) => {
      if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
      const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.'));
      return Number.isFinite(n) ? n : 0;
    };

    const splitArgs = (str) => {
      const args = [];
      let cur = '', depth = 0, inQ = false;
      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        if (ch === '"') inQ = !inQ;
        if (!inQ) {
          if (ch === '(') depth++;
          else if (ch === ')') depth--;
          else if ((ch === ',' || ch === ';') && depth === 0) {
            args.push(cur.trim());
            cur = '';
            continue;
          }
        }
        cur += ch;
      }
      if (cur.trim() !== '') args.push(cur.trim());
      return args;
    };

    const evalExpr = (expr) => {
      let s = String(expr || '').trim();
      if (!s) return '';
      if (s.startsWith('"') && s.endsWith('"')) return s.slice(1, -1);

      // Resolve function calls from innermost to outermost
      let guard = 0;
      while (/[A-ZÀ-Ÿ_.][A-ZÀ-Ÿ0-9_.]*\([^()]*\)/i.test(s) && guard++ < 40) {
        s = s.replace(/([A-ZÀ-Ÿ_.][A-ZÀ-Ÿ0-9_.]*)\(([^()]*)\)/gi, (_, fnRaw, argStr) => {
          const fn = fnRaw.toUpperCase();
          const args = splitArgs(argStr);
          const collectNums = () => {
            const nums = [];
            for (const a of args) {
              if (a.includes(':')) {
                const [r1, r2] = a.split(':');
                expandRange(r1, r2).forEach((v) => {
                  const n = parseFloat(String(v).replace(',', '.'));
                  if (v !== '' && Number.isFinite(n)) nums.push(n);
                });
              } else {
                const v = evalExpr(a);
                const n = parseFloat(String(v).replace(',', '.'));
                if (v !== '' && Number.isFinite(n)) nums.push(n);
              }
            }
            return nums;
          };
          const collectAll = () => {
            const out = [];
            for (const a of args) {
              if (a.includes(':')) {
                const [r1, r2] = a.split(':');
                out.push(...expandRange(r1, r2));
              } else out.push(evalExpr(a));
            }
            return out;
          };

          if (fn === 'SOMME' || fn === 'SUM') return String(collectNums().reduce((a, b) => a + b, 0));
          if (fn === 'MOYENNE' || fn === 'AVERAGE') {
            const n = collectNums();
            return n.length ? String(n.reduce((a, b) => a + b, 0) / n.length) : '0';
          }
          if (fn === 'MIN') { const n = collectNums(); return n.length ? String(Math.min(...n)) : '0'; }
          if (fn === 'MAX') { const n = collectNums(); return n.length ? String(Math.max(...n)) : '0'; }
          if (fn === 'NB' || fn === 'COUNT') return String(collectNums().length);
          if (fn === 'NBVAL' || fn === 'COUNTA') return String(collectAll().filter((v) => String(v).trim() !== '').length);
          if (fn === 'ABS') return String(Math.abs(toNum(evalExpr(args[0]))));
          if (fn === 'RACINE' || fn === 'SQRT') return String(Math.sqrt(Math.max(0, toNum(evalExpr(args[0])))));
          if (fn === 'PUISSANCE' || fn === 'POWER') return String(Math.pow(toNum(evalExpr(args[0])), toNum(evalExpr(args[1]))));
          if (fn === 'ARRONDI' || fn === 'ROUND') {
            const p = Math.pow(10, toNum(evalExpr(args[1] || '0')));
            return String(Math.round(toNum(evalExpr(args[0])) * p) / p);
          }
          if (fn === 'SI' || fn === 'IF') {
            const cond = evalCondition(args[0]);
            const res = evalExpr(cond ? (args[1] ?? '""') : (args[2] ?? '""'));
            return typeof res === 'number' ? String(res) : JSON.stringify(String(res));
          }
          if (fn === 'NB.SI' || fn === 'COUNTIF') {
            const [r1, r2] = (args[0] || '').split(':');
            const crit = String(evalExpr(args[1] || '')).replace(/^"|"$/g, '');
            const vals = r2 ? expandRange(r1, r2) : [evalExpr(args[0])];
            return String(vals.filter((v) => matchCriteria(v, crit)).length);
          }
          if (fn === 'SOMME.SI' || fn === 'SUMIF') {
            const [r1, r2] = (args[0] || '').split(':');
            const crit = String(evalExpr(args[1] || '')).replace(/^"|"$/g, '');
            const [s1, s2] = (args[2] || args[0] || '').split(':');
            const vals = r2 ? expandRange(r1, r2) : [];
            const sums = s2 ? expandRange(s1, s2) : vals;
            let tot = 0;
            vals.forEach((v, i) => { if (matchCriteria(v, crit)) tot += toNum(sums[i]); });
            return String(tot);
          }
          if (fn === 'CONCAT' || fn === 'CONCATENER' || fn === 'CONCATENATE') {
            return JSON.stringify(collectAll().map((v) => String(v)).join(''));
          }
          if (fn === 'MAJUSCULE' || fn === 'UPPER') return JSON.stringify(String(evalExpr(args[0])).toUpperCase());
          if (fn === 'MINUSCULE' || fn === 'LOWER') return JSON.stringify(String(evalExpr(args[0])).toLowerCase());
          if (fn === 'NBCAR' || fn === 'LEN') return String(String(evalExpr(args[0])).length);
          if (fn === 'AUJOURDHUI' || fn === 'TODAY') return JSON.stringify(new Date().toLocaleDateString('fr-FR'));
          if (fn === 'MAINTENANT' || fn === 'NOW') return JSON.stringify(new Date().toLocaleString('fr-FR'));
          return '0';
        });
      }

      if (s.startsWith('"') && s.endsWith('"') && s.indexOf('"', 1) === s.length - 1) return s.slice(1, -1);

      // Replace cell references A1, B12...
      const replaced = s.replace(/\$?[A-Z]+\$?\d+/gi, (ref) => {
        const p = parseRef(ref);
        if (!p) return '0';
        const val = evalCell(p.r, p.c);
        const n = parseFloat(String(val).replace(',', '.'));
        return (val !== '' && Number.isFinite(n)) ? String(n) : '0';
      });

      // Safe arithmetic evaluator (no eval/Function!)
      const arith = replaced.replace(/\^/g, '**').replace(/,/g, '.');
      if (/^[0-9+\-*/().\s*]+$/.test(arith)) {
        try {
          const val = parseArith(arith);
          return Number.isFinite(val) ? val : '#ERR';
        } catch {
          return '#ERR';
        }
      }
      return replaced.replace(/^"|"$/g, '');
    };

    const matchCriteria = (v, crit) => {
      const m = crit.match(/^(>=|<=|<>|!=|>|<|=)?(.*)$/);
      const op = (m && m[1]) || '=';
      const rhs = (m && m[2]) || '';
      const lv = toNum(v), rv = toNum(rhs);
      if (op === '>') return lv > rv;
      if (op === '<') return lv < rv;
      if (op === '>=') return lv >= rv;
      if (op === '<=') return lv <= rv;
      if (op === '<>' || op === '!=') return String(v).toLowerCase() !== rhs.toLowerCase();
      return String(v).toLowerCase() === rhs.toLowerCase();
    };

    const evalCondition = (condStr) => {
      const m = String(condStr || '').match(/^(.+?)(>=|<=|<>|!=|=|>|<)(.+)$/);
      if (!m) return !!toNum(evalExpr(condStr));
      const l = evalExpr(m[1]), r = evalExpr(m[3]), op = m[2];
      const ln = parseFloat(String(l).replace(',', '.')), rn = parseFloat(String(r).replace(',', '.'));
      const bothNum = Number.isFinite(ln) && Number.isFinite(rn);
      if (op === '>') return bothNum && ln > rn;
      if (op === '<') return bothNum && ln < rn;
      if (op === '>=') return bothNum && ln >= rn;
      if (op === '<=') return bothNum && ln <= rn;
      if (op === '<>' || op === '!=') return String(l) !== String(r);
      return bothNum ? ln === rn : String(l).toLowerCase() === String(r).toLowerCase();
    };

    // Pure recursive-descent arithmetic parser (CSP-safe, zero eval!)
    function parseArith(input) {
      const tokens = input.match(/\d+(?:\.\d+)?|\*\*|[+\-*/()]/g) || [];
      let pos = 0;
      const peek = () => tokens[pos];
      const next = () => tokens[pos++];
      const parseAdd = () => {
        let left = parseMul();
        while (peek() === '+' || peek() === '-') {
          const op = next();
          const right = parseMul();
          left = op === '+' ? left + right : left - right;
        }
        return left;
      };
      const parseMul = () => {
        let left = parsePow();
        while (peek() === '*' || peek() === '/') {
          const op = next();
          const right = parsePow();
          left = op === '*' ? left * right : (right === 0 ? NaN : left / right);
        }
        return left;
      };
      const parsePow = () => {
        let left = parseUnary();
        while (peek() === '**') { next(); left = Math.pow(left, parseUnary()); }
        return left;
      };
      const parseUnary = () => {
        if (peek() === '-') { next(); return -parseUnary(); }
        if (peek() === '+') { next(); return parseUnary(); }
        if (peek() === '(') { next(); const v = parseAdd(); if (peek() === ')') next(); return v; }
        return parseFloat(next());
      };
      return parseAdd();
    }

    function evalCell(r, c) {
      const k = cellKey(r, c);
      if (k in cache) return cache[k];
      if (visiting.has(k)) return '#CYCLE';
      visiting.add(k);
      const raw = getRaw(r, c);
      let res = raw;
      if (typeof raw === 'string' && raw.startsWith('=')) {
        res = evalExpr(raw.slice(1));
      }
      visiting.delete(k);
      cache[k] = res;
      return res;
    }

    for (let r = 0; r < sheet.rows; r++) {
      for (let c = 0; c < sheet.cols; c++) {
        if (sheet.cells[cellKey(r, c)]) evalCell(r, c);
      }
    }
    return cache;
  }

  function formatDisplay(val, fmt) {
    if (val === '' || val == null) return '';
    const n = typeof val === 'number' ? val : parseFloat(String(val).replace(',', '.'));
    if (!Number.isFinite(n) || typeof val === 'string' && !/^-?\d+([.,]\d+)?$/.test(val.trim())) return String(val);
    if (fmt === 'eur') return `${n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
    if (fmt === 'usd') return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (fmt === 'pct') return `${(n * 100).toFixed(1)} %`;
    if (fmt === 'num2') return n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return Number.isInteger(n) ? String(n) : String(Math.round(n * 10000) / 10000);
  }

  // Export real Excel OOXML (.xlsx) via JSZip!
  async function exportRealXlsx(sheets) {
    if (!window.JSZip) throw new Error('JSZip missing');
    const zip = new window.JSZip();
    const sheetEntries = [];
    const rels = [];
    const overrides = [];

    sheets.forEach((sh, idx) => {
      const id = idx + 1;
      const computed = evaluateSheet(sh);
      const rowXmls = [];
      for (let r = 0; r < sh.rows; r++) {
        const cellXmls = [];
        for (let c = 0; c < sh.cols; c++) {
          const k = cellKey(r, c);
          const cell = sh.cells[k];
          if (!cell || (cell.v === '' || cell.v == null)) continue;
          const raw = String(cell.v);
          const val = computed[k];
          if (raw.startsWith('=')) {
            const num = parseFloat(val);
            const fXml = `<f>${escXml(raw.slice(1))}</f>`;
            const vXml = Number.isFinite(num) ? `<v>${num}</v>` : '';
            cellXmls.push(`<c r="${k}">${fXml}${vXml}</c>`);
          } else if (/^-?\d+(\.\d+)?$/.test(raw.trim())) {
            cellXmls.push(`<c r="${k}"><v>${raw.trim()}</v></c>`);
          } else {
            cellXmls.push(`<c r="${k}" t="inlineStr"><is><t>${escXml(raw)}</t></is></c>`);
          }
        }
        if (cellXmls.length) rowXmls.push(`<row r="${r + 1}">${cellXmls.join('')}</row>`);
      }
      zip.file(`xl/worksheets/sheet${id}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rowXmls.join('')}</sheetData></worksheet>`);
      sheetEntries.push(`<sheet name="${escXml(sh.name)}" sheetId="${id}" r:id="rId${id}"/>`);
      rels.push(`<Relationship Id="rId${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${id}.xml"/>`);
      overrides.push(`<Override PartName="/xl/worksheets/sheet${id}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`);
    });

    zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${overrides.join('')}</Types>`);
    zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    zip.file('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheetEntries.join('')}</sheets></workbook>`);
    zip.file('xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`);
    return await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  function makeBudgetTemplate() {
    return {
      title: 'budget-mensuel-2026',
      sheets: [{
        name: 'Budget',
        rows: 24,
        cols: 10,
        cells: {
          A1: { v: 'Poste de dépense', b: true, bg: '#1d4ed8', color: '#ffffff' },
          B1: { v: 'Prévu', b: true, bg: '#1d4ed8', color: '#ffffff', align: 'right' },
          C1: { v: 'Réel', b: true, bg: '#1d4ed8', color: '#ffffff', align: 'right' },
          D1: { v: 'Écart', b: true, bg: '#1d4ed8', color: '#ffffff', align: 'right' },
          A2: { v: 'Loyer / Logement' }, B2: { v: '850', fmt: 'eur' }, C2: { v: '850', fmt: 'eur' }, D2: { v: '=B2-C2', fmt: 'eur' },
          A3: { v: 'Courses & Alimentation' }, B3: { v: '420', fmt: 'eur' }, C3: { v: '395', fmt: 'eur' }, D3: { v: '=B3-C3', fmt: 'eur' },
          A4: { v: 'Transports' }, B4: { v: '120', fmt: 'eur' }, C4: { v: '110', fmt: 'eur' }, D4: { v: '=B4-C4', fmt: 'eur' },
          A5: { v: 'Abonnements & Internet' }, B5: { v: '90', fmt: 'eur' }, C5: { v: '88', fmt: 'eur' }, D5: { v: '=B5-C5', fmt: 'eur' },
          A6: { v: 'Loisirs & Sorties' }, B6: { v: '200', fmt: 'eur' }, C6: { v: '240', fmt: 'eur' }, D6: { v: '=B6-C6', fmt: 'eur' },
          A7: { v: 'TOTAL', b: true, bg: '#e2e8f0' },
          B7: { v: '=SOMME(B2:B6)', b: true, bg: '#e2e8f0', fmt: 'eur' },
          C7: { v: '=SOMME(C2:C6)', b: true, bg: '#e2e8f0', fmt: 'eur' },
          D7: { v: '=SOMME(D2:D6)', b: true, bg: '#e2e8f0', fmt: 'eur' },
          A9: { v: 'Moyenne par poste', i: true }, B9: { v: '=MOYENNE(B2:B6)', fmt: 'eur' }, C9: { v: '=MOYENNE(C2:C6)', fmt: 'eur' }
        }
      }]
    };
  }

  function makeInvoicesTemplate() {
    return {
      title: 'suivi-factures-tva',
      sheets: [{
        name: 'Factures',
        rows: 24,
        cols: 10,
        cells: {
          A1: { v: 'Client / Projet', b: true, bg: '#059669', color: '#ffffff' },
          B1: { v: 'Qté', b: true, bg: '#059669', color: '#ffffff', align: 'right' },
          C1: { v: 'PU HT', b: true, bg: '#059669', color: '#ffffff', align: 'right' },
          D1: { v: 'Total HT', b: true, bg: '#059669', color: '#ffffff', align: 'right' },
          E1: { v: 'TVA 20%', b: true, bg: '#059669', color: '#ffffff', align: 'right' },
          F1: { v: 'Total TTC', b: true, bg: '#059669', color: '#ffffff', align: 'right' },
          A2: { v: 'Site Web Vitrine' }, B2: { v: '1' }, C2: { v: '1200', fmt: 'eur' }, D2: { v: '=B2*C2', fmt: 'eur' }, E2: { v: '=D2*0.2', fmt: 'eur' }, F2: { v: '=D2+E2', fmt: 'eur' },
          A3: { v: 'Design Logo & Charte' }, B3: { v: '1' }, C3: { v: '450', fmt: 'eur' }, D3: { v: '=B3*C3', fmt: 'eur' }, E3: { v: '=D3*0.2', fmt: 'eur' }, F3: { v: '=D3+E3', fmt: 'eur' },
          A4: { v: 'Maintenance mensuelle' }, B4: { v: '3' }, C4: { v: '150', fmt: 'eur' }, D4: { v: '=B4*C4', fmt: 'eur' }, E4: { v: '=D4*0.2', fmt: 'eur' }, F4: { v: '=D4+E4', fmt: 'eur' },
          A6: { v: 'TOTAL GÉNÉRAL', b: true, bg: '#dcfce7' }, D6: { v: '=SOMME(D2:D4)', b: true, bg: '#dcfce7', fmt: 'eur' }, E6: { v: '=SOMME(E2:E4)', b: true, bg: '#dcfce7', fmt: 'eur' }, F6: { v: '=SOMME(F2:F4)', b: true, bg: '#dcfce7', fmt: 'eur' }
        }
      }]
    };
  }

  window.renderOfficeSheetsTool = function renderOfficeSheetsTool(root, helpers) {
    const { $, $$, showToast, downloadBlob, incrementProcessed } = helpers;
    const panel = root.closest('.workspace-panel');
    if (panel) panel.classList.add('studio-mode');

    let book = null;
    try { book = JSON.parse(localStorage.getItem(AUTOSAVE_KEY) || 'null'); } catch {}
    if (!book || !book.sheets || !book.sheets.length) book = makeBudgetTemplate();

    let activeSheetIdx = 0;
    let selR = 0, selC = 0;

    root.innerHTML = `
      <div id="osShell" class="studio-shell gdoc-studio">
        <div class="gdoc-header">
          <div class="gdoc-header-left">
            <div class="gdoc-logo-badge" style="background:linear-gradient(135deg,#059669,#10b981);">XLS</div>
            <div class="gdoc-title-block">
              <div class="gdoc-title-row">
                <input type="text" class="gdoc-doc-name" id="osBookTitle" value="${escHtml(book.title || 'classeur')}" aria-label="Nom du classeur" />
                <span class="gdoc-saved-pill">✓ Formules Excel locales (=SOMME, =MOYENNE, =SI…)</span>
              </div>
              <div class="gdoc-menubar" id="osMenuBar">
                <div class="gdoc-menu">
                  <button type="button" class="gdoc-menu-trigger">Fichier</button>
                  <div class="gdoc-menu-dropdown">
                    <button type="button" class="gdoc-menu-item" data-os-tpl="blank"><span>📄 Nouveau classeur vierge</span></button>
                    <button type="button" class="gdoc-menu-item" data-os-act="import"><span>📂 Importer CSV / JSON…</span></button>
                    <div class="gdoc-menu-sep"></div>
                    <button type="button" class="gdoc-menu-item" data-os-exp="xlsx"><span>📗 Télécharger Excel (.xlsx)</span></button>
                    <button type="button" class="gdoc-menu-item" data-os-exp="csv"><span>📊 Exporter CSV UTF-8 (.csv)</span></button>
                    <button type="button" class="gdoc-menu-item" data-os-exp="json"><span>🧩 Exporter JSON (.json)</span></button>
                  </div>
                </div>
                <div class="gdoc-menu">
                  <button type="button" class="gdoc-menu-trigger">Modèles</button>
                  <div class="gdoc-menu-dropdown">
                    <button type="button" class="gdoc-menu-item" data-os-tpl="budget"><span>💰 Budget mensuel (avec formules)</span></button>
                    <button type="button" class="gdoc-menu-item" data-os-tpl="invoices"><span>🧾 Suivi factures &amp; TVA 20 %</span></button>
                    <button type="button" class="gdoc-menu-item" data-os-tpl="blank"><span>📄 Feuille vierge</span></button>
                  </div>
                </div>
                <div class="gdoc-menu">
                  <button type="button" class="gdoc-menu-trigger">Données</button>
                  <div class="gdoc-menu-dropdown">
                    <button type="button" class="gdoc-menu-item" data-os-act="sort-asc"><span>⬆ Trier colonne active (A → Z)</span></button>
                    <button type="button" class="gdoc-menu-item" data-os-act="sort-desc"><span>⬇ Trier colonne active (Z → A)</span></button>
                    <div class="gdoc-menu-sep"></div>
                    <button type="button" class="gdoc-menu-item" data-os-act="add-row"><span>+ Ajouter 5 lignes</span></button>
                    <button type="button" class="gdoc-menu-item" data-os-act="add-col"><span>+ Ajouter 2 colonnes</span></button>
                    <button type="button" class="gdoc-menu-item" data-os-act="chart"><span>📊 Créer un graphique HD</span></button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="gdoc-header-actions">
            <input type="file" id="osImportInput" accept=".csv,.tsv,.json,.txt" style="display:none;" />
            <button type="button" class="btn btn-sm" id="osImportBtn">📂 Importer</button>
            <button type="button" class="btn btn-sm" id="osChartBtn">📊 Graphique</button>
            <button type="button" class="btn btn-sm" id="osFullBtn">⛶ Plein écran</button>
            <button type="button" class="btn btn-sm btn-primary" id="osExportXlsxBtn">⬇ Excel (.xlsx)</button>
          </div>
        </div>

        <!-- TOOLBAR -->
        <div class="gdoc-toolbar">
          <button type="button" class="gdoc-tbtn" id="osBoldBtn" title="Gras"><strong>G</strong></button>
          <button type="button" class="gdoc-tbtn" id="osItalicBtn" title="Italique"><em>I</em></button>
          <input type="color" id="osTextColor" value="#0f172a" title="Couleur texte" style="width:24px;height:24px;border:1px solid var(--border);border-radius:6px;background:none;cursor:pointer;padding:1px;" />
          <input type="color" id="osBgColor" value="#fef08a" title="Couleur de fond cellule" style="width:24px;height:24px;border:1px solid var(--border);border-radius:6px;background:none;cursor:pointer;padding:1px;" />
          <button type="button" class="gdoc-tbtn" id="osClearBgBtn" title="Supprimer couleur de fond">▭</button>
          <span class="pdf-toolbar-sep"></span>
          <button type="button" class="gdoc-tbtn" data-os-align="left" title="Aligner à gauche">⫷</button>
          <button type="button" class="gdoc-tbtn" data-os-align="center" title="Centrer">⫹</button>
          <button type="button" class="gdoc-tbtn" data-os-align="right" title="Aligner à droite">⫸</button>
          <span class="pdf-toolbar-sep"></span>
          <select class="select" id="osFmtSel" style="width:auto;padding:4px 7px;font-size:0.76rem;" title="Format numérique">
            <option value="">Format Auto</option>
            <option value="eur">Euro (€)</option>
            <option value="usd">Dollar ($)</option>
            <option value="pct">Pourcentage (%)</option>
            <option value="num2">Décimal (0,00)</option>
          </select>
          <span class="pdf-toolbar-sep"></span>
          <button type="button" class="gdoc-tbtn" id="osQuickSumBtn" title="Insérer =SOMME() sur la colonne ci-dessus">Σ SOMME</button>
          <button type="button" class="gdoc-tbtn" id="osQuickAvgBtn" title="Insérer =MOYENNE() sur la colonne ci-dessus">x̄ MOY</button>
          <button type="button" class="gdoc-tbtn" id="osSortAscBtn" title="Trier A→Z">A↓Z</button>
          <button type="button" class="gdoc-tbtn" id="osAddRowBtn" style="margin-left:auto;">+ Lignes</button>
          <button type="button" class="gdoc-tbtn" id="osAddColBtn">+ Col.</button>
        </div>

        <!-- FORMULA BAR fx -->
        <div class="office-formula-bar">
          <span class="office-cell-ref" id="osCellRef">A1</span>
          <span style="font-family:var(--font-mono);font-weight:700;color:var(--accent-bright);padding:0 6px;">fx</span>
          <input type="text" class="input" id="osFormulaInput" placeholder="Valeur ou formule (=SOMME(B2:B6), =MOYENNE(C2:C6), =SI(D2>0;&quot;OK&quot;;&quot;KO&quot;))" style="flex:1;padding:6px 10px;font-family:var(--font-mono);font-size:0.84rem;" />
        </div>

        <!-- SPREADSHEET GRID -->
        <div class="office-sheet-wrap" id="osGridWrap"></div>

        <!-- CHART DRAWER -->
        <div id="osChartPanel" style="display:none;padding:14px;border-radius:12px;border:1px solid var(--border);background:var(--bg-soft);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <strong>📊 Graphique généré depuis vos colonnes A (étiquettes) &amp; B/C (valeurs)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <select class="select" id="osChartKind" style="width:auto;padding:4px 8px;font-size:0.8rem;">
                <option value="bar">Histogramme (Barres)</option>
                <option value="line">Courbe (Ligne)</option>
                <option value="pie">Camembert</option>
              </select>
              <button type="button" class="btn btn-sm btn-primary" id="osChartDlBtn">⬇ PNG HD</button>
              <button type="button" class="btn btn-sm" id="osChartCloseBtn">✕</button>
            </div>
          </div>
          <canvas id="osChartCanvas" width="760" height="340" style="width:100%;max-width:760px;height:auto;border-radius:8px;background:#fff;border:1px solid var(--border);display:block;margin:0 auto;"></canvas>
        </div>

        <!-- SHEET TABS & STATUS -->
        <div class="gdoc-statusbar">
          <div class="gdoc-status-group" id="osTabsBar"></div>
          <div class="gdoc-status-group">
            <span id="osQuickStats" style="font-family:var(--font-mono);"></span>
            <span style="color:#10b981;font-weight:600;">🛡️ 100 % Local • 0 o envoyé</span>
          </div>
        </div>
      </div>
    `;

    const curSheet = () => book.sheets[activeSheetIdx] || book.sheets[0];
    const saveLocal = () => {
      book.title = $('#osBookTitle', root).value.trim() || 'classeur';
      try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(book)); } catch {}
    };

    function getOrCreateCell(r, c) {
      const sh = curSheet();
      const k = cellKey(r, c);
      if (!sh.cells[k]) sh.cells[k] = { v: '' };
      return sh.cells[k];
    }

    function renderGrid() {
      const sh = curSheet();
      const computed = evaluateSheet(sh);
      const wrap = $('#osGridWrap', root);
      let html = '<table class="office-sheet-table"><thead><tr><th class="office-row-hdr"></th>';
      for (let c = 0; c < sh.cols; c++) html += `<th>${colToLetter(c)}</th>`;
      html += '</tr></thead><tbody>';
      for (let r = 0; r < sh.rows; r++) {
        html += `<tr><td class="office-row-hdr">${r + 1}</td>`;
        for (let c = 0; c < sh.cols; c++) {
          const k = cellKey(r, c);
          const cell = sh.cells[k] || {};
          const disp = formatDisplay(computed[k] ?? '', cell.fmt);
          const selCls = (r === selR && c === selC) ? ' active-cell' : '';
          const st = [
            cell.b ? 'font-weight:700;' : '',
            cell.i ? 'font-style:italic;' : '',
            cell.bg ? `background:${escHtml(cell.bg)};` : '',
            cell.color ? `color:${escHtml(cell.color)};` : '',
            cell.align ? `text-align:${escHtml(cell.align)};` : (typeof computed[k] === 'number' ? 'text-align:right;' : '')
          ].join('');
          html += `<td class="office-cell${selCls}" data-r="${r}" data-c="${c}" style="${st}">${escHtml(disp)}</td>`;
        }
        html += '</tr>';
      }
      html += '</tbody></table>';
      wrap.innerHTML = html;

      // Update formula bar & quick stats
      const curKey = cellKey(selR, selC);
      const curCell = sh.cells[curKey] || {};
      $('#osCellRef', root).textContent = curKey;
      $('#osFormulaInput', root).value = curCell.v ?? '';
      $('#osFmtSel', root).value = curCell.fmt || '';
      $('#osBoldBtn', root).classList.toggle('active', !!curCell.b);
      $('#osItalicBtn', root).classList.toggle('active', !!curCell.i);

      // Column sum quick stat
      let colSum = 0, colCnt = 0;
      for (let r = 0; r < sh.rows; r++) {
        const v = computed[cellKey(r, selC)];
        const n = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.'));
        if (v !== '' && v != null && Number.isFinite(n)) { colSum += n; colCnt++; }
      }
      $('#osQuickStats', root).textContent = colCnt ? `Col ${colToLetter(selC)} • Σ ${Math.round(colSum * 100) / 100} • NB ${colCnt}` : '';

      // Render sheet tabs
      const tabsBar = $('#osTabsBar', root);
      tabsBar.innerHTML = '';
      book.sheets.forEach((s, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `btn btn-sm ${idx === activeSheetIdx ? 'btn-primary' : ''}`;
        b.textContent = s.name;
        b.addEventListener('click', () => { activeSheetIdx = idx; selR = 0; selC = 0; renderGrid(); });
        b.addEventListener('dblclick', () => {
          const nn = window.prompt('Renommer la feuille :', s.name);
          if (nn && nn.trim()) { s.name = nn.trim(); saveLocal(); renderGrid(); }
        });
        tabsBar.appendChild(b);
      });
      const addTab = document.createElement('button');
      addTab.type = 'button';
      addTab.className = 'btn btn-sm';
      addTab.textContent = '+ Feuille';
      addTab.addEventListener('click', () => {
        book.sheets.push({ name: `Feuille ${book.sheets.length + 1}`, rows: 24, cols: 10, cells: {} });
        activeSheetIdx = book.sheets.length - 1;
        selR = 0; selC = 0;
        saveLocal();
        renderGrid();
      });
      tabsBar.appendChild(addTab);
      saveLocal();
      if ($('#osChartPanel', root).style.display !== 'none') drawSheetChart();
    }

    function openCellInlineEdit(td, r, c) {
      const sh = curSheet();
      const k = cellKey(r, c);
      const raw = (sh.cells[k] && sh.cells[k].v) ?? '';
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.value = raw;
      inp.className = 'office-cell-input';
      td.textContent = '';
      td.appendChild(inp);
      inp.focus();
      inp.select();
      let committed = false;
      const commit = (moveDr = 0, moveDc = 0) => {
        if (committed) return;
        committed = true;
        const cell = getOrCreateCell(r, c);
        cell.v = inp.value;
        selR = Math.max(0, Math.min(sh.rows - 1, r + moveDr));
        selC = Math.max(0, Math.min(sh.cols - 1, c + moveDc));
        renderGrid();
      };
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); commit(1, 0); }
        else if (e.key === 'Tab') { e.preventDefault(); commit(0, e.shiftKey ? -1 : 1); }
        else if (e.key === 'Escape') { committed = true; renderGrid(); }
      });
      inp.addEventListener('blur', () => commit(0, 0));
    }

    $('#osGridWrap', root).addEventListener('click', (e) => {
      const td = e.target.closest('td.office-cell');
      if (!td) return;
      selR = Number(td.dataset.r);
      selC = Number(td.dataset.c);
      renderGrid();
    });
    $('#osGridWrap', root).addEventListener('dblclick', (e) => {
      const td = e.target.closest('td.office-cell');
      if (!td) return;
      selR = Number(td.dataset.r);
      selC = Number(td.dataset.c);
      openCellInlineEdit(td, selR, selC);
    });

    $('#osFormulaInput', root).addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        getOrCreateCell(selR, selC).v = e.target.value;
        selR = Math.min(curSheet().rows - 1, selR + 1);
        renderGrid();
      }
    });
    $('#osFormulaInput', root).addEventListener('change', (e) => {
      getOrCreateCell(selR, selC).v = e.target.value;
      renderGrid();
    });

    // Formatting buttons
    $('#osBoldBtn', root).addEventListener('click', () => { const c = getOrCreateCell(selR, selC); c.b = !c.b; renderGrid(); });
    $('#osItalicBtn', root).addEventListener('click', () => { const c = getOrCreateCell(selR, selC); c.i = !c.i; renderGrid(); });
    $('#osTextColor', root).addEventListener('input', (e) => { getOrCreateCell(selR, selC).color = e.target.value; renderGrid(); });
    $('#osBgColor', root).addEventListener('input', (e) => { getOrCreateCell(selR, selC).bg = e.target.value; renderGrid(); });
    $('#osClearBgBtn', root).addEventListener('click', () => { delete getOrCreateCell(selR, selC).bg; renderGrid(); });
    $$('[data-os-align]', root).forEach((b) => b.addEventListener('click', () => { getOrCreateCell(selR, selC).align = b.dataset.osAlign; renderGrid(); }));
    $('#osFmtSel', root).addEventListener('change', (e) => { getOrCreateCell(selR, selC).fmt = e.target.value; renderGrid(); });

    const insertQuickFormula = (fn) => {
      if (selR <= 0) return showToast('Sélectionnez une cellule sous vos nombres.');
      const col = colToLetter(selC);
      getOrCreateCell(selR, selC).v = `=${fn}(${col}2:${col}${selR})`;
      renderGrid();
    };
    $('#osQuickSumBtn', root).addEventListener('click', () => insertQuickFormula('SOMME'));
    $('#osQuickAvgBtn', root).addEventListener('click', () => insertQuickFormula('MOYENNE'));

    function sortActiveColumn(asc) {
      const sh = curSheet();
      const computed = evaluateSheet(sh);
      const dataRows = [];
      for (let r = 1; r < sh.rows; r++) {
        const rowObj = {};
        let hasData = false;
        for (let c = 0; c < sh.cols; c++) {
          const cell = sh.cells[cellKey(r, c)];
          if (cell && cell.v !== '') { rowObj[c] = { ...cell }; hasData = true; }
        }
        if (hasData) dataRows.push({ sortVal: computed[cellKey(r, selC)] ?? '', rowObj });
      }
      dataRows.sort((a, b) => {
        const na = parseFloat(a.sortVal), nb = parseFloat(b.sortVal);
        const cmp = (Number.isFinite(na) && Number.isFinite(nb))
          ? na - nb
          : String(a.sortVal).localeCompare(String(b.sortVal), 'fr');
        return asc ? cmp : -cmp;
      });
      for (let r = 1; r < sh.rows; r++) {
        for (let c = 0; c < sh.cols; c++) delete sh.cells[cellKey(r, c)];
      }
      dataRows.forEach((dr, idx) => {
        Object.entries(dr.rowObj).forEach(([c, cell]) => { sh.cells[cellKey(idx + 1, Number(c))] = cell; });
      });
      renderGrid();
      showToast('Colonne triée !');
    }

    $('#osSortAscBtn', root).addEventListener('click', () => sortActiveColumn(true));
    $('#osAddRowBtn', root).addEventListener('click', () => { curSheet().rows += 5; renderGrid(); });
    $('#osAddColBtn', root).addEventListener('click', () => { curSheet().cols = Math.min(26, curSheet().cols + 2); renderGrid(); });

    // Built-in HD Chart generator from Column A (labels) + active/B numeric column
    function drawSheetChart() {
      const sh = curSheet();
      const computed = evaluateSheet(sh);
      const valCol = selC > 0 ? selC : 1;
      const pts = [];
      for (let r = 1; r < sh.rows; r++) {
        const lbl = String(computed[cellKey(r, 0)] ?? '').trim();
        const rawV = computed[cellKey(r, valCol)];
        const num = typeof rawV === 'number' ? rawV : parseFloat(String(rawV).replace(',', '.'));
        if (lbl && !/^TOTAL/i.test(lbl) && Number.isFinite(num)) pts.push({ label: lbl, val: num });
      }
      const c = $('#osChartCanvas', root);
      const ctx = c.getContext('2d');
      const w = c.width, h = c.height;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      if (!pts.length) {
        ctx.fillStyle = '#64748b';
        ctx.font = '600 16px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Ajoutez des étiquettes en colonne A et des nombres en colonne B pour tracer le graphique.', w / 2, h / 2);
        return;
      }
      const kind = $('#osChartKind', root).value;
      const palette = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];
      const title = String(computed[cellKey(0, valCol)] || curSheet().name);
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 18px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, w / 2, 28);

      if (kind === 'pie') {
        const total = pts.reduce((a, b) => a + Math.max(0, b.val), 0) || 1;
        let ang = -Math.PI / 2;
        const cx = w * 0.34, cy = h * 0.54, r = Math.min(w * 0.22, h * 0.36);
        pts.forEach((d, i) => {
          const sl = (Math.max(0, d.val) / total) * Math.PI * 2;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, ang, ang + sl); ctx.closePath();
          ctx.fillStyle = palette[i % palette.length]; ctx.fill();
          ang += sl;
          const ly = 64 + i * 24;
          ctx.fillRect(w * 0.62, ly - 10, 14, 14);
          ctx.fillStyle = '#334155'; ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'left';
          ctx.fillText(`${d.label.slice(0, 20)} : ${d.val}`, w * 0.62 + 20, ly + 2);
        });
      } else {
        const padL = 70, padR = 26, padT = 52, padB = 54;
        const pw = w - padL - padR, ph = h - padT - padB;
        const maxV = Math.max(1, ...pts.map((p) => p.val));
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
        for (let g = 0; g <= 4; g++) {
          const gy = padT + (ph * g) / 4;
          ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
          ctx.fillStyle = '#64748b'; ctx.font = '500 11px JetBrains Mono, monospace'; ctx.textAlign = 'right';
          ctx.fillText(String(Math.round(maxV * (1 - g / 4))), padL - 8, gy + 4);
        }
        const step = pw / pts.length;
        if (kind === 'line') {
          ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3; ctx.beginPath();
          pts.forEach((p, i) => {
            const x = padL + step * (i + 0.5), y = padT + ph - (p.val / maxV) * ph;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          });
          ctx.stroke();
        }
        pts.forEach((p, i) => {
          const x = padL + step * (i + 0.5);
          const bh = (p.val / maxV) * ph;
          const y = padT + ph - bh;
          if (kind === 'bar') {
            const bw = Math.min(72, step * 0.56);
            ctx.fillStyle = palette[i % palette.length];
            ctx.fillRect(x - bw / 2, y, bw, bh);
          } else {
            ctx.fillStyle = palette[i % palette.length];
            ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = '#0f172a'; ctx.font = '700 11px JetBrains Mono, monospace'; ctx.textAlign = 'center';
          ctx.fillText(String(p.val), x, y - 6);
          ctx.fillStyle = '#334155'; ctx.font = '600 12px Inter, sans-serif';
          ctx.fillText(p.label.slice(0, 14), x, padT + ph + 20);
        });
      }
    }

    const openChart = () => {
      $('#osChartPanel', root).style.display = 'block';
      drawSheetChart();
    };
    $('#osChartBtn', root).addEventListener('click', openChart);
    $('#osChartKind', root).addEventListener('change', drawSheetChart);
    $('#osChartCloseBtn', root).addEventListener('click', () => { $('#osChartPanel', root).style.display = 'none'; });
    $('#osChartDlBtn', root).addEventListener('click', () => {
      $('#osChartCanvas', root).toBlob((b) => {
        if (!b) return;
        downloadBlob(b, `${book.title || 'graphique'}.png`);
        incrementProcessed(1);
        showToast('Graphique PNG HD téléchargé !');
      }, 'image/png');
    });

    // Export & Import
    const doExport = async (fmt) => {
      const base = (book.title || 'classeur').replace(/[^\w\-À-ÿ ]+/g, '_');
      if (fmt === 'xlsx') {
        const blob = await exportRealXlsx(book.sheets);
        downloadBlob(blob, `${base}.xlsx`);
        incrementProcessed(1);
        showToast('Classeur Excel (.xlsx) téléchargé !');
      } else if (fmt === 'csv') {
        const sh = curSheet();
        const comp = evaluateSheet(sh);
        const lines = [];
        for (let r = 0; r < sh.rows; r++) {
          const cols = [];
          let any = false;
          for (let c = 0; c < sh.cols; c++) {
            const v = String(comp[cellKey(r, c)] ?? '');
            if (v) any = true;
            cols.push(`"${v.replace(/"/g, '""')}"`);
          }
          if (any) lines.push(cols.join(';'));
        }
        downloadBlob(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), `${base}.csv`);
        incrementProcessed(1);
        showToast('Fichier CSV téléchargé !');
      } else if (fmt === 'json') {
        const sh = curSheet();
        const comp = evaluateSheet(sh);
        const headers = [];
        for (let c = 0; c < sh.cols; c++) headers.push(String(comp[cellKey(0, c)] || colToLetter(c)));
        const rows = [];
        for (let r = 1; r < sh.rows; r++) {
          const obj = {};
          let any = false;
          for (let c = 0; c < sh.cols; c++) {
            const v = comp[cellKey(r, c)];
            if (v !== '' && v != null) { obj[headers[c]] = v; any = true; }
          }
          if (any) rows.push(obj);
        }
        downloadBlob(new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' }), `${base}.json`);
        incrementProcessed(1);
        showToast('Fichier JSON téléchargé !');
      }
    };

    $('#osExportXlsxBtn', root).addEventListener('click', () => doExport('xlsx'));
    $('#osImportBtn', root).addEventListener('click', () => $('#osImportInput', root).click());
    $('#osImportInput', root).addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const txt = await f.text();
      const cells = {};
      let maxR = 20, maxC = 10;
      if (/\.json$/i.test(f.name)) {
        try {
          const arr = JSON.parse(txt);
          if (Array.isArray(arr) && arr.length) {
            const keys = Object.keys(arr[0]);
            maxC = Math.max(8, keys.length);
            maxR = Math.max(20, arr.length + 5);
            keys.forEach((k, ci) => { cells[cellKey(0, ci)] = { v: k, b: true, bg: '#1d4ed8', color: '#ffffff' }; });
            arr.forEach((row, ri) => keys.forEach((k, ci) => { cells[cellKey(ri + 1, ci)] = { v: String(row[k] ?? '') }; }));
          }
        } catch { return showToast('JSON invalide.'); }
      } else {
        const sep = txt.includes(';') ? ';' : (txt.includes('\t') ? '\t' : ',');
        const lines = txt.split(/\r?\n/).filter((l) => l.trim());
        maxR = Math.max(20, lines.length + 5);
        lines.forEach((line, ri) => {
          const parts = line.split(sep).map((s) => s.replace(/^"|"$/g, '').replace(/""/g, '"'));
          maxC = Math.max(maxC, parts.length);
          parts.forEach((val, ci) => { cells[cellKey(ri, ci)] = { v: val, b: ri === 0 }; });
        });
      }
      book = { title: f.name.replace(/\.[^.]+$/, ''), sheets: [{ name: 'Import', rows: maxR, cols: Math.min(26, maxC), cells }] };
      $('#osBookTitle', root).value = book.title;
      activeSheetIdx = 0; selR = 0; selC = 0;
      renderGrid();
      showToast('Données importées dans le tableur !');
      e.target.value = '';
    });

    // Fullscreen & Menus
    $('#osFullBtn', root).addEventListener('click', () => {
      const on = $('#osShell', root).classList.toggle('is-fullscreen');
      document.body.style.overflow = on ? 'hidden' : '';
      $('#osFullBtn', root).textContent = on ? '✕ Quitter plein écran' : '⛶ Plein écran';
    });
    const closeMenus = () => $$('#osMenuBar .gdoc-menu.open', root).forEach((m) => m.classList.remove('open'));
    $$('#osMenuBar .gdoc-menu-trigger', root).forEach((tr) => tr.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const m = tr.closest('.gdoc-menu');
      const was = m.classList.contains('open');
      closeMenus();
      if (!was) m.classList.add('open');
    }));
    document.addEventListener('click', closeMenus);

    $$('[data-os-tpl]', root).forEach((b) => b.addEventListener('click', () => {
      closeMenus();
      const k = b.dataset.osTpl;
      if (k === 'budget') book = makeBudgetTemplate();
      else if (k === 'invoices') book = makeInvoicesTemplate();
      else book = { title: 'nouveau-classeur', sheets: [{ name: 'Feuille 1', rows: 24, cols: 10, cells: {} }] };
      $('#osBookTitle', root).value = book.title;
      activeSheetIdx = 0; selR = 0; selC = 0;
      renderGrid();
      showToast('Modèle chargé !');
    }));
    $$('[data-os-exp]', root).forEach((b) => b.addEventListener('click', () => { closeMenus(); doExport(b.dataset.osExp); }));
    $$('[data-os-act]', root).forEach((b) => b.addEventListener('click', () => {
      closeMenus();
      const a = b.dataset.osAct;
      if (a === 'import') $('#osImportInput', root).click();
      else if (a === 'sort-asc') sortActiveColumn(true);
      else if (a === 'sort-desc') sortActiveColumn(false);
      else if (a === 'add-row') { curSheet().rows += 5; renderGrid(); }
      else if (a === 'add-col') { curSheet().cols = Math.min(26, curSheet().cols + 2); renderGrid(); }
      else if (a === 'chart') openChart();
    }));

    $('#osBookTitle', root).addEventListener('input', saveLocal);
    renderGrid();
  };
})();
