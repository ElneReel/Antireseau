use crate::store;
use base64::{engine::general_purpose::STANDARD as B64, Engine};
use native_tls::TlsConnector;
use serde::{Deserialize, Serialize};
use std::collections::HashSet;
use std::fs;
use std::io::{Read, Write};
use std::net::TcpStream;
use std::path::PathBuf;
use std::time::Duration;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FreeFontInfo {
    pub name: String,
    pub category: String,
    pub hint: String,
    pub cached: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LoadedFontFace {
    pub family: String,
    #[serde(rename = "requestedFamily")]
    pub requested_family: String,
    pub weight: String,
    pub style: String,
    pub format: String,
    pub data_base64: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EnsureFontResult {
    pub requested: String,
    pub resolved: String,
    pub status: String, // "system" | "cached" | "downloaded" | "fallback" | "unavailable"
    pub faces: Vec<LoadedFontFace>,
}

/// 32+ curated royalty-free (SIL OFL / Apache 2.0) fonts ready for Documents, Slides & PDF
pub fn curated_free_fonts() -> Vec<(&'static str, &'static str, &'static str)> {
    vec![
        // Bureau & Modernes (Sans-serif)
        ("Inter", "Moderne", "Très lisible pour tous documents"),
        ("Carlito", "Bureau", "Équivalent libre exact de Calibri"),
        ("Arimo", "Bureau", "Équivalent libre exact d’Arial"),
        ("Roboto", "Moderne", "Clair et polyvalent"),
        ("Open Sans", "Moderne", "Idéal pour courriers et rapports"),
        ("Lato", "Moderne", "Élégant et doux à lire"),
        ("Source Sans 3", "Bureau", "Professionnel et net"),
        ("Nunito", "Arrondie", "Amical et très lisible"),
        ("Work Sans", "Moderne", "Épuré pour présentations"),
        ("Plus Jakarta Sans", "Moderne", "Contemporain"),
        ("DM Sans", "Moderne", "Géométrique et propre"),
        ("Montserrat", "Titres", "Parfait pour titres et affiches"),
        ("Poppins", "Titres", "Moderne et impactant"),
        ("Raleway", "Titres", "Fin et raffiné"),
        ("Ubuntu", "Moderne", "Humain et chaleureux"),
        ("Fira Sans", "Bureau", "Haute lisibilité"),
        ("Noto Sans", "Universelle", "Supporte toutes les langues"),
        // Classiques & Livres (Serif)
        ("Caladea", "Classique", "Équivalent libre exact de Cambria"),
        ("Tinos", "Classique", "Équivalent libre exact de Times New Roman"),
        ("Gelasio", "Classique", "Équivalent libre de Georgia"),
        ("Merriweather", "Éditorial", "Confortable pour longs textes"),
        ("Lora", "Éditorial", "Élégant pour courriers officiels"),
        ("Playfair Display", "Titres chic", "Style magazine et invitations"),
        ("PT Serif", "Classique", "Équilibré pour rapports"),
        ("EB Garamond", "Classique", "Typographie de livre traditionnelle"),
        ("Libre Baskerville", "Classique", "Raffiné et intemporel"),
        ("Crimson Pro", "Éditorial", "Doux pour la lecture imprimée"),
        // Manuscrites & Créatives
        ("Caveat", "Manuscrite", "Style écriture à la main"),
        ("Dancing Script", "Calligraphie", "Invitations, cartes et signatures"),
        ("Pacifico", "Créative", "Titres rétro et festifs"),
        ("Oswald", "Affiche", "Condensée pour grands titres"),
        // Chasse fixe (Tableaux & Codes)
        ("JetBrains Mono", "Alignée", "Chiffres et tableaux parfaitement alignés"),
        ("Cousine", "Alignée", "Équivalent libre de Courier New"),
    ]
}

/// Map proprietary Windows/Office fonts to exact metric-compatible free OFL equivalents
fn map_proprietary_to_free(name: &str) -> Option<&'static str> {
    match name.trim().to_ascii_lowercase().as_str() {
        "calibri" | "calibri light" => Some("Carlito"),
        "cambria" => Some("Caladea"),
        "arial" | "arial narrow" | "helvetica" | "helvetica neue" => Some("Arimo"),
        "times new roman" | "times" => Some("Tinos"),
        "georgia" => Some("Gelasio"),
        "courier new" | "courier" => Some("Cousine"),
        "garamond" => Some("EB Garamond"),
        "baskerville" => Some("Libre Baskerville"),
        "trebuchet ms" | "verdana" | "tahoma" | "segoe ui" => Some("Open Sans"),
        "comic sans ms" => Some("Caveat"),
        "impact" => Some("Oswald"),
        _ => None,
    }
}

fn fonts_cache_dir() -> PathBuf {
    let dir = store::get_appdata_root().join("fonts");
    let _ = fs::create_dir_all(&dir);
    dir
}

fn slugify_font(name: &str) -> String {
    name.trim()
        .to_ascii_lowercase()
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() { c } else { '_' })
        .collect()
}

