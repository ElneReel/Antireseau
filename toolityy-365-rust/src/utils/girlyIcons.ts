/**
 * Pack d'icônes SVG kawaii illustrées (esprit univers Hello Kitty / nœuds, chatons, cœurs, sakura, magie)
 * et palettes pastel sucrées pour le thème Ultra Girly de Toolityy Suite.
 */

export type SuiteThemeMode = 'light' | 'dark' | 'girly';

export interface GirlyTileStyle {
  grad: string;
  glow: string;
  svg: string;
}

const KW = 'stroke="#6b1d45" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" fill="none"';

/**
 * Icônes SVG intérieures (viewBox="0 0 24 24") kawaii multicolores façon univers Hello Kitty.
 */
export const GIRLY_SVG_ICONS: Record<string, string> = {
  // Chaton blanc kawaii avec gros nœud cerise sur l'oreille, nez bouton doré, joues roses et moustaches
  home: `<g ${KW}>
    <path d="M5 10.6L4.5 4.8a.9.9 0 0 1 1.5-.7l3.2 2.3a9.2 9.2 0 0 1 5.6 0L18 4.1a.9.9 0 0 1 1.5.7L19 10.6c1 1.3 1.5 2.8 1.5 4.3 0 3.7-3.8 6.1-8.5 6.1s-8.5-2.4-8.5-6.1c0-1.5.5-3 1.5-4.3z" fill="#ffffff"/>
    <path d="M5.7 8.9l-.2-2.6 2.2 1.5z" fill="#ffb3d9" stroke="none"/>
    <ellipse cx="8.4" cy="13.7" rx=".95" ry="1.2" fill="#4a1230" stroke="none"/>
    <ellipse cx="15.6" cy="13.7" rx=".95" ry="1.2" fill="#4a1230" stroke="none"/>
    <ellipse cx="6.3" cy="15.3" rx="1.2" ry=".7" fill="#ff9ec9" stroke="none"/>
    <ellipse cx="17.7" cy="15.3" rx="1.2" ry=".7" fill="#ff9ec9" stroke="none"/>
    <ellipse cx="12" cy="14.8" rx="1.15" ry=".8" fill="#ffd43b" stroke="#6b1d45" stroke-width=".95"/>
    <path d="M2.1 13.1l2.7.5M1.9 15.2l2.8-.1M2.5 17.3l2.5-.8M21.9 13.1l-2.7.5M22.1 15.2l-2.8-.1M21.5 17.3l-2.5-.8" stroke-width="1"/>
    <ellipse cx="14.6" cy="5.7" rx="2.05" ry="1.6" transform="rotate(-18 14.6 5.7)" fill="#ff2e6e"/>
    <ellipse cx="18.9" cy="7.1" rx="2.05" ry="1.6" transform="rotate(18 18.9 7.1)" fill="#ff2e6e"/>
    <circle cx="16.7" cy="6.4" r="1.25" fill="#ff85b3"/>
  </g>`,

  // Lettre d'amour kawaii cachetée d'un gros cœur rouge-fraise + ruban + visage mignon
  mail: `<g ${KW}>
    <rect x="2.2" y="5" width="19.6" height="14.5" rx="3.5" fill="#ffffff"/>
    <path d="M2.8 6.4L12 13.2 21.2 6.4" fill="#ffe0ef"/>
    <ellipse cx="6.2" cy="15.5" rx="1.05" ry=".65" fill="#ff9ec9" stroke="none"/>
    <ellipse cx="17.8" cy="15.5" rx="1.05" ry=".65" fill="#ff9ec9" stroke="none"/>
    <path d="M12 16.4c-2.3-1.6-3.7-2.9-3.7-4.4a2.1 2.1 0 0 1 3.7-1.35 2.1 2.1 0 0 1 3.7 1.35c0 1.5-1.4 2.8-3.7 4.4z" fill="#ff2e6e"/>
    <ellipse cx="17.6" cy="4.2" rx="1.6" ry="1.2" transform="rotate(-15 17.6 4.2)" fill="#ff5c93"/>
    <ellipse cx="20.6" cy="5.1" rx="1.6" ry="1.2" transform="rotate(15 20.6 5.1)" fill="#ff5c93"/>
    <circle cx="19.1" cy="4.65" r=".9" fill="#ffd43b"/>
  </g>`,

  // Calendrier kawaii à oreilles de lapinou/chaton, gros nœud & cœur central
  calendar: `<g ${KW}>
    <path d="M7.5 6.8C6.7 4 7.7 2.2 9.1 2.5c1.1.2 1.4 2 1.2 4M16.5 6.8c.8-2.8-.2-4.6-1.6-4.3-1.1.2-1.4 2-1.2 4" fill="#ffffff"/>
    <rect x="3" y="6.2" width="18" height="15.3" rx="3.8" fill="#ffffff"/>
    <path d="M3 9.8A3.6 3.6 0 0 1 6.6 6.2h10.8A3.6 3.6 0 0 1 21 9.8v1.2H3V9.8z" fill="#ff7eb6"/>
    <ellipse cx="10.2" cy="5.6" rx="1.8" ry="1.35" transform="rotate(-12 10.2 5.6)" fill="#ff2e6e"/>
    <ellipse cx="13.8" cy="5.6" rx="1.8" ry="1.35" transform="rotate(12 13.8 5.6)" fill="#ff2e6e"/>
    <circle cx="12" cy="5.6" r="1.05" fill="#ffd43b"/>
    <circle cx="7.4" cy="14.5" r=".85" fill="#4a1230" stroke="none"/>
    <circle cx="16.6" cy="14.5" r=".85" fill="#4a1230" stroke="none"/>
    <path d="M12 18.8c-1.8-1.3-2.9-2.3-2.9-3.5a1.65 1.65 0 0 1 2.9-1.05 1.65 1.65 0 0 1 2.9 1.05c0 1.2-1.1 2.2-2.9 3.5z" fill="#ff4d94"/>
  </g>`,

  // Duo d'amis chatons kawaii (blanc à nœud cerise + petit ourson/lapin rose pastel)
  contacts: `<g ${KW}>
    <circle cx="16.4" cy="11.2" r="4.6" fill="#ffd6e8"/>
    <circle cx="13.8" cy="6.7" r="1.7" fill="#ffd6e8"/>
    <circle cx="19" cy="6.7" r="1.7" fill="#ffd6e8"/>
    <circle cx="16.6" cy="11.2" r=".7" fill="#4a1230" stroke="none"/>
    <circle cx="18.7" cy="11.2" r=".7" fill="#4a1230" stroke="none"/>
    <path d="M4.2 8.7L4 4.8c0-.5.6-.8 1-.5l2.1 1.5a6.6 6.6 0 0 1 4 0l2.1-1.5c.4-.3 1 0 1 .5L14 8.7c.7.9 1.1 2 1.1 3.1 0 2.7-2.6 4.5-6 4.5s-6-1.8-6-4.5c0-1.1.4-2.2 1.1-3.1z" fill="#ffffff"/>
    <circle cx="7.1" cy="11.6" r=".8" fill="#4a1230" stroke="none"/>
    <circle cx="11.1" cy="11.6" r=".8" fill="#4a1230" stroke="none"/>
    <ellipse cx="9.1" cy="12.6" rx=".9" ry=".6" fill="#ffd43b" stroke="#6b1d45" stroke-width=".85"/>
    <ellipse cx="5.7" cy="13.2" rx=".95" ry=".55" fill="#ff9ec9" stroke="none"/>
    <ellipse cx="12.5" cy="13.2" rx=".95" ry=".55" fill="#ff9ec9" stroke="none"/>
    <ellipse cx="11.6" cy="5.5" rx="1.65" ry="1.25" transform="rotate(-15 11.6 5.5)" fill="#ff2e6e"/>
    <ellipse cx="14.7" cy="6.5" rx="1.65" ry="1.25" transform="rotate(15 14.7 6.5)" fill="#ff2e6e"/>
    <circle cx="13.1" cy="6" r=".95" fill="#ff85b3"/>
    <path d="M3.5 21a5.6 5.6 0 0 1 11.2 0z" fill="#ffb3d9"/>
    <path d="M13.5 21a4.2 4.2 0 0 1 7.5 0z" fill="#f9a8d4"/>
  </g>`,

  // Journal intime secret kawaii à spirales, cœur souriant & nœud papillon
  notes: `<g ${KW}>
    <rect x="4.5" y="2.8" width="15.5" height="18.4" rx="3.2" fill="#ffb3d9"/>
    <rect x="6.5" y="2.8" width="13.5" height="18.4" rx="2.8" fill="#ffe6f2"/>
    <path d="M3.4 7h2.4M3.4 12h2.4M3.4 17h2.4" stroke-width="1.3"/>
    <path d="M13.3 14.2c-2.1-1.5-3.4-2.7-3.4-4.1a1.9 1.9 0 0 1 3.4-1.2 1.9 1.9 0 0 1 3.4 1.2c0 1.4-1.3 2.6-3.4 4.1z" fill="#ffffff"/>
    <circle cx="12" cy="10.7" r=".6" fill="#4a1230" stroke="none"/>
    <circle cx="14.6" cy="10.7" r=".6" fill="#4a1230" stroke="none"/>
    <path d="M12.7 11.5c.3.3.9.3 1.2 0" stroke-width=".9"/>
    <ellipse cx="15.7" cy="4.2" rx="1.6" ry="1.2" transform="rotate(-15 15.7 4.2)" fill="#ff2e6e"/>
    <ellipse cx="18.7" cy="5.1" rx="1.6" ry="1.2" transform="rotate(15 18.7 5.1)" fill="#ff2e6e"/>
    <circle cx="17.2" cy="4.6" r=".9" fill="#ffd43b"/>
    <line x1="9.5" y1="17.3" x2="17" y2="17.3" stroke="#db2777" stroke-width="1.2"/>
  </g>`,

  // Lettre / Document kawaii souriant coiffé d'un nœud rouge & crayon magique pastel
  docs: `<g ${KW}>
    <path d="M5.5 3.5h9.5l4 4V19a2.5 2.5 0 0 1-2.5 2.5H5.5A2.5 2.5 0 0 1 3 19V6a2.5 2.5 0 0 1 2.5-2.5z" fill="#ffffff"/>
    <path d="M15 3.5V7.5h4" fill="#ffd6e8"/>
    <circle cx="8.6" cy="11.3" r=".8" fill="#4a1230" stroke="none"/>
    <circle cx="13.4" cy="11.3" r=".8" fill="#4a1230" stroke="none"/>
    <ellipse cx="7.2" cy="12.5" rx=".95" ry=".55" fill="#ff9ec9" stroke="none"/>
    <ellipse cx="14.8" cy="12.5" rx=".95" ry=".55" fill="#ff9ec9" stroke="none"/>
    <path d="M10.1 12.2c.5.5 1.3.5 1.8 0" stroke-width="1"/>
    <line x1="7" y1="15.8" x2="14" y2="15.8" stroke="#f472b6"/>
    <line x1="7" y1="18.3" x2="12" y2="18.3" stroke="#f472b6"/>
    <ellipse cx="7.3" cy="3.6" rx="1.65" ry="1.25" transform="rotate(-12 7.3 3.6)" fill="#ff2e6e"/>
    <ellipse cx="10.7" cy="3.6" rx="1.65" ry="1.25" transform="rotate(12 10.7 3.6)" fill="#ff2e6e"/>
    <circle cx="9" cy="3.6" r=".95" fill="#ffd43b"/>
    <path d="M15.6 19.6l4.6-4.6 1.8 1.8-4.6 4.6-2.3.5z" fill="#ff85b3"/>
  </g>`,

  // Tableur / Mini calculatrice kawaii oreilles de chaton & touches bonbons pastel
  sheets: `<g ${KW}>
    <path d="M6.3 6.2L6 2.8c0-.5.6-.8 1-.5l2 1.4h6l2-1.4c.4-.3 1 0 1 .5l-.3 3.4" fill="#ffb3d9"/>
    <rect x="4" y="4.8" width="16" height="16.8" rx="3.8" fill="#ffcce5"/>
    <rect x="6.2" y="6.8" width="11.6" height="4.8" rx="1.6" fill="#ffffff"/>
    <circle cx="9.6" cy="9.1" r=".7" fill="#4a1230" stroke="none"/>
    <circle cx="14.4" cy="9.1" r=".7" fill="#4a1230" stroke="none"/>
    <path d="M11.3 9.7c.4.4 1 .4 1.4 0" stroke-width=".95"/>
    <circle cx="8" cy="14.3" r="1.2" fill="#ffffff"/>
    <circle cx="12" cy="14.3" r="1.2" fill="#ffe066"/>
    <circle cx="16" cy="14.3" r="1.2" fill="#ffffff"/>
    <circle cx="8" cy="18" r="1.2" fill="#ffffff"/>
    <circle cx="12" cy="18" r="1.2" fill="#e9d5ff"/>
    <circle cx="16" cy="18" r="1.2" fill="#ff2e6e"/>
  </g>`,

  // Diaporama / Écran pastel arc-en-ciel, petit nuage kawaii & étoile dorée
  slides: `<g ${KW}>
    <rect x="2.2" y="4" width="19.6" height="13.5" rx="3.2" fill="#ffffff"/>
    <line x1="12" y1="17.5" x2="12" y2="21"/>
    <line x1="8" y1="21" x2="16" y2="21"/>
    <path d="M5.5 14a6.5 6.5 0 0 1 13 0" stroke="#ff4d94" stroke-width="1.9"/>
    <path d="M7.6 14a4.4 4.4 0 0 1 8.8 0" stroke="#ffd43b" stroke-width="1.6"/>
    <path d="M9.7 14a2.3 2.3 0 0 1 4.6 0" stroke="#c084fc" stroke-width="1.5"/>
    <path d="M17.5 2.5l.6 1.4 1.5.2-1.1 1 .3 1.5-1.3-.7-1.3.7.3-1.5-1.1-1 1.5-.2z" fill="#ffd43b"/>
    <ellipse cx="6.2" cy="4" rx="1.5" ry="1.1" transform="rotate(-12 6.2 4)" fill="#ff2e6e"/>
    <ellipse cx="9.2" cy="4" rx="1.5" ry="1.1" transform="rotate(12 9.2 4)" fill="#ff2e6e"/>
    <circle cx="7.7" cy="4" r=".85" fill="#ffd43b"/>
  </g>`,

  // PDF / Joli carnet-cadeau fermé par un ruban rouge & gros nœud papillon
  pdf: `<g ${KW}>
    <rect x="4" y="3" width="16" height="18" rx="3.2" fill="#ffffff"/>
    <rect x="10.4" y="3" width="3.2" height="18" fill="#ff7eb6"/>
    <rect x="4" y="9.8" width="16" height="3" fill="#ff7eb6"/>
    <ellipse cx="9.3" cy="10.8" rx="2.7" ry="1.9" transform="rotate(-16 9.3 10.8)" fill="#ff2e6e"/>
    <ellipse cx="14.7" cy="10.8" rx="2.7" ry="1.9" transform="rotate(16 14.7 10.8)" fill="#ff2e6e"/>
    <circle cx="12" cy="10.8" r="1.45" fill="#ffd43b"/>
    <path d="M7.2 16.5l.5 1 .9.4-.9.4-.5 1-.4-1-1-.4 1-.4z" fill="#ff4d94" stroke="none"/>
    <path d="M17 5.2l.4.8.8.4-.8.4-.4.8-.4-.8-.8-.4.8-.4z" fill="#ffd43b" stroke="none"/>
  </g>`,

  // Appareil Photo Kawaii rose pastel à oreilles de chaton, gros nœud & objectif cœur
  photos: `<g ${KW}>
    <path d="M5.8 7.5L5.4 4.2c0-.5.6-.8 1-.5L8.6 5.5h6.8l2.2-1.8c.4-.3 1 0 1 .5l-.4 3.3" fill="#ffd6e8"/>
    <rect x="2.5" y="6.8" width="19" height="14" rx="4" fill="#ffb3d9"/>
    <circle cx="12" cy="13.8" r="4.6" fill="#ffffff"/>
    <path d="M12 16.1c-1.5-1.1-2.4-2-2.4-3a1.4 1.4 0 0 1 2.4-.9 1.4 1.4 0 0 1 2.4.9c0 1-.9 1.9-2.4 3z" fill="#ff2e6e"/>
    <circle cx="6.2" cy="10.2" r="1.1" fill="#ffd43b"/>
    <ellipse cx="16.2" cy="5.6" rx="1.8" ry="1.35" transform="rotate(-15 16.2 5.6)" fill="#ff2e6e"/>
    <ellipse cx="19.6" cy="6.6" rx="1.8" ry="1.35" transform="rotate(15 19.6 6.6)" fill="#ff2e6e"/>
    <circle cx="17.9" cy="6.1" r="1.05" fill="#ff85b3"/>
  </g>`,

  // Lecteur Vidéo Ciné Kawaii avec oreilles de chat, bouton Play cœur & nœud
  media: `<g ${KW}>
    <path d="M5.8 6.4L5.5 3.3c0-.5.6-.8 1-.5L8.7 4.6h6.6l2.2-1.8c.4-.3 1 0 1 .5l-.3 3.1" fill="#ffffff"/>
    <rect x="2.2" y="5.5" width="19.6" height="15.2" rx="4" fill="#ffffff"/>
    <rect x="4.5" y="8" width="15" height="10.2" rx="2.6" fill="#ffe6f2"/>
    <polygon points="10.2 10.3 15.8 13.1 10.2 15.9" fill="#ff2e6e"/>
    <ellipse cx="16.4" cy="4.4" rx="1.75" ry="1.3" transform="rotate(-15 16.4 4.4)" fill="#ff2e6e"/>
    <ellipse cx="19.7" cy="5.3" rx="1.75" ry="1.3" transform="rotate(15 19.7 5.3)" fill="#ff2e6e"/>
    <circle cx="18" cy="4.85" r="1" fill="#ffd43b"/>
  </g>`,

  // Clap Cinéma Kawaii rayé rose & blanc avec nœud papillon & gros cœur étoilé
  videoeditor: `<g ${KW}>
    <rect x="3" y="9" width="18" height="12" rx="3" fill="#ffffff"/>
    <path d="M3 7.8A2.8 2.8 0 0 1 5.8 5h12.4A2.8 2.8 0 0 1 21 7.8V10H3V7.8z" fill="#ff7eb6"/>
    <path d="M7.2 5l2.3 5M12.2 5l2.3 5M17.2 5l2 4" stroke="#ffffff" stroke-width="1.35"/>
    <path d="M12 18.2c-2.1-1.5-3.4-2.7-3.4-4a1.9 1.9 0 0 1 3.4-1.2 1.9 1.9 0 0 1 3.4 1.2c0 1.3-1.3 2.5-3.4 4z" fill="#ff2e6e"/>
    <ellipse cx="4.5" cy="4.2" rx="1.65" ry="1.25" transform="rotate(-15 4.5 4.2)" fill="#ff2e6e"/>
    <ellipse cx="7.7" cy="5.1" rx="1.65" ry="1.25" transform="rotate(15 7.7 5.1)" fill="#ff2e6e"/>
    <circle cx="6.1" cy="4.65" r=".95" fill="#ffd43b"/>
  </g>`,

  // Casque Audio Kawaii à oreilles de chaton blanches, gros nœud cerise & note musicale
  music: `<g ${KW}>
    <path d="M7.4 8.2L6.8 4.2c0-.5.6-.8 1-.5l2.2 1.9M16.6 8.2l.6-4c0-.5-.6-.8-1-.5L14 5.6" fill="#ffffff"/>
    <path d="M4.8 14.2v-1.8a7.2 7.2 0 0 1 14.4 0v1.8" stroke="#ff4d94" stroke-width="2.2"/>
    <rect x="2.5" y="12.5" width="4.4" height="7" rx="2.2" fill="#ffffff"/>
    <rect x="17.1" y="12.5" width="4.4" height="7" rx="2.2" fill="#ffffff"/>
    <ellipse cx="4.7" cy="16" rx=".95" ry="1.6" fill="#ffb3d9" stroke="none"/>
    <ellipse cx="19.3" cy="16" rx=".95" ry="1.6" fill="#ffb3d9" stroke="none"/>
    <path d="M11 16.5V11.2l3.8-.9v4.8" stroke="#6b1d45"/>
    <circle cx="9.8" cy="17" r="1.4" fill="#ff2e6e"/>
    <circle cx="13.6" cy="15.8" r="1.4" fill="#ff2e6e"/>
    <ellipse cx="16.8" cy="4.2" rx="1.6" ry="1.2" transform="rotate(-15 16.8 4.2)" fill="#ff2e6e"/>
    <ellipse cx="19.8" cy="5.1" rx="1.6" ry="1.2" transform="rotate(15 19.8 5.1)" fill="#ff2e6e"/>
    <circle cx="18.3" cy="4.6" r=".9" fill="#ffd43b"/>
  </g>`,

  // Nuage Doudou Kawaii Cinnamoroll-like souriant à joues roses + arc-en-ciel & nœud
  cloud: `<g ${KW}>
    <path d="M4.5 9.2a5.5 5.5 0 0 1 9-3.6" stroke="#ff7eb6" stroke-width="1.8"/>
    <path d="M6.2 9.5a3.8 3.8 0 0 1 6-2.3" stroke="#ffd43b" stroke-width="1.5"/>
    <path d="M17.6 10.6h-.9A5.4 5.4 0 0 0 6.4 11.4 3.8 3.8 0 0 0 6.5 19h11.1a4.2 4.2 0 0 0 0-8.4z" fill="#ffffff"/>
    <circle cx="9.7" cy="14.3" r=".8" fill="#4a1230" stroke="none"/>
    <circle cx="14.5" cy="14.3" r=".8" fill="#4a1230" stroke="none"/>
    <ellipse cx="8.1" cy="15.5" rx="1.1" ry=".65" fill="#ff9ec9" stroke="none"/>
    <ellipse cx="16.1" cy="15.5" rx="1.1" ry=".65" fill="#ff9ec9" stroke="none"/>
    <path d="M11.1 15.1c.5.6 1.5.6 2 0" stroke-width="1.1"/>
    <ellipse cx="16.8" cy="7.5" rx="1.6" ry="1.2" transform="rotate(-15 16.8 7.5)" fill="#ff2e6e"/>
    <ellipse cx="19.8" cy="8.4" rx="1.6" ry="1.2" transform="rotate(15 19.8 8.4)" fill="#ff2e6e"/>
    <circle cx="18.3" cy="7.9" r=".9" fill="#ffd43b"/>
  </g>`,

  // Télévision Rétro Kawaii rose pastel à antennes perles & écran souriant
  tvserver: `<g ${KW}>
    <line x1="9" y1="3.4" x2="12" y2="7"/>
    <line x1="15" y1="3.4" x2="12" y2="7"/>
    <circle cx="8.6" cy="3" r="1.2" fill="#ffd43b"/>
    <circle cx="15.4" cy="3" r="1.2" fill="#ff2e6e"/>
    <rect x="2.5" y="7" width="19" height="14" rx="4" fill="#ffb3d9"/>
    <rect x="4.8" y="9.2" width="11.5" height="9.6" rx="2.4" fill="#ffffff"/>
    <circle cx="8.6" cy="13.4" r=".75" fill="#4a1230" stroke="none"/>
    <circle cx="12.6" cy="13.4" r=".75" fill="#4a1230" stroke="none"/>
    <path d="M9.8 14.5c.4.5 1.2.5 1.6 0" stroke-width="1"/>
    <circle cx="18.6" cy="11.6" r="1.1" fill="#ffffff"/>
    <circle cx="18.6" cy="15.4" r="1.1" fill="#ffe066"/>
  </g>`,

  // Smartphone Kawaii à oreilles de chaton, écran cœur rouge-fraise & cœurs de partage
  drop: `<g ${KW}>
    <path d="M8.5 5.2L8.2 2.4c0-.4.5-.7.9-.4l1.6 1.4h2.6L14.9 2c.4-.3.9 0 .9.4l-.3 2.8" fill="#ffb3d9"/>
    <rect x="6.5" y="4.2" width="11" height="17.8" rx="3.4" fill="#ffb3d9"/>
    <rect x="8.2" y="6.4" width="7.6" height="12.2" rx="1.8" fill="#ffffff"/>
    <path d="M12 14.8c-1.5-1.1-2.4-2-2.4-3a1.4 1.4 0 0 1 2.4-.9 1.4 1.4 0 0 1 2.4.9c0 1-.9 1.9-2.4 3z" fill="#ff2e6e"/>
    <circle cx="12" cy="20.2" r=".85" fill="#ffffff"/>
    <path d="M3 10.6c-.8-.6-1.3-1.1-1.3-1.7a.8.8 0 0 1 1.3-.5.8.8 0 0 1 1.3.5c0 .6-.5 1.1-1.3 1.7z" fill="#ff4d94"/>
    <path d="M21 10.6c-.8-.6-1.3-1.1-1.3-1.7a.8.8 0 0 1 1.3-.5.8.8 0 0 1 1.3.5c0 .6-.5 1.1-1.3 1.7z" fill="#ff4d94"/>
  </g>`,

  // Baguette Magique Princesse à Ailes d'Ange, Gros Cœur Cerise & Paillettes
  toolbox: `<g ${KW}>
    <path d="M7.8 9.2C5.2 6.8 2.4 7.5 2.4 9.5c0 1.4 1.6 2 3.2 2-.9.9-.5 2.1.7 2.1 1.1 0 2.1-.8 2.7-1.6" fill="#ffffff"/>
    <path d="M16.2 9.2c2.6-2.4 5.4-1.7 5.4.3 0 1.4-1.6 2-3.2 2 .9.9.5 2.1-.7 2.1-1.1 0-2.1-.8-2.7-1.6" fill="#ffffff"/>
    <rect x="10.8" y="11" width="2.4" height="10.5" rx="1.2" fill="#ffd6e8"/>
    <path d="M12 13.8c-2.6-1.9-4.3-3.4-4.3-5.2a2.45 2.45 0 0 1 4.3-1.6 2.45 2.45 0 0 1 4.3 1.6c0 1.8-1.7 3.3-4.3 5.2z" fill="#ff2e6e"/>
    <ellipse cx="12" cy="5.6" rx="1.6" ry="1.15" fill="#ffd43b"/>
    <path d="M4.2 3.5l.5 1.1 1.1.5-1.1.5-.5 1.1-.5-1.1-1.1-.5 1.1-.5z" fill="#ffd43b" stroke="none"/>
    <path d="M19.8 3.8l.5 1.1 1.1.5-1.1.5-.5 1.1-.5-1.1-1.1-.5 1.1-.5z" fill="#ffd43b" stroke="none"/>
  </g>`,

  // Fleur Kawaii à 5 pétales blancs/roses (emblématique de l'univers Hello Kitty) & bouton doré
  settings: `<g ${KW}>
    <circle cx="12" cy="5.4" r="3.4" fill="#ffffff"/>
    <circle cx="18.3" cy="9.9" r="3.4" fill="#ffe0ef"/>
    <circle cx="15.9" cy="17.3" r="3.4" fill="#ffffff"/>
    <circle cx="8.1" cy="17.3" r="3.4" fill="#ffe0ef"/>
    <circle cx="5.7" cy="9.9" r="3.4" fill="#ffffff"/>
    <circle cx="12" cy="12" r="4.1" fill="#ff7eb6"/>
    <circle cx="12" cy="12" r="2.7" fill="#ffd43b"/>
    <ellipse cx="17.2" cy="4.4" rx="1.5" ry="1.15" transform="rotate(-15 17.2 4.4)" fill="#ff2e6e"/>
    <ellipse cx="20.1" cy="5.3" rx="1.5" ry="1.15" transform="rotate(15 20.1 5.3)" fill="#ff2e6e"/>
    <circle cx="18.6" cy="4.85" r=".85" fill="#ffd43b"/>
  </g>`
};

