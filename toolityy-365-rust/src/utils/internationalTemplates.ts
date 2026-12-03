import { INTERNATIONAL_EXTRA_TEMPLATES } from './internationalTemplatesExtra';

export type InternationalCountryCode =
  | 'US' | 'CA' | 'UK' | 'ES' | 'DE' | 'BE' | 'CH' | 'IT' | 'PT' | 'NL' | 'AT' | 'IE' | 'PL' | 'SE' | 'RO' | 'CZ' | 'EU'
  | 'AU' | 'BR' | 'MX' | 'AR' | 'CO'
  | 'MA' | 'TN' | 'DZ' | 'OHADA' | 'HT'
  | 'TR' | 'AE' | 'JP' | 'KR' | 'IN' | 'SG';

export interface InternationalField {
  id: string;
  label: string;
  placeholder: string;
  type?: string;
}

export interface InternationalTemplate {
  id: string;
  country: InternationalCountryCode;
  countryLabel: string;
  language: string;
  category: 'cv' | 'business' | 'legal' | 'housing' | 'work' | 'privacy' | 'travel';
  categoryLabel: string;
  badge: string;
  title: string;
  shortDesc: string;
  legalRef: string;
  deliveryAdvice: string;
  fields: InternationalField[];
  html: string;
}

export const INTERNATIONAL_COUNTRIES: { code: InternationalCountryCode; label: string }[] = [
  { code: 'US', label: '🇺🇸 États-Unis (USA)' },
  { code: 'CA', label: '🇨🇦 Canada' },
  { code: 'UK', label: '🇬🇧 Angleterre / Royaume-Uni' },
  { code: 'ES', label: '🇪🇸 Espagne (España)' },
  { code: 'DE', label: '🇩🇪 Allemagne (Deutschland)' },
  { code: 'BE', label: '🇧🇪 Belgique' },
  { code: 'CH', label: '🇨🇭 Suisse' },
  { code: 'IT', label: '🇮🇹 Italie (Italia)' },
  { code: 'PT', label: '🇵🇹 Portugal' },
  { code: 'NL', label: '🇳🇱 Pays-Bas (Nederland)' },
  { code: 'AT', label: '🇦🇹 Autriche (Österreich)' },
  { code: 'IE', label: '🇮🇪 Irlande (Ireland)' },
  { code: 'PL', label: '🇵🇱 Pologne (Polska)' },
  { code: 'SE', label: '🇸🇪 Suède (Sverige)' },
  { code: 'RO', label: '🇷🇴 Roumanie (România)' },
  { code: 'CZ', label: '🇨🇿 Tchéquie (Česko)' },
  { code: 'EU', label: '🇪🇺 Union Européenne' },
  { code: 'AU', label: '🇦🇺 Australie (Australia)' },
  { code: 'BR', label: '🇧🇷 Brésil (Brasil)' },
  { code: 'MX', label: '🇲🇽 Mexique (México)' },
  { code: 'AR', label: '🇦🇷 Argentine (Argentina)' },
  { code: 'CO', label: '🇨🇴 Colombie (Colombia)' },
  { code: 'MA', label: '🇲🇦 Maroc' },
  { code: 'TN', label: '🇹🇳 Tunisie' },
  { code: 'DZ', label: '🇩🇿 Algérie' },
  { code: 'OHADA', label: '🌍 Afrique OHADA (CIV, SN, CM…)' },
  { code: 'HT', label: '🇭🇹 Haïti' },
  { code: 'TR', label: '🇹🇷 Turquie (Türkiye)' },
  { code: 'AE', label: '🇦🇪 Émirats Arabes Unis (UAE)' },
  { code: 'JP', label: '🇯🇵 Japon (日本)' },
  { code: 'KR', label: '🇰🇷 Corée du Sud (대한민국)' },
  { code: 'IN', label: '🇮🇳 Inde (India)' },
  { code: 'SG', label: '🇸🇬 Singapour (Singapore)' }
];