fn is_installed_on_system(font_name: &str) -> bool {
    let needle = font_name.trim().to_ascii_lowercase().replace(' ', "");
    if needle.is_empty() { return false; }
    let mut dirs_to_check: Vec<PathBuf> = Vec::new();
    #[cfg(target_os = "windows")]
    {
        dirs_to_check.push(PathBuf::from("C:\\Windows\\Fonts"));
        if let Some(local) = dirs::data_local_dir() {
            dirs_to_check.push(local.join("Microsoft\\Windows\\Fonts"));
        }
    }
    #[cfg(target_os = "macos")]
    {
        dirs_to_check.push(PathBuf::from("/System/Library/Fonts"));
        dirs_to_check.push(PathBuf::from("/Library/Fonts"));
        if let Some(h) = dirs::home_dir() { dirs_to_check.push(h.join("Library/Fonts")); }
    }
    #[cfg(all(not(target_os = "windows"), not(target_os = "macos")))]
    {
        dirs_to_check.push(PathBuf::from("/usr/share/fonts"));
        if let Some(h) = dirs::home_dir() { dirs_to_check.push(h.join(".local/share/fonts")); }
    }

    for d in dirs_to_check {
        if let Ok(rd) = fs::read_dir(d) {
            for e in rd.flatten() {
                let fname = e.file_name().to_string_lossy().to_ascii_lowercase().replace([' ', '-', '_'], "");
                if fname.starts_with(&needle) && (fname.ends_with(".ttf") || fname.ends_with(".otf") || fname.ends_with(".ttc")) {
                    return true;
                }
            }
        }
    }
    false
}

/// Minimal HTTPS GET over native-tls (Windows Schannel / macOS Security.framework)
fn https_get(host: &str, path_and_query: &str, user_agent: &str) -> Result<Vec<u8>, String> {
    let tcp = TcpStream::connect((host, 443)).map_err(|e| format!("Réseau indisponible : {}", e))?;
    let _ = tcp.set_read_timeout(Some(Duration::from_secs(12)));
    let _ = tcp.set_write_timeout(Some(Duration::from_secs(12)));
    let connector = TlsConnector::new().map_err(|e| e.to_string())?;
    let mut tls = connector.connect(host, tcp).map_err(|e| e.to_string())?;

    let req = format!(
        "GET {} HTTP/1.1\r\nHost: {}\r\nUser-Agent: {}\r\nAccept: */*\r\nConnection: close\r\n\r\n",
        path_and_query, host, user_agent
    );
    tls.write_all(req.as_bytes()).map_err(|e| e.to_string())?;
    tls.flush().map_err(|e| e.to_string())?;

    let mut raw = Vec::new();
    tls.read_to_end(&mut raw).map_err(|e| e.to_string())?;

    let split_pos = raw.windows(4).position(|w| w == b"\r\n\r\n").ok_or("Réponse HTTP invalide")?;
    let header_str = String::from_utf8_lossy(&raw[..split_pos]);
    let status_line = header_str.lines().next().unwrap_or("");
    if !status_line.contains("200") {
        return Err(format!("Police introuvable ({})", status_line.trim()));
    }
    let body = &raw[split_pos + 4..];
    if header_str.to_ascii_lowercase().contains("transfer-encoding: chunked") {
        Ok(decode_chunked(body))
    } else {
        Ok(body.to_vec())
    }
}

fn decode_chunked(data: &[u8]) -> Vec<u8> {
    let mut out = Vec::new();
    let mut i = 0;
    while i < data.len() {
        let Some(crlf) = data[i..].windows(2).position(|w| w == b"\r\n") else { break; };
        let len_str = String::from_utf8_lossy(&data[i..i + crlf]);
        let hex_part = len_str.split(';').next().unwrap_or("").trim();
        let Ok(chunk_len) = usize::from_str_radix(hex_part, 16) else { break; };
        i += crlf + 2;
        if chunk_len == 0 || i + chunk_len > data.len() { break; }
        out.extend_from_slice(&data[i..i + chunk_len]);
        i += chunk_len + 2;
    }
    out
}

fn encode_query_family(name: &str) -> String {
    let mut out = String::new();
    for ch in name.trim().chars() {
        if ch == ' ' {
            out.push('+');
        } else if ch.is_ascii_alphanumeric() || ch == '-' || ch == '_' {
            out.push(ch);
        }
    }
    out
}

fn load_cached_faces(requested: &str, resolved: &str) -> Vec<LoadedFontFace> {
    let slug = slugify_font(resolved);
    let dir = fonts_cache_dir();
    let specs = [
        ("400", "normal", format!("{}_400.ttf", slug)),
        ("700", "normal", format!("{}_700.ttf", slug)),
        ("400", "italic", format!("{}_400i.ttf", slug)),
    ];
    let mut faces = Vec::new();
    for (weight, style, fname) in specs {
        let p = dir.join(&fname);
        if let Ok(bytes) = fs::read(&p) {
            if bytes.len() > 256 {
                faces.push(LoadedFontFace {
                    family: resolved.to_string(),
                    requested_family: requested.to_string(),
                    weight: weight.into(),
                    style: style.into(),
                    format: "truetype".into(),
                    data_base64: B64.encode(&bytes),
                });
            }
        }
    }
    faces
}