/**
 * Pastilles pastel sucrées façon bonbon/guimauve assorties à chaque illustration kawaii sur l'accueil.
 */
export const GIRLY_TILE_STYLES: Record<string, GirlyTileStyle> = {
  mail:        { grad: 'linear-gradient(135deg,#fff0f6,#ffd1e6)', glow: 'rgba(236,72,153,0.38)', svg: GIRLY_SVG_ICONS.mail },
  calendar:    { grad: 'linear-gradient(135deg,#fff1f2,#fecdd3)', glow: 'rgba(244,63,94,0.36)', svg: GIRLY_SVG_ICONS.calendar },
  contacts:    { grad: 'linear-gradient(135deg,#fdf2f8,#fbcfe8)', glow: 'rgba(244,114,182,0.38)', svg: GIRLY_SVG_ICONS.contacts },
  notes:       { grad: 'linear-gradient(135deg,#fff5f8,#ffd6e8)', glow: 'rgba(244,114,182,0.36)', svg: GIRLY_SVG_ICONS.notes },
  docs:        { grad: 'linear-gradient(135deg,#faf5ff,#e9d5ff)', glow: 'rgba(192,132,252,0.38)', svg: GIRLY_SVG_ICONS.docs },
  sheets:      { grad: 'linear-gradient(135deg,#fffbeb,#fde68a)', glow: 'rgba(245,158,11,0.30)', svg: GIRLY_SVG_ICONS.sheets },
  slides:      { grad: 'linear-gradient(135deg,#fff1f2,#fed7aa)', glow: 'rgba(251,113,133,0.35)', svg: GIRLY_SVG_ICONS.slides },
  pdf:         { grad: 'linear-gradient(135deg,#ffe4ef,#fda4af)', glow: 'rgba(244,63,142,0.38)', svg: GIRLY_SVG_ICONS.pdf },
  photos:      { grad: 'linear-gradient(135deg,#fdf4ff,#f5d0fe)', glow: 'rgba(217,70,239,0.36)', svg: GIRLY_SVG_ICONS.photos },
  media:       { grad: 'linear-gradient(135deg,#fff0f7,#f9a8d4)', glow: 'rgba(236,72,153,0.38)', svg: GIRLY_SVG_ICONS.media },
  videoeditor: { grad: 'linear-gradient(135deg,#ffe4f1,#e9d5ff)', glow: 'rgba(232,121,249,0.38)', svg: GIRLY_SVG_ICONS.videoeditor },
  music:       { grad: 'linear-gradient(135deg,#f5f3ff,#fbcfe8)', glow: 'rgba(168,85,247,0.36)', svg: GIRLY_SVG_ICONS.music },
  cloud:       { grad: 'linear-gradient(135deg,#f0f9ff,#fbcfe8)', glow: 'rgba(147,197,253,0.40)', svg: GIRLY_SVG_ICONS.cloud },
  tvserver:    { grad: 'linear-gradient(135deg,#fff5fa,#e9d5ff)', glow: 'rgba(192,132,252,0.36)', svg: GIRLY_SVG_ICONS.tvserver },
  drop:        { grad: 'linear-gradient(135deg,#fdf2f8,#ddd6fe)', glow: 'rgba(167,139,250,0.38)', svg: GIRLY_SVG_ICONS.drop },
  toolbox:     { grad: 'linear-gradient(135deg,#fff0f6,#e9d5ff)', glow: 'rgba(217,70,239,0.38)', svg: GIRLY_SVG_ICONS.toolbox }
};