function todayEn(): string {
  return new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function todayUk(): string {
  return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function todayEs(): string {
  return new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

function todayDe(): string {
  return new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
}

function todayIt(): string {
  return new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
}

function todayPt(): string {
  return new Date().toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
}

function todayFr(): string {
  return new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export const INTERNATIONAL_TEMPLATES: InternationalTemplate[] = [
  // =========================================================================
  // 🇺🇸 ÉTATS-UNIS (USA)
  // =========================================================================
  {
    id: 'us-resume',
    country: 'US',
    countryLabel: '🇺🇸 États-Unis (USA)',
    language: 'EN-US',
    category: 'cv',
    categoryLabel: 'Resume & Career (USA)',
    badge: '🇺🇸 US Resume',
    title: 'US Standard ATS Resume (1-Page Professional Format)',
    shortDesc: 'CV américain officiel (sans photo ni âge ni état civil, format ATS à puces chiffrées).',
    legalRef: 'US EEOC Best Practices (No photo, age, or marital status)',
    deliveryAdvice: 'Export as PDF or .docx directly for US employers and ATS portals.',
    fields: [
      { id: 'fullName', label: 'Full Name', placeholder: 'Jordan TAYLOR' },
      { id: 'jobTitle', label: 'Target Role', placeholder: 'Senior Operations & Project Specialist' },
      { id: 'cityState', label: 'City, State', placeholder: 'Austin, TX' },
      { id: 'email', label: 'Email', placeholder: 'jordan.taylor@email.com', type: 'email' },
      { id: 'phone', label: 'Phone', placeholder: '(512) 555-0194', type: 'tel' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{fullName}}</h1>
    <p style="text-align:center;"><strong>{{jobTitle}}</strong><br>{{cityState}} • {{phone}} • {{email}} • linkedin.com/in/yourprofile</p>
    <hr>
    <h2>PROFESSIONAL SUMMARY</h2>
    <p>Results-driven <strong>{{jobTitle}}</strong> with 6+ years of experience streamlining workflows, leading cross-functional teams, and delivering measurable revenue and cost-efficiency outcomes.</p>
    <h2>WORK EXPERIENCE</h2>
    <p><strong>Lead Project Coordinator — Horizon Tech LLC</strong> | {{cityState}} &nbsp;<em>(Jan 2023 – Present)</em></p>
    <ul>
      <li>Directed end-to-end delivery for 15+ client initiatives, achieving 98% on-time completion.</li>
      <li>Reduced operational processing costs by 22% through KPI tracking and vendor renegotiation.</li>
      <li>Managed cross-functional team of 8 specialists across product, QA, and customer success.</li>
    </ul>
    <p><strong>Operations Analyst — Northstar Partners</strong> | Chicago, IL &nbsp;<em>(May 2020 – Dec 2022)</em></p>
    <ul>
      <li>Built executive reporting dashboards and standardized SOP documentation across 4 departments.</li>
      <li>Improved customer retention rate by 14% via structured onboarding playbooks.</li>
    </ul>
    <h2>EDUCATION</h2>
    <p><strong>Bachelor of Science in Business Administration</strong> — University of Texas (2016 – 2020)</p>
    <h2>CORE SKILLS</h2>
    <p>Project Management (Agile/Scrum), Data Analysis (Excel, SQL), Client Operations, Budgeting, Microsoft Office / Toolityy Docs.</p>`
  },
  {
    id: 'us-cover-letter',
    country: 'US',
    countryLabel: '🇺🇸 États-Unis (USA)',
    language: 'EN-US',
    category: 'cv',
    categoryLabel: 'Resume & Career (USA)',
    badge: '🇺🇸 Cover Letter',
    title: 'US Job Application Cover Letter',
    shortDesc: 'Lettre de motivation format américain (concise, directe, axée résultats).',
    legalRef: 'US Business Correspondence Standard',
    deliveryAdvice: 'Attach alongside your US Resume in PDF.',
    fields: [
      { id: 'senderName', label: 'Your Full Name', placeholder: 'Jordan Taylor' },
      { id: 'senderInfo', label: 'City, State, Phone & Email', placeholder: 'Austin, TX • (512) 555-0194 • jordan.taylor@email.com' },
      { id: 'companyName', label: 'Company Name', placeholder: 'Acme Corp' },
      { id: 'roleTitle', label: 'Position Title', placeholder: 'Operations Manager' }
    ],
    html: `<p><strong>{{senderName}}</strong><br>{{senderInfo}}</p>
    <p>${todayEn()}</p>
    <p>Hiring Manager<br><strong>{{companyName}}</strong></p>
    <p><strong>Re: Application for {{roleTitle}}</strong></p>
    <p>Dear Hiring Manager,</p>
    <p>I am excited to apply for the <strong>{{roleTitle}}</strong> role at <strong>{{companyName}}</strong>. With over six years of experience driving operational excellence and cross-team execution, I am eager to bring measurable impact to your organization.</p>
    <p>In my most recent role, I improved on-time project delivery to 98% and reduced operational overhead by 22% by implementing clearer metrics and structured team handoffs. What excites me most about {{companyName}} is your focus on practical innovation and customer trust.</p>
    <p>I would welcome the opportunity to discuss how my background aligns with your goals. Thank you for your time and consideration.</p>
    <p>Sincerely,<br><br><strong>{{senderName}}</strong></p>`
  },
  {
    id: 'us-invoice',
    country: 'US',
    countryLabel: '🇺🇸 États-Unis (USA)',
    language: 'EN-US',
    category: 'business',
    categoryLabel: 'Business & Tax (USA)',
    badge: '🇺🇸 US Invoice',
    title: 'US Commercial Invoice (USD / Net 30)',
    shortDesc: 'Facture américaine standard en USD avec modalités Net 30 et coordonnées ACH/Wire.',
    legalRef: 'US IRS / Commercial Invoicing Standard',
    deliveryAdvice: 'Include Form W-9 separately for US B2B clients when requested.',
    fields: [
      { id: 'businessName', label: 'Your Business / Freelancer Name', placeholder: 'Taylor Consulting LLC' },
      { id: 'clientName', label: 'Bill To (Client & Address)', placeholder: 'Client Corp — 500 Market St, San Francisco, CA' },
      { id: 'invoiceNum', label: 'Invoice Number', placeholder: 'INV-2026-104' }
    ],
    html: `<h1>INVOICE #{{invoiceNum}}</h1>
    <p><strong>Issue Date:</strong> ${todayEn()} &nbsp;|&nbsp; <strong>Terms:</strong> Net 30 Days</p>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;">
      <tbody><tr>
        <td style="width:50%;border:1px solid #cbd5e1;padding:10px;"><strong>From:</strong><br>{{businessName}}<br>[Your Street Address, City, State ZIP]</td>
        <td style="width:50%;border:1px solid #cbd5e1;padding:10px;"><strong>Bill To:</strong><br>{{clientName}}</td>
      </tr></tbody>
    </table>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;">
      <thead><tr style="background:#1e3a8a;color:#ffffff;"><th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Description</th><th style="border:1px solid #cbd5e1;padding:8px;">Hours/Qty</th><th style="border:1px solid #cbd5e1;padding:8px;">Rate (USD)</th><th style="border:1px solid #cbd5e1;padding:8px;">Amount (USD)</th></tr></thead>
      <tbody>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">Consulting / Design / Software Services</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">10</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">\$125.00</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">\$1,250.00</td></tr>
      </tbody>
    </table>
    <p style="text-align:right;"><strong>Subtotal:</strong> \$1,250.00<br><strong>Sales Tax (if applicable):</strong> \$0.00<br><strong style="font-size:16px;">Total Due: \$1,250.00 USD</strong></p>
    <p><strong>Payment Instructions (ACH / Wire):</strong> Bank Name • Routing #XXXXXXXXX • Account #XXXXXXXXXX</p>`
  },
  {
    id: 'us-fdcpa-debt',
    country: 'US',
    countryLabel: '🇺🇸 États-Unis (USA)',
    language: 'EN-US',
    category: 'legal',
    categoryLabel: 'Consumer Rights (USA)',
    badge: '15 U.S.C. § 1692g',
    title: 'FDCPA Debt Validation Request Letter (USA)',
    shortDesc: 'Lettre légale américaine exigeant d’un organisme de recouvrement la preuve écrite de la dette (délai 30 jours).',
    legalRef: 'Fair Debt Collection Practices Act (FDCPA), 15 U.S.C. § 1692g',
    deliveryAdvice: 'Send via USPS Certified Mail with Return Receipt Requested within 30 days of initial collector notice.',
    fields: [
      { id: 'senderName', label: 'Your Full Name', placeholder: 'Alex Rivera' },
      { id: 'senderAddress', label: 'Your Address', placeholder: '742 Maple Ave, Chicago, IL 60611' },
      { id: 'collectorName', label: 'Debt Collector Company', placeholder: 'ABC Collections Agency' },
      { id: 'collectorAddress', label: 'Collector Address', placeholder: 'P.O. Box 1234, Dallas, TX 75201' },
      { id: 'accountRef', label: 'Account / Reference Number', placeholder: 'REF-992817' }
    ],
    html: `<p><strong>{{senderName}}</strong><br>{{senderAddress}}</p>
    <p style="text-align:right;">${todayEn()}<br><em>Via USPS Certified Mail — Return Receipt Requested</em></p>
    <p><strong>{{collectorName}}</strong><br>{{collectorAddress}}</p>
    <h2>Re: Debt Validation Request — Account #{{accountRef}} (15 U.S.C. § 1692g)</h2>
    <p>Dear Sir or Madam,</p>
    <p>I am writing in response to your recent communication regarding the above-referenced account (#{{accountRef}}). Pursuant to the <strong>Fair Debt Collection Practices Act (FDCPA), 15 U.S.C. § 1692g</strong>, I formally dispute this alleged debt in its entirety and request written verification before any further collection activity occurs.</p>
    <p>Please provide the following documentation:</p>
    <ul>
      <li>The exact amount of the alleged debt, including an itemization of principal, interest, and fees;</li>
      <li>The name and address of the original creditor and proof of your legal authority or assignment to collect;</li>
      <li>A copy of the original signed contract or billing statements establishing liability.</li>
    </ul>
    <p>Under <strong>15 U.S.C. § 1692g(b)</strong>, you must cease all collection efforts—including telephone calls and credit bureau reporting of this disputed debt—until you mail proper written verification to me. Please communicate with me strictly in writing at the address above.</p>
    <p>Sincerely,<br><br><strong>{{senderName}}</strong></p>`
  },
  {
    id: 'us-fcra-dispute',
    country: 'US',
    countryLabel: '🇺🇸 États-Unis (USA)',
    language: 'EN-US',
    category: 'legal',
    categoryLabel: 'Consumer Rights (USA)',
    badge: '15 U.S.C. § 1681i',
    title: 'FCRA Credit Report Dispute Letter (Equifax / Experian / TransUnion)',
    shortDesc: 'Contestation officielle d’erreur sur dossier de crédit américain (réenquête obligatoire sous 30 jours).',
    legalRef: 'Fair Credit Reporting Act (FCRA), 15 U.S.C. § 1681i',
    deliveryAdvice: 'Mail via Certified Mail with supporting documentation and redacted ID/utility bill.',
    fields: [
      { id: 'senderName', label: 'Your Full Name', placeholder: 'Alex Rivera' },
      { id: 'senderAddress', label: 'Your Address', placeholder: '742 Maple Ave, Chicago, IL 60611' },
      { id: 'bureauName', label: 'Credit Bureau', placeholder: 'Equifax Information Services LLC / Experian / TransUnion' },
      { id: 'disputedItem', label: 'Inaccurate Account / Creditor & Reason', placeholder: 'Account #XXXX with XYZ Bank — reported late in error / balance already paid' }
    ],
    html: `<p><strong>{{senderName}}</strong><br>{{senderAddress}}<br>Date of Birth: [MM/DD/YYYY] • Last 4 of SSN: [XXXX]</p>
    <p style="text-align:right;">${todayEn()}<br><em>Via USPS Certified Mail</em></p>
    <p><strong>{{bureauName}}</strong><br>[Bureau Dispute P.O. Box Address]</p>
    <h2>Re: Request for Reinvestigation under the Fair Credit Reporting Act (15 U.S.C. § 1681i)</h2>
    <p>To Whom It May Concern,</p>
    <p>Upon reviewing my credit report, I identified the following inaccurate information: <strong>{{disputedItem}}</strong>.</p>
    <p>Pursuant to <strong>Section 611 of the Fair Credit Reporting Act (15 U.S.C. § 1681i)</strong>, I request that you conduct a reasonable reinvestigation of this item, forward all relevant supporting documentation to the furnisher, and either verify its complete accuracy or permanently delete/correct it within <strong>30 days</strong> of receiving this dispute.</p>
    <p>Please send me written confirmation of the reinvestigation results and an updated free copy of my credit report once completed.</p>
    <p>Sincerely,<br><br><strong>{{senderName}}</strong><br><em>Enclosures: Proof of identity, proof of address, and supporting records.</em></p>`
  },
  {
    id: 'us-fcba-billing',
    country: 'US',
    countryLabel: '🇺🇸 États-Unis (USA)',
    language: 'EN-US',
    category: 'legal',
    categoryLabel: 'Consumer Rights (USA)',
    badge: '15 U.S.C. § 1666',
    title: 'Credit Card Billing Error Notice (Fair Credit Billing Act)',
    shortDesc: 'Contestation écrite de débit frauduleux, double facturation ou bien non livré sur carte de crédit US (60 jours).',
    legalRef: 'Fair Credit Billing Act (FCBA), 15 U.S.C. § 1666',
    deliveryAdvice: 'Send in writing to the card issuer Billing Inquiries address within 60 days of the statement date.',
    fields: [
      { id: 'senderName', label: 'Cardholder Name', placeholder: 'Jordan Taylor' },
      { id: 'cardIssuer', label: 'Card Issuer Name & Billing Disputes Address', placeholder: 'Chase / Bank of America — Billing Inquiries' },
      { id: 'amount', label: 'Disputed Amount ($)', placeholder: '\$289.00' },
      { id: 'merchantAndReason', label: 'Merchant, Date & Error Details', placeholder: 'Online Store Inc. on 11/10/2026 — merchandise never delivered / unauthorized charge' }
    ],
    html: `<p><strong>{{senderName}}</strong><br>[Your Address] • Account Ending in: [XXXX]</p>
    <p>${todayEn()} — <strong>{{cardIssuer}}</strong></p>
    <h2>Notice of Credit Card Billing Error (15 U.S.C. § 1666)</h2>
    <p>Dear Billing Inquiries Department,</p>
    <p>I am writing to dispute a billing error in the amount of <strong>{{amount}}</strong> appearing on my statement dated [Statement Date]. Details of the error: <strong>{{merchantAndReason}}</strong>.</p>
    <p>Pursuant to the <strong>Fair Credit Billing Act (15 U.S.C. § 1666)</strong>, please acknowledge this notice within 30 days, refrain from charging interest or collecting the disputed amount during investigation, and credit my account within two billing cycles (maximum 90 days).</p>
    <p>Sincerely,<br><br><strong>{{senderName}}</strong></p>`
  },
  {
    id: 'us-deposit-demand',
    country: 'US',
    countryLabel: '🇺🇸 États-Unis (USA)',
    language: 'EN-US',
    category: 'housing',
    categoryLabel: 'Housing & Lease (USA)',
    badge: '🇺🇸 Tenant Rights',
    title: 'Security Deposit Return Demand Letter (USA)',
    shortDesc: 'Lettre formelle réclamant la restitution de caution aux États-Unis et le détail écrit des éventuelles retenues.',
    legalRef: 'State Residential Landlord-Tenant Security Deposit Statutes',
    deliveryAdvice: 'Check your state return deadline (typically 14–30 days depending on state) and send via Certified Mail.',
    fields: [
      { id: 'tenantName', label: 'Tenant Name & Forwarding Address', placeholder: 'Maya Brooks — 210 Oak St, Denver, CO 80203' },
      { id: 'landlordName', label: 'Landlord / Property Manager', placeholder: 'Summit Property Management' },
      { id: 'rentalAddress', label: 'Former Rental Address', placeholder: '88 Pine Ave, Apt 4C' },
      { id: 'depositAmount', label: 'Deposit Amount ($)', placeholder: '\$1,600.00' },
      { id: 'moveOutDate', label: 'Move-Out Date', placeholder: '10/31/2026' }
    ],
    html: `<p><strong>{{tenantName}}</strong></p>
    <p>${todayEn()} — <strong>{{landlordName}}</strong></p>
    <h2>Formal Demand for Return of Security Deposit — {{rentalAddress}}</h2>
    <p>Dear {{landlordName}},</p>
    <p>I vacated the premises at <strong>{{rentalAddress}}</strong> on <strong>{{moveOutDate}}</strong>, returned all keys, and left the unit clean and in good condition beyond normal wear and tear.</p>
    <p>To date, I have not received my security deposit of <strong>{{depositAmount}}</strong> nor a statutory itemized statement of lawful deductions. Please remit the full refund of <strong>{{depositAmount}}</strong> within <strong>7 business days</strong> to my forwarding address above, or provide valid receipts for any lawful itemized repairs.</p>
    <p>If this matter is not resolved promptly, I reserve all rights to pursue recovery in Small Claims Court, including statutory penalties and court costs where permitted by state law.</p>
    <p>Sincerely,<br><br><strong>{{tenantName}}</strong></p>`
  },
  {
    id: 'us-resignation',
    country: 'US',
    countryLabel: '🇺🇸 États-Unis (USA)',
    language: 'EN-US',
    category: 'work',
    categoryLabel: 'Employment (USA)',
    badge: '2-Week Notice',
    title: 'US Standard Two Weeks Notice Resignation Letter',
    shortDesc: 'Lettre de démission américaine classique avec préavis standard de deux semaines.',
    legalRef: 'US At-Will Employment Standard Practice',
    deliveryAdvice: 'Submit to your manager and HR in person or by email.',
    fields: [
      { id: 'employeeName', label: 'Your Name', placeholder: 'Jordan Taylor' },
      { id: 'managerName', label: 'Manager Name', placeholder: 'Sarah Jenkins' },
      { id: 'companyName', label: 'Company', placeholder: 'Horizon Tech LLC' },
      { id: 'lastDay', label: 'Final Working Day', placeholder: 'December 18, 2026' }
    ],
    html: `<p><strong>{{employeeName}}</strong> • ${todayEn()}</p>
    <p>Dear {{managerName}},</p>
    <p>Please accept this letter as formal notice that I am resigning from my position at <strong>{{companyName}}</strong>. My final day of employment will be <strong>{{lastDay}}</strong>, providing two weeks' notice.</p>
    <p>I appreciate the opportunities I have had during my time with the team and will do everything I can over the next two weeks to ensure a smooth transition of my responsibilities.</p>
    <p>Sincerely,<br><br><strong>{{employeeName}}</strong></p>`
  },

  // =========================================================================
  // 🇨🇦 CANADA (FEDERAL / ONTARIO / BILINGUE)
  // =========================================================================
  {
    id: 'ca-resume',
    country: 'CA',
    countryLabel: '🇨🇦 Canada',
    language: 'EN / FR',
    category: 'cv',
    categoryLabel: 'CV & Carrière (Canada)',
    badge: '🇨🇦 Canadian Resume',
    title: 'Canadian ATS Resume (Standard sans photo / format Canada)',
    shortDesc: 'CV canadien conforme (sans photo, sans âge ni NAS, anglais ou bilingue).',
    legalRef: 'Canadian Human Rights Act Hiring Best Practices',
    deliveryAdvice: 'Ideal for Toronto, Montreal, Vancouver, and Federal Government postings.',
    fields: [
      { id: 'fullName', label: 'Full Name', placeholder: 'Alex PELLETIER' },
      { id: 'jobTitle', label: 'Target Title', placeholder: 'Bilingual Client Success & Operations Specialist' },
      { id: 'cityProv', label: 'City, Province', placeholder: 'Montreal, QC (Open to Hybrid/Remote)' },
      { id: 'contact', label: 'Phone & Email', placeholder: '(514) 555-0148 • alex.pelletier@email.ca' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{fullName}}</h1>
    <p style="text-align:center;"><strong>{{jobTitle}}</strong><br>{{cityProv}} • {{contact}}</p>
    <hr>
    <h2>CAREER PROFILE</h2>
    <p>Bilingual (English/French) specialist with 5+ years of experience in client relations, administrative coordination, and multi-stakeholder delivery across Canadian markets.</p>
    <h2>KEY SKILLS</h2>
    <ul><li>Bilingual Communication (English &amp; French — Fluent)</li><li>Project &amp; Operations Coordination</li><li>Excel Reporting, CRM Administration &amp; Documentation</li></ul>
    <h2>PROFESSIONAL EXPERIENCE</h2>
    <p><strong>Client Operations Specialist — Maple Solutions Inc.</strong> | {{cityProv}} <em>(2022 – Present)</em></p>
    <ul><li>Managed portfolio of 60+ enterprise accounts with 96% annual renewal rate.</li><li>Drafted bilingual SOPs, invoices, and quarterly business reviews.</li></ul>
    <h2>EDUCATION</h2>
    <p><strong>Bachelor of Commerce (B.Com)</strong> — Canadian University (2017 – 2021)</p>`
  },
  {
    id: 'ca-invoice-gst',
    country: 'CA',
    countryLabel: '🇨🇦 Canada',
    language: 'FR / EN',
    category: 'business',
    categoryLabel: 'Entreprise & Taxes (Canada)',
    badge: 'TPS / TVQ / HST',
    title: 'Facture Canadienne / Canadian Tax Invoice (TPS-TVH / TVQ)',
    shortDesc: 'Facture conforme Revenu Canada / Revenu Québec avec champs numéros de TPS/TVH et TVQ.',
    legalRef: 'Canada Revenue Agency (CRA) & Revenu Québec Invoicing Rules',
    deliveryAdvice: 'Include your GST/HST (and QST if in Quebec) numbers once above the CAD \$30,000 small-supplier threshold.',
    fields: [
      { id: 'sellerName', label: 'Nom / Entreprise', placeholder: 'Services Nordiques Enr.' },
      { id: 'taxNums', label: 'N° TPS / TVH & TVQ', placeholder: 'TPS : 123456789 RT0001 • TVQ : 1234567890 TQ0001' },
      { id: 'clientName', label: 'Client', placeholder: 'Client Canada Inc., Montréal QC' },
      { id: 'invNum', label: 'N° Facture', placeholder: 'CA-2026-019' }
    ],
    html: `<h1>FACTURE / INVOICE #{{invNum}}</h1>
    <p><strong>Date :</strong> ${todayFr()} &nbsp;|&nbsp; <strong>Émetteur :</strong> {{sellerName}} ({{taxNums}})<br><strong>Facturé à / Bill to :</strong> {{clientName}}</p>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;">
      <thead><tr style="background:#dc2626;color:#ffffff;"><th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Description</th><th style="border:1px solid #cbd5e1;padding:8px;">Montant CAD</th></tr></thead>
      <tbody>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">Prestation professionnelle / Services</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">\$1,000.00 CAD</td></tr>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">TPS / GST (5 %)</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">\$50.00 CAD</td></tr>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">TVQ / QST (9.975 % au QC) <em>(ou HST 13 % en ON)</em></td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">\$99.75 CAD</td></tr>
        <tr style="background:#f8fafc;"><td style="border:1px solid #cbd5e1;padding:8px;"><strong>TOTAL À PAYER</strong></td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;"><strong>\$1,149.75 CAD</strong></td></tr>
      </tbody>
    </table>
    <p>Paiement accepté par Virement Interac (contact@exemple.ca) ou chèque sous 30 jours.</p>`
  },
  {
    id: 'ca-pipeda-access',
    country: 'CA',
    countryLabel: '🇨🇦 Canada',
    language: 'EN / FR',
    category: 'privacy',
    categoryLabel: 'Confidentialité (Canada)',
    badge: 'PIPEDA (S.C. 2000)',
    title: 'Canada PIPEDA Personal Data Access & Deletion Request',
    shortDesc: 'Demande officielle canadienne d’accès ou correction de données personnelles (délai légal de 30 jours).',
    legalRef: 'PIPEDA (Personal Information Protection and Electronic Documents Act, S.C. 2000, c. 5, Schedule 1 Principle 4.9)',
    deliveryAdvice: 'Organizations in Canada must respond within 30 days. Escalate unresolved requests to the Office of the Privacy Commissioner of Canada (OPC).',
    fields: [
      { id: 'senderName', label: 'Full Name / Nom complet', placeholder: 'Sophie Tremblay' },
      { id: 'senderEmail', label: 'Email / Courriel', placeholder: 'sophie.tremblay@email.ca', type: 'email' },
      { id: 'orgName', label: 'Company / Organisme', placeholder: 'Privacy Officer — Company Canada Inc.' }
    ],
    html: `<p><strong>{{senderName}}</strong> ({{senderEmail}}) — ${todayEn()}</p>
    <p>To: Privacy Officer — <strong>{{orgName}}</strong></p>
    <h2>Formal Request for Access &amp; Deletion of Personal Information (PIPEDA)</h2>
    <p>Dear Privacy Officer,</p>
    <p>Pursuant to the <strong>Personal Information Protection and Electronic Documents Act (PIPEDA), S.C. 2000, c. 5</strong> (Schedule 1, Principle 4.9), I formally request access to all personal information you hold concerning me, an accounting of how it has been used and disclosed to third parties, and confirmation of deletion of any data no longer required for lawful purposes.</p>
    <p>Under PIPEDA, your organization is required to respond without unreasonable delay and <strong>no later than 30 calendar days</strong> from receipt of this request. Failing a satisfactory response, I reserve the right to file a complaint with the Office of the Privacy Commissioner of Canada (OPC).</p>
    <p>Sincerely,<br><br><strong>{{senderName}}</strong></p>`
  },
  {
    id: 'ca-appr-flight',
    country: 'CA',
    countryLabel: '🇨🇦 Canada',
    language: 'EN / FR',
    category: 'travel',
    categoryLabel: 'Transport & Voyages (Canada)',
    badge: 'APPR (SOR/2019-150)',
    title: 'Canada Flight Delay / Cancellation Compensation Claim (APPR)',
    shortDesc: 'Réclamation légale canadienne (jusqu’à 1 000 $ CAD) pour retard ou annulation de vol au Canada.',
    legalRef: 'Air Passenger Protection Regulations (APPR), SOR/2019-150 (Canada Transportation Act)',
    deliveryAdvice: 'Submit within 1 year of the flight disruption. Airlines must respond within 30 days (CTA complaint if refused).',
    fields: [
      { id: 'passengerName', label: 'Passenger Name / Nom', placeholder: 'Marc Gagnon' },
      { id: 'airlineName', label: 'Airline / Compagnie', placeholder: 'Air Canada / WestJet / Air Transat' },
      { id: 'flightDetails', label: 'Booking Ref, Flight # & Delay Hours', placeholder: 'Booking ABC123 — Flight AC870 on 11/15/2026 — Delayed 7 hours' }
    ],
    html: `<p><strong>{{passengerName}}</strong> • ${todayEn()}</p>
    <p>To: Customer Relations — <strong>{{airlineName}}</strong></p>
    <h2>Claim for Compensation Under Canada APPR (SOR/2019-150) — {{flightDetails}}</h2>
    <p>Dear Customer Relations Team,</p>
    <p>I am filing a formal claim for compensation under the <strong>Air Passenger Protection Regulations (SOR/2019-150)</strong> for the significant disruption of my flight: <strong>{{flightDetails}}</strong>.</p>
    <p>Under APPR rules for disruptions within the carrier's control (and not required for safety), large carriers owe CAD \$400 (3–6h delay), CAD \$700 (6–9h), or CAD \$1,000 (9h+ delay). Under the regulations, the airline must issue payment or a detailed written explanation within <strong>30 days</strong>.</p>
    <p>If not resolved within 30 days, I will escalate this claim to the Canadian Transportation Agency (CTA).</p>
    <p>Sincerely,<br><br><strong>{{passengerName}}</strong></p>`
  },
  {
    id: 'ca-ontario-ltb-repair',
    country: 'CA',
    countryLabel: '🇨🇦 Canada',
    language: 'EN',
    category: 'housing',
    categoryLabel: 'Housing (Ontario / Canada)',
    badge: 'ON Residential Tenancies Act',
    title: 'Ontario Tenant Notice for Urgent Repairs / Maintenance (RTA 2006)',
    shortDesc: 'Mise en demeure locataire (Ontario) exigeant des réparations obligatoires sous la Loi sur la location à usage d’habitation.',
    legalRef: 'Ontario Residential Tenancies Act, 2006, S.O. 2006, c. 17, s. 20',
    deliveryAdvice: 'Keep written proof before filing Form T6 with the Ontario Landlord and Tenant Board (LTB).',
    fields: [
      { id: 'tenantName', label: 'Tenant Name', placeholder: 'Liam Patel' },
      { id: 'landlordName', label: 'Landlord Name', placeholder: 'Metro Rentals Inc.' },
      { id: 'unitAddress', label: 'Rental Unit Address', placeholder: '100 King St W, Unit 502, Toronto, ON' },
      { id: 'repairIssue', label: 'Maintenance / Repair Issue', placeholder: 'Heating system malfunction / water leak in bathroom ceiling' }
    ],
    html: `<p><strong>{{tenantName}}</strong> — {{unitAddress}} • ${todayEn()}</p>
    <p>To: <strong>{{landlordName}}</strong></p>
    <h2>Formal Request for Statutory Maintenance &amp; Repairs (Residential Tenancies Act, s. 20)</h2>
    <p>Dear {{landlordName}},</p>
    <p>Under <strong>section 20 of the Ontario Residential Tenancies Act, 2006</strong>, a landlord is responsible for maintaining a residential complex in a good state of repair and fit for habitation. I am formally notifying you of the following issue at <strong>{{unitAddress}}</strong>: <strong>{{repairIssue}}</strong>.</p>
    <p>Please arrange qualified repairs within <strong>7 days</strong> (or within 24 hours if affecting vital services such as heat/water) and confirm the technician's schedule in writing. Otherwise, I reserve the right to file a T6 Application with the Landlord and Tenant Board (LTB).</p>
    <p>Sincerely,<br><br><strong>{{tenantName}}</strong></p>`
  },

  // =========================================================================
  // 🇬🇧 ANGLETERRE / ROYAUME-UNI (UK)
  // =========================================================================
  {
    id: 'uk-cv',
    country: 'UK',
    countryLabel: '🇬🇧 Angleterre / Royaume-Uni',
    language: 'EN-GB',
    category: 'cv',
    categoryLabel: 'CV & Jobs (UK)',
    badge: '🇬🇧 UK CV',
    title: 'UK Curriculum Vitae (British Standard 2-Page CV)',
    shortDesc: 'CV britannique classique (orthographe UK, Personal Profile, Career History, sans photo).',
    legalRef: 'UK Equality Act 2010 Recruitment Standards',
    deliveryAdvice: 'Use British spelling (organisation, programme, centre) and omit photo/date of birth.',
    fields: [
      { id: 'fullName', label: 'Full Name', placeholder: 'Oliver BENNETT' },
      { id: 'jobTitle', label: 'Role Title', placeholder: 'Programme Coordinator & Business Analyst' },
      { id: 'location', label: 'City, UK Postcode', placeholder: 'London SW1A • +44 7700 900123 • oliver.bennett@email.co.uk' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{fullName}}</h1>
    <p style="text-align:center;"><strong>{{jobTitle}}</strong><br>{{location}}</p>
    <hr>
    <h2>PERSONAL PROFILE</h2>
    <p>Organised and detail-focused <strong>{{jobTitle}}</strong> with 5 years' experience across stakeholder engagement, financial reporting, and UK regulatory compliance.</p>
    <h2>CAREER HISTORY</h2>
    <p><strong>{{jobTitle}} — Thames Group Ltd</strong> | London <em>(Mar 2023 – Present)</em></p>
    <ul>
      <li>Delivered multi-team programmes ahead of schedule while maintaining 99% SLA compliance.</li>
      <li>Prepared board-level MI packs, budget forecasts, and supplier contracts.</li>
    </ul>
    <h2>EDUCATION &amp; QUALIFICATIONS</h2>
    <ul><li><strong>BA (Hons) Business Management</strong> — University of Manchester (2:1 Honours)</li><li><strong>A-Levels:</strong> Economics (A), Mathematics (A), English Literature (B)</li></ul>
    <h2>SKILLS &amp; REFERENCES</h2>
    <p>Microsoft Office / Excel Modelling, GDPR Compliance, Stakeholder Management. References available upon request.</p>`
  },
  {
    id: 'uk-vat-invoice',
    country: 'UK',
    countryLabel: '🇬🇧 Angleterre / Royaume-Uni',
    language: 'EN-GB',
    category: 'business',
    categoryLabel: 'Business & HMRC (UK)',
    badge: '🇬🇧 UK Invoice',
    title: 'UK Invoice (HMRC Sole Trader / VAT 20% Template)',
    shortDesc: 'Facture britannique conforme HMRC en livres sterling (£ GBP) avec TVA UK 20 % ou option hors TVA.',
    legalRef: 'UK HMRC VAT & Sole Trader Invoicing Rules',
    deliveryAdvice: 'Include your UTR / Company No. and remove the 20% VAT line if not VAT-registered.',
    fields: [
      { id: 'supplier', label: 'Supplier Name & Address', placeholder: 'Bennett Creative Ltd — 14 Baker St, London W1U 3BW' },
      { id: 'client', label: 'Client Details', placeholder: 'Albion Partners LLP, Manchester M1 1AE' },
      { id: 'invNum', label: 'Invoice Number', placeholder: 'UK-2026-042' }
    ],
    html: `<h1>INVOICE #{{invNum}}</h1>
    <p><strong>Invoice Date:</strong> ${todayUk()} &nbsp;|&nbsp; <strong>Due Date:</strong> Within 30 days<br><strong>From:</strong> {{supplier}}<br><strong>To:</strong> {{client}}</p>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;">
      <thead><tr style="background:#1d4ed8;color:#ffffff;"><th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Description</th><th style="border:1px solid #cbd5e1;padding:8px;">Amount (£ GBP)</th></tr></thead>
      <tbody>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">Professional Consultancy &amp; Deliverables</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">£800.00</td></tr>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">UK VAT (20%) <em>(£0.00 if not VAT-registered)</em></td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">£160.00</td></tr>
        <tr style="background:#f8fafc;"><td style="border:1px solid #cbd5e1;padding:8px;"><strong>TOTAL PAYABLE</strong></td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;"><strong>£960.00 GBP</strong></td></tr>
      </tbody>
    </table>
    <p><strong>Bank Transfer (Faster Payments):</strong> Sort Code XX-XX-XX • Account No. XXXXXXXX</p>`
  },
  {
    id: 'uk-cra-faulty',
    country: 'UK',
    countryLabel: '🇬🇧 Angleterre / Royaume-Uni',
    language: 'EN-GB',
    category: 'legal',
    categoryLabel: 'Consumer Rights (UK)',
    badge: 'Consumer Rights Act 2015',
    title: 'UK Faulty Goods Refund Letter (Consumer Rights Act 2015)',
    shortDesc: 'Lettre légale britannique exigeant un remboursement intégral (30-Day Short-Term Right to Reject) ou réparation.',
    legalRef: 'Consumer Rights Act 2015, sections 9, 10, 11, 19, 20 & 22',
    deliveryAdvice: 'Send by email and recorded post; retailers must issue refunds without undue delay and within 14 days of agreeing.',
    fields: [
      { id: 'senderName', label: 'Your Name & Address', placeholder: 'Emma Wright — 22 High St, Bristol BS1 2AW' },
      { id: 'retailerName', label: 'Retailer / Trader Name', placeholder: 'Currys / Amazon UK / Trader Ltd' },
      { id: 'orderInfo', label: 'Item, Order # & Purchase Date', placeholder: 'Laptop Model X — Order #UK-5512 purchased on 20/11/2026 (£699)' },
      { id: 'faultDesc', label: 'Fault Description', placeholder: 'Device failed to power on after 5 days; not of satisfactory quality' }
    ],
    html: `<p><strong>{{senderName}}</strong> • ${todayUk()}</p>
    <p>To: Customer Service Manager — <strong>{{retailerName}}</strong></p>
    <h2>Formal Rejection &amp; Refund Demand under the Consumer Rights Act 2015 — {{orderInfo}}</h2>
    <p>Dear Sir or Madam,</p>
    <p>I purchased <strong>{{orderInfo}}</strong> from your business. Unfortunately, the goods are defective / not fit for purpose: <strong>{{faultDesc}}</strong>.</p>
    <p>Under the <strong>Consumer Rights Act 2015 (sections 9, 10 and 11)</strong>, all goods supplied by a trader must be of satisfactory quality, fit for their particular purpose, and as described. Pursuant to <strong>sections 19, 20 and 22</strong>, I am exercising my statutory right to reject these faulty goods (or request a free repair/replacement if beyond 30 days) and require a <strong>full refund</strong> to my original payment method within <strong>14 days</strong>, without deduction for return costs of faulty goods.</p>
    <p>Please confirm return arrangements in writing within 7 days.</p>
    <p>Yours faithfully,<br><br><strong>{{senderName}}</strong></p>`
  },
  {
    id: 'uk-section75',
    country: 'UK',
    countryLabel: '🇬🇧 Angleterre / Royaume-Uni',
    language: 'EN-GB',
    category: 'legal',
    categoryLabel: 'Consumer Rights (UK)',
    badge: 'Section 75 CCA 1974',
    title: 'UK Section 75 Credit Card Claim Letter (£100–£30,000)',
    shortDesc: 'Réclamation auprès de la banque émettrice de carte de crédit UK en vertu de la responsabilité conjointe (Section 75).',
    legalRef: 'Consumer Credit Act 1974, Section 75',
    deliveryAdvice: 'Applies to single purchases priced over £100 and up to £30,000 (even if only a deposit was paid by credit card). Escalate to Financial Ombudsman Service if rejected.',
    fields: [
      { id: 'cardholder', label: 'Cardholder Name', placeholder: 'Oliver Bennett' },
      { id: 'bankName', label: 'Credit Card Provider', placeholder: 'Barclaycard / HSBC / Lloyds / Amex UK' },
      { id: 'merchantAndTx', label: 'Supplier, Transaction Date & Total Cash Price', placeholder: 'Travel Co Ltd — £1,450 total (£200 deposit paid on 05/10/2026)' }
    ],
    html: `<p><strong>{{cardholder}}</strong> • Card Ending: [XXXX] • ${todayUk()}</p>
    <p>To: Section 75 Claims Department — <strong>{{bankName}}</strong></p>
    <h2>Formal Claim Under Section 75 of the Consumer Credit Act 1974 — {{merchantAndTx}}</h2>
    <p>Dear Claims Team,</p>
    <p>I am writing to submit a formal claim under <strong>Section 75 of the Consumer Credit Act 1974</strong> regarding my purchase from <strong>{{merchantAndTx}}</strong>.</p>
    <p>The supplier is in breach of contract / misrepresentation because [describe breach: company ceased trading / failed to deliver / faulty service], and attempts to obtain a refund directly have failed. As the cash price of the item/service exceeds £100 and does not exceed £30,000, your institution is jointly and severally liable with the supplier.</p>
    <p>Please refund the sum of <strong>£[Amount]</strong> to my account or provide a final written response within 8 weeks so I may refer the matter to the Financial Ombudsman Service if necessary.</p>
    <p>Yours faithfully,<br><br><strong>{{cardholder}}</strong></p>`
  },
  {
    id: 'uk-tenancy-deposit',
    country: 'UK',
    countryLabel: '🇬🇧 Angleterre / Royaume-Uni',
    language: 'EN-GB',
    category: 'housing',
    categoryLabel: 'Housing & Deposit (UK)',
    badge: 'Housing Act 2004 s.213-214',
    title: 'UK Tenancy Deposit Return & Protection Check Letter',
    shortDesc: 'Réclamation de dépôt de garantie au Royaume-Uni rappelant l’obligation DPS/TDS/MyDeposits sous 30 jours et pénalité 1x–3x.',
    legalRef: 'Housing Act 2004, sections 213 & 214 (England & Wales AST)',
    deliveryAdvice: 'If your landlord failed to protect your deposit within 30 days, County Courts must award 1x to 3x the deposit amount.',
    fields: [
      { id: 'tenant', label: 'Tenant Name & Forwarding Address', placeholder: 'Amelia Scott — 9 Park Rd, Leeds LS1 4AA' },
      { id: 'landlord', label: 'Landlord / Letting Agent', placeholder: 'City Lettings Ltd' },
      { id: 'property', label: 'Rented Property Address', placeholder: 'Flat 2, 41 Queen St, Leeds' },
      { id: 'deposit', label: 'Deposit Paid (£)', placeholder: '£1,150' }
    ],
    html: `<p><strong>{{tenant}}</strong> • ${todayUk()}</p>
    <p>To: <strong>{{landlord}}</strong></p>
    <h2>Request for Return of Tenancy Deposit — {{property}} (Housing Act 2004)</h2>
    <p>Dear {{landlord}},</p>
    <p>Following the end of my Assured Shorthold Tenancy at <strong>{{property}}</strong> and return of keys, I request the immediate return of my tenancy deposit of <strong>{{deposit}}</strong> (plus confirmation of the government-approved scheme — DPS, TDS, or MyDeposits — where it was protected within 30 days under <strong>section 213 of the Housing Act 2004</strong>).</p>
    <p>Please release the undisputed balance within 10 days or provide full documentary evidence (check-in/out inventories and contractor invoices) for any proposed deduction, which I may otherwise refer to the scheme's Alternative Dispute Resolution (ADR) service or County Court under <strong>section 214</strong>.</p>
    <p>Yours sincerely,<br><br><strong>{{tenant}}</strong></p>`
  },
  {
    id: 'uk-gdpr-sar',
    country: 'UK',
    countryLabel: '🇬🇧 Angleterre / Royaume-Uni',
    language: 'EN-GB',
    category: 'privacy',
    categoryLabel: 'Data Privacy (UK)',
    badge: 'UK GDPR Art. 15/17',
    title: 'UK GDPR Subject Access & Erasure Request (ICO)',
    shortDesc: 'Demande britannique officielle d’accès et suppression des données personnelles (réponse sous 1 mois).',
    legalRef: 'UK GDPR & Data Protection Act 2018, Articles 15 & 17',
    deliveryAdvice: 'Controllers must comply without undue delay and within 1 calendar month (ICO complaint otherwise).',
    fields: [
      { id: 'senderName', label: 'Full Name', placeholder: 'Charlotte Davies' },
      { id: 'senderEmail', label: 'Email', placeholder: 'charlotte.davies@email.co.uk', type: 'email' },
      { id: 'company', label: 'Organisation / DPO', placeholder: 'Data Protection Officer — Company UK Ltd' }
    ],
    html: `<p><strong>{{senderName}}</strong> ({{senderEmail}}) • ${todayUk()}</p>
    <p>To: <strong>{{company}}</strong></p>
    <h2>Subject Access &amp; Erasure Request (UK GDPR Articles 15 &amp; 17)</h2>
    <p>Dear Data Protection Officer,</p>
    <p>Under <strong>Article 15 and Article 17 of the UK GDPR</strong> and the Data Protection Act 2018, please provide a copy of all personal data you process concerning me (including sources and recipients) and permanently erase data no longer required for a lawful basis.</p>
    <p>Otherwise, I will refer this matter to the Information Commissioner's Office (ICO).</p>
    <p>Yours faithfully,<br><br><strong>{{senderName}}</strong></p>`
  },
  {
    id: 'uk-resignation',
    country: 'UK',
    countryLabel: '🇬🇧 Angleterre / Royaume-Uni',
    language: 'EN-GB',
    category: 'work',
    categoryLabel: 'Employment (UK)',
    badge: '🇬🇧 Notice Letter',
    title: 'UK Formal Notice of Resignation Letter',
    shortDesc: 'Lettre britannique formelle de démission avec respect du préavis contractuel.',
    legalRef: 'UK Employment Rights Act 1996, s. 86 (Statutory minimum notice)',
    deliveryAdvice: 'Hand in signed copy or email HR confirming your final day as per your contract.',
    fields: [
      { id: 'employee', label: 'Your Name', placeholder: 'Oliver Bennett' },
      { id: 'manager', label: 'Manager Name & Company', placeholder: 'Sarah Clarke — Thames Group Ltd' },
      { id: 'role', label: 'Current Role', placeholder: 'Business Analyst' },
      { id: 'lastDay', label: 'Final Working Date', placeholder: '31 December 2026' }
    ],
    html: `<p><strong>{{employee}}</strong> • ${todayUk()}</p>
    <p>Dear {{manager}},</p>
    <p>Please accept this letter as formal notification that I am resigning from my position as <strong>{{role}}</strong>. In accordance with my contractual notice period, my final working day will be <strong>{{lastDay}}</strong>.</p>
    <p>Thank you for the support and opportunities during my employment. Please arrange for my P45 and final salary payment (including any accrued holiday pay) to be issued following my departure.</p>
    <p>Yours sincerely,<br><br><strong>{{employee}}</strong></p>`
  },

  // =========================================================================
  // 🇪🇸 ESPAGNE (ESPAÑA)
  // =========================================================================
  {
    id: 'es-cv',
    country: 'ES',
    countryLabel: '🇪🇸 Espagne (España)',
    language: 'ES',
    category: 'cv',
    categoryLabel: 'Currículum y Empleo (España)',
    badge: '🇪🇸 CV España',
    title: 'Currículum Vitae Profesional (Formato España)',
    shortDesc: 'Modèle de CV espagnol complet (Perfil Profesional, Experiencia, Formación, Competencias, Idiomas).',
    legalRef: 'Estándar Europeo / España',
    deliveryAdvice: 'Exportable directamente en .docx o PDF desde Toolityy.',
    fields: [
      { id: 'fullName', label: 'Nombre y Apellidos', placeholder: 'Lucía GÓMEZ PÉREZ' },
      { id: 'jobTitle', label: 'Puesto objetivo', placeholder: 'Especialista en Gestión de Proyectos y Atención al Cliente' },
      { id: 'contact', label: 'Ciudad, Teléfono y Correo', placeholder: 'Madrid • +34 612 345 678 • lucia.gomez@email.es' }
    ],
    html: `<h1 style="text-align:center;margin-bottom:4px;">{{fullName}}</h1>
    <p style="text-align:center;"><strong>{{jobTitle}}</strong><br>{{contact}}</p>
    <hr>
    <h2>PERFIL PROFESIONAL</h2>
    <p>Profesional resolutiva y orientada a resultados con más de 5 años de experiencia en coordinación operativa, atención al cliente y gestión administrativa.</p>
    <h2>EXPERIENCIA LABORAL</h2>
    <p><strong>{{jobTitle}} — Grupo Innovación S.L.</strong> | Madrid <em>(2022 – Actualidad)</em></p>
    <ul>
      <li>Coordinación integral de proyectos con mejora del 25 % en tiempos de entrega.</li>
      <li>Gestión de cartera de clientes, elaboración de presupuestos e informes mensuales.</li>
    </ul>
    <h2>FORMACIÓN ACADÉMICA</h2>
    <p><strong>Grado en Administración y Dirección de Empresas</strong> — Universidad Complutense (2017 – 2021)</p>
    <h2>IDIOMAS Y COMPETENCIAS</h2>
    <p><strong>Idiomas:</strong> Español (Nativo), Inglés (Avanzado C1), Francés (Intermedio B1).<br><strong>Herramientas:</strong> Suite Ofimática (.docx, Excel, Presentaciones), CRM, Gestión documental.</p>`
  },
  {
    id: 'es-factura',
    country: 'ES',
    countryLabel: '🇪🇸 Espagne (España)',
    language: 'ES',
    category: 'business',
    categoryLabel: 'Facturación (España)',
    badge: '🇪🇸 IVA / IRPF',
    title: 'Factura Autónoma / Empresa España (IVA 21 % + IRPF)',
    shortDesc: 'Facture espagnole officielle (NIF/CIF, Base imponible, IVA 21 % et retenue IRPF -15 % si professionnel).',
    legalRef: 'Real Decreto 1619/2012 (Reglamento de Facturación, España)',
    deliveryAdvice: 'Incluye el IRPF (-15 % o -7 % nuevos autónomos) únicamente si facturas a empresas o profesionales en España.',
    fields: [
      { id: 'emisor', label: 'Emisor (Nombre / NIF / Dirección)', placeholder: 'Carlos Ruiz — NIF 12345678A — C/ Gran Vía 20, Madrid' },
      { id: 'cliente', label: 'Cliente (Razón social / CIF)', placeholder: 'Empresa Cliente S.L. — CIF B87654321 — Barcelona' },
      { id: 'numFactura', label: 'Número de factura', placeholder: 'ES-2026-008' }
    ],
    html: `<h1>FACTURA N.º {{numFactura}}</h1>
    <p><strong>Fecha de emisión:</strong> ${todayEs()}<br><strong>Emisor:</strong> {{emisor}}<br><strong>Cliente:</strong> {{cliente}}</p>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;">
      <thead><tr style="background:#b91c1c;color:#ffffff;"><th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Concepto</th><th style="border:1px solid #cbd5e1;padding:8px;">Importe (€)</th></tr></thead>
      <tbody>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">Servicios profesionales / Consultoría</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">1.000,00 €</td></tr>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">IVA (21 %)</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">+ 210,00 €</td></tr>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">Retención IRPF (-15 %, si aplica)</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">- 150,00 €</td></tr>
        <tr style="background:#f8fafc;"><td style="border:1px solid #cbd5e1;padding:8px;"><strong>TOTAL A PAGAR</strong></td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;"><strong>1.060,00 €</strong></td></tr>
      </tbody>
    </table>
    <p><strong>Forma de pago:</strong> Transferencia bancaria IBAN ESXX XXXX XXXX XXXX XXXX XXXX</p>`
  },
  {
    id: 'es-fianza-alquiler',
    country: 'ES',
    countryLabel: '🇪🇸 Espagne (España)',
    language: 'ES',
    category: 'housing',
    categoryLabel: 'Alquiler y Vivienda (España)',
    badge: 'LAU Art. 36.4',
    title: 'Reclamación de Devolución de Fianza de Alquiler (LAU Art. 36.4)',
    shortDesc: 'Mise en demeure espagnole exigeant le remboursement du dépôt de garantie dans le délai légal d’1 mois (avec intérêts).',
    legalRef: 'Ley 29/1994, de 24 de noviembre, de Arrendamientos Urbanos (LAU), Artículo 36.4',
    deliveryAdvice: 'Enviar por burofax con acuse de recibo si transcurrió más de 1 mes desde la entrega de llaves.',
    fields: [
      { id: 'inquilino', label: 'Nombre del inquilino y domicilio actual', placeholder: 'Marta Navarro — C/ Alcalá 45, Madrid' },
      { id: 'arrendador', label: 'Propietario o agencia', placeholder: 'Inmobiliaria Sol S.L.' },
      { id: 'vivienda', label: 'Vivienda alquilada', placeholder: 'C/ Serrano 12, 3ºB, Madrid' },
      { id: 'fianza', label: 'Importe de la fianza (€)', placeholder: '950,00 €' },
      { id: 'fechaLlaves', label: 'Fecha de entrega de llaves', placeholder: '31/10/2026' }
    ],
    html: `<p><strong>{{inquilino}}</strong> • ${todayEs()}</p>
    <p>A la atención de: <strong>{{arrendador}}</strong></p>
    <h2>REQUERIMIENTO DE DEVOLUCIÓN DE FIANZA DE ARRENDAMIENTO (Art. 36.4 LAU)</h2>
    <p>Muy Sr./Sra. mío/a:</p>
    <p>Mediante el presente escrito, tras haber finalizado el contrato de arrendamiento de la vivienda sita en <strong>{{vivienda}}</strong> y entregado las llaves el pasado <strong>{{fechaLlaves}}</strong> en perfecto estado de conservación, le requiero formalmente la devolución íntegra de la fianza depositada por importe de <strong>{{fianza}}</strong>.</p>
    <p>Conforme al <strong>artículo 36.4 de la Ley 29/1994 de Arrendamientos Urbanos (LAU)</strong>, el saldo de la fianza en metálico que deba ser restituido devengará el <strong>interés legal del dinero</strong> transcurrido un mes desde la entrega de las llaves si no se hubiera hecho efectiva dicha restitución.</p>
    <p>Le ruego proceda al ingreso en un plazo máximo de <strong>7 días</strong> en mi cuenta bancaria IBAN [ESXX ...], evitando así acudir a la vía judicial.</p>
    <p>Atentamente,<br><br><strong>{{inquilino}}</strong></p>`
  },
  {
    id: 'es-desistimiento',
    country: 'ES',
    countryLabel: '🇪🇸 Espagne (España)',
    language: 'ES',
    category: 'legal',
    categoryLabel: 'Consumo (España)',
    badge: 'LGDCU Art. 102',
    title: 'Carta de Derecho de Desistimiento Online 14 días (España)',
    shortDesc: 'Modèle officiel espagnol de rétractation sans frais ni justification dans les 14 jours calendaires.',
    legalRef: 'Real Decreto Legislativo 1/2007 (LGDCU), Artículos 102 y siguientes',
    deliveryAdvice: 'Enviar por correo electrónico o formulario en los 14 días naturales desde la recepción del pedido.',
    fields: [
      { id: 'comprador', label: 'Nombre y dirección del consumidor', placeholder: 'Javier Morales — Valencia' },
      { id: 'empresa', label: 'Tienda / Empresa vendedora', placeholder: 'Comercio Online S.L.' },
      { id: 'pedido', label: 'N.º de pedido y fecha de recepción', placeholder: 'Pedido #ES-4490 recibido el 24/11/2026' }
    ],
    html: `<p><strong>{{comprador}}</strong> • ${todayEs()}</p>
    <p>A la atención de: <strong>{{empresa}}</strong></p>
    <h2>COMUNICACIÓN DE DESISTIMIENTO DE CONTRATO A DISTANCIA (Art. 102 LGDCU)</h2>
    <p>Por la presente le comunico que desisto de mi contrato de venta del siguiente pedido: <strong>{{pedido}}</strong>.</p>
    <p>En ejercicio del derecho reconocido en el <strong>artículo 102 del Texto Refundido de la Ley General para la Defensa de los Consumidores y Usuarios (RDL 1/2007)</strong> dentro del plazo legal de 14 días naturales, solicito la anulación del pedido y el reembolso íntegro de las cantidades abonadas en un plazo máximo de 14 días naturales por el mismo medio de pago utilizado.</p>
    <p>Atentamente,<br><br><strong>{{comprador}}</strong></p>`
  },
  {
    id: 'es-baja-voluntaria',
    country: 'ES',
    countryLabel: '🇪🇸 Espagne (España)',
    language: 'ES',
    category: 'work',
    categoryLabel: 'Trabajo (España)',
    badge: 'Art. 49.1.d ET',
    title: 'Carta de Baja Voluntaria Laboral (Preaviso España)',
    shortDesc: 'Lettre espagnole de démission volontaire conforme au Statut des Travailleurs avec préavis.',
    legalRef: 'Estatuto de los Trabajadores (RDL 2/2015), Artículo 49.1.d)',
    deliveryAdvice: 'Presentar por duplicado con firma de recibí de la empresa o por burofax cumpliendo el preaviso del convenio (habitualmente 15 días).',
    fields: [
      { id: 'trabajador', label: 'Nombre del trabajador', placeholder: 'Elena Sánchez' },
      { id: 'empresa', label: 'Empresa', placeholder: 'Servicios Ibéricos S.A.' },
      { id: 'ultimoDia', label: 'Último día de trabajo', placeholder: '18 de diciembre de 2026' }
    ],
    html: `<p><strong>{{trabajador}}</strong> • ${todayEs()}</p>
    <p>A la atención de Recursos Humanos / Dirección de <strong>{{empresa}}</strong></p>
    <h2>COMUNICACIÓN DE BAJA VOLUNTARIA (Art. 49.1.d Estatuto de los Trabajadores)</h2>
    <p>Muy Sres. míos:</p>
    <p>Por medio de la presente les comunico mi decisión irrevocable de causar <strong>baja voluntaria</strong> en la empresa al amparo del <strong>artículo 49.1.d) del Estatuto de los Trabajadores</strong>, cumpliendo el preaviso estipulado en el convenio aplicable, siendo mi último día de trabajo efectivo el <strong>{{ultimoDia}}</strong>.</p>
    <p>Les ruego tengan preparada en dicha fecha la correspondiente liquidación y finiquito junto con la documentación laboral pertinente.</p>
    <p>Atentamente,<br><br><strong>{{trabajador}}</strong></p>`
  },
  {
    id: 'es-rgpd-aepd',
    country: 'ES',
    countryLabel: '🇪🇸 Espagne (España)',
    language: 'ES',
    category: 'privacy',
    categoryLabel: 'Protección de Datos (España)',
    badge: 'RGPD / LOPDGDD',
    title: 'España — Solicitud de Supresión / Acceso de Datos (AEPD)',
    shortDesc: 'Modèle officiel espagnol conforme RGPD + LOPDGDD (Ley Orgánica 3/2018) sous délai légal d’1 mois.',
    legalRef: 'Reglamento (UE) 2016/679 (RGPD, Art. 15 y 17) & Ley Orgánica 3/2018 (LOPDGDD)',
    deliveryAdvice: 'El responsable debe responder en 1 mes; si no responde, puede reclamar gratuitamente ante la AEPD (Agencia Española de Protección de Datos).',
    fields: [
      { id: 'solicitante', label: 'Nombre completo, DNI/NIE y correo', placeholder: 'Lucía Gómez — DNI 12345678Z — lucia@email.es' },
      { id: 'responsable', label: 'Empresa / Responsable del tratamiento', placeholder: 'Empresa España S.A. — Delegado de Protección de Datos' }
    ],
    html: `<p><strong>{{solicitante}}</strong> • ${todayEs()}</p>
    <p>A la atención del Delegado de Protección de Datos — <strong>{{responsable}}</strong></p>
    <h2>SOLICITUD DE DERECHO DE ACCESO Y SUPRESIÓN DE DATOS (RGPD / LOPDGDD)</h2>
    <p>Al amparo del <strong>Reglamento (UE) 2016/679 (RGPD, arts. 15 y 17)</strong> y de la <strong>Ley Orgánica 3/2018 (LOPDGDD)</strong>, solicito confirmación sobre los datos personales que tratan sobre mi persona, copia de los mismos y la supresión definitiva de aquellos datos que no resulten estrictamente necesarios para una obligación legal.</p>
    <p>Con arreglo a la normativa vigente, espero respuesta expresa en el plazo máximo de <strong>1 mes</strong> desde la recepción de esta solicitud.</p>
    <p>Atentamente,<br><br><strong>{{solicitante}}</strong></p>`
  },

  // =========================================================================
  // 🇩🇪 ALLEMAGNE (DEUTSCHLAND)
  // =========================================================================
  {
    id: 'de-lebenslauf',
    country: 'DE',
    countryLabel: '🇩🇪 Allemagne (Deutschland)',
    language: 'DE',
    category: 'cv',
    categoryLabel: 'Karriere & Bewerbung (DE)',
    badge: '🇩🇪 Lebenslauf',
    title: 'Deutscher Tabellarischer Lebenslauf (Standard)',
    shortDesc: 'CV allemand structuré en tableau chronologique inverse (Berufserfahrung, Ausbildung, Kenntnisse).',
    legalRef: 'Deutscher Bewerbungsstandard (AGG)',
    deliveryAdvice: 'Traditionell chronologisch umgekehrt (aktuellste Position zuerst) mit Datum und Ort am Ende.',
    fields: [
      { id: 'fullName', label: 'Vor- und Nachname', placeholder: 'Lukas WEBER' },
      { id: 'role', label: 'Beruf / Zielposition', placeholder: 'Projektmanager & Operations Specialist' },
      { id: 'contact', label: 'Adresse, Telefon & E-Mail', placeholder: 'Berlin • +49 170 1234567 • lukas.weber@email.de' }
    ],
    html: `<h1>LEBENSLAUF — {{fullName}}</h1>
    <p><strong>{{role}}</strong><br>{{contact}}</p>
    <hr>
    <h2>BERUFSERFAHRUNG</h2>
    <p><strong>Seit 01/2023 — {{role}}</strong>, MusterTech GmbH, Berlin</p>
    <ul><li>Leitung von Kundenprojekten sowie Kosten- und Terminkontrolle.</li><li>Erstellung monatlicher Reports und Prozessoptimierung im Team.</li></ul>
    <h2>AUSBILDUNG &amp; STUDIUM</h2>
    <p><strong>10/2018 – 09/2022 — Bachelor of Science (BWL)</strong>, Humboldt-Universität zu Berlin</p>
    <h2>KENNTNISSE &amp; SPRACHEN</h2>
    <p><strong>Sprachen:</strong> Deutsch (Muttersprache), Englisch (Verhandlungssicher C1).<br><strong>EDV:</strong> MS Office / Toolityy Suite, SAP, Datenanalyse.</p>
    <p>Berlin, den ${todayDe()} — <em>{{fullName}}</em></p>`
  },
  {
    id: 'de-widerruf',
    country: 'DE',
    countryLabel: '🇩🇪 Allemagne (Deutschland)',
    language: 'DE',
    category: 'legal',
    categoryLabel: 'Verbraucherrecht (DE)',
    badge: '§ 355 BGB',
    title: 'Widerruf eines Online-Kaufs (14 Tage — §§ 355, 312g BGB)',
    shortDesc: 'Lettre officielle allemande de rétractation d’achat à distance sous 14 jours.',
    legalRef: '§§ 355, 312g Bürgerliches Gesetzbuch (BGB)',
    deliveryAdvice: 'Innerhalb von 14 Tagen ab Erhalt der Ware per E-Mail oder Einwurf-Einschreiben senden.',
    fields: [
      { id: 'buyer', label: 'Ihr Name & Adresse', placeholder: 'Anna Müller — Friedrichstr. 12, 10117 Berlin' },
      { id: 'seller', label: 'Unternehmen / Online-Shop', placeholder: 'Beispiel Shop GmbH' },
      { id: 'order', label: 'Bestellnummer & Kaufdatum', placeholder: 'Bestellung #DE-7741 vom 25.11.2026' }
    ],
    html: `<p><strong>{{buyer}}</strong> • ${todayDe()}</p>
    <p>An: <strong>{{seller}}</strong></p>
    <h2>Widerruf des Kaufvertrags gemäß §§ 355, 312g BGB — {{order}}</h2>
    <p>Sehr geehrte Damen und Herren,</p>
    <p>hiermit widerrufe ich den von mir abgeschlossenen Vertrag über die Bestellung <strong>{{order}}</strong> gemäß <strong>§§ 355, 312g BGB</strong> innerhalb der gesetzlichen Frist von 14 Tagen.</p>
    <p>Bitte bestätigen Sie den Eingang dieses Widerrufs unverzüglich und erstatten Sie den gezahlten Kaufbetrag innerhalb von 14 Tagen auf das ursprünglich verwendete Zahlungsmittel.</p>
    <p>Mit freundlichen Grüßen<br><br><strong>{{buyer}}</strong></p>`
  },
  {
    id: 'de-mietkaution',
    country: 'DE',
    countryLabel: '🇩🇪 Allemagne (Deutschland)',
    language: 'DE',
    category: 'housing',
    categoryLabel: 'Mietrecht (DE)',
    badge: '§ 551 BGB',
    title: 'Rückforderung der Mietkaution (§ 551 BGB — Deutschland)',
    shortDesc: 'Mise en demeure allemande exigeant la restitution de caution après départ du logement.',
    legalRef: '§ 551 Bürgerliches Gesetzbuch (BGB)',
    deliveryAdvice: 'Schriftlich per Einwurf-Einschreiben mit Fristsetzung von 14 Tagen senden.',
    fields: [
      { id: 'tenant', label: 'Mieter (Name & neue Adresse)', placeholder: 'Jonas Becker — Hauptstr. 4, 80331 München' },
      { id: 'landlord', label: 'Vermieter / Hausverwaltung', placeholder: 'Hausverwaltung Süd GmbH' },
      { id: 'flat', label: 'Ehemalige Mietwohnung', placeholder: 'Isarstr. 10, München' },
      { id: 'kaution', label: 'Kautionsbetrag (€)', placeholder: '1.800,00 €' }
    ],
    html: `<p><strong>{{tenant}}</strong> • ${todayDe()}</p>
    <p>An: <strong>{{landlord}}</strong></p>
    <h2>Aufforderung zur Abrechnung und Rückzahlung der Mietkaution (§ 551 BGB)</h2>
    <p>Sehr geehrte Damen und Herren,</p>
    <p>nach Beendigung meines Mietverhältnisses über die Wohnung <strong>{{flat}}</strong> und mangelfreier Wohnungsübergabe fordere ich Sie auf, meine nach <strong>§ 551 BGB</strong> hinterlegte Mietkaution in Höhe von <strong>{{kaution}}</strong> (inklusive angefallener Zinsen) innerhalb von <strong>14 Tagen</strong> auf mein Konto IBAN [DEXX ...] zurückzuzahlen.</p>
    <p>Mit freundlichen Grüßen<br><br><strong>{{tenant}}</strong></p>`
  },
  {
    id: 'de-rechnung',
    country: 'DE',
    countryLabel: '🇩🇪 Allemagne (Deutschland)',
    language: 'DE',
    category: 'business',
    categoryLabel: 'Rechnung & Steuern (DE)',
    badge: '§ 14 UStG',
    title: 'Deutsche Rechnung nach § 14 UStG (Standard / Kleinunternehmer)',
    shortDesc: 'Facture allemande conforme § 14 UStG avec MwSt 19 % ou mention § 19 UStG (Kleinunternehmer).',
    legalRef: '§ 14 Umsatzsteuergesetz (UStG)',
    deliveryAdvice: 'Hinweis nach § 19 UStG nutzen, falls Sie Kleinunternehmer ohne Umsatzsteuer sind.',
    fields: [
      { id: 'aussteller', label: 'Rechnungssteller & Steuernummer', placeholder: 'Weber Consulting • Steuernr. 12/345/67890 • Berlin' },
      { id: 'kunde', label: 'Rechnungsempfänger', placeholder: 'Kunde GmbH, München' },
      { id: 'rgNr', label: 'Rechnungsnummer', placeholder: 'RE-2026-011' }
    ],
    html: `<h1>RECHNUNG Nr. {{rgNr}}</h1>
    <p><strong>Rechnungsdatum:</strong> ${todayDe()} &nbsp;|&nbsp; <strong>Leistungsdatum:</strong> ${todayDe()}<br><strong>Aussteller:</strong> {{aussteller}}<br><strong>Empfänger:</strong> {{kunde}}</p>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;">
      <thead><tr style="background:#1e293b;color:#ffffff;"><th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Leistungsbeschreibung</th><th style="border:1px solid #cbd5e1;padding:8px;">Betrag (€)</th></tr></thead>
      <tbody>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">Beratung / Projektarbeit laut Vereinbarung</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">1.000,00 €</td></tr>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;">Umsatzsteuer (19 % MwSt.)</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">190,00 €</td></tr>
        <tr style="background:#f8fafc;"><td style="border:1px solid #cbd5e1;padding:8px;"><strong>Gesamtbetrag (Brutto)</strong></td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;"><strong>1.190,00 €</strong></td></tr>
      </tbody>
    </table>
    <p><em>(Bei Kleinunternehmern gemäß § 19 UStG entfällt die Ausweisung der Umsatzsteuer.)</em></p>`
  },
  {
    id: 'de-kuendigung-arbeit',
    country: 'DE',
    countryLabel: '🇩🇪 Allemagne (Deutschland)',
    language: 'DE',
    category: 'work',
    categoryLabel: 'Arbeitsrecht (DE)',
    badge: '§ 622 BGB',
    title: 'Kündigung Arbeitsvertrag (§ 622 BGB) + Arbeitszeugnis',
    shortDesc: 'Lettre allemande de démission écrite (obligatoire papier avec signature manuscrite selon § 623 BGB).',
    legalRef: '§§ 622, 623 Bürgerliches Gesetzbuch (BGB)',
    deliveryAdvice: 'Wichtig nach § 623 BGB: Eine Kündigung in Deutschland muss zwingend schriftlich (auf Papier mit Originalunterschrift) erfolgen — keine E-Mail!',
    fields: [
      { id: 'arbeitnehmer', label: 'Ihr Name & Adresse', placeholder: 'Lukas Weber — Berlin' },
      { id: 'arbeitgeber', label: 'Arbeitgeber / Personalabteilung', placeholder: 'MusterTech GmbH' },
      { id: 'enddatum', label: 'Beendigungsdatum', placeholder: '31. Januar 2027' }
    ],
    html: `<p><strong>{{arbeitnehmer}}</strong> • ${todayDe()}</p>
    <p>An: <strong>{{arbeitgeber}}</strong></p>
    <h2>Ordentliche Kündigung meines Arbeitsvertrags (§ 622 BGB)</h2>
    <p>Sehr geehrte Damen und Herren,</p>
    <p>hiermit kündige ich mein bestehendes Arbeitsverhältnis fristgerecht gemäß <strong>§ 622 BGB</strong> zum <strong>{{enddatum}}</strong>, hilfsweise zum nächstmöglichen gesetzlichen Zeitpunkt.</p>
    <p>Bitte bestätigen Sie mir den Erhalt dieser Kündigung sowie das Beendigungsdatum schriftlich und stellen Sie mir ein qualifiziertes Arbeitszeugnis aus.</p>
    <p>Mit freundlichen Grüßen<br><br><strong>{{arbeitnehmer}}</strong></p>`
  },

  // =========================================================================
  // 🇧🇪 BELGIQUE, 🇨🇭 SUISSE, 🇮🇹 ITALIE, 🇵🇹 PORTUGAL & 🇪🇺 EUROPE
  // =========================================================================
  {
    id: 'be-retractation',
    country: 'BE',
    countryLabel: '🇧🇪 Belgique',
    language: 'FR-BE',
    category: 'legal',
    categoryLabel: 'Consommation (Belgique)',
    badge: '🇧🇪 CDE Art. VI.47',
    title: 'Belgique — Rétractation Achat en Ligne (14 jours) ou Garantie 2 ans',
    shortDesc: 'Modèle officiel belge conforme au Code de droit économique (Art. VI.47) et garantie légale belge.',
    legalRef: 'Code de droit économique belge, Art. VI.47 & ancien Code civil Art. 1649bis',
    deliveryAdvice: 'Envoi recommandé ou e-mail daté au vendeur belge ou européen (médiation via Service de Médiation pour le Consommateur).',
    fields: [
      { id: 'sender', label: 'Nom & Adresse (Belgique)', placeholder: 'Julien Peeters — Avenue Louise 100, 1050 Bruxelles' },
      { id: 'seller', label: 'Vendeur / Entreprise', placeholder: 'Magasin Belgique SRL' },
      { id: 'order', label: 'N° de commande & date', placeholder: 'Commande #BE-2201 du 25/11/2026' }
    ],
    html: `<p><strong>{{sender}}</strong> • Le ${todayFr()}</p>
    <p>À l’attention de : <strong>{{seller}}</strong></p>
    <h2>Notification de rétractation (Art. VI.47 du Code de droit économique) — {{order}}</h2>
    <p>Madame, Monsieur,</p>
    <p>Conformément à l’<strong>article VI.47 du Code de droit économique belge</strong>, je vous notifie par la présente ma décision de me rétracter du contrat portant sur <strong>{{order}}</strong>, dans le délai légal de 14 jours calendrier.</p>
    <p>Je vous invite à me rembourser l’intégralité des paiements reçus dans un délai maximal de 14 jours sur le moyen de paiement utilisé lors de la commande.</p>
    <p>Veuillez agréer, Madame, Monsieur, mes salutations distinguées.<br><br><strong>{{sender}}</strong></p>`
  },
  {
    id: 'ch-resiliation-bail',
    country: 'CH',
    countryLabel: '🇨🇭 Suisse',
    language: 'FR-CH',
    category: 'housing',
    categoryLabel: 'Logement & Bail (Suisse)',
    badge: '🇨🇭 CO Art. 266a',
    title: 'Suisse — Résiliation de Bail à Loyer (Art. 266a ss CO)',
    shortDesc: 'Lettre officielle suisse de congé locataire (à envoyer en recommandé par tous les cotitulaires du bail).',
    legalRef: 'Code des obligations suisse (CO), Articles 266a à 266o',
    deliveryAdvice: 'Envoyez en courrier recommandé pour qu’il parvienne à la régie AVANT le début du délai de préavis (souvent 3 mois pour un terme légal). Si logement familial, les deux conjoints/partenaires doivent signer.',
    fields: [
      { id: 'tenant', label: 'Nom(s) & Adresse', placeholder: 'Marc Rochat — Rue du Rhône 15, 1204 Genève' },
      { id: 'regie', label: 'Régie / Bailleur', placeholder: 'Régie Immobilière Léman SA' },
      { id: 'endDate', label: 'Date de sortie souhaitée', placeholder: '31 mars 2027' }
    ],
    html: `<p><strong>{{tenant}}</strong> • Le ${todayFr()}</p>
    <p style="text-align:right;"><em>Courrier recommandé</em><br><strong>{{regie}}</strong></p>
    <h2>Objet : Résiliation du contrat de bail à loyer (Art. 266a ss CO)</h2>
    <p>Madame, Monsieur,</p>
    <p>Par la présente, conformément aux <strong>articles 266a et suivants du Code des obligations suisse</strong>, nous vous informons résilier le contrat de bail concernant notre logement sis à <strong>{{tenant}}</strong> pour l’échéance du <strong>{{endDate}}</strong>.</p>
    <p>Nous vous remercions d’accuser réception de ce courrier et de nous contacter afin de fixer la date de l’état des lieux de sortie.</p>
    <p>Veuillez agréer, Madame, Monsieur, nos salutations distinguées.<br><br><strong>{{tenant}}</strong></p>`
  },
  {
    id: 'ch-nlpd-acces',
    country: 'CH',
    countryLabel: '🇨🇭 Suisse',
    language: 'FR-CH',
    category: 'privacy',
    categoryLabel: 'Protection des Données (Suisse)',
    badge: '🇨🇭 nLPD Art. 25',
    title: 'Suisse — Demande d’Accès / Suppression nLPD (Art. 25 LPD)',
    shortDesc: 'Modèle suisse officiel de droit d’accès gratuit (réponse obligatoire sous 30 jours selon la nLPD).',
    legalRef: 'Loi fédérale sur la protection des données (nLPD), Article 25 (en vigueur depuis le 1er septembre 2023)',
    deliveryAdvice: 'Le responsable de traitement en Suisse doit répondre gratuitement dans un délai de 30 jours (Préposé fédéral PFPDT).',
    fields: [
      { id: 'sender', label: 'Votre nom & e-mail', placeholder: 'Claire Favre — claire.favre@email.ch' },
      { id: 'company', label: 'Entreprise / Organisme suisse', placeholder: 'Entreprise Suisse SA — Responsable données' }
    ],
    html: `<p><strong>{{sender}}</strong> • Le ${todayFr()}</p>
    <p>À l’attention de : <strong>{{company}}</strong></p>
    <h2>Objet : Demande de renseignements selon l’article 25 de la Loi fédérale sur la protection des données (nLPD)</h2>
    <p>Madame, Monsieur,</p>
    <p>En vertu de l’<strong>article 25 de la Loi fédérale sur la protection des données (LPD / nLPD)</strong>, je vous demande par la présente de m’indiquer si des données personnelles me concernant sont traitées par votre organisme et, le cas échéant, de me communiquer gratuitement les données en tant que telles, le but du traitement, la durée de conservation et les destinataires.</p>
    <p>Conformément à l’art. 25 al. 7 LPD, ces renseignements doivent être fournis dans un délai de <strong>30 jours</strong>.</p>
    <p>Meilleures salutations,<br><br><strong>{{sender}}</strong></p>`
  },
  {
    id: 'it-recesso',
    country: 'IT',
    countryLabel: '🇮🇹 Italie (Italia)',
    language: 'IT',
    category: 'legal',
    categoryLabel: 'Consumatori (Italia)',
    badge: '🇮🇹 D.Lgs. 206/2005',
    title: 'Italia — Lettera di Recesso Acquisto Online 14 Giorni',
    shortDesc: 'Modèle italien officiel de rétractation e-commerce sous 14 jours (Codice del Consumo Art. 52).',
    legalRef: 'Codice del Consumo (D.Lgs. 206/2005), Articolo 52 e seguenti',
    deliveryAdvice: 'Inviare entro 14 giorni dalla ricezione del bene via PEC o raccomandata A/R.',
    fields: [
      { id: 'buyer', label: 'Nome, Cognome e Indirizzo', placeholder: 'Marco Rossi — Via Roma 10, 20121 Milano' },
      { id: 'seller', label: 'Venditore / Azienda', placeholder: 'Negozio Italia S.r.l.' },
      { id: 'order', label: 'Numero ordine e data', placeholder: 'Ordine #IT-8832 del 26/11/2026' }
    ],
    html: `<p><strong>{{buyer}}</strong> • ${todayIt()}</p>
    <p>Spett.le <strong>{{seller}}</strong></p>
    <h2>Oggetto: Esercizio del diritto di recesso (Art. 52 D.Lgs. 206/2005 — Codice del Consumo)</h2>
    <p>Con la presente comunico formalmente la volontà di recedere dal contratto di acquisto concluso a distanza relativo a: <strong>{{order}}</strong>.</p>
    <p>Ai sensi dell’<strong>art. 52 e seguenti del Codice del Consumo</strong>, chiedo il rimborso integrale di quanto corrisposto entro il termine di legge di 14 giorni mediante lo stesso strumento di pagamento utilizzato per la transazione iniziale.</p>
    <p>Distinti saluti,<br><br><strong>{{buyer}}</strong></p>`
  },
  {
    id: 'pt-livre-resolucao',
    country: 'PT',
    countryLabel: '🇵🇹 Portugal',
    language: 'PT',
    category: 'legal',
    categoryLabel: 'Consumo (Portugal)',
    badge: '🇵🇹 DL 24/2014 Art. 10',
    title: 'Portugal — Carta de Livre Resolução Online (14 Dias)',
    shortDesc: 'Modèle portugais officiel d’annulation d’achat en ligne sous 14 jours sans pénalité.',
    legalRef: 'Decreto-Lei n.º 24/2014, Artigo 10.º (Direito de livre resolução)',
    deliveryAdvice: 'Enviar por e-mail ou carta registada no prazo de 14 dias após a receção da encomenda.',
    fields: [
      { id: 'buyer', label: 'Nome e Morada', placeholder: 'Ana Silva — Av. da Liberdade 50, Lisboa' },
      { id: 'seller', label: 'Vendedor / Loja', placeholder: 'Loja Portugal Lda.' },
      { id: 'order', label: 'Encomenda / Data', placeholder: 'Encomenda #PT-3104 de 25/11/2026' }
    ],
    html: `<p><strong>{{buyer}}</strong> • ${todayPt()}</p>
    <p>Exmo(a). Senhor(a) — <strong>{{seller}}</strong></p>
    <h2>Assunto: Resolução de contrato celebrado à distância (Artigo 10.º do DL n.º 24/2014) — {{order}}</h2>
    <p>Venho por este meio comunicar que resolvo livremente o contrato de compra relativo à encomenda <strong>{{order}}</strong>, ao abrigo do <strong>Artigo 10.º do Decreto-Lei n.º 24/2014</strong> dentro do prazo legal de 14 dias.</p>
    <p>Solicito o reembolso integral dos montantes pagos no prazo máximo de 14 dias pelo mesmo meio de pagamento utilizado na transação inicial.</p>
    <p>Com os melhores cumprimentos,<br><br><strong>{{buyer}}</strong></p>`
  },
  {
    id: 'eu-flight-261',
    country: 'EU',
    countryLabel: '🇪🇺 Union Européenne',
    language: 'FR / EN',
    category: 'travel',
    categoryLabel: 'Vols & Transports (Europe / UK)',
    badge: 'CE n° 261/2004 (250–600 €)',
    title: 'Indemnisation Retard / Annulation de Vol Europe & UK (EC 261/2004)',
    shortDesc: 'Lettre bilingue officielle réclamant 250 €, 400 € ou 600 € pour vol retardé (+3h) ou annulé en Europe / UK.',
    legalRef: 'Règlement (CE) n° 261/2004 (Arts. 5 & 7) & Assimilated UK Regulation 261/2004',
    deliveryAdvice: 'Valable sur tous vols au départ de l’UE/UK ou sur compagnie européenne à l’arrivée dans l’UE/UK.',
    fields: [
      { id: 'passenger', label: 'Passager / Passenger Name', placeholder: 'Sophie Martin' },
      { id: 'airline', label: 'Compagnie aérienne / Airline', placeholder: 'Air France / Ryanair / EasyJet / Lufthansa / Iberia' },
      { id: 'flightRef', label: 'N° Vol, Date, Trajet & Durée du retard', placeholder: 'PNR XYZ789 — Vol AF1234 Paris CDG → Madrid le 20/11/2026 — Retard 4h30' },
      { id: 'iban', label: 'IBAN / Bank Details for payout', placeholder: 'FR76 XXXX XXXX XXXX XXXX XXXX XXX' }
    ],
    html: `<p><strong>{{passenger}}</strong> • ${todayFr()}</p>
    <p>À / To: Customer Claims — <strong>{{airline}}</strong></p>
    <h2>Objet / Re: Compensation Claim — EU Regulation (EC) No 261/2004 — {{flightRef}}</h2>
    <p>Madame, Monsieur / Dear Claims Team,</p>
    <p>Je sollicite l’indemnisation forfaitaire prévue par les <strong>articles 5 et 7 du Règlement (CE) n° 261/2004</strong> (et la jurisprudence <em>Sturgeon</em> de la CJUE) à la suite du retard important / de l’annulation du vol suivant : <strong>{{flightRef}}</strong>.</p>
    <p><em>Under Regulation (EC) No 261/2004 (and UK261 where applicable), passengers experiencing delays of 3+ hours at arrival or cancellations without extraordinary circumstances are entitled to statutory compensation (€250 up to 1,500 km, €400 from 1,500 to 3,500 km, or €600 beyond 3,500 km).</em></p>
    <p>Je vous prie de verser l’indemnisation légale due sous <strong>14 jours</strong> sur le compte : <strong>{{iban}}</strong>.</p>
    <p>Salutations distinguées / Sincerely,<br><br><strong>{{passenger}}</strong></p>`
  },
  ...INTERNATIONAL_EXTRA_TEMPLATES
];