fn download_google_font_to_cache(family: &str) -> Result<usize, String> {
    let q = encode_query_family(family);
    if q.is_empty() {
        return Err("Nom de police vide.".into());
    }
    // Use classic desktop User-Agent so Google Fonts returns clean universal .ttf URLs!
    let ua = "Mozilla/5.0 (compatible; Toolityy365/1.0)";
    let css_bytes = https_get(
        "fonts.googleapis.com",
        &format!("/css2?family={}:ital,wght@0,400;0,700;1,400&display=swap", q),
        ua,
    )
    .or_else(|_| https_get("fonts.googleapis.com", &format!("/css2?family={}:wght@400;700&display=swap", q), ua))
    .or_else(|_| https_get("fonts.googleapis.com", &format!("/css2?family={}&display=swap", q), ua))?;

    let css = String::from_utf8_lossy(&css_bytes);
    let slug = slugify_font(family);
    let dir = fonts_cache_dir();
    let mut saved = 0usize;
    let mut seen_slots = HashSet::new();

    for block in css.split("@font-face").skip(1) {
        let is_italic = block.contains("font-style: italic");
        let is_bold = block.contains("font-weight: 700") || block.contains("font-weight: 600");
        let slot = if is_italic { "400i" } else if is_bold { "700" } else { "400" };
        if !seen_slots.insert(slot) {
            continue;
        }
        if let Some(u_start) = block.find("url(https://fonts.gstatic.com/") {
            let after = &block[u_start + 4..];
            if let Some(u_end) = after.find(')') {
                let full_url = &after[..u_end];
                if let Some(path_part) = full_url.strip_prefix("https://fonts.gstatic.com") {
                    if let Ok(font_bytes) = https_get("fonts.gstatic.com", path_part, ua) {
                        if font_bytes.len() > 256 {
                            let dest = dir.join(format!("{}_{}.ttf", slug, slot));
                            if fs::write(dest, &font_bytes).is_ok() {
                                saved += 1;
                            }
                        }
                    }
                }
            }
        }
    }

    if saved == 0 {
        return Err(format!("Police « {} » non disponible gratuitement.", family));
    }
    Ok(saved)
}

pub fn list_font_catalog() -> Vec<FreeFontInfo> {
    let dir = fonts_cache_dir();
    curated_free_fonts()
        .into_iter()
        .map(|(name, category, hint)| {
            let cached = dir.join(format!("{}_400.ttf", slugify_font(name))).exists();
            FreeFontInfo {
                name: name.into(),
                category: category.into(),
                hint: hint.into(),
                cached,
            }
        })
        .collect()
}

pub fn list_all_cached_faces() -> Vec<LoadedFontFace> {
    let mut out = Vec::new();
    for (name, _, _) in curated_free_fonts() {
        out.extend(load_cached_faces(name, name));
    }
    out
}

/// Ensure a font is available: checks OS system fonts, local offline cache, or auto-downloads free OFL font!
pub fn ensure_font_available(font_name: &str) -> EnsureFontResult {
    let requested = font_name.trim().to_string();
    if requested.is_empty() {
        return EnsureFontResult {
            requested,
            resolved: String::new(),
            status: "unavailable".into(),
            faces: vec![],
        };
    }

    // 1. Already cached locally under exact name?
    let exact_cached = load_cached_faces(&requested, &requested);
    if !exact_cached.is_empty() {
        return EnsureFontResult {
            requested: requested.clone(),
            resolved: requested,
            status: "cached".into(),
            faces: exact_cached,
        };
    }

    // 2. Installed natively on user's Windows/macOS/Linux OS?
    if is_installed_on_system(&requested) {
        return EnsureFontResult {
            requested: requested.clone(),
            resolved: requested,
            status: "system".into(),
            faces: vec![],
        };
    }

    // 3. Try downloading exact font name if freely available on Google Fonts (SIL OFL / Apache 2.0)
    if download_google_font_to_cache(&requested).is_ok() {
        let faces = load_cached_faces(&requested, &requested);
        if !faces.is_empty() {
            return EnsureFontResult {
                requested: requested.clone(),
                resolved: requested,
                status: "downloaded".into(),
                faces,
            };
        }
    }

    // 4. If proprietary Office font (Calibri, Cambria, Times, etc.), auto-download metric-identical free equivalent!
    if let Some(equiv) = map_proprietary_to_free(&requested) {
        let cached_eq = load_cached_faces(&requested, equiv);
        if !cached_eq.is_empty() {
            return EnsureFontResult {
                requested,
                resolved: equiv.into(),
                status: "fallback".into(),
                faces: cached_eq,
            };
        }
        if download_google_font_to_cache(equiv).is_ok() {
            let faces = load_cached_faces(&requested, equiv);
            if !faces.is_empty() {
                return EnsureFontResult {
                    requested,
                    resolved: equiv.into(),
                    status: "fallback".into(),
                    faces,
                };
            }
        }
    }

    EnsureFontResult {
        requested,
        resolved: String::new(),
        status: "unavailable".into(),
        faces: vec![],
    }
}
