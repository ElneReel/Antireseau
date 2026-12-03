/* Toolityy Docs — Traitement de texte complet façon Google Docs / Microsoft Word
 * 100 % local, zéro cloud, zéro IA, export vrai .DOCX (OOXML via JSZip), PDF/Impression, HTML, Markdown, TXT.
 */
(() => {
  'use strict';

  const AUTOSAVE_KEY = 'toolityy_office_docs_v1';
  const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
  const escXml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const TEMPLATES = {
    blank: {
      name: 'document-sans-titre',
      html: '<h1>Nouveau document</h1><p>Commencez à rédiger votre texte ici… Utilisez la barre d’outils façon Google Docs ci-dessus pour ajouter des titres, tableaux, images, listes à cocher et exporter en <strong>Word (.docx)</strong> ou <strong>PDF</strong>.</p>'
    },
    letter: {
      name: 'lettre-officielle',
      html: `<p><strong>Prénom NOM</strong><br>12 Rue de la Liberté, 75001 Paris<br>contact@exemple.com • 06 00 00 00 00</p>
        <p style="text-align:right;">À l’attention de <strong>Direction / Destinataire</strong><br>Société Exemple<br>Le ${new Date().toLocaleDateString('fr-FR')}</p>
        <h2>Objet : Demande / Candidature officielle</h2>
        <p>Madame, Monsieur,</p>
        <p>Je me permets de vous adresser ce courrier afin de vous présenter ma demande. Ce modèle est entièrement personnalisable : vous pouvez ajuster la mise en forme, insérer votre signature en image et exporter directement au format Word (.docx) ou PDF imprimable.</p>
        <p>Je reste à votre entière disposition pour tout complément d’information et vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées.</p>
        <p style="text-align:right;"><strong>Prénom NOM</strong></p>`
    },
    report: {
      name: 'rapport-professionnel',
      html: `<h1>Rapport de Projet — Synthèse 2026</h1>
        <p><em>Auteur : Votre Nom • Date : ${new Date().toLocaleDateString('fr-FR')}</em></p>
        <hr>
        <h2>1. Résumé exécutif</h2>
        <p>Ce document présente les objectifs principaux, les résultats mesurés et le plan d’action pour le trimestre à venir.</p>
        <h2>2. Indicateurs clés</h2>
        <table style="width:100%;border-collapse:collapse;margin:12px 0;">
          <thead><tr style="background:#1d4ed8;color:#ffffff;"><th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Indicateur</th><th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Objectif</th><th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Réalisé</th></tr></thead>
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;">Satisfaction client</td><td style="border:1px solid #cbd5e1;padding:8px;">95 %</td><td style="border:1px solid #cbd5e1;padding:8px;">98 %</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;">Délai de livraison</td><td style="border:1px solid #cbd5e1;padding:8px;">48 h</td><td style="border:1px solid #cbd5e1;padding:8px;">24 h</td></tr>
          </tbody>
        </table>
        <h2>3. Prochaines étapes</h2>
        <ul><li>Valider le budget final avec l’équipe</li><li>Déployer la nouvelle version produit</li><li>Organiser le bilan mensuel</li></ul>`
    },
    meeting: {
      name: 'compte-rendu-reunion',
      html: `<h1>Compte-rendu de réunion</h1>
        <p><strong>Date :</strong> ${new Date().toLocaleDateString('fr-FR')} &nbsp;|&nbsp; <strong>Participants :</strong> Alice, Karim, Sophie</p>
        <h2>Ordre du jour</h2>
        <ol><li>Point d’avancement hebdomadaire</li><li>Validation du planning</li><li>Actions à mener</li></ol>
        <h2>Décisions &amp; Actions</h2>
        <ul><li>☐ Finaliser la maquette (Responsable : Alice)</li><li>☐ Préparer le devis client (Responsable : Karim)</li><li>☑ Mettre à jour le dossier partagé (Terminé)</li></ul>`
    },
    contract: {
      name: 'contrat-prestation',
      html: `<h1 style="text-align:center;">CONTRAT DE PRESTATION DE SERVICES</h1>
        <p><strong>Entre les soussignés :</strong></p>
        <p><strong>Le Prestataire :</strong> [Nom / Société], domicilié à [Adresse].</p>
        <p><strong>Le Client :</strong> [Nom / Société], domicilié à [Adresse].</p>
        <h2>Article 1 — Objet</h2>
        <p>Le présent contrat définit les conditions dans lesquelles le Prestataire s’engage à réaliser la mission décrite ci-après pour le compte du Client.</p>
        <h2>Article 2 — Rémunération &amp; Délais</h2>
        <p>Le montant forfaitaire convenu est fixé à <strong>[Montant €]</strong>, payable selon l’échéancier validé entre les parties.</p>
        <h2>Article 3 — Signatures</h2>
        <table style="width:100%;border-collapse:collapse;margin-top:16px;">
          <tr><td style="border:1px solid #cbd5e1;padding:18px;width:50%;"><strong>Pour le Prestataire :</strong><br><br>Date et signature :</td><td style="border:1px solid #cbd5e1;padding:18px;width:50%;"><strong>Pour le Client :</strong><br><br>Date et signature :</td></tr>
        </table>`
    }
  };

  // Convert editor DOM into real Microsoft Word OOXML (.docx) using JSZip!
  async function exportRealDocx(title, editorEl) {
    if (!window.JSZip) throw new Error('JSZip missing');
    const paragraphs = [];

    const runFromNode = (node, fmt) => {
      if (node.nodeType === 3) {
        const txt = node.nodeValue || '';
        if (!txt) return '';
        const rPr = [];
        if (fmt.bold) rPr.push('<w:b/>');
        if (fmt.italic) rPr.push('<w:i/>');
        if (fmt.underline) rPr.push('<w:u w:val="single"/>');
        if (fmt.strike) rPr.push('<w:strike/>');
        if (fmt.size) rPr.push(`<w:sz w:val="${fmt.size * 2}"/><w:szCs w:val="${fmt.size * 2}"/>`);
        if (fmt.color) rPr.push(`<w:color w:val="${fmt.color}"/>`);
        const prXml = rPr.length ? `<w:rPr>${rPr.join('')}</w:rPr>` : '';
        return `<w:r>${prXml}<w:t xml:space="preserve">${escXml(txt)}</w:t></w:r>`;
      }
      if (node.nodeType !== 1) return '';
      const tag = node.tagName.toUpperCase();
      if (tag === 'BR') return '<w:r><w:br/></w:r>';
      const next = { ...fmt };
      if (tag === 'B' || tag === 'STRONG') next.bold = true;
      if (tag === 'I' || tag === 'EM') next.italic = true;
      if (tag === 'U') next.underline = true;
      if (tag === 'S' || tag === 'STRIKE' || tag === 'DEL') next.strike = true;
      if (node.style && node.style.color) {
        const m = node.style.color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (m) next.color = [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, '0')).join('').toUpperCase();
      }
      let out = '';
      for (const ch of node.childNodes) out += runFromNode(ch, next);
      return out;
    };

    const emitBlock = (el) => {
      const tag = el.tagName ? el.tagName.toUpperCase() : '';
      if (tag === 'TABLE') {
        const rowsXml = Array.from(el.querySelectorAll('tr')).map((tr) => {
          const cells = Array.from(tr.children).map((td) => {
            const isTh = td.tagName === 'TH';
            const shd = isTh ? '<w:shd w:val="clear" w:fill="1D4ED8"/>' : '';
            const runs = runFromNode(td, { bold: isTh, color: isTh ? 'FFFFFF' : null, size: 11 });
            return `<w:tc><w:tcPr>${shd}</w:tcPr><w:p>${runs || '<w:r><w:t></w:t></w:r>'}</w:p></w:tc>`;
          }).join('');
          return `<w:tr>${cells}</w:tr>`;
        }).join('');
        paragraphs.push(`<w:tbl><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4" w:color="CBD5E1"/><w:bottom w:val="single" w:sz="4" w:color="CBD5E1"/><w:left w:val="single" w:sz="4" w:color="CBD5E1"/><w:right w:val="single" w:sz="4" w:color="CBD5E1"/><w:insideH w:val="single" w:sz="4" w:color="CBD5E1"/><w:insideV w:val="single" w:sz="4" w:color="CBD5E1"/></w:tblBorders></w:tblPr>${rowsXml}</w:tbl>`);
        return;
      }
      if (tag === 'UL' || tag === 'OL') {
        Array.from(el.children).forEach((li, idx) => {
          const bullet = tag === 'OL' ? `${idx + 1}. ` : '• ';
          const runs = `<w:r><w:t xml:space="preserve">${escXml(bullet)}</w:t></w:r>` + runFromNode(li, { size: 11 });
          paragraphs.push(`<w:p><w:pPr><w:ind w:left="360"/></w:pPr>${runs}</w:p>`);
        });
        return;
      }
      if (tag === 'HR') {
        paragraphs.push('<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:color="CBD5E1"/></w:pBdr></w:pPr></w:p>');
        return;
      }
      const alignMap = { center: 'center', right: 'right', justify: 'both' };
      const jc = el.style && alignMap[el.style.textAlign] ? `<w:jc w:val="${alignMap[el.style.textAlign]}"/>` : '';
      const baseFmt = { size: tag === 'H1' ? 20 : tag === 'H2' ? 15 : tag === 'H3' ? 13 : 11, bold: /^H[1-3]$/.test(tag) };
      const runs = runFromNode(el, baseFmt);
      paragraphs.push(`<w:p><w:pPr>${jc}</w:pPr>${runs || '<w:r><w:t></w:t></w:r>'}</w:p>`);
    };

    for (const child of editorEl.childNodes) {
      if (child.nodeType === 3) {
        if (child.nodeValue.trim()) paragraphs.push(`<w:p><w:r><w:t xml:space="preserve">${escXml(child.nodeValue)}</w:t></w:r></w:p>`);
      } else if (child.nodeType === 1) {
        emitBlock(child);
      }
    }

    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${paragraphs.join('\n    ')}
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr>
  </w:body>
</w:document>`;

    const zip = new window.JSZip();
    zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`);
    zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
    zip.file('word/document.xml', docXml);
    zip.file('word/_rels/document.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`);
    return await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  function htmlToMarkdown(el) {
    const walk = (node) => {
      if (node.nodeType === 3) return node.nodeValue || '';
      if (node.nodeType !== 1) return '';
      const t = node.tagName.toUpperCase();
      const inner = Array.from(node.childNodes).map(walk).join('');
      if (t === 'H1') return `# ${inner.trim()}\n\n`;
      if (t === 'H2') return `## ${inner.trim()}\n\n`;
      if (t === 'H3') return `### ${inner.trim()}\n\n`;
      if (t === 'STRONG' || t === 'B') return `**${inner}**`;
      if (t === 'EM' || t === 'I') return `*${inner}*`;
      if (t === 'U') return `<u>${inner}</u>`;
      if (t === 'S' || t === 'STRIKE') return `~~${inner}~~`;
      if (t === 'BR') return '\n';
      if (t === 'HR') return '\n---\n\n';
      if (t === 'LI') return `- ${inner.trim()}\n`;
      if (t === 'UL' || t === 'OL') return `${inner}\n`;
      if (t === 'BLOCKQUOTE') return `> ${inner.trim()}\n\n`;
      if (t === 'P' || t === 'DIV') return `${inner.trim()}\n\n`;
      return inner;
    };
    return walk(el).replace(/\n{3,}/g, '\n\n').trim();
  }

  window.renderOfficeDocsTool = function renderOfficeDocsTool(root, helpers) {
    const { $, $$, showToast, downloadBlob, incrementProcessed } = helpers;
    const panel = root.closest('.workspace-panel');
    if (panel) panel.classList.add('studio-mode');

    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(AUTOSAVE_KEY) || 'null'); } catch {}

    root.innerHTML = `
      <div id="odShell" class="studio-shell gdoc-studio">
        <!-- HEADER -->
        <div class="gdoc-header">
          <div class="gdoc-header-left">
            <div class="gdoc-logo-badge" style="background:linear-gradient(135deg,#2563eb,#0ea5e9);">DOC</div>
            <div class="gdoc-title-block">
              <div class="gdoc-title-row">
                <input type="text" class="gdoc-doc-name" id="odDocTitle" value="${escHtml((saved && saved.title) || 'document-sans-titre')}" aria-label="Nom du document" />
                <span class="gdoc-saved-pill" id="odSaveState">✓ Enregistré localement</span>
              </div>
              <div class="gdoc-menubar" id="odMenuBar">
                <div class="gdoc-menu">
                  <button type="button" class="gdoc-menu-trigger">Fichier</button>
                  <div class="gdoc-menu-dropdown">
                    <button type="button" class="gdoc-menu-item" data-od-tpl="blank"><span>📄 Nouveau document vierge</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-act="import"><span>📂 Importer (.docx, .html, .txt, .md)</span></button>
                    <div class="gdoc-menu-sep"></div>
                    <button type="button" class="gdoc-menu-item" data-od-exp="docx"><span>📘 Télécharger Word (.docx)</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-exp="pdf"><span>📕 Exporter / Imprimer PDF</span><kbd>Ctrl+P</kbd></button>
                    <button type="button" class="gdoc-menu-item" data-od-exp="html"><span>🌐 Page Web (.html)</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-exp="md"><span>📝 Markdown (.md)</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-exp="txt"><span>📃 Texte brut (.txt)</span></button>
                  </div>
                </div>
                <div class="gdoc-menu">
                  <button type="button" class="gdoc-menu-trigger">Édition</button>
                  <div class="gdoc-menu-dropdown">
                    <button type="button" class="gdoc-menu-item" data-cmd="undo"><span>↶ Annuler</span><kbd>Ctrl+Z</kbd></button>
                    <button type="button" class="gdoc-menu-item" data-cmd="redo"><span>↷ Rétablir</span><kbd>Ctrl+Y</kbd></button>
                    <div class="gdoc-menu-sep"></div>
                    <button type="button" class="gdoc-menu-item" data-od-act="find"><span>🔍 Rechercher &amp; Remplacer</span><kbd>Ctrl+H</kbd></button>
                    <button type="button" class="gdoc-menu-item" data-cmd="removeFormat"><span>🧹 Effacer la mise en forme</span></button>
                  </div>
                </div>
                <div class="gdoc-menu">
                  <button type="button" class="gdoc-menu-trigger">Insertion</button>
                  <div class="gdoc-menu-dropdown">
                    <button type="button" class="gdoc-menu-item" data-od-act="table"><span>▦ Tableau (colonnes × lignes)</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-act="image"><span>🖼 Image locale</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-act="link"><span>🔗 Lien hypertexte</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-act="checklist"><span>☑ Liste à cocher</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-act="date"><span>📅 Date du jour</span></button>
                    <button type="button" class="gdoc-menu-item" data-cmd="insertHorizontalRule"><span>― Ligne de séparation</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-act="pagebreak"><span>📄 Saut de page</span></button>
                  </div>
                </div>
                <div class="gdoc-menu">
                  <button type="button" class="gdoc-menu-trigger">Modèles</button>
                  <div class="gdoc-menu-dropdown">
                    <button type="button" class="gdoc-menu-item" data-od-act="gallery"><span>📚 Galerie complète (CV, Classiques &amp; SoutienCitoyen)</span></button>
                    <div class="gdoc-menu-sep"></div>
                    <button type="button" class="gdoc-menu-item" data-od-tpl="blank"><span>📄 Document vierge</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-tpl="letter"><span>✉️ Lettre officielle</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-tpl="report"><span>📊 Rapport professionnel</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-tpl="meeting"><span>📝 Compte-rendu de réunion</span></button>
                    <button type="button" class="gdoc-menu-item" data-od-tpl="contract"><span>⚖️ Contrat de prestation</span></button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="gdoc-header-actions">
            <input type="file" id="odImportInput" accept=".docx,.html,.htm,.txt,.md" style="display:none;" />
            <input type="file" id="odImgInput" accept="image/*" style="display:none;" />
            <button type="button" class="btn btn-sm" id="odGalleryBtn">📚 Modèles &amp; CV</button>
            <button type="button" class="btn btn-sm" id="odImportBtn">📂 Ouvrir</button>
            <button type="button" class="btn btn-sm" id="odPrintBtn">🖨 PDF / Imprimer</button>
            <button type="button" class="btn btn-sm" id="odFullBtn">⛶ Plein écran</button>
            <button type="button" class="btn btn-sm btn-primary" id="odExportDocxBtn">⬇ Word (.docx)</button>
          </div>
        </div>

        <!-- GOOGLE DOCS FORMATTING TOOLBAR -->
        <div class="gdoc-toolbar">
          <button type="button" class="gdoc-tbtn" data-cmd="undo" title="Annuler">↶</button>
          <button type="button" class="gdoc-tbtn" data-cmd="redo" title="Rétablir">↷</button>
          <span class="pdf-toolbar-sep"></span>
          <select class="select" id="odBlockFmt" style="width:auto;padding:4px 7px;font-size:0.76rem;" title="Style de paragraphe">
            <option value="P">Texte normal</option>
            <option value="H1">Titre 1</option>
            <option value="H2">Titre 2</option>
            <option value="H3">Titre 3</option>
            <option value="BLOCKQUOTE">Citation</option>
          </select>
          <select class="select" id="odFontName" style="width:auto;max-width:130px;padding:4px 7px;font-size:0.76rem;" title="Police">
            <option value="Inter, Segoe UI, sans-serif">Inter / Sans</option>
            <option value="Arial, Helvetica, sans-serif">Arial</option>
            <option value="Georgia, serif">Georgia</option>
            <option value="Times New Roman, serif">Times New Roman</option>
            <option value="Verdana, sans-serif">Verdana</option>
            <option value="JetBrains Mono, monospace">Monospace</option>
          </select>
          <select class="select" id="odFontSize" style="width:auto;padding:4px 6px;font-size:0.76rem;" title="Taille">
            <option value="2">10</option>
            <option value="3" selected>12</option>
            <option value="4">14</option>
            <option value="5">18</option>
            <option value="6">24</option>
            <option value="7">32</option>
          </select>
          <span class="pdf-toolbar-sep"></span>
          <button type="button" class="gdoc-tbtn" data-cmd="bold" title="Gras"><strong>G</strong></button>
          <button type="button" class="gdoc-tbtn" data-cmd="italic" title="Italique"><em>I</em></button>
          <button type="button" class="gdoc-tbtn" data-cmd="underline" title="Souligné"><u>S</u></button>
          <button type="button" class="gdoc-tbtn" data-cmd="strikeThrough" title="Barré"><s>B</s></button>
          <input type="color" id="odForeColor" value="#0f172a" title="Couleur du texte" style="width:24px;height:24px;border:1px solid var(--border);border-radius:6px;background:none;cursor:pointer;padding:1px;" />
          <input type="color" id="odHiliteColor" value="#fef08a" title="Couleur de surlignage" style="width:24px;height:24px;border:1px solid var(--border);border-radius:6px;background:none;cursor:pointer;padding:1px;" />
          <span class="pdf-toolbar-sep"></span>
          <button type="button" class="gdoc-tbtn" data-cmd="justifyLeft" title="Aligner à gauche">⫷</button>
          <button type="button" class="gdoc-tbtn" data-cmd="justifyCenter" title="Centrer">⫹</button>
          <button type="button" class="gdoc-tbtn" data-cmd="justifyRight" title="Aligner à droite">⫸</button>
          <button type="button" class="gdoc-tbtn" data-cmd="justifyFull" title="Justifier">☰</button>
          <span class="pdf-toolbar-sep"></span>
          <button type="button" class="gdoc-tbtn" data-cmd="insertUnorderedList" title="Liste à puces">•≡</button>
          <button type="button" class="gdoc-tbtn" data-cmd="insertOrderedList" title="Liste numérotée">1≡</button>
          <button type="button" class="gdoc-tbtn" id="odChecklistBtn" title="Liste à cocher">☑</button>
          <button type="button" class="gdoc-tbtn" data-cmd="outdent" title="Diminuer le retrait">⇤</button>
          <button type="button" class="gdoc-tbtn" data-cmd="indent" title="Augmenter le retrait">⇥</button>
          <span class="pdf-toolbar-sep"></span>
          <button type="button" class="gdoc-tbtn" id="odTableBtn" title="Insérer un tableau">▦</button>
          <button type="button" class="gdoc-tbtn" id="odImgBtn" title="Insérer une image">🖼</button>
          <button type="button" class="gdoc-tbtn" id="odLinkBtn" title="Insérer un lien">🔗</button>
          <button type="button" class="gdoc-tbtn" id="odFindToggleBtn" title="Rechercher & Remplacer">🔍</button>
          <select class="select" id="odLineHeight" style="width:auto;padding:4px 6px;font-size:0.74rem;margin-left:auto;" title="Interligne">
            <option value="1.35">Interligne 1.15</option>
            <option value="1.6" selected>Interligne 1.5</option>
            <option value="2.0">Interligne 2.0</option>
          </select>
        </div>

        <!-- FIND & REPLACE BAR -->
        <div id="odFindBar" style="display:none;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px;border-radius:10px;background:var(--bg-soft);border:1px solid var(--border);">
          <input class="input" id="odFindInput" placeholder="Rechercher…" style="max-width:200px;padding:5px 9px;font-size:0.82rem;" />
          <input class="input" id="odReplaceInput" placeholder="Remplacer par…" style="max-width:200px;padding:5px 9px;font-size:0.82rem;" />
          <button type="button" class="btn btn-sm btn-primary" id="odReplaceAllBtn">Remplacer tout</button>
          <button type="button" class="btn btn-sm" id="odFindCloseBtn">✕</button>
        </div>

        <!-- BODY: LEFT OUTLINE + CENTER A4 PAPER -->
        <div class="office-docs-body">
          <aside class="office-docs-outline" id="odOutlinePane">
            <div class="studio-thumbs-head" style="margin-bottom:8px;">
              <span>Plan du document</span>
            </div>
            <div id="odOutlineList" style="display:flex;flex-direction:column;gap:4px;font-size:0.8rem;"></div>
          </aside>

          <div class="office-docs-desk">
            <div class="office-a4-paper" id="odEditor" contenteditable="true" spellcheck="true">${(saved && saved.html) || TEMPLATES.blank.html}</div>
          </div>
        </div>

        <!-- STATUS BAR -->
        <div class="gdoc-statusbar">
          <div class="gdoc-status-group">
            <span id="odWordStats" style="font-family:var(--font-mono);">0 mots • 0 caractères • ~1 min</span>
          </div>
          <div class="gdoc-status-group">
            <button type="button" class="gdoc-tbtn" id="odToggleOutlineBtn" title="Afficher / masquer le plan">◧ Plan</button>
            <span style="color:#10b981;font-weight:600;">🛡️ 100 % Local • 0 o envoyé</span>
          </div>
        </div>
      </div>
    `;

    const editor = $('#odEditor', root);
    const titleInput = $('#odDocTitle', root);

    function updateOutlineAndStats() {
      const txt = (editor.innerText || '').trim();
      const words = txt ? txt.split(/\s+/).filter(Boolean).length : 0;
      const chars = txt.length;
      const mins = Math.max(1, Math.ceil(words / 200));
      $('#odWordStats', root).textContent = `${words} mots • ${chars} car. • ~${mins} min`;

      const list = $('#odOutlineList', root);
      list.innerHTML = '';
      const heads = editor.querySelectorAll('h1, h2, h3');
      if (!heads.length) {
        list.innerHTML = '<div style="color:var(--text-muted);font-size:0.76rem;">Ajoutez un Titre 1 ou 2 pour créer le sommaire automatique.</div>';
      } else {
        heads.forEach((h) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'gdoc-menu-item';
          const pad = h.tagName === 'H1' ? 6 : h.tagName === 'H2' ? 16 : 26;
          b.style.paddingLeft = `${pad}px`;
          b.style.fontWeight = h.tagName === 'H1' ? '700' : '500';
          b.textContent = (h.textContent || 'Titre').slice(0, 42);
          b.addEventListener('click', () => h.scrollIntoView({ behavior: 'smooth', block: 'center' }));
          list.appendChild(b);
        });
      }

      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ title: titleInput.value.trim() || 'document', html: editor.innerHTML }));
      } catch {}
    }

    editor.addEventListener('input', updateOutlineAndStats);
    titleInput.addEventListener('input', updateOutlineAndStats);

    const exec = (cmd, val = null) => {
      editor.focus();
      document.execCommand(cmd, false, val);
      updateOutlineAndStats();
    };

    $$('[data-cmd]', root).forEach((btn) => {
      btn.addEventListener('click', () => exec(btn.dataset.cmd));
    });
    $('#odBlockFmt', root).addEventListener('change', (e) => exec('formatBlock', e.target.value));
    $('#odFontName', root).addEventListener('change', (e) => exec('fontName', e.target.value));
    $('#odFontSize', root).addEventListener('change', (e) => exec('fontSize', e.target.value));
    $('#odForeColor', root).addEventListener('input', (e) => exec('foreColor', e.target.value));
    $('#odHiliteColor', root).addEventListener('input', (e) => exec('hiliteColor', e.target.value));
    $('#odLineHeight', root).addEventListener('change', (e) => { editor.style.lineHeight = e.target.value; });

    const insertTable = () => {
      const rStr = window.prompt('Nombre de lignes (ex: 4) :', '4');
      if (!rStr) return;
      const cStr = window.prompt('Nombre de colonnes (ex: 3) :', '3');
      if (!cStr) return;
      const rows = Math.max(2, Math.min(20, parseInt(rStr, 10) || 4));
      const cols = Math.max(2, Math.min(10, parseInt(cStr, 10) || 3));
      let html = '<table style="width:100%;border-collapse:collapse;margin:12px 0;"><thead><tr style="background:#1d4ed8;color:#fff;">';
      for (let c = 0; c < cols; c++) html += `<th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Colonne ${c + 1}</th>`;
      html += '</tr></thead><tbody>';
      for (let r = 1; r < rows; r++) {
        html += '<tr>';
        for (let c = 0; c < cols; c++) html += '<td style="border:1px solid #cbd5e1;padding:8px;">&nbsp;</td>';
        html += '</tr>';
      }
      html += '</tbody></table><p></p>';
      exec('insertHTML', html);
    };

    const insertLink = () => {
      const u = window.prompt('URL du lien :', 'https://');
      if (u && u.trim()) exec('createLink', /^https?:\/\/|^mailto:/i.test(u.trim()) ? u.trim() : `https://${u.trim()}`);
    };

    const insertChecklist = () => {
      exec('insertHTML', '<ul><li>☐ Élément à faire</li><li>☐ Deuxième étape</li></ul>');
    };

    $('#odTableBtn', root).addEventListener('click', insertTable);
    $('#odLinkBtn', root).addEventListener('click', insertLink);
    $('#odChecklistBtn', root).addEventListener('click', insertChecklist);
    $('#odImgBtn', root).addEventListener('click', () => $('#odImgInput', root).click());
    $('#odImgInput', root).addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => exec('insertHTML', `<p><img src="${reader.result}" style="max-width:100%;height:auto;border-radius:6px;" /></p>`);
      reader.readAsDataURL(f);
      e.target.value = '';
    });

    // Find & Replace
    const toggleFind = () => {
      const fb = $('#odFindBar', root);
      fb.style.display = fb.style.display === 'none' ? 'flex' : 'none';
      if (fb.style.display === 'flex') $('#odFindInput', root).focus();
    };
    $('#odFindToggleBtn', root).addEventListener('click', toggleFind);
    $('#odFindCloseBtn', root).addEventListener('click', () => { $('#odFindBar', root).style.display = 'none'; });
    $('#odReplaceAllBtn', root).addEventListener('click', () => {
      const q = $('#odFindInput', root).value;
      const rep = $('#odReplaceInput', root).value;
      if (!q) return;
      const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, null);
      let n, count = 0;
      const nodes = [];
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach((tn) => {
        if (tn.nodeValue.includes(q)) {
          const parts = tn.nodeValue.split(q);
          count += parts.length - 1;
          tn.nodeValue = parts.join(rep);
        }
      });
      updateOutlineAndStats();
      showToast(`${count} occurrence(s) remplacée(s).`);
    });

    // Print / PDF
    const printDoc = () => {
      const name = titleInput.value.trim() || 'document';
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
      document.body.appendChild(iframe);
      const d = iframe.contentWindow.document;
      d.open();
      d.write(`<!DOCTYPE html><html><head><title>${escHtml(name)}</title><style>@page{size:A4;margin:20mm;}body{font-family:Inter,Arial,sans-serif;color:#0f172a;line-height:${editor.style.lineHeight || 1.6};}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #cbd5e1;padding:7px;}img{max-width:100%;}h1,h2,h3{page-break-after:avoid;}</style></head><body>${editor.innerHTML}</body></html>`);
      d.close();
      setTimeout(() => { iframe.contentWindow.focus(); iframe.contentWindow.print(); setTimeout(() => iframe.remove(), 2000); }, 250);
    };

    const doExport = async (fmt) => {
      const base = (titleInput.value.trim() || 'document').replace(/[^\w\-À-ÿ ]+/g, '_');
      if (fmt === 'pdf') return printDoc();
      if (fmt === 'docx') {
        try {
          const blob = await exportRealDocx(base, editor);
          downloadBlob(blob, `${base}.docx`);
          incrementProcessed(1);
          showToast('Document Word (.docx) téléchargé !');
        } catch (err) {
          console.error(err);
          showToast('Erreur export .docx.');
        }
      } else if (fmt === 'html') {
        const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${escHtml(base)}</title><style>body{max-width:820px;margin:40px auto;padding:0 20px;font-family:Inter,Arial,sans-serif;color:#0f172a;line-height:1.6;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #cbd5e1;padding:8px;}</style></head><body>${editor.innerHTML}</body></html>`;
        downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), `${base}.html`);
        incrementProcessed(1);
        showToast('Page HTML téléchargée !');
      } else if (fmt === 'md') {
        downloadBlob(new Blob([htmlToMarkdown(editor)], { type: 'text/markdown;charset=utf-8' }), `${base}.md`);
        incrementProcessed(1);
        showToast('Fichier Markdown (.md) téléchargé !');
      } else if (fmt === 'txt') {
        downloadBlob(new Blob([editor.innerText || ''], { type: 'text/plain;charset=utf-8' }), `${base}.txt`);
        incrementProcessed(1);
        showToast('Fichier Texte (.txt) téléchargé !');
      }
    };

    $('#odExportDocxBtn', root).addEventListener('click', () => doExport('docx'));
    $('#odPrintBtn', root).addEventListener('click', printDoc);

    // Import .docx / .html / .txt / .md
    $('#odImportBtn', root).addEventListener('click', () => $('#odImportInput', root).click());
    $('#odImportInput', root).addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      titleInput.value = f.name.replace(/\.[^.]+$/, '');
      if (/\.docx$/i.test(f.name) && window.JSZip) {
        try {
          const z = await window.JSZip.loadAsync(await f.arrayBuffer());
          const xml = await z.file('word/document.xml')?.async('string');
          if (xml) {
            const doc = new DOMParser().parseFromString(xml, 'application/xml');
            const paras = Array.from(doc.getElementsByTagName('w:p')).map((p) => {
              const t = Array.from(p.getElementsByTagName('w:t')).map((x) => x.textContent).join('');
              return t.trim() ? `<p>${escHtml(t)}</p>` : '';
            }).filter(Boolean).join('');
            editor.innerHTML = paras || '<p></p>';
            updateOutlineAndStats();
            showToast('Fichier Word (.docx) importé !');
          }
        } catch { showToast('Impossible de lire ce .docx.'); }
      } else {
        const txt = await f.text();
        if (/\.html?$/i.test(f.name)) {
          const cleanHtml = window.DOMPurify
            ? window.DOMPurify.sanitize(txt, {
                USE_PROFILES: { html: true },
                FORBID_TAGS: ['style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select', 'svg', 'math']
              })
            : '';
          editor.innerHTML = cleanHtml || '<p></p>';
        } else {
          editor.innerHTML = txt.split(/\n{2,}/).map((p) => `<p>${escHtml(p).replace(/\n/g, '<br>')}</p>`).join('');
        }
        updateOutlineAndStats();
        showToast('Document importé localement !');
      }
      e.target.value = '';
    });

    // Fullscreen & outline toggle
    $('#odFullBtn', root).addEventListener('click', () => {
      const shell = $('#odShell', root);
      const on = shell.classList.toggle('is-fullscreen');
      document.body.style.overflow = on ? 'hidden' : '';
      $('#odFullBtn', root).textContent = on ? '✕ Quitter plein écran' : '⛶ Plein écran';
    });
    $('#odToggleOutlineBtn', root).addEventListener('click', () => {
      const p = $('#odOutlinePane', root);
      p.style.display = p.style.display === 'none' ? 'flex' : 'none';
    });

    // Menus
    const closeMenus = () => $$('#odMenuBar .gdoc-menu.open', root).forEach((m) => m.classList.remove('open'));
    $$('#odMenuBar .gdoc-menu-trigger', root).forEach((tr) => {
      tr.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const m = tr.closest('.gdoc-menu');
        const was = m.classList.contains('open');
        closeMenus();
        if (!was) m.classList.add('open');
      });
    });
    document.addEventListener('click', closeMenus);

    $$('[data-od-tpl]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const t = TEMPLATES[b.dataset.odTpl];
        if (!t) return;
        closeMenus();
        titleInput.value = t.name;
        editor.innerHTML = t.html;
        updateOutlineAndStats();
        showToast('Modèle chargé !');
      });
    });
    $('#odGalleryBtn', root)?.addEventListener('click', () => {
      if (typeof window.t365OpenDocTemplates === 'function') window.t365OpenDocTemplates();
    });
    $$('[data-od-exp]', root).forEach((b) => b.addEventListener('click', () => { closeMenus(); doExport(b.dataset.odExp); }));
    $$('[data-od-act]', root).forEach((b) => b.addEventListener('click', () => {
      closeMenus();
      const a = b.dataset.odAct;
      if (a === 'gallery') { if (typeof window.t365OpenDocTemplates === 'function') window.t365OpenDocTemplates(); }
      else if (a === 'import') $('#odImportInput', root).click();
      else if (a === 'find') toggleFind();
      else if (a === 'table') insertTable();
      else if (a === 'image') $('#odImgInput', root).click();
      else if (a === 'link') insertLink();
      else if (a === 'checklist') insertChecklist();
      else if (a === 'date') exec('insertText', new Date().toLocaleDateString('fr-FR'));
      else if (a === 'pagebreak') exec('insertHTML', '<div style="page-break-after:always;border-top:2px dashed #94a3b8;margin:20px 0;"></div><p></p>');
    }));

    updateOutlineAndStats();
  };
})();
