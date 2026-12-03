/* Toolityy Slides — Créateur de présentations complet façon PowerPoint / Google Slides
 * 100 % local, 16:9 cinéma, 6 thèmes pro, drag & drop + redimensionnement, images, formes, mode Diaporama plein écran,
 * export vrai PowerPoint .PPTX (OOXML via JSZip), PDF 16:9 HD (PDFLib) & Images PNG (.ZIP).
 */
(() => {
  'use strict';

  const AUTOSAVE_KEY = 'toolityy_office_slides_v1';
  const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
  const escXml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => 'sl_' + Math.random().toString(36).slice(2, 9);

  const THEMES = {
    dark:    { name: 'Sombre Moderne',  bg: '#0f172a', bg2: '#1e293b', text: '#f8fafc', muted: '#94a3b8', accent: '#38bdf8' },
    blue:    { name: 'Business Bleu',   bg: '#ffffff', bg2: '#eff6ff', text: '#0f172a', muted: '#475569', accent: '#2563eb' },
    minimal: { name: 'Minimaliste',     bg: '#fafafa', bg2: '#f1f5f9', text: '#111827', muted: '#64748b', accent: '#4f46e5' },
    emerald: { name: 'Émeraude Pro',    bg: '#064e3b', bg2: '#065f46', text: '#ecfdf5', muted: '#a7f3d0', accent: '#34d399' },
    cyber:   { name: 'Néon Cyber',      bg: '#09090b', bg2: '#18181b', text: '#fafafa', muted: '#a1a1aa', accent: '#a855f7' },
    cream:   { name: 'Éditorial Crème', bg: '#fffbeb', bg2: '#fef3c7', text: '#1c1917', muted: '#57534e', accent: '#d97706' },
    pink:    { name: 'Pastel Girly 🎀', bg: '#fff5fa', bg2: '#fce7f3', text: '#4a1230', muted: '#9d4e78', accent: '#ec4899' }
  };

  function makeDeckTemplate(kind) {
    const mk = (th, titleText, subText, sls) => {
      const t = THEMES[th] || THEMES.blue;
      return {
        theme: th,
        slides: [
          {
            id: uid(), notes: '',
            items: [
              { id: uid(), type: 'shape', x: 0.06, y: 0.24, w: 0.09, h: 0.014, bg: t.accent, radius: 8 },
              { id: uid(), type: 'text', x: 0.06, y: 0.30, w: 0.88, h: 0.22, text: titleText, size: 44, bold: true, color: t.text, align: 'left' },
              { id: uid(), type: 'text', x: 0.06, y: 0.54, w: 0.80, h: 0.16, text: subText, size: 22, bold: false, color: t.muted, align: 'left' }
            ]
          },
          ...sls.map((s) => s(t))
        ]
      };
    };
    if (kind === 'expose') {
      return {
        title: 'expose-scolaire-universitaire',
        ...mk('minimal', 'Titre de votre Exposé / Soutenance', 'Nom Prénom • Classe / Filière • Date 2026', [
          (t) => ({ id: uid(), notes: '', items: [
            { id: uid(), type: 'text', x: 0.06, y: 0.08, w: 0.88, h: 0.12, text: 'Sommaire de la présentation', size: 34, bold: true, color: t.text, align: 'left' },
            { id: uid(), type: 'text', x: 0.06, y: 0.26, w: 0.88, h: 0.60, text: '1. Introduction & Problématique\n2. Analyse & Exemples concrets\n3. Résultats clés\n4. Conclusion & Ouverture', size: 24, bold: false, color: t.text, align: 'left' }
          ]}),
          (t) => makeSlide('two-col', 'minimal'),
          (t) => ({ id: uid(), notes: '', items: [
            { id: uid(), type: 'text', x: 0.08, y: 0.30, w: 0.84, h: 0.18, text: 'Merci pour votre attention !', size: 44, bold: true, color: t.accent, align: 'center' },
            { id: uid(), type: 'text', x: 0.14, y: 0.54, w: 0.72, h: 0.14, text: 'Questions & échanges avec le jury', size: 22, bold: false, color: t.muted, align: 'center' }
          ]})
        ])
      };
    }
    if (kind === 'pitch') {
      return {
        title: 'pitch-projet-startup',
        ...mk('cyber', 'Votre Projet en Une Phrase Forte', 'Le problème résolu & votre proposition de valeur unique', [
          (t) => ({ id: uid(), notes: '', items: [
            { id: uid(), type: 'text', x: 0.06, y: 0.08, w: 0.88, h: 0.12, text: 'Le Problème & Notre Solution', size: 34, bold: true, color: t.text, align: 'left' },
            { id: uid(), type: 'shape', x: 0.06, y: 0.24, w: 0.42, h: 0.64, bg: t.bg2, radius: 14 },
            { id: uid(), type: 'text', x: 0.09, y: 0.29, w: 0.36, h: 0.52, text: 'Problème actuel\n\n• Solutions complexes\n• Coûts élevés\n• Perte de temps', size: 20, bold: false, color: t.text, align: 'left' },
            { id: uid(), type: 'shape', x: 0.52, y: 0.24, w: 0.42, h: 0.64, bg: t.bg2, radius: 14 },
            { id: uid(), type: 'text', x: 0.55, y: 0.29, w: 0.36, h: 0.52, text: 'Notre Solution\n\n• Simple et rapide\n• 100 % accessible\n• Résultats mesurables', size: 20, bold: false, color: t.accent, align: 'left' }
          ]}),
          () => makeSlide('kpi', 'cyber')
        ])
      };
    }
    if (kind === 'portfolio') {
      return {
        title: 'portfolio-creatif',
        ...mk('pink', 'Portfolio Créatif & Réalisations', 'Direction artistique • Projets sélectionnés • Contact', [
          () => makeSlide('two-col', 'pink'),
          () => makeSlide('kpi', 'pink')
        ])
      };
    }
    return {
      title: 'presentation-entreprise',
      ...mk('blue', 'Bilan & Stratégie Entreprise 2026', 'Présentation officielle • Équipe & Objectifs', [
        () => makeSlide('content', 'blue'),
        () => makeSlide('two-col', 'blue'),
        () => makeSlide('kpi', 'blue')
      ])
    };
  }

  function makeSlide(layout, themeKey) {
    const t = THEMES[themeKey] || THEMES.dark;
    if (layout === 'title') {
      return {
        id: uid(), notes: '',
        items: [
          { id: uid(), type: 'shape', x: 0.06, y: 0.24, w: 0.08, h: 0.012, bg: t.accent, radius: 8 },
          { id: uid(), type: 'text', x: 0.06, y: 0.29, w: 0.88, h: 0.22, text: 'Titre de votre Présentation', size: 46, bold: true, color: t.text, align: 'left' },
          { id: uid(), type: 'text', x: 0.06, y: 0.54, w: 0.78, h: 0.16, text: 'Sous-titre, date ou nom de l’intervenant — 100 % créé hors-ligne sur Toolityy', size: 22, bold: false, color: t.muted, align: 'left' }
        ]
      };
    }
    if (layout === 'two-col') {
      return {
        id: uid(), notes: '',
        items: [
          { id: uid(), type: 'text', x: 0.06, y: 0.07, w: 0.88, h: 0.12, text: 'Comparaison en 2 colonnes', size: 32, bold: true, color: t.text, align: 'left' },
          { id: uid(), type: 'shape', x: 0.06, y: 0.23, w: 0.42, h: 0.66, bg: t.bg2, radius: 14 },
          { id: uid(), type: 'text', x: 0.09, y: 0.28, w: 0.36, h: 0.56, text: 'Colonne A\n\n• Point clé 1\n• Point clé 2\n• Avantage principal', size: 20, bold: false, color: t.text, align: 'left' },
          { id: uid(), type: 'shape', x: 0.52, y: 0.23, w: 0.42, h: 0.66, bg: t.bg2, radius: 14 },
          { id: uid(), type: 'text', x: 0.55, y: 0.28, w: 0.36, h: 0.56, text: 'Colonne B\n\n• Résultat mesuré\n• Prochaine étape\n• Objectif 2026', size: 20, bold: false, color: t.text, align: 'left' }
        ]
      };
    }
    if (layout === 'kpi') {
      return {
        id: uid(), notes: '',
        items: [
          { id: uid(), type: 'text', x: 0.08, y: 0.18, w: 0.84, h: 0.24, text: '100 %', size: 92, bold: true, color: t.accent, align: 'center' },
          { id: uid(), type: 'text', x: 0.12, y: 0.49, w: 0.76, h: 0.14, text: 'Chiffre clé ou citation marquante', size: 30, bold: true, color: t.text, align: 'center' },
          { id: uid(), type: 'text', x: 0.16, y: 0.66, w: 0.68, h: 0.14, text: 'Double-cliquez sur n’importe quel texte pour le modifier instantanément.', size: 19, bold: false, color: t.muted, align: 'center' }
        ]
      };
    }
    return {
      id: uid(), notes: '',
      items: [
        { id: uid(), type: 'text', x: 0.06, y: 0.08, w: 0.88, h: 0.13, text: 'Titre de la diapositive', size: 34, bold: true, color: t.text, align: 'left' },
        { id: uid(), type: 'shape', x: 0.06, y: 0.22, w: 0.12, h: 0.008, bg: t.accent, radius: 4 },
        { id: uid(), type: 'text', x: 0.06, y: 0.28, w: 0.88, h: 0.58, text: '• Premier point important à présenter\n• Deuxième idée avec données concrètes\n• Troisième point et conclusion claire', size: 23, bold: false, color: t.text, align: 'left' }
      ]
    };
  }

  function renderSlideToCanvas(slide, themeKey, canvas) {
    const t = THEMES[themeKey] || THEMES.dark;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, t.bg);
    grad.addColorStop(1, t.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const drawRoundRect = (x, y, rw, rh, rad) => {
      const r = Math.min(rad, rw / 2, rh / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + rw, y, x + rw, y + rh, r);
      ctx.arcTo(x + rw, y + rh, x, y + rh, r);
      ctx.arcTo(x, y + rh, x, y, r);
      ctx.arcTo(x, y, x + rw, y, r);
      ctx.closePath();
    };

    for (const it of slide.items) {
      const ix = it.x * w, iy = it.y * h, iw = it.w * w, ih = it.h * h;
      ctx.save();
      if (it.type === 'shape') {
        ctx.fillStyle = it.bg || t.accent;
        drawRoundRect(ix, iy, iw, ih, (it.radius || 8) * (w / 960));
        ctx.fill();
      } else if (it.type === 'image' && it._img) {
        ctx.drawImage(it._img, ix, iy, iw, ih);
      } else if (it.type === 'text') {
        const px = Math.max(10, Math.round((it.size || 24) * (w / 960)));
        ctx.font = `${it.italic ? 'italic ' : ''}${it.bold ? '700 ' : '500 '}${px}px "Inter", "Segoe UI", sans-serif`;
        ctx.fillStyle = it.color || t.text;
        ctx.textBaseline = 'top';
        ctx.textAlign = it.align || 'left';
        const anchorX = it.align === 'center' ? ix + iw / 2 : (it.align === 'right' ? ix + iw : ix);
        const paras = String(it.text || '').split('\n');
        let curY = iy;
        for (const para of paras) {
          const words = para.split(' ');
          let line = '';
          for (const word of words) {
            const test = line ? `${line} ${word}` : word;
            if (ctx.measureText(test).width > iw && line) {
              ctx.fillText(line, anchorX, curY);
              line = word;
              curY += px * 1.3;
            } else line = test;
          }
          ctx.fillText(line, anchorX, curY);
          curY += px * 1.35;
        }
      }
      ctx.restore();
    }
  }

  // Export real PowerPoint OOXML (.pptx) using JSZip!
  async function exportRealPptx(deck) {
    if (!window.JSZip) throw new Error('JSZip missing');
    const zip = new window.JSZip();
    const t = THEMES[deck.theme] || THEMES.dark;
    const hexClean = (h) => String(h || '#0F172A').replace('#', '').toUpperCase().padEnd(6, '0').slice(0, 6);
    const W_EMU = 9144000; // 10 inches (16:9)
    const H_EMU = 5143500; // 5.625 inches

    const slideOverrides = [];
    const presRels = [];
    const sldIds = [];

    deck.slides.forEach((sl, idx) => {
      const n = idx + 1;
      const shapes = [];
      let spId = 2;
      sl.items.forEach((it) => {
        const x = Math.round(it.x * W_EMU), y = Math.round(it.y * H_EMU);
        const cx = Math.round(it.w * W_EMU), cy = Math.round(it.h * H_EMU);
        if (it.type === 'shape') {
          shapes.push(`<p:sp><p:nvSpPr><p:cNvPr id="${spId++}" name="Shape"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="${hexClean(it.bg || t.accent)}"/></a:solidFill></p:spPr></p:sp>`);
        } else if (it.type === 'text') {
          const sz = Math.round((it.size || 24) * 75); // hundredths of pt
          const al = it.align === 'center' ? 'ctr' : (it.align === 'right' ? 'r' : 'l');
          const paras = String(it.text || '').split('\n').map((ln) =>
            `<a:p><a:pPr algn="${al}"/><a:r><a:rPr lang="fr-FR" sz="${sz}" b="${it.bold ? 1 : 0}" i="${it.italic ? 1 : 0}"><a:solidFill><a:srgbClr val="${hexClean(it.color || t.text)}"/></a:solidFill></a:rPr><a:t>${escXml(ln)}</a:t></a:r></a:p>`
          ).join('');
          shapes.push(`<p:sp><p:nvSpPr><p:cNvPr id="${spId++}" name="TextBox"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${paras}</p:txBody></p:sp>`);
        }
      });

      zip.file(`ppt/slides/slide${n}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${hexClean(t.bg)}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${shapes.join('')}</p:spTree>
  </p:cSld>
</p:sld>`);
      zip.file(`ppt/slides/_rels/slide${n}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`);
      slideOverrides.push(`<Override PartName="/ppt/slides/slide${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`);
      presRels.push(`<Relationship Id="rId${n}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${n}.xml"/>`);
      sldIds.push(`<p:sldId id="${255 + n}" r:id="rId${n}"/>`);
    });

    zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>${slideOverrides.join('')}</Types>`);
    zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>`);
    zip.file('ppt/presentation.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldIdLst>${sldIds.join('')}</p:sldIdLst><p:sldSz cx="${W_EMU}" cy="${H_EMU}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`);
    zip.file('ppt/_rels/presentation.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${presRels.join('')}</Relationships>`);
    return await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
  }

  window.renderOfficeSlidesTool = function renderOfficeSlidesTool(root, helpers) {
    const { $, $$, showToast, downloadBlob, incrementProcessed } = helpers;
    const panel = root.closest('.workspace-panel');
    if (panel) panel.classList.add('studio-mode');

    let deck = null;
    try { deck = JSON.parse(localStorage.getItem(AUTOSAVE_KEY) || 'null'); } catch {}
    if (!deck || !deck.slides || !deck.slides.length) {
      deck = {
        title: 'presentation-2026',
        theme: 'dark',
        slides: [makeSlide('title', 'dark'), makeSlide('content', 'dark'), makeSlide('two-col', 'dark'), makeSlide('kpi', 'dark')]
      };
    }

    let activeIdx = 0;
    let selectedItemId = null;

    // Rehydrate saved data-URL images
    const hydrateImages = () => {
      deck.slides.forEach((sl) => sl.items.forEach((it) => {
        if (it.type === 'image' && it.src && !it._img) {
          const im = new Image();
          im.onload = () => { it._img = im; renderStage(); };
          im.src = it.src;
        }
      }));
    };

    root.innerHTML = `
      <div id="oslShell" class="studio-shell gdoc-studio">
        <div class="gdoc-header">
          <div class="gdoc-header-left">
            <div class="gdoc-logo-badge" style="background:linear-gradient(135deg,#ea580c,#f59e0b);">PPT</div>
            <div class="gdoc-title-block">
              <div class="gdoc-title-row">
                <input type="text" class="gdoc-doc-name" id="oslTitle" value="${escHtml(deck.title || 'presentation')}" aria-label="Nom de la présentation" />
                <span class="gdoc-saved-pill">✓ 16:9 Cinéma • Hors-ligne</span>
              </div>
              <div class="gdoc-menubar" id="oslMenuBar">
                <div class="gdoc-menu">
                  <button type="button" class="gdoc-menu-trigger">Diapositive</button>
                  <div class="gdoc-menu-dropdown">
                    <button type="button" class="gdoc-menu-item" data-osl-add="title"><span>🎬 + Slide Titre principal</span></button>
                    <button type="button" class="gdoc-menu-item" data-osl-add="content"><span>📝 + Slide Titre &amp; Liste</span></button>
                    <button type="button" class="gdoc-menu-item" data-osl-add="two-col"><span>▥ + Slide 2 Colonnes</span></button>
                    <button type="button" class="gdoc-menu-item" data-osl-add="kpi"><span>✨ + Slide Chiffre clé / Citation</span></button>
                  </div>
                </div>
                <div class="gdoc-menu">
                  <button type="button" class="gdoc-menu-trigger">Modèles</button>
                  <div class="gdoc-menu-dropdown">
                    <button type="button" class="gdoc-menu-item" data-osl-deck="entreprise"><span>🏢 Présentation Entreprise</span></button>
                    <button type="button" class="gdoc-menu-item" data-osl-deck="expose"><span>🎓 Exposé Scolaire / Mémoire</span></button>
                    <button type="button" class="gdoc-menu-item" data-osl-deck="pitch"><span>🚀 Pitch Projet / Startup</span></button>
                    <button type="button" class="gdoc-menu-item" data-osl-deck="portfolio"><span>🎀 Portfolio Créatif Pastel</span></button>
                  </div>
                </div>
                <div class="gdoc-menu">
                  <button type="button" class="gdoc-menu-trigger">Thème</button>
                  <div class="gdoc-menu-dropdown">
                    ${Object.entries(THEMES).map(([k, th]) => `<button type="button" class="gdoc-menu-item" data-osl-theme="${k}"><span>🎨 ${th.name}</span></button>`).join('')}
                  </div>
                </div>
                <div class="gdoc-menu">
                  <button type="button" class="gdoc-menu-trigger">Exporter</button>
                  <div class="gdoc-menu-dropdown">
                    <button type="button" class="gdoc-menu-item" data-osl-exp="pptx"><span>📙 PowerPoint (.pptx)</span></button>
                    <button type="button" class="gdoc-menu-item" data-osl-exp="pdf"><span>📕 PDF Présentation 16:9 HD</span></button>
                    <button type="button" class="gdoc-menu-item" data-osl-exp="zip"><span>🖼 Toutes les slides PNG (.zip)</span></button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="gdoc-header-actions">
            <input type="file" id="oslImgInput" accept="image/*" style="display:none;" />
            <button type="button" class="btn btn-sm btn-primary" id="oslPresentBtn">▶ Présenter</button>
            <button type="button" class="btn btn-sm" id="oslExportPdfBtn">📕 PDF</button>
            <button type="button" class="btn btn-sm" id="oslExportPptxBtn">⬇ PowerPoint (.pptx)</button>
          </div>
        </div>

        <!-- TOOLBAR -->
        <div class="gdoc-toolbar">
          <button type="button" class="gdoc-tbtn" id="oslAddTextBtn">+ Zone texte</button>
          <button type="button" class="gdoc-tbtn" id="oslAddImgBtn">🖼 + Image</button>
          <button type="button" class="gdoc-tbtn" id="oslAddShapeBtn">▢ + Forme</button>
          <span class="pdf-toolbar-sep"></span>
          <button type="button" class="gdoc-tbtn" id="oslBoldBtn"><strong>G</strong></button>
          <button type="button" class="gdoc-tbtn" id="oslItalicBtn"><em>I</em></button>
          <button type="button" class="gdoc-tbtn" id="oslSizeMinus">A−</button>
          <button type="button" class="gdoc-tbtn" id="oslSizePlus">A+</button>
          <input type="color" id="oslColor" value="#ffffff" title="Couleur texte / forme" style="width:24px;height:24px;border:1px solid var(--border);border-radius:6px;background:none;cursor:pointer;padding:1px;" />
          <button type="button" class="gdoc-tbtn" data-osl-al="left">⫷</button>
          <button type="button" class="gdoc-tbtn" data-osl-al="center">⫹</button>
          <button type="button" class="gdoc-tbtn" data-osl-al="right">⫸</button>
          <span class="pdf-toolbar-sep"></span>
          <select class="select" id="oslThemeSel" style="width:auto;padding:4px 7px;font-size:0.76rem;">
            ${Object.entries(THEMES).map(([k, th]) => `<option value="${k}" ${k === deck.theme ? 'selected' : ''}>🎨 ${th.name}</option>`).join('')}
          </select>
          <button type="button" class="gdoc-tbtn" id="oslDupItemBtn" style="margin-left:auto;">⧉ Dupliquer</button>
          <button type="button" class="gdoc-tbtn" id="oslDelItemBtn" style="color:#ef4444;">🗑 Supprimer</button>
        </div>

        <!-- 2-PANE BODY -->
        <div class="office-slides-body">
          <aside class="office-slides-list">
            <div class="studio-thumbs-head" style="margin-bottom:8px;">
              <span id="oslCount">Slides (4)</span>
              <button type="button" class="thumb-mini-btn" id="oslAddSlideBtn" title="Ajouter une diapositive">+</button>
            </div>
            <div id="oslThumbs" style="display:flex;flex-direction:column;gap:8px;"></div>
          </aside>

          <div class="office-slides-main">
            <div class="office-slide-stage" id="oslStage"></div>
            <textarea class="textarea" id="oslNotes" rows="2" placeholder="Notes du présentateur pour cette diapositive…" style="font-size:0.82rem;margin-top:8px;"></textarea>
          </div>
        </div>

        <div class="gdoc-statusbar">
          <div class="gdoc-status-group">
            <strong id="oslStatusSlide" style="font-family:var(--font-mono);color:var(--text);">Diapositive 1 / 4</strong>
            <span>• Double-cliquez un bloc pour modifier le texte</span>
          </div>
          <div class="gdoc-status-group">
            <span style="color:#10b981;font-weight:600;">🛡️ 100 % Local • 0 o envoyé</span>
          </div>
        </div>
      </div>
    `;

    const curSlide = () => deck.slides[activeIdx] || deck.slides[0];
    const saveLocal = () => {
      deck.title = $('#oslTitle', root).value.trim() || 'presentation';
      try {
        const clean = {
          ...deck,
          slides: deck.slides.map((s) => ({ ...s, items: s.items.map(({ _img, ...rest }) => rest) }))
        };
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(clean));
      } catch {}
    };

    function renderThumbs() {
      const box = $('#oslThumbs', root);
      box.innerHTML = '';
      $('#oslCount', root).textContent = `Slides (${deck.slides.length})`;
      $('#oslStatusSlide', root).textContent = `Diapositive ${activeIdx + 1} / ${deck.slides.length}`;

      deck.slides.forEach((sl, i) => {
        const card = document.createElement('div');
        card.className = `thumb-card ${i === activeIdx ? 'active' : ''}`;
        const c = document.createElement('canvas');
        c.width = 240; c.height = 135;
        renderSlideToCanvas(sl, deck.theme, c);
        card.appendChild(c);
        const ft = document.createElement('div');
        ft.className = 'thumb-footer';
        ft.innerHTML = `<span>${i + 1}</span><div class="thumb-actions"><button type="button" class="thumb-mini-btn" data-a="dup" title="Dupliquer">⧉</button><button type="button" class="thumb-mini-btn" data-a="del" title="Supprimer">✕</button></div>`;
        card.appendChild(ft);
        card.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          activeIdx = i; selectedItemId = null; renderAll();
        });
        ft.querySelector('[data-a="dup"]').addEventListener('click', () => {
          const copy = { id: uid(), notes: sl.notes, items: sl.items.map((x) => ({ ...x, id: uid() })) };
          deck.slides.splice(i + 1, 0, copy);
          activeIdx = i + 1;
          renderAll();
        });
        ft.querySelector('[data-a="del"]').addEventListener('click', () => {
          if (deck.slides.length <= 1) return;
          deck.slides.splice(i, 1);
          activeIdx = Math.min(activeIdx, deck.slides.length - 1);
          selectedItemId = null;
          renderAll();
        });
        box.appendChild(card);
      });
    }

    function renderStage() {
      const stage = $('#oslStage', root);
      const sl = curSlide();
      const t = THEMES[deck.theme] || THEMES.dark;
      stage.style.background = `linear-gradient(135deg, ${t.bg}, ${t.bg2})`;
      stage.innerHTML = '';
      $('#oslNotes', root).value = sl.notes || '';

      sl.items.forEach((it) => {
        const el = document.createElement('div');
        el.className = `osl-item ${it.id === selectedItemId ? 'selected' : ''}`;
        el.style.left = `${it.x * 100}%`;
        el.style.top = `${it.y * 100}%`;
        el.style.width = `${it.w * 100}%`;
        el.style.height = `${it.h * 100}%`;

        if (it.type === 'shape') {
          el.style.background = it.bg || t.accent;
          el.style.borderRadius = `${it.radius || 8}px`;
        } else if (it.type === 'image') {
          const img = document.createElement('img');
          img.src = it.src;
          img.style.cssText = 'width:100%;height:100%;object-fit:contain;pointer-events:none;';
          el.appendChild(img);
        } else if (it.type === 'text') {
          const div = document.createElement('div');
          div.className = 'osl-text-content';
          div.style.cssText = `width:100%;height:100%;color:${it.color || t.text};font-size:clamp(10px,${((it.size || 24) / 9.6).toFixed(2)}cqw,72px);font-weight:${it.bold ? 700 : 500};font-style:${it.italic ? 'italic' : 'normal'};text-align:${it.align || 'left'};white-space:pre-wrap;line-height:1.28;outline:none;overflow:hidden;`;
          div.textContent = it.text || '';
          el.appendChild(div);
          el.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            div.contentEditable = 'true';
            div.focus();
            const finish = () => {
              div.contentEditable = 'false';
              it.text = div.innerText;
              saveLocal();
              renderThumbs();
            };
            div.addEventListener('blur', finish, { once: true });
          });
        }

        // Dragging on stage
        el.addEventListener('pointerdown', (e) => {
          if (e.target.isContentEditable) return;
          e.stopPropagation();
          selectedItemId = it.id;
          const isResize = e.target.classList.contains('osl-resize-handle');
          const rect = stage.getBoundingClientRect();
          const sx = e.clientX, sy = e.clientY;
          const ox = it.x, oy = it.y, ow = it.w, oh = it.h;
          const onMove = (ev) => {
            const dx = (ev.clientX - sx) / Math.max(1, rect.width);
            const dy = (ev.clientY - sy) / Math.max(1, rect.height);
            if (isResize) {
              it.w = Math.max(0.06, Math.min(1 - ox, ow + dx));
              it.h = Math.max(0.04, Math.min(1 - oy, oh + dy));
            } else {
              it.x = Math.max(0, Math.min(1 - it.w, ox + dx));
              it.y = Math.max(0, Math.min(1 - it.h, oy + dy));
            }
            el.style.left = `${it.x * 100}%`;
            el.style.top = `${it.y * 100}%`;
            el.style.width = `${it.w * 100}%`;
            el.style.height = `${it.h * 100}%`;
          };
          const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            saveLocal();
            renderAll();
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });

        if (it.id === selectedItemId) {
          const handle = document.createElement('div');
          handle.className = 'osl-resize-handle';
          el.appendChild(handle);
        }
        stage.appendChild(el);
      });
    }

    function renderAll() {
      saveLocal();
      renderStage();
      renderThumbs();
    }

    $('#oslStage', root).addEventListener('pointerdown', () => {
      selectedItemId = null;
      renderStage();
    });
    $('#oslNotes', root).addEventListener('input', (e) => { curSlide().notes = e.target.value; saveLocal(); });
    $('#oslTitle', root).addEventListener('input', saveLocal);

    const getSelItem = () => curSlide().items.find((x) => x.id === selectedItemId) || null;

    $('#oslAddTextBtn', root).addEventListener('click', () => {
      const t = THEMES[deck.theme] || THEMES.dark;
      const it = { id: uid(), type: 'text', x: 0.14, y: 0.36, w: 0.52, h: 0.16, text: 'Nouvelle zone de texte (double-clic)', size: 24, bold: false, color: t.text, align: 'left' };
      curSlide().items.push(it);
      selectedItemId = it.id;
      renderAll();
    });
    $('#oslAddShapeBtn', root).addEventListener('click', () => {
      const t = THEMES[deck.theme] || THEMES.dark;
      const it = { id: uid(), type: 'shape', x: 0.35, y: 0.35, w: 0.28, h: 0.22, bg: t.accent, radius: 14 };
      curSlide().items.push(it);
      selectedItemId = it.id;
      renderAll();
    });
    $('#oslAddImgBtn', root).addEventListener('click', () => $('#oslImgInput', root).click());
    $('#oslImgInput', root).addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const im = new Image();
        im.onload = () => {
          const it = { id: uid(), type: 'image', x: 0.28, y: 0.22, w: 0.44, h: 0.52, src: reader.result, _img: im };
          curSlide().items.push(it);
          selectedItemId = it.id;
          renderAll();
        };
        im.src = reader.result;
      };
      reader.readAsDataURL(f);
      e.target.value = '';
    });

    $('#oslBoldBtn', root).addEventListener('click', () => { const it = getSelItem(); if (it && it.type === 'text') { it.bold = !it.bold; renderAll(); } });
    $('#oslItalicBtn', root).addEventListener('click', () => { const it = getSelItem(); if (it && it.type === 'text') { it.italic = !it.italic; renderAll(); } });
    $('#oslSizeMinus', root).addEventListener('click', () => { const it = getSelItem(); if (it && it.type === 'text') { it.size = Math.max(12, (it.size || 24) - 4); renderAll(); } });
    $('#oslSizePlus', root).addEventListener('click', () => { const it = getSelItem(); if (it && it.type === 'text') { it.size = Math.min(96, (it.size || 24) + 4); renderAll(); } });
    $('#oslColor', root).addEventListener('input', (e) => {
      const it = getSelItem();
      if (!it) return;
      if (it.type === 'text') it.color = e.target.value;
      else if (it.type === 'shape') it.bg = e.target.value;
      renderAll();
    });
    $$('[data-osl-al]', root).forEach((b) => b.addEventListener('click', () => {
      const it = getSelItem();
      if (it && it.type === 'text') { it.align = b.dataset.oslAl; renderAll(); }
    }));
    $('#oslDupItemBtn', root).addEventListener('click', () => {
      const it = getSelItem();
      if (!it) return;
      const copy = { ...it, id: uid(), x: Math.min(0.85, it.x + 0.03), y: Math.min(0.85, it.y + 0.03) };
      curSlide().items.push(copy);
      selectedItemId = copy.id;
      renderAll();
    });
    $('#oslDelItemBtn', root).addEventListener('click', () => {
      if (!selectedItemId) return;
      curSlide().items = curSlide().items.filter((x) => x.id !== selectedItemId);
      selectedItemId = null;
      renderAll();
    });

    const applyTheme = (key) => {
      if (!THEMES[key]) return;
      const oldT = THEMES[deck.theme] || THEMES.dark;
      const newT = THEMES[key];
      deck.theme = key;
      $('#oslThemeSel', root).value = key;
      deck.slides.forEach((sl) => sl.items.forEach((it) => {
        if (it.type === 'text') {
          if (it.color === oldT.text) it.color = newT.text;
          else if (it.color === oldT.muted) it.color = newT.muted;
          else if (it.color === oldT.accent) it.color = newT.accent;
        } else if (it.type === 'shape') {
          if (it.bg === oldT.accent) it.bg = newT.accent;
          else if (it.bg === oldT.bg2) it.bg = newT.bg2;
        }
      }));
      renderAll();
    };
    $('#oslThemeSel', root).addEventListener('change', (e) => applyTheme(e.target.value));
    $('#oslAddSlideBtn', root).addEventListener('click', () => {
      deck.slides.push(makeSlide('content', deck.theme));
      activeIdx = deck.slides.length - 1;
      selectedItemId = null;
      renderAll();
    });

    // Fullscreen Slideshow Presenter Mode!
    function launchPresenter() {
      let idx = activeIdx;
      const overlay = document.createElement('div');
      overlay.className = 'osl-presenter-overlay';
      const canvas = document.createElement('canvas');
      canvas.width = 1920; canvas.height = 1080;
      canvas.style.cssText = 'max-width:100vw;max-height:92vh;aspect-ratio:16/9;box-shadow:0 24px 80px rgba(0,0,0,0.65);border-radius:8px;';
      const hud = document.createElement('div');
      hud.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;background:rgba(15,23,42,0.86);color:#fff;padding:8px 16px;border-radius:999px;font-size:0.85rem;border:1px solid rgba(255,255,255,0.18);';
      hud.innerHTML = `<button type="button" class="btn btn-sm" id="prPrev">◀</button><span id="prNum" style="font-family:var(--font-mono);"></span><button type="button" class="btn btn-sm" id="prNext">▶</button><button type="button" class="btn btn-sm btn-danger" id="prExit">✕ Quitter</button>`;
      overlay.append(canvas, hud);
      document.body.appendChild(overlay);

      const draw = () => {
        renderSlideToCanvas(deck.slides[idx], deck.theme, canvas);
        hud.querySelector('#prNum').textContent = `${idx + 1} / ${deck.slides.length}`;
      };
      const close = () => { window.removeEventListener('keydown', onKey); overlay.remove(); };
      const next = () => { if (idx < deck.slides.length - 1) { idx++; draw(); } };
      const prev = () => { if (idx > 0) { idx--; draw(); } };
      const onKey = (e) => {
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); next(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      };
      hud.querySelector('#prPrev').addEventListener('click', prev);
      hud.querySelector('#prNext').addEventListener('click', next);
      hud.querySelector('#prExit').addEventListener('click', close);
      window.addEventListener('keydown', onKey);
      draw();
    }
    $('#oslPresentBtn', root).addEventListener('click', launchPresenter);

    // Exports: .pptx / PDF 16:9 / PNG .zip
    const doExport = async (fmt) => {
      const base = (deck.title || 'presentation').replace(/[^\w\-À-ÿ ]+/g, '_');
      if (fmt === 'pptx') {
        const blob = await exportRealPptx(deck);
        downloadBlob(blob, `${base}.pptx`);
        incrementProcessed(1);
        showToast('Présentation PowerPoint (.pptx) téléchargée !');
      } else if (fmt === 'pdf') {
        if (!window.PDFLib) return showToast('Module PDF en cours de chargement…');
        const doc = await window.PDFLib.PDFDocument.create();
        const c = document.createElement('canvas');
        c.width = 1600; c.height = 900;
        for (const sl of deck.slides) {
          renderSlideToCanvas(sl, deck.theme, c);
          const emb = await doc.embedPng(c.toDataURL('image/png'));
          const p = doc.addPage([960, 540]);
          p.drawImage(emb, { x: 0, y: 0, width: 960, height: 540 });
        }
        const bytes = await doc.save();
        downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${base}.pdf`);
        incrementProcessed(1);
        showToast('Présentation PDF 16:9 téléchargée !');
      } else if (fmt === 'zip') {
        if (!window.JSZip) return showToast('Module ZIP en cours de chargement…');
        const zip = new window.JSZip();
        const c = document.createElement('canvas');
        c.width = 1600; c.height = 900;
        for (let i = 0; i < deck.slides.length; i++) {
          renderSlideToCanvas(deck.slides[i], deck.theme, c);
          const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
          zip.file(`slide-${i + 1}.png`, blob);
        }
        downloadBlob(await zip.generateAsync({ type: 'blob' }), `${base}-slides.zip`);
        incrementProcessed(deck.slides.length);
        showToast('Images PNG des slides téléchargées (.zip) !');
      }
    };

    $('#oslExportPptxBtn', root).addEventListener('click', () => doExport('pptx'));
    $('#oslExportPdfBtn', root).addEventListener('click', () => doExport('pdf'));

    // Menus
    const closeMenus = () => $$('#oslMenuBar .gdoc-menu.open', root).forEach((m) => m.classList.remove('open'));
    $$('#oslMenuBar .gdoc-menu-trigger', root).forEach((tr) => tr.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const m = tr.closest('.gdoc-menu');
      const was = m.classList.contains('open');
      closeMenus();
      if (!was) m.classList.add('open');
    }));
    document.addEventListener('click', closeMenus);
    $$('[data-osl-add]', root).forEach((b) => b.addEventListener('click', () => {
      closeMenus();
      deck.slides.push(makeSlide(b.dataset.oslAdd, deck.theme));
      activeIdx = deck.slides.length - 1;
      selectedItemId = null;
      renderAll();
    }));
    $$('[data-osl-deck]', root).forEach((b) => b.addEventListener('click', () => {
      closeMenus();
      const tpl = makeDeckTemplate(b.dataset.oslDeck);
      deck = { title: tpl.title, theme: tpl.theme, slides: tpl.slides };
      activeIdx = 0;
      selectedItemId = null;
      $('#oslTitle', root).value = deck.title;
      $('#oslThemeSel', root).value = deck.theme;
      renderAll();
      showToast('Modèle de présentation chargé !');
    }));
    $$('[data-osl-theme]', root).forEach((b) => b.addEventListener('click', () => { closeMenus(); applyTheme(b.dataset.oslTheme); }));
    $$('[data-osl-exp]', root).forEach((b) => b.addEventListener('click', () => { closeMenus(); doExport(b.dataset.oslExp); }));

    hydrateImages();
    renderAll();
  };
})();
