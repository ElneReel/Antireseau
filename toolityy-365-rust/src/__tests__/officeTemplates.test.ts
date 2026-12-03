import { describe, expect, it } from 'vitest';
import seedCatalog from '../../public/data/soutien-models.json';
import {
  INTERNATIONAL_COUNTRIES,
  INTERNATIONAL_TEMPLATES
} from '../utils/internationalTemplates';
import {
  CLASSIC_DOC_TEMPLATES,
  renderClassicTemplateToHtml,
  renderInternationalTemplateToHtml,
  renderSoutienModelToDocHtml,
  type SoutienCatalog
} from '../utils/officeTemplates';

describe('Office Templates & SoutienCitoyen Catalog', () => {
  it('provides classic CV, motivation letter, invoice, quote and admin templates', () => {
    const ids = CLASSIC_DOC_TEMPLATES.map((t) => t.id);
    expect(CLASSIC_DOC_TEMPLATES.length).toBeGreaterThanOrEqual(15);
    expect(ids).toContain('cv-moderne');
    expect(ids).toContain('cv-classique-ats');
    expect(ids).toContain('cv-etudiant');
    expect(ids).toContain('lettre-motivation');
    expect(ids).toContain('facture-pro');
    expect(ids).toContain('devis-commercial');
    expect(ids).toContain('quittance-loyer');
    expect(ids).toContain('attestation-honneur');
  });

  it('fills placeholders cleanly and escapes HTML input in classic CV templates', () => {
    const cv = CLASSIC_DOC_TEMPLATES.find((t) => t.id === 'cv-moderne')!;
    const rendered = renderClassicTemplateToHtml(cv, {
      fullName: 'Alice <Script> Durand',
      jobTitle: 'Cheffe de Produit'
    });
    expect(rendered).toContain('Alice &lt;Script&gt; Durand');
    expect(rendered).toContain('Cheffe de Produit');
    expect(rendered).not.toContain('{{fullName}}');
    expect(rendered).not.toContain('{{jobTitle}}');
  });

  it('ships valid embedded SoutienCitoyen catalog JSON and renders official letter HTML', () => {
    const catalog = seedCatalog as unknown as SoutienCatalog;
    expect(catalog.source).toBe('SoutienCitoyen.fr');
    expect(catalog.models.length).toBeGreaterThanOrEqual(180);

    const firstFr = catalog.models.find((m) => m.jurisdiction === 'FR');
    const firstQc = catalog.models.find((m) => m.jurisdiction === 'QC');
    expect(firstFr).toBeDefined();
    expect(firstQc).toBeDefined();

    const html = renderSoutienModelToDocHtml(firstFr!, { senderName: 'Jean Test <Safe>' });
    expect(html).toContain('<h2>Objet :');
    expect(html).toContain('&lt;Safe&gt;');
  });

  it('provides verified international templates across 30+ countries and regions', () => {
    expect(INTERNATIONAL_TEMPLATES.length).toBeGreaterThanOrEqual(60);
    expect(INTERNATIONAL_COUNTRIES.length).toBeGreaterThanOrEqual(30);
    const countries = new Set(INTERNATIONAL_TEMPLATES.map((t) => t.country));
    for (const c of INTERNATIONAL_COUNTRIES) {
      expect(countries.has(c.code), `Missing templates for ${c.code}`).toBe(true);
    }

    const fdcpa = INTERNATIONAL_TEMPLATES.find((t) => t.id === 'us-fdcpa-debt')!;
    expect(fdcpa.legalRef).toContain('15 U.S.C. § 1692g');
    const ukCra = INTERNATIONAL_TEMPLATES.find((t) => t.id === 'uk-cra-faulty')!;
    expect(ukCra.legalRef).toContain('Consumer Rights Act 2015');
    const esFianza = INTERNATIONAL_TEMPLATES.find((t) => t.id === 'es-fianza-alquiler')!;
    expect(esFianza.legalRef).toContain('36.4');
    const brCdc = INTERNATIONAL_TEMPLATES.find((t) => t.id === 'br-cdc-arrependimento')!;
    expect(brCdc.legalRef).toContain('8.078/1990');
    const auAcl = INTERNATIONAL_TEMPLATES.find((t) => t.id === 'au-acl-refund')!;
    expect(auAcl.legalRef).toContain('Australian Consumer Law');

    const rendered = renderInternationalTemplateToHtml(fdcpa, { senderName: 'Alex <US>' });
    expect(rendered).toContain('Alex &lt;US&gt;');
    expect(rendered).toContain('15 U.S.C. § 1692g');
  });
});
