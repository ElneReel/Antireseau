// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import DOMPurify from 'dompurify';
// @ts-expect-error -- UMD vendor bundle without .d.ts
import * as JSZipMod from '../../public/vendor/jszip.min.js';
import { analyzeMailSafety, auditVaultPasswords } from '../utils/securityAudit';

const JSZip = (JSZipMod as any).default || (JSZipMod as any).JSZip || (globalThis as any).JSZip;

describe('HTML Import Sanitization (DOMPurify)', () => {
  const sanitize = (html: string) =>
    DOMPurify.sanitize(html, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: ['style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select', 'svg', 'math'],
    });

  it('strips script tags, event handlers, svg, iframe, and javascript: URLs', () => {
    const dirty = `
      <p>Hello <strong>World</strong></p>
      <script>alert(1)</script>
      <img src="x" onerror="alert(2)">
      <a href="javascript:alert(3)">Click</a>
      <svg onload="alert(4)"></svg>
      <iframe srcdoc="<script>alert(5)</script>"></iframe>
    `;
    const clean = sanitize(dirty);
    expect(clean).toContain('<p>Hello <strong>World</strong></p>');
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('javascript:');
    expect(clean).not.toContain('<svg');
    expect(clean).not.toContain('<iframe');
  });
});

describe('OOXML Round-Trip & Corrupted Input Handling', () => {
  it('writes and reads back a valid minimal DOCX (word/document.xml)', async () => {
    const zip = new JSZip();
    zip.file(
      'word/document.xml',
      '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Toolityy Suite Test</w:t></w:r></w:p></w:body></w:document>'
    );
    const buf = await zip.generateAsync({ type: 'uint8array' });

    const loaded = await JSZip.loadAsync(buf);
    const xml = await loaded.file('word/document.xml')?.async('string');
    expect(xml).toContain('Toolityy Suite Test');
  });

  it('writes and reads back a minimal XLSX & PPTX structure', async () => {
    const xlsx = new JSZip();
    xlsx.file('xl/worksheets/sheet1.xml', '<worksheet><sheetData><row r="1"><c r="A1"><v>42</v></c></row></sheetData></worksheet>');
    const xlsxBuf = await xlsx.generateAsync({ type: 'uint8array' });
    const xlsxRead = await JSZip.loadAsync(xlsxBuf);
    expect(await xlsxRead.file('xl/worksheets/sheet1.xml')?.async('string')).toContain('<v>42</v>');

    const pptx = new JSZip();
    pptx.file('ppt/slides/slide1.xml', '<p:sld><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>Slide 1</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>');
    const pptxBuf = await pptx.generateAsync({ type: 'uint8array' });
    const pptxRead = await JSZip.loadAsync(pptxBuf);
    expect(await pptxRead.file('ppt/slides/slide1.xml')?.async('string')).toContain('Slide 1');
  });

  it('rejects corrupted archive bytes cleanly without crashing', async () => {
    const corrupted = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0xff, 0x00, 0x13, 0x37]);
    await expect(JSZip.loadAsync(corrupted)).rejects.toThrow();
  });
});

describe('Security Audit Helpers (Anti-Phishing & Vault Health)', () => {
  it('flags spoofed display sender and raw IP URLs as phishing danger', () => {
    const res = analyzeMailSafety({
      from: '"support@banque.fr" <arnaque@domaine-suspect.xyz>',
      subject: 'Votre compte bancaire est suspendu d’urgence',
      text: 'Cliquez vite sur http://192.168.10.22/login pour vérifier votre RIB.'
    });
    expect(res.level).toBe('danger');
    expect(res.warnings.length).toBeGreaterThanOrEqual(2);
  });

  it('marks clean HTTPS newsletter emails as safe', () => {
    const res = analyzeMailSafety({
      from: 'Monique Dupont <monique@exemple.fr>',
      subject: 'Photos du week-end',
      text: 'Bonjour ! Voici le lien sécurisé : https://toolityy.com'
    });
    expect(res.level).toBe('safe');
    expect(res.score).toBe(100);
  });

  it('detects weak and reused passwords in the vault health audit', () => {
    const audit = auditVaultPasswords([
      { id: '1', password: '123456' },
      { id: '2', password: '123456' },
      { id: '3', password: 'Super!MotDePasse#2026' }
    ]);
    expect(audit.total).toBe(3);
    expect(audit.strongCount).toBe(1);
    expect(audit.weakIds).toContain('1');
    expect(audit.reusedIds).toEqual(expect.arrayContaining(['1', '2']));
    expect(audit.score).toBeLessThan(100);
  });
});
