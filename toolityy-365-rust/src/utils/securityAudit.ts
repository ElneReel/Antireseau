export interface MailSafetyReport {
  level: 'safe' | 'caution' | 'danger';
  score: number;
  summary: string;
  warnings: string[];
}

/**
 * Performs 100% local phishing & link safety analysis on a fetched email.
 */
export function analyzeMailSafety(msg: {
  from: string;
  subject: string;
  html?: string;
  text?: string;
}): MailSafetyReport {
  const warnings: string[] = [];
  let risk = 0;

  const fromRaw = String(msg.from || '').trim();
  const displayMatch = fromRaw.match(/^"?([^"<]+)"?\s*<([^>]+)>/);
  if (displayMatch) {
    const disp = displayMatch[1].toLowerCase();
    const realAddr = displayMatch[2].toLowerCase();
    const dispEmail = disp.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/);
    if (dispEmail && dispEmail[0] !== realAddr) {
      risk += 55;
      warnings.push(`Nom d’affichage trompeur : affiche « ${dispEmail[0]} » mais l’expéditeur réel est « ${realAddr} ».`);
    }
  }

  const bodySource = `${msg.html || ''}\n${msg.text || ''}`;
  const urls = bodySource.match(/https?:\/\/[^\s"'<>()]+/gi) || [];
  let hasHttp = false;
  let hasIpUrl = false;
  let hasPunycode = false;

  for (const rawUrl of urls.slice(0, 60)) {
    const low = rawUrl.toLowerCase();
    if (low.startsWith('http://') && !low.startsWith('http://localhost') && !low.startsWith('http://127.0.0.1')) {
      hasHttp = true;
    }
    if (/^https?:\/\/\d{1,3}(?:\.\d{1,3}){3}(?:[:/]|$)/i.test(low)) {
      hasIpUrl = true;
    }
    if (/^https?:\/\/[^/]*xn--/i.test(low)) {
      hasPunycode = true;
    }
  }

  if (hasIpUrl) {
    risk += 45;
    warnings.push('Contient un lien vers une adresse IP brute au lieu d’un nom de domaine officiel.');
  }
  if (hasPunycode) {
    risk += 40;
    warnings.push('Contient un nom de domaine internationalisé suspect (xn--) pouvant imiter une marque.');
  }
  if (hasHttp) {
    risk += 15;
    warnings.push('Contient au moins un lien non chiffré (http://).');
  }

  const hay = `${msg.subject || ''} ${msg.text || ''}`.toLowerCase();
  const urgentWords = /(suspendu|bloqu[ée]|vérifi(er|ez) d'urgence|amende impay[ée]e|colis bloqu[ée]|rib|carte bancaire expir)/i.test(hay);
  if (urgentWords && (hasIpUrl || hasPunycode || hasHttp || warnings.length > 0)) {
    risk += 25;
    warnings.push('Ton d’urgence administrative/bancaire combiné à un lien douteux.');
  }

  const score = Math.max(0, 100 - risk);
  if (risk >= 45) {
    return {
      level: 'danger',
      score,
      summary: 'Alerte sécurité : message suspect détecté localement',
      warnings
    };
  }
  if (risk >= 15) {
    return {
      level: 'caution',
      score,
      summary: 'Vigilance recommandée avant de cliquer sur un lien',
      warnings
    };
  }
  return {
    level: 'safe',
    score: 100,
    summary: 'Aucun signal d’hameçonnage détecté',
    warnings: []
  };
}

export interface VaultHealthAudit {
  total: number;
  strongCount: number;
  weakIds: string[];
  reusedIds: string[];
  score: number;
}

/**
 * Evaluates strength and duplicate reuse across stored vault passwords.
 */
export function auditVaultPasswords(entries: { id?: string; password: string }[]): VaultHealthAudit {
  const weakIds: string[] = [];
  const reusedIds: string[] = [];
  let strongCount = 0;

  const byPw = new Map<string, string[]>();
  for (const e of entries) {
    const id = e.id || '';
    const pw = e.password || '';
    const arr = byPw.get(pw) || [];
    arr.push(id);
    byPw.set(pw, arr);

    const hasUpper = /[A-Z]/.test(pw);
    const hasLower = /[a-z]/.test(pw);
    const hasDigit = /\d/.test(pw);
    const hasSpec = /[^A-Za-z0-9]/.test(pw);
    const classes = [hasUpper, hasLower, hasDigit, hasSpec].filter(Boolean).length;
    if (pw.length >= 12 && classes >= 3) {
      strongCount++;
    } else if (id) {
      weakIds.push(id);
    }
  }

  for (const [, ids] of byPw) {
    if (ids.length > 1) {
      for (const id of ids) {
        if (id && !reusedIds.includes(id)) reusedIds.push(id);
      }
    }
  }

  if (!entries.length) {
    return { total: 0, strongCount: 0, weakIds: [], reusedIds: [], score: 100 };
  }
  const weakSet = new Set(weakIds);
  const reusedSet = new Set(reusedIds);
  const penalty = weakSet.size * 18 + reusedSet.size * 15;
  const score = Math.max(10, Math.min(100, Math.round(100 - penalty / Math.max(1, entries.length / 2))));
  return { total: entries.length, strongCount, weakIds, reusedIds, score };
}
