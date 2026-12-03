import type { InternationalTemplate } from './internationalTemplates';

const fmt = (locale: string) => new Date().toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });

export const INTERNATIONAL_EXTRA_TEMPLATES: InternationalTemplate[] = [
  // =========================================================================
  // 🇦🇺 AUSTRALIE (AUSTRALIA)
  // =========================================================================
  {
    id: 'au-resume',
    country: 'AU',
    countryLabel: '🇦🇺 Australie',
    language: 'EN-AU',
    category: 'cv',
    categoryLabel: 'Resume & Career (AU)',
    badge: '🇦🇺 AU Resume',
    title: 'Australian Standard Resume (Career Summary & Key Achievements)',
    shortDesc: 'CV australien conforme (sans photo ni âge ni état civil, format clair axé résultats).',
    legalRef: 'Fair Work Act 2009 / Australian Recruitment Best Practice',
    deliveryAdvice: 'Export cleanly to PDF or .docx for SEEK, LinkedIn AU, and Indeed Australia.',
    fields: [
      { id: 'fullName', label: 'Full Name', placeholder: 'Liam MITCHELL' },
      { id: 'role', label: 'Target Position', placeholder: 'Operations & Project Coordinator' },
      { id: 'contact', label: 'City, State, Mobile & Email', placeholder: 'Sydney NSW • +61 400 123 456 • liam.mitchell@email.com.au' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{fullName}}</h1>
    <p style="text-align:center;"><strong>{{role}}</strong><br>{{contact}}</p>
    <hr>
    <h2>CAREER PROFILE</h2>
    <p>Dedicated and results-oriented <strong>{{role}}</strong> with 5+ years of experience coordinating teams, supplier contracts, and client delivery across Australian businesses.</p>
    <h2>PROFESSIONAL EXPERIENCE</h2>
    <p><strong>{{role}} — Southern Cross Services Pty Ltd</strong> | Sydney NSW <em>(2023 – Present)</em></p>
    <ul><li>Delivered 20+ client projects on budget and improved turnaround times by 24%.</li><li>Managed compliance records, invoices, and quarterly stakeholder reporting.</li></ul>
    <h2>EDUCATION &amp; QUALIFICATIONS</h2>
    <p><strong>Bachelor of Business</strong> — University of Sydney (2018 – 2021)</p>
    <h2>KEY SKILLS &amp; REFEREES</h2>
    <p>Project Coordination, Stakeholder Engagement, Excel Reporting, Toolityy Office. Referees available upon request.</p>`
  },
  {
    id: 'au-invoice',
    country: 'AU',
    countryLabel: '🇦🇺 Australie',
    language: 'EN-AU',
    category: 'business',
    categoryLabel: 'Tax Invoice (Australia)',
    badge: '🇦🇺 ABN / GST 10%',
    title: 'Australian Tax Invoice (ABN & 10% GST Compliant)',
    shortDesc: 'Facture australienne conforme ATO (Australian Business Number & GST 10 %).',
    legalRef: 'A New Tax System (Goods and Services Tax) Act 1999 (ATO Tax Invoice Rules)',
    deliveryAdvice: 'Include your 11-digit ABN; remove GST line if turnover is under AUD $75,000 and not GST-registered.',
    fields: [
      { id: 'supplier', label: 'Supplier Name & ABN', placeholder: 'Mitchell Consulting Pty Ltd — ABN 12 345 678 901' },
      { id: 'client', label: 'Bill To', placeholder: 'Melbourne Tech Pty Ltd, VIC 3000' },
      { id: 'invNum', label: 'Invoice Number', placeholder: 'AU-2026-015' }
    ],
    html: `<h1>TAX INVOICE #{{invNum}}</h1>
    <p><strong>Date:</strong> ${fmt('en-AU')} &nbsp;|&nbsp; <strong>Terms:</strong> 14 Days<br><strong>From:</strong> {{supplier}}<br><strong>To:</strong> {{client}}</p>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;">
      <thead><tr style="background:#0f766e;color:#ffffff;"><th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Description</th><th style="border:1px solid #cbd5e1;padding:8px;">Amount (AUD)</th></tr></thead>
      <tbody>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">Consulting &amp; Professional Deliverables</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">\$1,000.00</td></tr>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">GST (10%)</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">\$100.00</td></tr>
        <tr style="background:#f8fafc;"><td style="border:1px solid #cbd5e1;padding:8px;"><strong>TOTAL DUE (AUD)</strong></td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;"><strong>\$1,100.00 AUD</strong></td></tr>
      </tbody>
    </table>
    <p><strong>EFT Bank Details:</strong> BSB XXX-XXX • Account Number XXXXXXXX</p>`
  },
  {
    id: 'au-acl-refund',
    country: 'AU',
    countryLabel: '🇦🇺 Australie',
    language: 'EN-AU',
    category: 'legal',
    categoryLabel: 'Consumer Guarantees (AU)',
    badge: 'ACL ss. 259–265',
    title: 'Australian Consumer Law — Major Failure Refund Demand',
    shortDesc: 'Réclamation officielle australienne en cas de défaut majeur d’un produit ou service (remboursement ou remplacement au choix du client).',
    legalRef: 'Competition and Consumer Act 2010 — Schedule 2 (Australian Consumer Law, ss. 54, 259–265)',
    deliveryAdvice: 'Escalate to Fair Trading / Consumer Affairs in your state or ACCC if the business refuses.',
    fields: [
      { id: 'buyer', label: 'Your Name & Address', placeholder: 'Chloe Evans — Brisbane QLD 4000' },
      { id: 'trader', label: 'Trader / Store Name', placeholder: 'Retail Australia Pty Ltd' },
      { id: 'purchase', label: 'Item, Order # & Date', placeholder: 'Laptop Model X — Receipt #AU-4410 (AUD $1,899)' },
      { id: 'issue', label: 'Defect / Major Failure Description', placeholder: 'Persistent hardware crash rendering device unsafe and unusable' }
    ],
    html: `<p><strong>{{buyer}}</strong> • ${fmt('en-AU')}</p>
    <p>To: Customer Complaints — <strong>{{trader}}</strong></p>
    <h2>Consumer Guarantee Claim — Major Failure (Australian Consumer Law ss. 54 &amp; 260–265)</h2>
    <p>Dear Sir or Madam,</p>
    <p>I purchased <strong>{{purchase}}</strong> from your store. The goods have suffered a <strong>major failure</strong> under section 260 of the <strong>Australian Consumer Law (ACL)</strong> because: <strong>{{issue}}</strong>.</p>
    <p>Under <strong>sections 259 and 263 of the ACL</strong> (Schedule 2 to the Competition and Consumer Act 2010), where goods fail to comply with the guarantee of acceptable quality (s. 54) and the failure is major, the consumer—not the supplier—is entitled to reject the goods and choose a <strong>full refund</strong> or identical replacement. Please confirm my full refund within 10 business days.</p>
    <p>Sincerely,<br><br><strong>{{buyer}}</strong></p>`
  },

  // =========================================================================
  // 🇧🇷 BRÉSIL (BRASIL)
  // =========================================================================
  {
    id: 'br-curriculo',
    country: 'BR',
    countryLabel: '🇧🇷 Brésil (Brasil)',
    language: 'PT-BR',
    category: 'cv',
    categoryLabel: 'Currículo & Carreira (Brasil)',
    badge: '🇧🇷 Currículo BR',
    title: 'Currículo Profissional Brasileiro (Objetivo, Experiência & Formação)',
    shortDesc: 'Modèle de CV brésilien clair (sans CPF/RG ni photo, adapté Gupy/ATS Brésil).',
    legalRef: 'Padrão de Recrutamento CLT / Brasil',
    deliveryAdvice: 'Envie em PDF pelo Gupy, LinkedIn ou e-mail.',
    fields: [
      { id: 'fullName', label: 'Nome Completo', placeholder: 'Mariana COSTA SILVA' },
      { id: 'role', label: 'Cargo Desejado', placeholder: 'Analista de Projetos & Operações' },
      { id: 'contact', label: 'Cidade/UF, Telefone & E-mail', placeholder: 'São Paulo/SP • +55 (11) 99999-0000 • mariana.costa@email.com.br' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{fullName}}</h1>
    <p style="text-align:center;"><strong>{{role}}</strong><br>{{contact}}</p>
    <hr>
    <h2>RESUMO PROFISSIONAL</h2>
    <p>Profissional com mais de 5 anos de experiência em coordenação de projetos, atendimento corporativo e melhoria contínua de processos.</p>
    <h2>EXPERIÊNCIA PROFISSIONAL</h2>
    <p><strong>{{role}} — Empresa Horizonte Ltda.</strong> | São Paulo/SP <em>(2022 – Atual)</em></p>
    <ul><li>Gestão de cronogramas, indicadores (KPIs) e redução de 20 % nos prazos de entrega.</li><li>Interface direta com clientes corporativos e equipes multidisciplinares.</li></ul>
    <h2>FORMAÇÃO ACADÊMICA</h2>
    <p><strong>Bacharelado em Administração de Empresas</strong> — Universidade de São Paulo (2017 – 2021)</p>
    <h2>IDIOMAS &amp; COMPETÊNCIAS</h2>
    <p>Português (Nativo), Inglês (Avançado), Excel Avançado, Gestão Ágil.</p>`
  },
  {
    id: 'br-cdc-arrependimento',
    country: 'BR',
    countryLabel: '🇧🇷 Brésil (Brasil)',
    language: 'PT-BR',
    category: 'legal',
    categoryLabel: 'Direito do Consumidor (Brasil)',
    badge: 'CDC Art. 49 (7 Dias)',
    title: 'Brasil — Direito de Arrependimento Compra Online 7 Dias (CDC Art. 49)',
    shortDesc: 'Modèle brésilien officiel d’annulation d’achat en ligne sous 7 jours avec remboursement intégral immédiat.',
    legalRef: 'Código de Defesa do Consumidor (Lei nº 8.078/1990), Artigo 49',
    deliveryAdvice: 'Enviar em até 7 dias corridos após o recebimento (ou contratação) via e-mail/SAC; guardar protocolo (Procon / Consumidor.gov.br).',
    fields: [
      { id: 'consumidor', label: 'Nome completo e E-mail', placeholder: 'Rafael Oliveira — rafael@email.com.br' },
      { id: 'empresa', label: 'Loja / Fornecedor', placeholder: 'Loja Virtual Brasil S.A.' },
      { id: 'pedido', label: 'Número do pedido e data de recebimento', placeholder: 'Pedido #BR-8821 recebido em 28/11/2026' }
    ],
    html: `<p><strong>{{consumidor}}</strong> • ${fmt('pt-BR')}</p>
    <p>À <strong>{{empresa}}</strong> (SAC / Atendimento ao Consumidor)</p>
    <h2>NOTIFICAÇÃO DE DIREITO DE ARREPENDIMENTO (Art. 49 do Código de Defesa do Consumidor)</h2>
    <p>Prezados Senhores,</p>
    <p>Nos termos do <strong>artigo 49 da Lei nº 8.078/1990 (Código de Defesa do Consumidor — CDC)</strong>, comunico formalmente a minha desistência da compra realizada fora do estabelecimento comercial referente ao pedido <strong>{{pedido}}</strong>, dentro do prazo legal de 7 (sete) dias.</p>
    <p>Conforme determina o parágrafo único do art. 49 do CDC, solicito a coleta/logística reversa sem qualquer ônus ao consumidor e a devolução imediata e integral dos valores pagos (incluindo frete), sob pena de registro junto ao Procon e ao portal Consumidor.gov.br.</p>
    <p>Atenciosamente,<br><br><strong>{{consumidor}}</strong></p>`
  },
  {
    id: 'br-lgpd',
    country: 'BR',
    countryLabel: '🇧🇷 Brésil (Brasil)',
    language: 'PT-BR',
    category: 'privacy',
    categoryLabel: 'LGPD (Brasil)',
    badge: 'LGPD Art. 18',
    title: 'Brasil — Requisição de Acesso e Exclusão de Dados (LGPD Art. 18)',
    shortDesc: 'Demande officielle brésilienne de confirmation, copie ou suppression de données personnelles sous la LGPD.',
    legalRef: 'Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD), Artigo 18',
    deliveryAdvice: 'Encaminhar ao Encarregado pelo Tratamento de Dados (DPO); prazo de resposta: 15 dias para acesso completo (Art. 19 II).',
    fields: [
      { id: 'titular', label: 'Nome do Titular e E-mail', placeholder: 'Mariana Costa — mariana@email.com.br' },
      { id: 'controlador', label: 'Empresa / DPO', placeholder: 'Empresa Tecnologia Ltda. — Encarregado LGPD' }
    ],
    html: `<p><strong>{{titular}}</strong> • ${fmt('pt-BR')}</p>
    <p>Ao Encarregado (DPO) — <strong>{{controlador}}</strong></p>
    <h2>REQUISIÇÃO DE TITULAR DE DADOS PESSOAIS (Art. 18 da LGPD — Lei 13.709/2018)</h2>
    <p>Com fundamento no <strong>artigo 18 da Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018)</strong>, solicito a confirmação da existência de tratamento, o acesso integral aos meus dados pessoais tratados por esta instituição e a eliminação dos dados tratados com base em consentimento ou sem necessidade legal vigente (Art. 18, I, II e VI).</p>
    <p>Aguardo retorno no prazo legal previsto no art. 19 da LGPD.</p>
    <p>Atenciosamente,<br><br><strong>{{titular}}</strong></p>`
  },

  // =========================================================================
  // 🇲🇽 MEXIQUE, 🇦🇷 ARGENTINE & 🇨🇴 COLOMBIE
  // =========================================================================
  {
    id: 'mx-cv',
    country: 'MX',
    countryLabel: '🇲🇽 Mexique (México)',
    language: 'ES-MX',
    category: 'cv',
    categoryLabel: 'Currículum (México)',
    badge: '🇲🇽 CV México',
    title: 'Currículum Vitae Profesional (Formato México)',
    shortDesc: 'Modèle de CV mexicain complet prêt pour candidatures locales et multinationales.',
    legalRef: 'Estándar Laboral México',
    deliveryAdvice: 'Exportar a PDF desde Toolityy Écrire.',
    fields: [
      { id: 'nombre', label: 'Nombre completo', placeholder: 'Diego HERNÁNDEZ LÓPEZ' },
      { id: 'puesto', label: 'Puesto objetivo', placeholder: 'Coordinador Administrativo y Operaciones' },
      { id: 'contacto', label: 'Ciudad, Teléfono y Correo', placeholder: 'CDMX • +52 55 1234 5678 • diego.hdz@email.mx' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{nombre}}</h1>
    <p style="text-align:center;"><strong>{{puesto}}</strong><br>{{contacto}}</p>
    <hr>
    <h2>OBJETIVO Y PERFIL</h2>
    <p>Profesionista orientado a resultados con experiencia en control administrativo, atención a clientes y optimización de procesos operativos.</p>
    <h2>EXPERIENCIA LABORAL</h2>
    <p><strong>{{puesto}} — Grupo Comercial del Centro S.A. de C.V.</strong> | CDMX <em>(2022 – Actual)</em></p>
    <ul><li>Coordinación de proveedores, facturación y reportes financieros mensuales.</li></ul>
    <h2>FORMACIÓN Y COMPETENCIAS</h2>
    <p>Licenciatura en Administración — UNAM • Español (Nativo), Inglés (B2), Excel y ERP.</p>`
  },
  {
    id: 'mx-profeco',
    country: 'MX',
    countryLabel: '🇲🇽 Mexique (México)',
    language: 'ES-MX',
    category: 'legal',
    categoryLabel: 'Consumo PROFECO (México)',
    badge: 'LFPC PROFECO',
    title: 'México — Escrito de Reclamación Formal de Consumo (PROFECO)',
    shortDesc: 'Mise en demeure mexicaine préalable à une plainte auprès de PROFECO (garantie, livraison ou remboursement).',
    legalRef: 'Ley Federal de Protección al Consumidor (LFPC, México)',
    deliveryAdvice: 'Presentar al proveedor antes de iniciar queja en Concilianet / PROFECO.',
    fields: [
      { id: 'consumidor', label: 'Nombre y domicilio', placeholder: 'Ana Torres — Guadalajara, Jalisco' },
      { id: 'proveedor', label: 'Proveedor / Tienda', placeholder: 'Tienda México S.A. de C.V.' },
      { id: 'folio', label: 'Pedido / Factura y motivo', placeholder: 'Pedido #MX-3301 — incumplimiento de entrega / cargo indebido' }
    ],
    html: `<p><strong>{{consumidor}}</strong> • ${fmt('es-MX')}</p>
    <p>A la atención de: <strong>{{proveedor}}</strong></p>
    <h2>RECLAMACIÓN FORMAL AL AMPARO DE LA LEY FEDERAL DE PROTECCIÓN AL CONSUMIDOR</h2>
    <p>Por medio del presente escrito manifiesto formal reclamación respecto a: <strong>{{folio}}</strong>. Conforme a los derechos básicos del consumidor previstos en la <strong>Ley Federal de Protección al Consumidor (LFPC)</strong>, solicito el reembolso íntegro o cumplimiento inmediato en un plazo de <strong>5 días hábiles</strong>, reservándome en caso contrario acudir ante la <strong>PROFECO</strong>.</p>
    <p>Atentamente,<br><br><strong>{{consumidor}}</strong></p>`
  },
  {
    id: 'ar-revocacion',
    country: 'AR',
    countryLabel: '🇦🇷 Argentine (Argentina)',
    language: 'ES-AR',
    category: 'legal',
    categoryLabel: 'Defensa del Consumidor (AR)',
    badge: 'Ley 24.240 Art. 34',
    title: 'Argentina — Revocación de Compra Online 10 Días (Ley 24.240 Art. 34)',
    shortDesc: 'Lettre argentine officielle d’annulation d’achat en ligne sous 10 jours calendaires (retour aux frais du vendeur).',
    legalRef: 'Ley 24.240 de Defensa del Consumidor, Artículos 33 & 34 (Argentina)',
    deliveryAdvice: 'Plazo de 10 días corridos desde la entrega; los gastos de devolución corren por cuenta del proveedor (Art. 34).',
    fields: [
      { id: 'consumidor', label: 'Nombre, DNI y Domicilio', placeholder: 'Mateo Fernández — Buenos Aires' },
      { id: 'vendedor', label: 'Empresa vendedora', placeholder: 'Comercio AR S.R.L.' },
      { id: 'compra', label: 'N° de compra y fecha', placeholder: 'Compra #AR-1920 recibida el 27/11/2026' }
    ],
    html: `<p><strong>{{consumidor}}</strong> • ${fmt('es-AR')}</p>
    <p>A: <strong>{{vendedor}}</strong></p>
    <h2>REVOCACIÓN DE ACEPTACIÓN — LEY 24.240 ART. 34 (DEFENSA DEL CONSUMIDOR)</h2>
    <p>En ejercicio del derecho irrenunciable establecido por el <strong>artículo 34 de la Ley N° 24.240 de Defensa del Consumidor</strong>, comunico mi decisión de revocar la compra a distancia identificada como <strong>{{compra}}</strong> dentro de los 10 días corridos legales, solicitando la restitución total del dinero abonado y el retiro del producto sin costo a mi cargo.</p>
    <p>Atentamente,<br><br><strong>{{consumidor}}</strong></p>`
  },
  {
    id: 'co-retracto',
    country: 'CO',
    countryLabel: '🇨🇴 Colombie (Colombia)',
    language: 'ES-CO',
    category: 'legal',
    categoryLabel: 'Estatuto Consumidor (CO)',
    badge: 'Ley 1480 Art. 47',
    title: 'Colombia — Derecho de Retracto 5 Días Hábiles (Ley 1480 Art. 47)',
    shortDesc: 'Demande colombienne officielle d’exercice du droit de rétractation sous 5 jours ouvrables (SIC).',
    legalRef: 'Ley 1480 de 2011 (Estatuto del Consumidor, Art. 47 — Colombia)',
    deliveryAdvice: 'Plazo máximo de 5 días hábiles desde la entrega; el proveedor debe devolver el dinero en máximo 30 días calendario.',
    fields: [
      { id: 'comprador', label: 'Nombre completo y cédula', placeholder: 'Valeria Gómez — Bogotá D.C.' },
      { id: 'empresa', label: 'Comercio / Proveedor', placeholder: 'Tienda Colombia S.A.S.' },
      { id: 'pedido', label: 'Pedido / Factura', placeholder: 'Pedido #CO-6102 recibido el 29/11/2026' }
    ],
    html: `<p><strong>{{comprador}}</strong> • ${fmt('es-CO')}</p>
    <p>Señores <strong>{{empresa}}</strong></p>
    <h2>SOLICITUD DE DERECHO DE RETRACTO — ARTÍCULO 47 LEY 1480 DE 2011</h2>
    <p>Me permito ejercer formalmente mi <strong>derecho de retracto</strong> consagrado en el <strong>artículo 47 de la Ley 1480 de 2011</strong> respecto del pedido <strong>{{pedido}}</strong> dentro de los cinco (5) días hábiles siguientes a la entrega, solicitando el reembolso total del monto pagado dentro de los treinta (30) días calendario establecidos por la ley.</p>
    <p>Atentamente,<br><br><strong>{{comprador}}</strong></p>`
  },

  // =========================================================================
  // 🇳🇱 PAYS-BAS, 🇦🇹 AUTRICHE, 🇮🇪 IRLANDE, 🇵🇱 POLOGNE, 🇸🇪 SUÈDE, 🇷🇴 ROUMANIE, 🇨🇿 TCHÉQUIE
  // =========================================================================
  {
    id: 'nl-cv',
    country: 'NL',
    countryLabel: '🇳🇱 Pays-Bas (Nederland)',
    language: 'NL',
    category: 'cv',
    categoryLabel: 'CV & Werk (Nederland)',
    badge: '🇳🇱 Nederlands CV',
    title: 'Nederlands Curriculum Vitae (Modern & Zakelijk)',
    shortDesc: 'CV néerlandais standard clair et professionnel.',
    legalRef: 'Nederlandse Arbeidsmarktstandaard',
    deliveryAdvice: 'Exporteer naar PDF of Word (.docx).',
    fields: [
      { id: 'naam', label: 'Volledige naam', placeholder: 'Sanne DE VRIES' },
      { id: 'functie', label: 'Doelfunctie', placeholder: 'Projectcoördinator & Operations Specialist' },
      { id: 'contact', label: 'Woonplaats, Tel & E-mail', placeholder: 'Amsterdam • +31 6 12345678 • sanne@email.nl' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{naam}}</h1>
    <p style="text-align:center;"><strong>{{functie}}</strong><br>{{contact}}</p>
    <hr>
    <h2>PROFIEL</h2>
    <p>Resultaatgerichte <strong>{{functie}}</strong> met meer dan 5 jaar ervaring in projectmanagement, klantcommunicatie en procesverbetering.</p>
    <h2>WERKERVARING</h2>
    <p><strong>{{functie}} — Noordzee Services B.V.</strong> | Amsterdam <em>(2022 – Heden)</em></p>
    <ul><li>Verantwoordelijk voor planning, budgetbewaking en oplevering van klantprojecten.</li></ul>
    <h2>OPLEIDING &amp; VAARDIGHEDEN</h2>
    <p>Bachelor Bedrijfskunde — Universiteit van Amsterdam • Nederlands (Moedertaal), Engels (Vloeiend).</p>`
  },
  {
    id: 'nl-herroeping',
    country: 'NL',
    countryLabel: '🇳🇱 Pays-Bas (Nederland)',
    language: 'NL',
    category: 'legal',
    categoryLabel: 'Consumentenrecht (NL)',
    badge: 'Art. 6:230o BW',
    title: 'Nederland — Herroepingsrecht Online Aankoop 14 Dagen (Art. 6:230o BW)',
    shortDesc: 'Lettre officielle néerlandaise de rétractation sous 14 jours selon le Code civil néerlandais.',
    legalRef: 'Burgerlijk Wetboek, Boek 6, Artikel 6:230o BW (Wet koop op afstand)',
    deliveryAdvice: 'Verzend binnen 14 dagen na ontvangst van de bestelling per e-mail of post.',
    fields: [
      { id: 'koper', label: 'Naam en adres', placeholder: 'Bram Jansen — Keizersgracht 10, Amsterdam' },
      { id: 'winkel', label: 'Webshop / Verkoper', placeholder: 'Winkel Nederland B.V.' },
      { id: 'order', label: 'Bestelnummer en datum', placeholder: 'Bestelling #NL-4091 ontvangen op 26-11-2026' }
    ],
    html: `<p><strong>{{koper}}</strong> • ${fmt('nl-NL')}</p>
    <p>Aan: <strong>{{winkel}}</strong></p>
    <h2>Mededeling van herroeping (Artikel 6:230o Burgerlijk Wetboek) — {{order}}</h2>
    <p>Geachte heer/mevrouw,</p>
    <p>Hierbij deel ik u mee dat ik gebruikmaak van mijn wettelijke <strong>herroepingsrecht (artikel 6:230o BW)</strong> binnen de bedenktijd van 14 dagen voor bestelling <strong>{{order}}</strong>. Ik verzoek u het volledige aankoopbedrag inclusief eventuele standaard verzendkosten binnen 14 dagen terug te storten op de oorspronkelijke betaalmethode.</p>
    <p>Met vriendelijke groet,<br><br><strong>{{koper}}</strong></p>`
  },
  {
    id: 'at-fagg-ruecktritt',
    country: 'AT',
    countryLabel: '🇦🇹 Autriche (Österreich)',
    language: 'DE-AT',
    category: 'legal',
    categoryLabel: 'Konsumentenschutz (AT)',
    badge: '🇦🇹 § 11 FAGG',
    title: 'Österreich — Rücktritt Fernabsatz 14 Tage (§ 11 FAGG)',
    shortDesc: 'Lettre officielle autrichienne de rétractation sous 14 jours (Fern- und Auswärtsgeschäfte-Gesetz).',
    legalRef: 'Bundesgesetz über Fernabsatz- und außerhalb von Geschäftsräumen geschlossene Verträge (FAGG), § 11',
    deliveryAdvice: 'Binnen 14 Tagen ab Warenerhalt absenden.',
    fields: [
      { id: 'kaeufer', label: 'Name und Adresse (Österreich)', placeholder: 'Hannah Gruber — Mariahilfer Str. 20, 1070 Wien' },
      { id: 'haendler', label: 'Unternehmen', placeholder: 'Online Handel GmbH Wien' },
      { id: 'bestellung', label: 'Bestellnummer', placeholder: 'Bestellung #AT-9012 vom 25.11.2026' }
    ],
    html: `<p><strong>{{kaeufer}}</strong> • ${fmt('de-AT')}</p>
    <p>An: <strong>{{haendler}}</strong></p>
    <h2>Rücktrittserklärung gemäß § 11 FAGG — {{bestellung}}</h2>
    <p>Hiermit erkläre ich gemäß <strong>§ 11 Fern- und Auswärtsgeschäfte-Gesetz (FAGG)</strong> den Rücktritt vom Vertrag über <strong>{{bestellung}}</strong> innerhalb der gesetzlichen 14-tägigen Rücktrittsfrist und ersuche um vollständige Rückzahlung binnen 14 Tagen.</p>
    <p>Mit freundlichen Grüßen<br><br><strong>{{kaeufer}}</strong></p>`
  },
  {
    id: 'ie-cra-cancel',
    country: 'IE',
    countryLabel: '🇮🇪 Irlande (Ireland)',
    language: 'EN-IE',
    category: 'legal',
    categoryLabel: 'Consumer Rights (Ireland)',
    badge: '🇮🇪 CRA 2022',
    title: 'Ireland — Distance Contract 14-Day Cancellation (Consumer Rights Act 2022)',
    shortDesc: 'Lettre officielle irlandaise d’annulation d’achat à distance sous 14 jours (CCPC Ireland).',
    legalRef: 'Consumer Rights Act 2022 (Ireland), Sections 112 & 113',
    deliveryAdvice: 'Notify the trader in writing within 14 days of receiving the goods.',
    fields: [
      { id: 'buyer', label: 'Full Name & Address', placeholder: 'Aoife Byrne — 15 Grafton St, Dublin 2' },
      { id: 'trader', label: 'Trader / Business Name', placeholder: 'Emerald Online Retail Ltd' },
      { id: 'order', label: 'Order Reference', placeholder: 'Order #IE-5510 received 26/11/2026' }
    ],
    html: `<p><strong>{{buyer}}</strong> • ${fmt('en-IE')}</p>
    <p>To: <strong>{{trader}}</strong></p>
    <h2>Notice of Cancellation — Consumer Rights Act 2022 (Sections 112–113)</h2>
    <p>Dear Sir or Madam,</p>
    <p>I hereby give notice that I cancel my distance contract for <strong>{{order}}</strong> pursuant to my statutory 14-day right to cancel under the <strong>Irish Consumer Rights Act 2022</strong>. Please reimburse all payments received without undue delay and within 14 days.</p>
    <p>Yours faithfully,<br><br><strong>{{buyer}}</strong></p>`
  },
  {
    id: 'pl-odstapienie',
    country: 'PL',
    countryLabel: '🇵🇱 Pologne (Polska)',
    language: 'PL',
    category: 'legal',
    categoryLabel: 'Prawa Konsumenta (PL)',
    badge: '🇵🇱 Art. 27 UPK',
    title: 'Polska — Odstąpienie od umowy zawartej na odległość (14 dni)',
    shortDesc: 'Modèle officiel polonais de rétractation à distance sous 14 jours sans motif.',
    legalRef: 'Ustawa z dnia 30 maja 2014 r. o prawach konsumenta, Art. 27 (Polska)',
    deliveryAdvice: 'Wysłać w terminie 14 dni od otrzymania towaru (UOKiK).',
    fields: [
      { id: 'konsument', label: 'Imię, nazwisko i adres', placeholder: 'Katarzyna Nowak — ul. Marszałkowska 10, 00-590 Warszawa' },
      { id: 'sklep', label: 'Sprzedawca / Sklep', placeholder: 'Sklep Internetowy Sp. z o.o.' },
      { id: 'zamowienie', label: 'Numer zamówienia i data odbioru', placeholder: 'Zamówienie #PL-2201 odebrane 27.11.2026' }
    ],
    html: `<p><strong>{{konsument}}</strong> • ${fmt('pl-PL')}</p>
    <p>Do: <strong>{{sklep}}</strong></p>
    <h2>Oświadczenie o odstąpieniu od umowy zawartej na odległość (Art. 27 ustawy o prawach konsumenta)</h2>
    <p>Niniejszym informuję o moim odstąpieniu od umowy sprzedaży dotyczącej zamówienia <strong>{{zamowienie}}</strong> na podstawie <strong>art. 27 ustawy z dnia 30 maja 2014 r. o prawach konsumenta</strong>. Proszę o zwrot pełnej kwoty płatności w terminie 14 dni tym samym sposobem płatności.</p>
    <p>Z poważaniem,<br><br><strong>{{konsument}}</strong></p>`
  },
  {
    id: 'se-angerratt',
    country: 'SE',
    countryLabel: '🇸🇪 Suède (Sverige)',
    language: 'SV',
    category: 'legal',
    categoryLabel: 'Konsumenträtt (Sverige)',
    badge: '🇸🇪 Distansavtalslagen',
    title: 'Sverige — Ångerrätt Distansköp 14 Dagar (Lag 2005:59)',
    shortDesc: 'Modèle suédois officiel d’exercice du droit de rétractation sous 14 jours (Konsumentverket).',
    legalRef: 'Lag (2005:59) om distansavtal och avtal utanför affärslokaler (Sverige)',
    deliveryAdvice: 'Meddela säljaren skriftligen inom 14 dagar från mottagandet.',
    fields: [
      { id: 'kopare', label: 'Namn och adress', placeholder: 'Erik Lindholm — Kungsgatan 12, Stockholm' },
      { id: 'saljare', label: 'Företag / Butik', placeholder: 'Nordic E-Handel AB' },
      { id: 'order', label: 'Ordernummer och datum', placeholder: 'Order #SE-7831 mottagen 26-11-2026' }
    ],
    html: `<p><strong>{{kopare}}</strong> • ${fmt('sv-SE')}</p>
    <p>Till: <strong>{{saljare}}</strong></p>
    <h2>Meddelande om utnyttjande av ångerrätt (Distansavtalslagen 2005:59) — {{order}}</h2>
    <p>Härmed meddelar jag att jag frånträder mitt köpeavtal avseende beställning <strong>{{order}}</strong> inom den lagstadgade ångerfristen om 14 dagar enligt <strong>lag (2005:59) om distansavtal</strong>. Jag begär full återbetalning inom 14 dagar.</p>
    <p>Med vänlig hälsning,<br><br><strong>{{kopare}}</strong></p>`
  },
  {
    id: 'ro-retragere',
    country: 'RO',
    countryLabel: '🇷🇴 Roumanie (România)',
    language: 'RO',
    category: 'legal',
    categoryLabel: 'Protecția Consumatorilor (RO)',
    badge: '🇷🇴 OUG 34/2014 Art. 9',
    title: 'România — Cerere de Retragere din Contract la Distanță 14 Zile',
    shortDesc: 'Modèle roumain officiel de rétractation d’achat en ligne sous 14 jours (OUG 34/2014).',
    legalRef: 'Ordonanța de Urgență nr. 34/2014, Articolul 9 (ANPC România)',
    deliveryAdvice: 'Transmiteți în termen de 14 zile calendaristice de la primirea produsului.',
    fields: [
      { id: 'cumparator', label: 'Nume și adresă', placeholder: 'Andrei Popescu — București' },
      { id: 'comerciant', label: 'Comerciant / Magazin', placeholder: 'Magazin Online S.R.L.' },
      { id: 'comanda', label: 'Număr comandă', placeholder: 'Comanda #RO-1142 din 26.11.2026' }
    ],
    html: `<p><strong>{{cumparator}}</strong> • ${fmt('ro-RO')}</p>
    <p>Către: <strong>{{comerciant}}</strong></p>
    <h2>NOTIFICARE DE RETRAGERE DIN CONTRACT (Art. 9 OUG nr. 34/2014) — {{comanda}}</h2>
    <p>Prin prezenta vă informez că mă retrag din contractul de vânzare la distanță privind <strong>{{comanda}}</strong>, în temeiul <strong>art. 9 din OUG nr. 34/2014</strong> în termenul legal de 14 zile, și solicit rambursarea integrală a sumelor achitate în maximum 14 zile.</p>
    <p>Cu stimă,<br><br><strong>{{cumparator}}</strong></p>`
  },
  {
    id: 'cz-odstoupeni',
    country: 'CZ',
    countryLabel: '🇨🇿 Tchéquie (Česko)',
    language: 'CS',
    category: 'legal',
    categoryLabel: 'Práva spotřebitele (CZ)',
    badge: '🇨🇿 § 1829 OZ',
    title: 'Česko — Odstoupení od kupní smlouvy do 14 dnů (§ 1829 OZ)',
    shortDesc: 'Modèle tchèque officiel de rétractation sous 14 jours (Code civil tchèque § 1829).',
    legalRef: 'Zákon č. 89/2012 Sb., občanský zákoník, § 1829 (Česká republika)',
    deliveryAdvice: 'Odešlete do 14 dnů od převzetí zboží e-mailem nebo doporučeně (ČOI).',
    fields: [
      { id: 'kupujici', label: 'Jméno, příjmení a adresa', placeholder: 'Jan Novák — Václavské nám. 5, Praha' },
      { id: 'prodavajici', label: 'Prodávající / E-shop', placeholder: 'E-shop CZ s.r.o.' },
      { id: 'objednavka', label: 'Číslo objednávky', placeholder: 'Objednávka #CZ-5501 ze dne 26.11.2026' }
    ],
    html: `<p><strong>{{kupujici}}</strong> • ${fmt('cs-CZ')}</p>
    <p>Adresát: <strong>{{prodavajici}}</strong></p>
    <h2>Odstoupení od kupní smlouvy uzavřené na dálku (§ 1829 občanského zákoníku)</h2>
    <p>Oznamuji Vám, že tímto v zákonné lhůtě 14 dnů odstupuji od kupní smlouvy týkající se <strong>{{objednavka}}</strong> podle <strong>§ 1829 zákona č. 89/2012 Sb.</strong> a žádám o vrácení celé uhrazené částky nejpozději do 14 dnů.</p>
    <p>S pozdravem,<br><br><strong>{{kupujici}}</strong></p>`
  },

  // =========================================================================
  // 🇹🇷 TURQUIE, 🇲🇦 MAROC, 🇹🇳 TUNISIE, 🇩🇿 ALGÉRIE, 🌍 OHADA, 🇭🇹 HAÏTI
  // =========================================================================
  {
    id: 'tr-cayma',
    country: 'TR',
    countryLabel: '🇹🇷 Turquie (Türkiye)',
    language: 'TR',
    category: 'legal',
    categoryLabel: 'Tüketici Hakları (Türkiye)',
    badge: '🇹🇷 6502 SK m.48',
    title: 'Türkiye — Mesafeli Sözleşme Cayma Hakkı (14 Gün — 6502 SK m.48)',
    shortDesc: 'Modèle officiel turc de rétractation d’achat en ligne sous 14 jours sans motif ni pénalité.',
    legalRef: '6502 sayılı Tüketicinin Korunması Hakkında Kanun, Madde 48(4)',
    deliveryAdvice: 'Teslim tarihinden itibaren 14 gün içinde yazılı olarak e-posta veya iadeli taahhütlü posta ile bildirin.',
    fields: [
      { id: 'tuketici', label: 'Ad Soyad ve Adres', placeholder: 'Zeynep Yılmaz — Kadıköy, İstanbul' },
      { id: 'satici', label: 'Satıcı / Firma', placeholder: 'E-Ticaret Türkiye A.Ş.' },
      { id: 'siparis', label: 'Sipariş No ve Tarih', placeholder: 'Sipariş #TR-9042 (26.11.2026 teslim)' }
    ],
    html: `<p><strong>{{tuketici}}</strong> • ${fmt('tr-TR')}</p>
    <p>Sayın <strong>{{satici}}</strong> Yetkilisi,</p>
    <h2>CAYMA HAKKI BİLDİRİMİ (6502 Sayılı Kanun Madde 48) — {{siparis}}</h2>
    <p><strong>{{siparis}}</strong> numaralı mesafeli satış sözleşmesine konu ürün/hizmetten, <strong>6502 sayılı Tüketicinin Korunması Hakkında Kanun’un 48. maddesi</strong> uyarınca 14 günlük yasal süre içinde herhangi bir gerekçe göstermeksizin caydığımı bildirir, ödenen tüm bedelin 14 gün içinde tarafıma iade edilmesini talep ederim.</p>
    <p>Saygılarımla,<br><br><strong>{{tuketici}}</strong></p>`
  },
  {
    id: 'tr-cv',
    country: 'TR',
    countryLabel: '🇹🇷 Turquie (Türkiye)',
    language: 'TR',
    category: 'cv',
    categoryLabel: 'Özgeçmiş / Kariyer (TR)',
    badge: '🇹🇷 Özgeçmiş CV',
    title: 'Türkiye Özgeçmiş Şablonu (Profesyonel CV)',
    shortDesc: 'Modèle de CV turc moderne et structuré.',
    legalRef: 'Türkiye Kariyer Standartları',
    deliveryAdvice: 'PDF olarak dışa aktarabilirsiniz.',
    fields: [
      { id: 'adSoyad', label: 'Ad Soyad', placeholder: 'Emre KAYA' },
      { id: 'unvan', label: 'Hedef Pozisyon', placeholder: 'Proje Yöneticisi / Operasyon Uzmanı' },
      { id: 'iletisim', label: 'Şehir, Telefon ve E-posta', placeholder: 'İstanbul • +90 532 000 00 00 • emre.kaya@email.com.tr' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{adSoyad}}</h1>
    <p style="text-align:center;"><strong>{{unvan}}</strong><br>{{iletisim}}</p>
    <hr>
    <h2>KARİYER ÖZETİ</h2>
    <p>Proje yönetimi, müşteri operasyonları ve süreç iyileştirme konularında 5+ yıl deneyimli profesyonel.</p>
    <h2>İŞ DENEYİMİ</h2>
    <p><strong>{{unvan}} — Anadolu Teknoloji A.Ş.</strong> | İstanbul <em>(2022 – Günümüz)</em></p>
    <ul><li>Müşteri projelerinin zamanında teslimi ve ekip koordinasyonu.</li></ul>
    <h2>EĞİTİM &amp; DİLLER</h2>
    <p>İşletme Lisans — İstanbul Üniversitesi • Türkçe (Ana dil), İngilizce (İleri).</p>`
  },
  {
    id: 'ma-cv',
    country: 'MA',
    countryLabel: '🇲🇦 Maroc',
    language: 'FR-MA',
    category: 'cv',
    categoryLabel: 'CV & Emploi (Maroc)',
    badge: '🇲🇦 CV Maroc',
    title: 'Maroc — CV Professionnel Complet (Candidature Locale / Internationale)',
    shortDesc: 'CV adapté au marché marocain (Profil, Expériences, Diplômes, Langues AR/FR/EN).',
    legalRef: 'Standards Recrutement Maroc',
    deliveryAdvice: 'Exportez en PDF ou Word (.docx) depuis Écrire.',
    fields: [
      { id: 'nom', label: 'Nom & Prénom', placeholder: 'Youssef BENALI' },
      { id: 'poste', label: 'Poste recherché', placeholder: 'Chef de Projet / Responsable Administratif & Financier' },
      { id: 'contact', label: 'Ville, Tél. & E-mail', placeholder: 'Casablanca • +212 6 00 00 00 00 • youssef.benali@email.ma' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{nom}}</h1>
    <p style="text-align:center;"><strong>{{poste}}</strong><br>{{contact}}</p>
    <hr>
    <h2>PROFIL PROFESSIONNEL</h2>
    <p>Cadre expérimenté(e) avec 5 ans d’expérience dans la gestion opérationnelle, le suivi financier et la coordination d’équipes au Maroc.</p>
    <h2>EXPÉRIENCES PROFESSIONNELLES</h2>
    <p><strong>{{poste}} — Groupe Atlas Services</strong> | Casablanca <em>(2022 – Présent)</em></p>
    <ul><li>Pilotage de projets et tableaux de bord de performance.</li><li>Relation clients grands comptes et gestion administrative complète.</li></ul>
    <h2>FORMATION &amp; LANGUES</h2>
    <p>Master / Licence Gestion — Université Hassan II • Arabe (Maternelle), Français (Courant), Anglais (Professionnel).</p>`
  },
  {
    id: 'ma-retractation',
    country: 'MA',
    countryLabel: '🇲🇦 Maroc',
    language: 'FR-MA',
    category: 'legal',
    categoryLabel: 'Consommation (Maroc)',
    badge: '🇲🇦 Loi n° 31-08 Art. 36',
    title: 'Maroc — Droit de Rétractation Achat à Distance (Loi n° 31-08 Art. 36)',
    shortDesc: 'Courrier officiel marocain d’annulation et remboursement (7 jours, ou 30 jours si non informé).',
    legalRef: 'Loi n° 31-08 édictant des mesures de protection du consommateur, Art. 36 (Maroc)',
    deliveryAdvice: 'À adresser par écrit au vendeur dans les 7 jours de la réception (prolongé à 30 jours si le fournisseur n’a pas respecté son obligation d’information).',
    fields: [
      { id: 'client', label: 'Nom, Ville & Téléphone', placeholder: 'Salma El Idrissi — Rabat' },
      { id: 'vendeur', label: 'Boutique / Vendeur', placeholder: 'Société E-Commerce Maroc SARL' },
      { id: 'commande', label: 'N° de commande & date', placeholder: 'Commande #MA-4120 reçue le 28/11/2026' }
    ],
    html: `<p><strong>{{client}}</strong> • Le ${fmt('fr-FR')}</p>
    <p>À l’attention de : <strong>{{vendeur}}</strong></p>
    <h2>Objet : Exercice du droit de rétractation (Loi n° 31-08, Article 36) — {{commande}}</h2>
    <p>Madame, Monsieur,</p>
    <p>Conformément aux dispositions de l’<strong>article 36 de la loi n° 31-08 édictant des mesures de protection du consommateur</strong>, je vous informe par la présente exercer mon droit de rétractation concernant la commande <strong>{{commande}}</strong> dans le délai légal.</p>
    <p>Je vous prie de bien vouloir procéder au remboursement intégral de la somme payée dans les plus brefs délais (et au plus tard sous 15 jours conformément aux dispositions légales applicables).</p>
    <p>Salutations distinguées,<br><br><strong>{{client}}</strong></p>`
  },
  {
    id: 'tn-conso',
    country: 'TN',
    countryLabel: '🇹🇳 Tunisie',
    language: 'FR-TN',
    category: 'legal',
    categoryLabel: 'Consommation (Tunisie)',
    badge: '🇹🇳 Loi n° 92-117',
    title: 'Tunisie — Réclamation Consommateur & Garantie Légale (Loi n° 92-117)',
    shortDesc: 'Mise en demeure tunisienne pour défaut de conformité, garantie ou remboursement.',
    legalRef: 'Loi n° 92-117 du 7 décembre 1992 relative à la protection du consommateur (Tunisie)',
    deliveryAdvice: 'Envoyer par lettre recommandée avec AR avant saisine des services du contrôle économique (Ministère du Commerce).',
    fields: [
      { id: 'client', label: 'Nom & Adresse (Tunisie)', placeholder: 'Amine Ben Salem — Tunis' },
      { id: 'vendeur', label: 'Commerçant / Société', placeholder: 'Société Tunisienne Commerciale' },
      { id: 'objet', label: 'Produit / Facture & Problème', placeholder: 'Facture #TN-220 — appareil défectueux non réparé' }
    ],
    html: `<p><strong>{{client}}</strong> • Le ${fmt('fr-FR')}</p>
    <p>À : <strong>{{vendeur}}</strong></p>
    <h2>Objet : Réclamation et mise en demeure (Loi n° 92-117 relative à la protection du consommateur) — {{objet}}</h2>
    <p>Madame, Monsieur,</p>
    <p>En vertu des dispositions de la <strong>loi n° 92-117 du 7 décembre 1992 relative à la protection du consommateur</strong> garantissant la sécurité, la loyauté des transactions et l’obligation de conformité et de garantie, je vous mets en demeure de remédier au litige suivant : <strong>{{objet}}</strong>, par remplacement, réparation sans frais ou remboursement intégral sous <strong>8 jours</strong>.</p>
    <p>Salutations distinguées,<br><br><strong>{{client}}</strong></p>`
  },
  {
    id: 'dz-conso',
    country: 'DZ',
    countryLabel: '🇩🇿 Algérie',
    language: 'FR-DZ',
    category: 'legal',
    categoryLabel: 'Consommation (Algérie)',
    badge: '🇩🇿 Loi n° 09-03',
    title: 'Algérie — Réclamation Garantie & Conformité (Loi n° 09-03)',
    shortDesc: 'Courrier algérien officiel demandant l’exécution de la garantie ou le remboursement.',
    legalRef: 'Loi n° 09-03 du 25 février 2009 relative à la protection du consommateur et à la répression des fraudes (Algérie)',
    deliveryAdvice: 'À remettre contre accusé ou envoyer en recommandé avant signalement à la Direction du Commerce (DCP).',
    fields: [
      { id: 'client', label: 'Nom & Wilaya', placeholder: 'Karim Mansouri — Alger' },
      { id: 'vendeur', label: 'Commerçant / Fournisseur', placeholder: 'EURL / SARL Vendeur' },
      { id: 'litige', label: 'Produit / Facture & Anomalie', placeholder: 'Facture #DZ-108 — défaut constaté sous garantie' }
    ],
    html: `<p><strong>{{client}}</strong> • Le ${fmt('fr-FR')}</p>
    <p>À : <strong>{{vendeur}}</strong></p>
    <h2>Objet : Mise en demeure — Garantie et conformité (Loi n° 09-03) — {{litige}}</h2>
    <p>Madame, Monsieur,</p>
    <p>Conformément à la <strong>loi n° 09-03 du 25 février 2009 relative à la protection du consommateur</strong> imposant au professionnel l’obligation de conformité et de garantie de tout bien ou service mis sur le marché, je vous prie de procéder sous <strong>8 jours</strong> à la mise en conformité, à l’échange ou au remboursement concernant : <strong>{{litige}}</strong>.</p>
    <p>Salutations distinguées,<br><br><strong>{{client}}</strong></p>`
  },
  {
    id: 'ohada-mise-en-demeure',
    country: 'OHADA',
    countryLabel: '🌍 Afrique OHADA (CIV, SN, CM…)',
    language: 'FR',
    category: 'business',
    categoryLabel: 'Droit des Affaires OHADA',
    badge: '⚖️ OHADA AUPSRVE',
    title: 'Zone OHADA — Mise en Demeure Commerciale de Paiement (AUPSRVE / AUDCG)',
    shortDesc: 'Mise en demeure de payer valable dans les 17 États membres OHADA (Côte d’Ivoire, Sénégal, Cameroun, Mali, Bénin, Gabon…).',
    legalRef: 'Acte Uniforme OHADA portant sur le Droit Commercial Général (AUDCG) & AUPSRVE (Injonction de payer)',
    deliveryAdvice: 'Remise par exploit de commissaire de justice / huissier ou courrier contre décharge avant requête en injonction de payer.',
    fields: [
      { id: 'creancier', label: 'Votre société / nom & ville', placeholder: 'Entreprise Élan SARL — Abidjan / Dakar' },
      { id: 'debiteur', label: 'Client débiteur', placeholder: 'Société Partenaire SA' },
      { id: 'creance', label: 'Montant FCFA & N° Facture(s)', placeholder: '1 500 000 FCFA (Facture #2026-09 échue le 15/11/2026)' }
    ],
    html: `<p><strong>{{creancier}}</strong> • Le ${fmt('fr-FR')}</p>
    <p>À l’attention de la Direction de : <strong>{{debiteur}}</strong></p>
    <h2>Objet : MISE EN DEMEURE DE PAYER (Droit OHADA — AUDCG &amp; AUPSRVE)</h2>
    <p>Madame, Monsieur,</p>
    <p>Malgré nos précédents rappels amiables, nous constatons que la créance suivante demeure impayée à ce jour : <strong>{{creance}}</strong>, créance certaine, liquide et exigible.</p>
    <p>En conséquence, nous vous mettons formellement en demeure de procéder au règlement intégral de ladite somme dans un délai de <strong>huit (8) jours</strong> à compter de la réception de la présente. À défaut, nous nous verrons contraints d’engager devant la juridiction compétente la procédure simplifiée d’<strong>injonction de payer prévue par l’Acte Uniforme OHADA (AUPSRVE)</strong>, augmentée des intérêts de retard et frais de justice.</p>
    <p>Salutations distinguées,<br><br><strong>{{creancier}}</strong></p>`
  },
  {
    id: 'ohada-facture-fcfa',
    country: 'OHADA',
    countryLabel: '🌍 Afrique OHADA (CIV, SN, CM…)',
    language: 'FR',
    category: 'business',
    categoryLabel: 'Facturation Zone FCFA',
    badge: '💰 FCFA (XOF/XAF)',
    title: 'Facture Commerciale Zone FCFA (XOF / XAF — Côte d’Ivoire, Sénégal, Cameroun…)',
    shortDesc: 'Facture pro zone UEMOA / CEMAC avec N° CC / NINEA / NIU, TVA locale et règlement Mobile Money / Virement.',
    legalRef: 'Acte Uniforme OHADA AUDCG & Directives Fiscales UEMOA / CEMAC',
    deliveryAdvice: 'Adaptez le taux de TVA selon le pays (18 % UEMOA, 19,25 % Cameroun).',
    fields: [
      { id: 'emetteur', label: 'Émetteur (Nom, RCCM, NINEA/NCC)', placeholder: 'Studio Horizon SARL — RCCM / NINEA : XXXXX' },
      { id: 'client', label: 'Client facturé', placeholder: 'Entreprise Client SA' },
      { id: 'num', label: 'N° Facture', placeholder: 'FAC-FCFA-2026-04' }
    ],
    html: `<h1>FACTURE N° {{num}}</h1>
    <p><strong>Date :</strong> ${fmt('fr-FR')}<br><strong>Émetteur :</strong> {{emetteur}}<br><strong>Client :</strong> {{client}}</p>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;">
      <thead><tr style="background:#059669;color:#ffffff;"><th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Désignation</th><th style="border:1px solid #cbd5e1;padding:8px;">Montant (FCFA)</th></tr></thead>
      <tbody>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">Prestation de service / Livraison</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">500 000 FCFA</td></tr>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">TVA (18 %)</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">90 000 FCFA</td></tr>
        <tr style="background:#f8fafc;"><td style="border:1px solid #cbd5e1;padding:8px;"><strong>NET À PAYER TTC</strong></td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;"><strong>590 000 FCFA</strong></td></tr>
      </tbody>
    </table>
    <p><strong>Règlement :</strong> Virement bancaire / Chèque / Orange Money / Wave / MTN MoMo.</p>`
  },
  {
    id: 'ht-cv',
    country: 'HT',
    countryLabel: '🇭🇹 Haïti (Ayiti)',
    language: 'FR / HT',
    category: 'cv',
    categoryLabel: 'CV & Carrière (Haïti)',
    badge: '🇭🇹 CV Haïti',
    title: 'Haïti — CV Professionnel & Lettre de Présentation (FR)',
    shortDesc: 'CV haïtien soigné avec expériences, formations et langues (Français, Kreyòl, Anglais).',
    legalRef: 'Code du Travail Haïtien (Standards RH)',
    deliveryAdvice: 'Exportez directement en PDF ou .docx.',
    fields: [
      { id: 'nom', label: 'Nom & Prénom', placeholder: 'Jean-Marc PIERRE' },
      { id: 'poste', label: 'Poste visé', placeholder: 'Coordonnateur de Projets / Administrateur' },
      { id: 'contact', label: 'Ville, Tél. & E-mail', placeholder: 'Port-au-Prince • +509 37 00 0000 • jmpierre@email.ht' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{nom}}</h1>
    <p style="text-align:center;"><strong>{{poste}}</strong><br>{{contact}}</p>
    <hr>
    <h2>PROFIL PROFESSIONNEL</h2>
    <p>Professionnel rigoureux et engagé, fort de 5 années d’expérience en coordination d’activités, logistique et gestion administrative en Haïti.</p>
    <h2>EXPÉRIENCES &amp; FORMATION</h2>
    <ul><li><strong>{{poste}} — Organisation Partenaire</strong> (2022 – 2026) : Suivi budgétaire, rapports d’activité et encadrement d’équipe.</li><li><strong>Licence en Sciences Administratives</strong> — Université d’État d’Haïti</li></ul>
    <h2>LANGUES</h2>
    <p>Kreyòl ayisyen (Maternel), Français (Courant), Anglais (Professionnel).</p>`
  },

  // =========================================================================
  // 🇯🇵 JAPON, 🇰🇷 CORÉE DU SUD, 🇮🇳 INDE, 🇸🇬 SINGAPOUR, 🇦🇪 ÉMIRATS ARABES UNIS
  // =========================================================================
  {
    id: 'jp-rirekisho',
    country: 'JP',
    countryLabel: '🇯🇵 Japon (日本)',
    language: 'JA / EN',
    category: 'cv',
    categoryLabel: '履歴書 / Resume (Japan)',
    badge: '🇯🇵 履歴書 / CV',
    title: 'Japan — 履歴書・職務経歴書 (Rirekisho / Bilingual Japanese Resume)',
    shortDesc: 'Format japonais structuré (履歴書 / 職務経歴書) bilingue japonais-anglais prêt à personnaliser.',
    legalRef: 'JIS / Japanese Standard Resume Format',
    deliveryAdvice: 'Export as PDF or .docx; dates can use Western calendar (YYYY/MM) for international firms.',
    fields: [
      { id: 'name', label: '氏名 / Full Name', placeholder: '佐藤 健太 (Kenta SATO)' },
      { id: 'role', label: '希望職種 / Target Role', placeholder: 'プロジェクトマネージャー / Project Specialist' },
      { id: 'contact', label: '連絡先 / Contact', placeholder: 'Tokyo • +81 90-0000-0000 • k.sato@email.jp' }
    ],
    html: `<h1 style="text-align:center;">履歴書 / RESUME — {{name}}</h1>
    <p style="text-align:center;"><strong>{{role}}</strong><br>{{contact}}</p>
    <hr>
    <h2>職務要約 / CAREER SUMMARY</h2>
    <p>プロジェクト推進および業務改善において5年以上の実務経験を有しています。(5+ years experience in project delivery and operations.)</p>
    <h2>職務経歴 / WORK EXPERIENCE</h2>
    <ul><li><strong>2022年4月 – 現在：</strong> {{role}}（株式会社サンプル東京）</li></ul>
    <h2>学歴 / EDUCATION</h2>
    <ul><li><strong>2021年3月：</strong> 〇〇大学 経営学部 卒業</li></ul>
    <h2>資格・語学 / SKILLS &amp; LANGUAGES</h2>
    <p>日本語（ネイティブ）、英語（ビジネスレベル TOEIC 850+）、Excel / PowerPoint.</p>`
  },
  {
    id: 'jp-sctact',
    country: 'JP',
    countryLabel: '🇯🇵 Japon (日本)',
    language: 'JA / EN',
    category: 'legal',
    categoryLabel: '消費者保護 (Japan)',
    badge: '🇯🇵 特定商取引法',
    title: 'Japan — クーリング・オフ通知書 (Specified Commercial Transactions Act)',
    shortDesc: 'Notification japonaise de rétractation (8 jours démarchage/télévente Art. 9 ou retour contractuel Art. 15-3).',
    legalRef: '特定商取引に関する法律 (Act on Specified Commercial Transactions — Arts. 9 & 15-3)',
    deliveryAdvice: 'Note : au Japon, le Cooling-Off légal de 8 jours (20 jours MLM) s’applique aux ventes par démarchage/téléphone ; l’e-commerce suit la politique de retour affichée sous l’Art. 15-3.',
    fields: [
      { id: 'buyer', label: '契約者氏名・住所 / Buyer', placeholder: '田中 美咲 — 東京都渋谷区...' },
      { id: 'seller', label: '販売業者名 / Seller Company', placeholder: '株式会社〇〇サービス' },
      { id: 'contract', label: '契約日・商品名・金額 / Contract Details', placeholder: '2026年11月28日 — 商品名 / ¥50,000' }
    ],
    html: `<p><strong>{{buyer}}</strong> • ${fmt('ja-JP')}</p>
    <p>販売業者：<strong>{{seller}}</strong> 御中</p>
    <h2>契約解除（クーリング・オフ／返品）通知書 — 特定商取引法</h2>
    <p>私は、<strong>{{contract}}</strong> に関する契約について、特定商取引に関する法律に基づき（または御社の表示規約に基づき）契約を解除し、受領済み代金の全額返金を請求いたします。</p>
    <p>何卒よろしくお願い申し上げます。<br><br><strong>{{buyer}}</strong></p>`
  },
  {
    id: 'kr-cancel',
    country: 'KR',
    countryLabel: '🇰🇷 Corée du Sud (대한민국)',
    language: 'KO / EN',
    category: 'legal',
    categoryLabel: '전자상거래법 (South Korea)',
    badge: '🇰🇷 7일 청약철회 (Art. 17)',
    title: 'South Korea — 전자상거래 청약철회 요청서 (7-Day Cancellation Art. 17)',
    shortDesc: 'Demande officielle sud-coréenne d’annulation d’achat en ligne sous 7 jours (Loi sur le commerce électronique Art. 17).',
    legalRef: '전자상거래 등에서의 소비자보호에 관한 법률 제17조 (Act on Consumer Protection in Electronic Commerce Art. 17)',
    deliveryAdvice: '재화 등을 공급받은 날로부터 7일 이내에 서면/이메일로 청약철회를 요청할 수 있습니다 (한국소비자원 1372).',
    fields: [
      { id: 'buyer', label: '구매자 성명 및 연락처 / Buyer', placeholder: '김민수 (Minsoo Kim) — Seoul • minsoo@email.kr' },
      { id: 'seller', label: '통신판매업자 / Seller', placeholder: '(주)코리아쇼핑' },
      { id: 'order', label: '주문번호 및 수령일 / Order Info', placeholder: '주문번호 #KR-7731 (2026.11.28 수령)' }
    ],
    html: `<p><strong>{{buyer}}</strong> • ${fmt('ko-KR')}</p>
    <p>수신: <strong>{{seller}}</strong></p>
    <h2>전자상거래 청약철회 및 환불 요청서 (전자상거래법 제17조)</h2>
    <p>본인은 <strong>{{order}}</strong> 건에 대하여 「전자상거래 등에서의 소비자보호에 관한 법률」 <strong>제17조</strong>에 따라 법정 기한(7일) 내에 정당하게 청약철회를 요청합니다. 동법 제18조에 의거하여 반환 확인 후 3영업일 이내에 대금을 환급해 주시기 바랍니다.</p>
    <p>감사합니다.<br><br><strong>{{buyer}}</strong></p>`
  },
  {
    id: 'in-consumer',
    country: 'IN',
    countryLabel: '🇮🇳 Inde (India)',
    language: 'EN-IN',
    category: 'legal',
    categoryLabel: 'Consumer Rights (India)',
    badge: '🇮🇳 Consumer Act 2019',
    title: 'India — Formal Consumer Grievance Notice (Consumer Protection Act, 2019)',
    shortDesc: 'Mise en demeure officielle indienne préalable au dépôt de plainte sur e-Daakhil / National Consumer Helpline.',
    legalRef: 'Consumer Protection Act, 2019 (India — Sections 2(9), 18 & 35)',
    deliveryAdvice: 'Send via email and Registered Post (Speed Post) before filing on e-Daakhil or calling National Consumer Helpline (1915).',
    fields: [
      { id: 'buyer', label: 'Consumer Name & Address', placeholder: 'Aarav Sharma — Bengaluru, Karnataka 560001' },
      { id: 'company', label: 'Company / E-Commerce Grievance Officer', placeholder: 'Grievance Officer — India Commerce Pvt Ltd' },
      { id: 'order', label: 'Order / Invoice & Defect Details', placeholder: 'Invoice #IN-2026-881 (INR ₹24,999) — Defective product / non-refund' }
    ],
    html: `<p><strong>{{buyer}}</strong> • ${fmt('en-IN')}</p>
    <p>To: <strong>{{company}}</strong></p>
    <h2>Formal Consumer Grievance Notice under the Consumer Protection Act, 2019 — {{order}}</h2>
    <p>Dear Grievance Officer,</p>
    <p>I am writing regarding a deficiency in service / defective product concerning <strong>{{order}}</strong>. Under the <strong>Consumer Protection Act, 2019</strong>, consumers are entitled to safe, non-defective goods and timely redressal of grievances.</p>
    <p>Kindly resolve this issue via a full refund or free replacement within <strong>10 days</strong> of receipt of this notice; failing which I shall pursue formal remedies before the District Consumer Disputes Redressal Commission via e-Daakhil.</p>
    <p>Sincerely,<br><br><strong>{{buyer}}</strong></p>`
  },
  {
    id: 'sg-pdpa',
    country: 'SG',
    countryLabel: '🇸🇬 Singapour (Singapore)',
    language: 'EN-SG',
    category: 'privacy',
    categoryLabel: 'PDPA Data Rights (Singapore)',
    badge: '🇸🇬 PDPA Section 21',
    title: 'Singapore — PDPA Personal Data Access & Correction Request (Section 21)',
    shortDesc: 'Demande officielle singapourienne d’accès ou correction de données personnelles (PDPC Singapore).',
    legalRef: 'Personal Data Protection Act 2012 (PDPA — Singapore), Sections 21 & 22',
    deliveryAdvice: 'Address to the organisation Data Protection Officer (DPO).',
    fields: [
      { id: 'requester', label: 'Full Name & Email', placeholder: 'Wei Lin Tan — weilin@email.sg' },
      { id: 'org', label: 'Organisation / DPO', placeholder: 'Data Protection Officer — SG Tech Pte Ltd' }
    ],
    html: `<p><strong>{{requester}}</strong> • ${fmt('en-SG')}</p>
    <p>To: <strong>{{org}}</strong></p>
    <h2>Personal Data Access Request (PDPA 2012 — Sections 21 &amp; 22)</h2>
    <p>Dear Data Protection Officer,</p>
    <p>Pursuant to <strong>Section 21 of the Personal Data Protection Act 2012 (PDPA)</strong>, I hereby request access to my personal data in your possession or under your control, along with details of how such personal data has been used or disclosed within the past year. Kindly respond within a reasonable timeframe or inform me of any applicable statutory timeline.</p>
    <p>Sincerely,<br><br><strong>{{requester}}</strong></p>`
  },
  {
    id: 'ae-invoice',
    country: 'AE',
    countryLabel: '🇦🇪 Émirats Arabes Unis (UAE)',
    language: 'EN-AE',
    category: 'business',
    categoryLabel: 'Tax Invoice (UAE / Dubai)',
    badge: '🇦🇪 UAE VAT 5%',
    title: 'UAE Tax Invoice Template (AED — FTA 5% VAT Compliant)',
    shortDesc: 'Facture commerciale conforme aux Émirats Arabes Unis (AED & TVA 5 % FTA).',
    legalRef: 'UAE Federal Decree-Law No. 8 of 2017 on Value Added Tax (FTA)',
    deliveryAdvice: 'Include your 15-digit Tax Registration Number (TRN) if VAT-registered in the UAE.',
    fields: [
      { id: 'supplier', label: 'Company Name, Dubai Address & TRN', placeholder: 'Horizon Services FZ-LLC — Dubai • TRN: 100XXXXXXXXXXXX' },
      { id: 'client', label: 'Client Details', placeholder: 'Gulf Partners LLC, Abu Dhabi, UAE' },
      { id: 'invNum', label: 'Invoice Number', placeholder: 'UAE-2026-031' }
    ],
    html: `<h1>TAX INVOICE #{{invNum}}</h1>
    <p><strong>Date:</strong> ${fmt('en-AE')}<br><strong>Supplier:</strong> {{supplier}}<br><strong>Client:</strong> {{client}}</p>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;">
      <thead><tr style="background:#0f172a;color:#ffffff;"><th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Service Description</th><th style="border:1px solid #cbd5e1;padding:8px;">Amount (AED)</th></tr></thead>
      <tbody>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">Advisory &amp; Digital Production Services</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">5,000.00 AED</td></tr>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">UAE VAT (5%)</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">250.00 AED</td></tr>
        <tr style="background:#f8fafc;"><td style="border:1px solid #cbd5e1;padding:8px;"><strong>TOTAL DUE (AED)</strong></td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;"><strong>5,250.00 AED</strong></td></tr>
      </tbody>
    </table>`
  },

  // =========================================================================
  // COMPLÉMENTS FIABLES : BELGIQUE, SUISSE, ITALIE, PORTUGAL, CANADA
  // =========================================================================
  {
    id: 'be-cv',
    country: 'BE',
    countryLabel: '🇧🇪 Belgique',
    language: 'FR-BE',
    category: 'cv',
    categoryLabel: 'CV & Carrière (Belgique)',
    badge: '🇧🇪 CV Belgique',
    title: 'Belgique — CV Professionnel Bilingue / Francophone',
    shortDesc: 'CV belge structuré mettant en avant expériences, bilinguisme FR/NL/EN et compétences.',
    legalRef: 'Marché de l’emploi Belgique (Bruxelles / Wallonie / Flandre)',
    deliveryAdvice: 'Exportez directement en .docx ou PDF depuis Écrire.',
    fields: [
      { id: 'nom', label: 'Nom & Prénom', placeholder: 'Claire PEETERS' },
      { id: 'poste', label: 'Poste visé', placeholder: 'Gestionnaire de Projets & Administration' },
      { id: 'contact', label: 'Ville, Tél. & E-mail', placeholder: 'Bruxelles • +32 470 00 00 00 • claire.peeters@email.be' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{nom}}</h1>
    <p style="text-align:center;"><strong>{{poste}}</strong><br>{{contact}}</p>
    <hr>
    <h2>PROFIL &amp; ATOUTS</h2>
    <p>Professionnelle organisée avec 5 ans d’expérience en gestion administrative et coordination d’équipes en environnement multilingue belge.</p>
    <h2>EXPÉRIENCES &amp; LANGUES</h2>
    <ul><li><strong>{{poste}} — Bruxelles Consulting SRL</strong> (2022 – Présent)</li><li><strong>Langues :</strong> Français (C2), Néerlandais (B2/C1), Anglais (C1)</li></ul>`
  },
  {
    id: 'be-demission',
    country: 'BE',
    countryLabel: '🇧🇪 Belgique',
    language: 'FR-BE',
    category: 'work',
    categoryLabel: 'Droit du Travail (Belgique)',
    badge: '🇧🇪 Loi 3 juil. 1978',
    title: 'Belgique — Lettre de Démission Employé avec Préavis (Statut Unique)',
    shortDesc: 'Notification officielle belge de démission mentionnant début et durée du préavis en semaines.',
    legalRef: 'Loi du 3 juillet 1978 relative aux contrats de travail (Art. 37 — Statut Unique Belgique)',
    deliveryAdvice: 'En Belgique, le préavis prend cours le lundi suivant la semaine de notification (courrier recommandé posté au plus tard le mercredi, ou accusé de réception signé).',
    fields: [
      { id: 'employe', label: 'Votre nom & adresse', placeholder: 'Claire Peeters — Bruxelles' },
      { id: 'employeur', label: 'Employeur', placeholder: 'Société Belgique SRL' },
      { id: 'debutPreavis', label: 'Lundi de prise de cours & durée (semaines)', placeholder: 'lundi 14 décembre 2026 pour une durée de 4 semaines' }
    ],
    html: `<p><strong>{{employe}}</strong> • Le ${fmt('fr-BE')}</p>
    <p>À : <strong>{{employeur}}</strong></p>
    <h2>Objet : Notification de démission et préavis (Loi du 3 juillet 1978)</h2>
    <p>Madame, Monsieur,</p>
    <p>Par la présente, conformément aux dispositions de la <strong>loi du 3 juillet 1978 relative aux contrats de travail</strong>, je vous informe de ma décision de résilier mon contrat de travail. Mon délai de préavis prendra cours le <strong>{{debutPreavis}}</strong>.</p>
    <p>Pour accord sur la date de réception si remis en mains propres : Signature employeur ____________________</p>
    <p>Salutations distinguées,<br><br><strong>{{employe}}</strong></p>`
  },
  {
    id: 'ch-cv',
    country: 'CH',
    countryLabel: '🇨🇭 Suisse',
    language: 'FR-CH',
    category: 'cv',
    categoryLabel: 'CV & Carrière (Suisse)',
    badge: '🇨🇭 CV Suisse',
    title: 'Suisse — CV Romand Professionnel Complet',
    shortDesc: 'CV adapté au marché suisse (permis / nationalité optionnels, certificats de travail, langues).',
    legalRef: 'Pratiques RH Suisses (Suisse romande & alémanique)',
    deliveryAdvice: 'Joignez vos certificats de travail (Art. 330a CO) et diplômes au dossier PDF.',
    fields: [
      { id: 'nom', label: 'Prénom & Nom', placeholder: 'Marc ROCHAT' },
      { id: 'poste', label: 'Poste visé', placeholder: 'Responsable Opérations & Administration' },
      { id: 'contact', label: 'Canton, Tél. & E-mail', placeholder: 'Genève • +41 79 000 00 00 • marc.rochat@email.ch' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{nom}}</h1>
    <p style="text-align:center;"><strong>{{poste}}</strong><br>{{contact}}</p>
    <hr>
    <h2>EXPÉRIENCES PROFESSIONNELLES</h2>
    <p><strong>{{poste}} — Helvetia Services SA</strong> | Genève <em>(2022 – Présent)</em></p>
    <ul><li>Gestion administrative, coordination de projets et suivi budgétaire rigoureux.</li></ul>
    <h2>FORMATION &amp; LANGUES</h2>
    <p>Bachelor en Gestion d’entreprise (HES) • Français (C2), Allemand (B2), Anglais (C1).</p>`
  },
  {
    id: 'ch-certificat-travail',
    country: 'CH',
    countryLabel: '🇨🇭 Suisse',
    language: 'FR-CH',
    category: 'work',
    categoryLabel: 'Droit du Travail (Suisse)',
    badge: '🇨🇭 CO Art. 330a',
    title: 'Suisse — Demande de Certificat de Travail Complet (Art. 330a CO)',
    shortDesc: 'Courrier suisse officiel réclamant un certificat de travail complet ou intermédiaire.',
    legalRef: 'Code des obligations suisse (CO), Article 330a',
    deliveryAdvice: 'Un travailleur en Suisse peut demander un certificat de travail à tout moment (en cours d’emploi ou au départ).',
    fields: [
      { id: 'employe', label: 'Votre nom & adresse', placeholder: 'Marc Rochat — Genève' },
      { id: 'employeur', label: 'Employeur / RH', placeholder: 'Entreprise Suisse SA' }
    ],
    html: `<p><strong>{{employe}}</strong> • Le ${fmt('fr-CH')}</p>
    <p>À : <strong>{{employeur}}</strong></p>
    <h2>Objet : Demande de certificat de travail (Art. 330a CO)</h2>
    <p>Madame, Monsieur,</p>
    <p>Conformément à l’<strong>article 330a al. 1 du Code des obligations suisse</strong>, je vous prie de bien vouloir me délivrer un certificat de travail complet portant sur la nature et la durée de nos rapports de travail, ainsi que sur la qualité de mon travail et ma conduite.</p>
    <p>Meilleures salutations,<br><br><strong>{{employe}}</strong></p>`
  },
  {
    id: 'it-cv',
    country: 'IT',
    countryLabel: '🇮🇹 Italie (Italia)',
    language: 'IT',
    category: 'cv',
    categoryLabel: 'CV & Lavoro (Italia)',
    badge: '🇮🇹 CV Italiano',
    title: 'Italia — Curriculum Vitae Professionale (Formato Italiano)',
    shortDesc: 'CV italien complet incluant la clause de confidentialité RGPD obligatoire en Italie (D.Lgs. 196/2003 & GDPR).',
    legalRef: 'Autorizzazione dati personali GDPR / D.Lgs. 196/2003 (Italia)',
    deliveryAdvice: 'In Italia è buona norma mantenere la clausola finale sul trattamento dei dati personali.',
    fields: [
      { id: 'nome', label: 'Nome e Cognome', placeholder: 'Marco ROSSI' },
      { id: 'ruolo', label: 'Ruolo Professionale', placeholder: 'Project Coordinator & Business Analyst' },
      { id: 'contatti', label: 'Città, Telefono ed Email', placeholder: 'Milano • +39 333 0000000 • marco.rossi@email.it' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{nome}}</h1>
    <p style="text-align:center;"><strong>{{ruolo}}</strong><br>{{contatti}}</p>
    <hr>
    <h2>PROFILO PROFESSIONALE</h2>
    <p>Professionista con oltre 5 anni di esperienza nella gestione operativa, amministrazione e coordinamento progetti.</p>
    <h2>ESPERIENZE LAVORATIVE</h2>
    <p><strong>{{ruolo}} — Studio Milano S.r.l.</strong> <em>(2022 – Presente)</em></p>
    <ul><li>Gestione clienti, pianificazione scadenze e reportistica aziendale.</li></ul>
    <p style="font-size:10px;"><em>Autorizzo il trattamento dei dati personali presenti nel CV ai sensi del Regolamento UE 2016/679 (GDPR) e del D.Lgs. 196/2003.</em></p>`
  },
  {
    id: 'pt-cv',
    country: 'PT',
    countryLabel: '🇵🇹 Portugal',
    language: 'PT-PT',
    category: 'cv',
    categoryLabel: 'Currículo (Portugal)',
    badge: '🇵🇹 CV Portugal',
    title: 'Portugal — Currículo Profissional (PT-PT)',
    shortDesc: 'Modèle de CV portugais clair et structuré.',
    legalRef: 'Padrão Europeu / Portugal',
    deliveryAdvice: 'Exporte em PDF diretamente pelo Toolityy.',
    fields: [
      { id: 'nome', label: 'Nome Completo', placeholder: 'Ana SILVA' },
      { id: 'funcao', label: 'Área / Função', placeholder: 'Gestora de Projetos e Operações' },
      { id: 'contactos', label: 'Cidade, Telemóvel e E-mail', placeholder: 'Lisboa • +351 910 000 000 • ana.silva@email.pt' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{nome}}</h1>
    <p style="text-align:center;"><strong>{{funcao}}</strong><br>{{contactos}}</p>
    <hr>
    <h2>PERFIL PROFISSIONAL</h2>
    <p>Profissional dedicada com experiência em coordenação de equipas, atendimento ao cliente e gestão administrativa.</p>
    <h2>EXPERIÊNCIA &amp; FORMAÇÃO</h2>
    <ul><li><strong>{{funcao}} — Grupo Atlântico Lda.</strong> (2022 – Presente)</li><li><strong>Licenciatura em Gestão</strong> — Universidade de Lisboa</li></ul>`
  },
  {
    id: 'ca-unpaid-wages',
    country: 'CA',
    countryLabel: '🇨🇦 Canada',
    language: 'EN / FR',
    category: 'work',
    categoryLabel: 'Employment Standards (Canada)',
    badge: '🇨🇦 Unpaid Wages',
    title: 'Canada — Unpaid Wages & Vacation Pay Demand (ESA / Canada Labour Code)',
    shortDesc: 'Mise en demeure canadienne de paiement de salaire, heures supplémentaires ou indemnité de vacances impayés.',
    legalRef: 'Employment Standards Act / Code du travail du Canada (Part III) / LNT QC',
    deliveryAdvice: 'Send prior to filing an Employment Standards claim (Ministry of Labour / CNESST / Federal Labour Program).',
    fields: [
      { id: 'employee', label: 'Employee Name & Address', placeholder: 'Samir Patel — Ottawa, ON' },
      { id: 'employer', label: 'Employer Name', placeholder: 'Canadian Employer Inc.' },
      { id: 'amount', label: 'Unpaid Wages / Vacation Owed ($ CAD)', placeholder: '\$2,450.00 CAD (Period Nov 1–30, 2026)' }
    ],
    html: `<p><strong>{{employee}}</strong> • ${fmt('en-CA')}</p>
    <p>To: Payroll / Management — <strong>{{employer}}</strong></p>
    <h2>Formal Demand for Unpaid Wages &amp; Vacation Pay — {{amount}}</h2>
    <p>Dear Sir or Madam,</p>
    <p>Please be advised that earned wages / vacation pay totaling <strong>{{amount}}</strong> remain unpaid past the statutory payday required under applicable provincial Employment Standards legislation (or Part III of the Canada Labour Code).</p>
    <p>Please remit full payment by direct deposit or cheque within <strong>5 business days</strong>; otherwise I will file an official wage recovery claim with the Ministry of Labour / Employment Standards Branch without further notice.</p>
    <p>Sincerely,<br><br><strong>{{employee}}</strong></p>`
  }
];
