use crate::store;
use base64::{engine::general_purpose::STANDARD as B64, Engine};
use lettre::message::{header::ContentType, Attachment, MultiPart, SinglePart};
use lettre::transport::smtp::authentication::{Credentials, Mechanism};
use lettre::{Message, SmtpTransport, Transport};
use mail_parser::{MessageParser, MimeHeaders};
use native_tls::TlsConnector;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::io::{BufRead, BufReader, Read, Write};
use std::net::TcpStream;
use std::path::Path;
use std::time::Duration;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProviderPreset {
    pub label: String,
    #[serde(rename = "imapHost")]
    pub imap_host: String,
    #[serde(rename = "imapPort")]
    pub imap_port: u16,
    #[serde(rename = "imapSecure")]
    pub imap_secure: bool,
    #[serde(rename = "smtpHost")]
    pub smtp_host: String,
    #[serde(rename = "smtpPort")]
    pub smtp_port: u16,
    #[serde(rename = "smtpSecure")]
    pub smtp_secure: bool,
    pub hint: String,
}

pub fn get_providers() -> HashMap<String, ProviderPreset> {
    let mut m = HashMap::new();
    let presets = [
        ("gmail", "Gmail (Google)", "imap.gmail.com", 993, true, "smtp.gmail.com", 465, true, "Pour Gmail, créez un « Mot de passe d’application » à 16 lettres sur myaccount.google.com → Sécurité (la validation en 2 étapes doit être activée)."),
        ("orange", "Orange / Wanadoo", "imap.orange.fr", 993, true, "smtp.orange.fr", 465, true, "Utilisez votre adresse Orange et votre mot de passe de messagerie."),
        ("free", "Free.fr", "imap.free.fr", 993, true, "smtp.free.fr", 465, true, "Activez « SMTP authentifié » dans votre espace abonné Free si nécessaire."),
        ("sfr", "SFR / Neuf", "imap.sfr.fr", 993, true, "smtp.sfr.fr", 465, true, "Utilisez votre adresse SFR et votre mot de passe de messagerie."),
        ("laposte", "LaPoste.net", "imap.laposte.net", 993, true, "smtp.laposte.net", 465, true, "Activez l’accès IMAP/SMTP dans les réglages de votre boîte LaPoste.net."),
        ("hotmail", "Hotmail / Live / MSN", "outlook.office365.com", 993, true, "smtp.office365.com", 587, false, "Utilisez votre adresse @hotmail, @live ou @outlook.fr avec IMAP activé."),
        ("icloud", "iCloud Mail (Apple)", "imap.mail.me.com", 993, true, "smtp.mail.me.com", 587, false, "Créez un mot de passe spécifique d’application sur account.apple.com."),
        ("yahoo", "Yahoo Mail", "imap.mail.yahoo.com", 993, true, "smtp.mail.yahoo.com", 465, true, "Générez un mot de passe d’application dans Sécurité de votre compte Yahoo."),
        ("ovh", "OVHcloud Mail", "ssl0.ovh.net", 993, true, "ssl0.ovh.net", 465, true, "Serveurs standards OVH MX Plan / Mail Pro."),
        ("infomaniak", "Infomaniak Mail", "mail.infomaniak.com", 993, true, "mail.infomaniak.com", 465, true, "Compatible directement avec vos identifiants Infomaniak."),
        ("proton", "Proton Mail Bridge", "127.0.0.1", 1143, false, "127.0.0.1", 1025, false, "Utilisez le mot de passe local affiché dans Proton Mail Bridge."),
        ("custom", "Autre fournisseur", "", 993, true, "", 465, true, "Renseignez les serveurs de réception (IMAP) et d’envoi (SMTP) fournis par votre opérateur."),
    ];
    for (k, label, ih, ip, isec, sh, sp, ssec, hint) in presets {
        m.insert(k.to_string(), ProviderPreset {
            label: label.into(), imap_host: ih.into(), imap_port: ip, imap_secure: isec,
            smtp_host: sh.into(), smtp_port: sp, smtp_secure: ssec, hint: hint.into(),
        });
    }
    m
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MailAccountStored {
    pub id: String,
    pub name: String,
    pub email: String,
    pub provider: String,
    #[serde(default = "default_auth_type", rename = "authType")]
    pub auth_type: String, // "password" | "oauth2"
    #[serde(rename = "imapHost")]
    pub imap_host: String,
    #[serde(rename = "imapPort")]
    pub imap_port: u16,
    #[serde(rename = "imapSecure")]
    pub imap_secure: bool,
    #[serde(rename = "smtpHost")]
    pub smtp_host: String,
    #[serde(rename = "smtpPort")]
    pub smtp_port: u16,
    #[serde(rename = "smtpSecure")]
    pub smtp_secure: bool,
    #[serde(default)]
    pub signature: String,
    #[serde(default, rename = "signatureHtml")]
    pub signature_html: String,
    #[serde(default, rename = "replyTo")]
    pub reply_to: String,
    #[serde(default)]
    pub password_enc: String,
    #[serde(default)]
    pub created_at: String,
}

fn default_auth_type() -> String {
    "password".to_string()
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MailAccountInput {
    #[serde(default)]
    pub id: String,
    #[serde(default)]
    pub name: String,
    pub email: String,
    #[serde(default)]
    pub provider: String,
    #[serde(default = "default_auth_type", rename = "authType")]
    pub auth_type: String,
    #[serde(rename = "imapHost")]
    pub imap_host: String,
    #[serde(rename = "imapPort")]
    pub imap_port: u16,
    #[serde(rename = "imapSecure")]
    pub imap_secure: bool,
    #[serde(rename = "smtpHost")]
    pub smtp_host: String,
    #[serde(rename = "smtpPort")]
    pub smtp_port: u16,
    #[serde(rename = "smtpSecure")]
    pub smtp_secure: bool,
    #[serde(default)]
    pub signature: String,
    #[serde(default, rename = "signatureHtml")]
    pub signature_html: String,
    #[serde(default, rename = "replyTo")]
    pub reply_to: String,
    #[serde(default)]
    pub password: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MailFolder {
    pub path: String,
    pub name: String,
    #[serde(rename = "specialUse")]
    pub special_use: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MailAttachmentDto {
    pub idx: usize,
    pub filename: String,
    #[serde(rename = "contentType")]
    pub content_type: String,
    pub size: usize,
    #[serde(rename = "contentBase64")]
    pub content_base64: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MailMessageDto {
    pub uid: u32,
    pub folder: String,
    pub seen: bool,
    pub flagged: bool,
    pub from: String,
    pub to: String,
    #[serde(default)]
    pub cc: String,
    pub subject: String,
    pub date: String,
    #[serde(default)]
    pub snippet: String,
    #[serde(default)]
    pub html: String,
    #[serde(default)]
    pub text: String,
    #[serde(default)]
    pub attachments: Vec<MailAttachmentDto>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SendMailPayload {
    pub to: String,
    #[serde(default)]
    pub cc: String,
    #[serde(default)]
    pub bcc: String,
    #[serde(default, rename = "replyTo")]
    pub reply_to: String,
    #[serde(default, rename = "fromOverride")]
    pub from_override: String,
    #[serde(default)]
    pub priority: String,
    #[serde(default, rename = "requestReadReceipt")]
    pub request_read_receipt: bool,
    pub subject: String,
    pub text: String,
    #[serde(default)]
    pub html: String,
    #[serde(default, rename = "attachmentPaths")]
    pub attachment_paths: Vec<String>,
}

pub fn get_accounts_public() -> Vec<MailAccountStored> {
    let v = store::read_json_value("accounts", serde_json::json!([]));
    let mut list: Vec<MailAccountStored> = serde_json::from_value(v).unwrap_or_default();
    for a in &mut list {
        a.password_enc.clear();
    }
    list
}

fn find_account_with_pass(id: &str) -> Result<(MailAccountStored, String), String> {
    let v = store::read_json_value("accounts", serde_json::json!([]));
    let list: Vec<MailAccountStored> = serde_json::from_value(v).unwrap_or_default();
    let acc = list.into_iter().find(|a| a.id == id).ok_or_else(|| "Compte introuvable.".to_string())?;
    let pass = store::decrypt_secret(&acc.password_enc);
    Ok((acc, pass))
}

pub fn save_account(input: MailAccountInput) -> Result<MailAccountStored, String> {
    let v = store::read_json_value("accounts", serde_json::json!([]));
    let mut list: Vec<MailAccountStored> = serde_json::from_value(v).unwrap_or_default();
    let id = if input.id.is_empty() {
        format!("acc_{}", chrono::Utc::now().timestamp_millis())
    } else {
        input.id.clone()
    };
    let existing = list.iter().find(|a| a.id == id);
    let existing_enc = existing.map(|a| a.password_enc.clone()).unwrap_or_default();
    let password_enc = if input.password.is_empty() {
        existing_enc
    } else {
        store::encrypt_secret(&input.password)
    };
    let created_at = existing
        .map(|a| a.created_at.clone())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| chrono::Utc::now().to_rfc3339());

    let stored = MailAccountStored {
        id: id.clone(),
        name: if input.name.trim().is_empty() { input.email.clone() } else { input.name.trim().to_string() },
        email: input.email.trim().to_string(),
        provider: if input.provider.is_empty() { "custom".into() } else { input.provider },
        auth_type: if input.auth_type == "oauth2" { "oauth2".into() } else { "password".into() },
        imap_host: input.imap_host.trim().to_string(),
        imap_port: input.imap_port,
        imap_secure: input.imap_secure,
        smtp_host: input.smtp_host.trim().to_string(),
        smtp_port: input.smtp_port,
        smtp_secure: input.smtp_secure,
        signature: input.signature,
        signature_html: input.signature_html,
        reply_to: input.reply_to.trim().to_string(),
        password_enc,
        created_at,
    };
    if let Some(pos) = list.iter().position(|a| a.id == id) {
        list[pos] = stored.clone();
    } else {
        list.push(stored.clone());
    }
    let val = serde_json::to_value(&list).map_err(|e| e.to_string())?;
    store::write_json_value("accounts", &val)?;
    let mut pub_copy = stored;
    pub_copy.password_enc.clear();
    Ok(pub_copy)
}

pub fn delete_account(id: &str) -> Result<bool, String> {
    let v = store::read_json_value("accounts", serde_json::json!([]));
    let list: Vec<MailAccountStored> = serde_json::from_value(v).unwrap_or_default();
    let next: Vec<MailAccountStored> = list.into_iter().filter(|a| a.id != id).collect();
    let val = serde_json::to_value(&next).map_err(|e| e.to_string())?;
    store::write_json_value("accounts", &val)?;
    Ok(true)
}

// =========================================================================
// IMAP4rev1 + SMTP OVER NATIVE TLS
// =========================================================================
trait ReadWrite: Read + Write {}
impl<T: Read + Write> ReadWrite for T {}

struct ImapSession {
    reader: BufReader<Box<dyn ReadWrite>>,
    tag_seq: u32,
}

fn friendly_imap_error(raw: &str, host: &str) -> String {
    let low = raw.to_ascii_lowercase();
    if low.contains("authenticationfailed") || low.contains("invalid credentials") || low.contains("login failed") || low.contains("no ") {
        if host.contains("gmail") {
            return "Mot de passe refusé par Gmail. Pour Gmail, vous devez utiliser un « Mot de passe d’application » à 16 lettres (créé dans votre Compte Google → Sécurité), et non votre mot de passe habituel.".into();
        }
        return format!("Identifiant ou mot de passe refusé par le serveur ({}). Cliquez sur « Modifier le compte » pour corriger votre mot de passe.", host);
    }
    format!("Impossible de joindre votre messagerie ({}) : {}", host, raw.trim())
}

impl ImapSession {
    fn connect(host: &str, port: u16, secure: bool, user: &str, pass: &str, auth_type: &str) -> Result<Self, String> {
        let tcp = TcpStream::connect((host, port))
            .map_err(|e| format!("Connexion au serveur {}:{} impossible ({}). Vérifiez votre connexion Internet ou l’adresse du serveur.", host, port, e))?;
        let _ = tcp.set_read_timeout(Some(Duration::from_secs(20)));
        let _ = tcp.set_write_timeout(Some(Duration::from_secs(20)));

        let stream: Box<dyn ReadWrite> = if secure {
            let connector = TlsConnector::builder()
                .danger_accept_invalid_certs(host == "127.0.0.1")
                .build()
                .map_err(|e| e.to_string())?;
            let tls = connector
                .connect(host, tcp)
                .map_err(|e| format!("Connexion sécurisée impossible avec {} : {}", host, e))?;
            Box::new(tls)
        } else {
            Box::new(tcp)
        };

        let mut sess = Self {
            reader: BufReader::new(stream),
            tag_seq: 0,
        };
        let mut greet = String::new();
        sess.reader.read_line(&mut greet).map_err(|e| e.to_string())?;
        if auth_type == "oauth2" {
            let xoauth = format!("user={}\x01auth=Bearer {}\x01\x01", user, pass.trim());
            let b64 = B64.encode(xoauth.as_bytes());
            sess.cmd(&format!("AUTHENTICATE XOAUTH2 {}", b64))
                .map_err(|e| format!("Token Web OAuth2 refusé ou expiré par {} ({}). Générez un nouveau token puis réessayez.", host, e))?;
        } else {
            let escaped_user = user.replace('\\', "\\\\").replace('"', "\\\"");
            let escaped_pass = pass.replace('\\', "\\\\").replace('"', "\\\"");
            sess.cmd(&format!("LOGIN \"{}\" \"{}\"", escaped_user, escaped_pass))
                .map_err(|e| friendly_imap_error(&e, host))?;
        }
        Ok(sess)
    }

    fn cmd(&mut self, command: &str) -> Result<Vec<String>, String> {
        self.tag_seq += 1;
        let tag = format!("A{:04}", self.tag_seq);
        let wire = format!("{} {}\r\n", tag, command);
        self.reader.get_mut().write_all(wire.as_bytes()).map_err(|e| e.to_string())?;
        self.reader.get_mut().flush().map_err(|e| e.to_string())?;

        let mut lines = Vec::new();
        loop {
            let mut line = String::new();
            let n = self.reader.read_line(&mut line).map_err(|e| e.to_string())?;
            if n == 0 {
                return Err("Connexion interrompue par le serveur.".into());
            }
            if line.starts_with(&tag) {
                if line.contains(" OK") {
                    return Ok(lines);
                } else {
                    return Err(line.trim().to_string());
                }
            }
            lines.push(line);
        }
    }

    fn fetch_raw_rfc822_by_uid(&mut self, uid: u32) -> Result<Vec<u8>, String> {
        self.tag_seq += 1;
        let tag = format!("A{:04}", self.tag_seq);
        let wire = format!("{} UID FETCH {} (BODY.PEEK[])\r\n", tag, uid);
        self.reader.get_mut().write_all(wire.as_bytes()).map_err(|e| e.to_string())?;
        self.reader.get_mut().flush().map_err(|e| e.to_string())?;

        let mut raw_body = Vec::new();
        loop {
            let mut line = String::new();
            let n = self.reader.read_line(&mut line).map_err(|e| e.to_string())?;
            if n == 0 { break; }
            if line.starts_with(&tag) {
                if line.contains(" OK") { break; }
                return Err(format!("Impossible de télécharger le message : {}", line.trim()));
            }
            if let Some(open) = line.rfind('{') {
                if let Some(close) = line[open..].find('}') {
                    if let Ok(lit_len) = line[open + 1..open + close].trim().parse::<usize>() {
                        let mut buf = vec![0u8; lit_len];
                        self.reader.read_exact(&mut buf).map_err(|e| e.to_string())?;
                        raw_body = buf;
                    }
                }
            }
        }
        Ok(raw_body)
    }

    fn logout(mut self) {
        let _ = self.cmd("LOGOUT");
    }
}

fn build_smtp_transport(host: &str, port: u16, secure: bool, user: &str, pass: &str, auth_type: &str) -> Result<SmtpTransport, String> {
    let creds = Credentials::new(user.to_string(), pass.trim().to_string());
    let mut builder = if secure {
        SmtpTransport::relay(host).map_err(|e| e.to_string())?
    } else {
        SmtpTransport::starttls_relay(host).map_err(|e| e.to_string())?
    };
    builder = builder.port(port).credentials(creds);
    if auth_type == "oauth2" {
        builder = builder.authentication(vec![Mechanism::Xoauth2]);
    }
    Ok(builder.build())
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InboxStatusDto {
    pub messages: u32,
    pub unseen: u32,
    pub uidnext: u32,
}

pub fn check_inbox_status(account_id: &str, folder: &str) -> Result<InboxStatusDto, String> {
    let (acc, pass) = find_account_with_pass(account_id)?;
    let mut sess = ImapSession::connect(&acc.imap_host, acc.imap_port, acc.imap_secure, &acc.email, &pass, &acc.auth_type)?;
    let lines = sess.cmd(&format!("STATUS \"{}\" (MESSAGES UNSEEN UIDNEXT)", folder.replace('"', "\\\"")))?;
    sess.logout();

    let mut messages = 0u32;
    let mut unseen = 0u32;
    let mut uidnext = 0u32;
    for l in lines {
        let tokens: Vec<&str> = l.split(|c: char| c.is_whitespace() || c == '(' || c == ')').filter(|s| !s.is_empty()).collect();
        for w in tokens.windows(2) {
            match w[0].to_ascii_uppercase().as_str() {
                "MESSAGES" => if let Ok(v) = w[1].parse::<u32>() { messages = v; },
                "UNSEEN" => if let Ok(v) = w[1].parse::<u32>() { unseen = v; },
                "UIDNEXT" => if let Ok(v) = w[1].parse::<u32>() { uidnext = v; },
                _ => {}
            }
        }
    }
    Ok(InboxStatusDto { messages, unseen, uidnext })
}

pub fn test_connection(acc: MailAccountInput) -> Result<bool, String> {
    // If editing an existing account with empty password field, reuse saved password
    let pass = if acc.password.is_empty() && !acc.id.is_empty() {
        find_account_with_pass(&acc.id).map(|(_, p)| p).unwrap_or_default()
    } else {
        acc.password.clone()
    };
    let sess = ImapSession::connect(&acc.imap_host, acc.imap_port, acc.imap_secure, &acc.email, &pass, &acc.auth_type)?;
    sess.logout();
    let mailer = build_smtp_transport(&acc.smtp_host, acc.smtp_port, acc.smtp_secure, &acc.email, &pass, &acc.auth_type)?;
    mailer.test_connection().map_err(|e| format!("Réception OK, mais serveur d’envoi refusé : {}", e))?;
    Ok(true)
}

fn decode_imap_utf7(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    let bytes = input.as_bytes();
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'&' {
            if i + 1 < bytes.len() && bytes[i + 1] == b'-' {
                out.push('&');
                i += 2;
                continue;
            }
            if let Some(rel_end) = bytes[i + 1..].iter().position(|&b| b == b'-') {
                let b64_mod = &input[i + 1..i + 1 + rel_end];
                let mut std_b64 = b64_mod.replace(',', "/");
                while std_b64.len() % 4 != 0 {
                    std_b64.push('=');
                }
                if let Ok(raw) = base64::engine::general_purpose::STANDARD.decode(&std_b64) {
                    let u16s: Vec<u16> = raw.chunks_exact(2).map(|c| u16::from_be_bytes([c[0], c[1]])).collect();
                    if let Ok(decoded) = String::from_utf16(&u16s) {
                        out.push_str(&decoded);
                        i += rel_end + 2;
                        continue;
                    }
                }
            }
        }
        if let Some(ch) = input[i..].chars().next() {
            out.push(ch);
            i += ch.len_utf8();
        } else {
            break;
        }
    }
    out
}

pub fn list_folders(account_id: &str) -> Result<Vec<MailFolder>, String> {
    let (acc, pass) = find_account_with_pass(account_id)?;
    let mut sess = ImapSession::connect(&acc.imap_host, acc.imap_port, acc.imap_secure, &acc.email, &pass, &acc.auth_type)?;
    let lines = sess.cmd("LIST \"\" \"*\"")?;
    sess.logout();

    let mut folders = Vec::new();
    for l in lines {
        if !l.starts_with("* LIST") { continue; }
        let path_raw = l.trim().rsplit(' ').next().unwrap_or("INBOX").trim_matches('"').to_string();
        let decoded_name = decode_imap_utf7(&path_raw);
        let lower = decoded_name.to_ascii_lowercase();
        let (special, label) = if lower == "inbox" {
            ("\\Inbox", "Boîte de réception".to_string())
        } else if l.contains("\\Sent") || lower == "sent" || lower.ends_with("/sent") || lower.contains("envoy") {
            ("\\Sent", "Messages envoyés".to_string())
        } else if l.contains("\\Drafts") || lower == "drafts" || lower.ends_with("/drafts") || lower.contains("brouillon") {
            ("\\Drafts", "Brouillons".to_string())
        } else if l.contains("\\Trash") || lower == "trash" || lower.ends_with("/trash") || lower.contains("corbeille") {
            ("\\Trash", "Corbeille".to_string())
        } else if l.contains("\\Junk") || lower == "spam" || lower == "junk" || lower.contains("indesir") || lower.contains("indésir") {
            ("\\Junk", "Indésirables".to_string())
        } else if l.contains("\\Archive") || lower == "archive" || lower == "archives" {
            ("\\Archive", "Archives".to_string())
        } else {
            ("", decoded_name)
        };
        folders.push(MailFolder { path: path_raw, name: label, special_use: special.into() });
    }
    if folders.is_empty() {
        folders.push(MailFolder { path: "INBOX".into(), name: "Boîte de réception".into(), special_use: "\\Inbox".into() });
    }
    folders.sort_by(|a, b| {
        let rank = |s: &str| match s {
            "\\Inbox" => 0,
            "\\Drafts" => 1,
            "\\Sent" => 2,
            "\\Junk" => 3,
            "\\Archive" => 4,
            "\\Trash" => 5,
            _ => 6,
        };
        rank(&a.special_use)
            .cmp(&rank(&b.special_use))
            .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase()))
    });
    Ok(folders)
}

pub fn fetch_folder_messages(account_id: &str, folder: &str, limit: usize) -> Result<Vec<MailMessageDto>, String> {
    let cache_name = format!("mail-cache/{}_{}.json", account_id, folder.replace(|c: char| !c.is_ascii_alphanumeric(), "_"));
    let cache_path = store::get_appdata_root().join(&cache_name);
    let (acc, pass) = find_account_with_pass(account_id)?;

    let res: Result<Vec<MailMessageDto>, String> = (|| {
        let mut sess = ImapSession::connect(&acc.imap_host, acc.imap_port, acc.imap_secure, &acc.email, &pass, &acc.auth_type)?;
        let sel_lines = sess.cmd(&format!("SELECT \"{}\"", folder.replace('"', "\\\"")))?;
        let mut exists: usize = 0;
        for l in sel_lines {
            if l.contains(" EXISTS") {
                if let Some(num) = l.split_whitespace().nth(1).and_then(|s| s.parse::<usize>().ok()) {
                    exists = num;
                }
            }
        }
        if exists == 0 {
            sess.logout();
            return Ok(vec![]);
        }
        let start = exists.saturating_sub(limit.max(1) - 1).max(1);
        let uid_lines = sess.cmd(&format!("FETCH {}:{} (UID FLAGS)", start, exists))?;
        let mut items: Vec<(u32, bool, bool)> = Vec::new();
        for l in uid_lines {
            if let Some(uid_pos) = l.find("UID ") {
                let rest = &l[uid_pos + 4..];
                let uid_str: String = rest.chars().take_while(|c| c.is_ascii_digit()).collect();
                if let Ok(uid) = uid_str.parse::<u32>() {
                    items.push((uid, l.contains("\\Seen"), l.contains("\\Flagged")));
                }
            }
        }
        items.reverse();
        let mut out = Vec::new();
        for (uid, seen, flagged) in items.into_iter().take(limit.min(50)) {
            if let Ok(raw) = sess.fetch_raw_rfc822_by_uid(uid) {
                let mut dto = parse_raw_email_bytes(&raw, folder, uid, false);
                dto.seen = seen;
                dto.flagged = flagged;
                out.push(dto);
            }
        }
        sess.logout();
        Ok(out)
    })();

    match res {
        Ok(list) => {
            if let Ok(txt) = serde_json::to_string_pretty(&list) {
                let _ = fs::write(&cache_path, txt);
            }
            Ok(list)
        }
        Err(err) => {
            // Do NOT hide password errors behind cache!
            if err.contains("Mot de passe") || err.contains("refusé") {
                return Err(err);
            }
            if let Ok(txt) = fs::read_to_string(&cache_path) {
                if let Ok(cached) = serde_json::from_str::<Vec<MailMessageDto>>(&txt) {
                    return Ok(cached);
                }
            }
            Err(err)
        }
    }
}

pub fn fetch_message_body(account_id: &str, folder: &str, uid: u32) -> Result<MailMessageDto, String> {
    let (acc, pass) = find_account_with_pass(account_id)?;
    let mut sess = ImapSession::connect(&acc.imap_host, acc.imap_port, acc.imap_secure, &acc.email, &pass, &acc.auth_type)?;
    sess.cmd(&format!("SELECT \"{}\"", folder.replace('"', "\\\"")))?;
    let raw = sess.fetch_raw_rfc822_by_uid(uid)?;
    let _ = sess.cmd(&format!("UID STORE {} +FLAGS (\\Seen)", uid));
    sess.logout();
    Ok(parse_raw_email_bytes(&raw, folder, uid, true))
}

pub fn parse_raw_email_bytes(raw: &[u8], folder: &str, uid: u32, include_body: bool) -> MailMessageDto {
    let parsed = MessageParser::default().parse(raw);
    if let Some(msg) = parsed {
        let from = msg.from().and_then(|a| a.first()).map(|addr| {
            match (addr.name(), addr.address()) {
                (Some(n), Some(e)) => format!("{} <{}>", n, e),
                (None, Some(e)) => e.to_string(),
                _ => "(Inconnu)".into(),
            }
        }).unwrap_or_else(|| "(Inconnu)".into());

        let to = msg.to().map(|a| {
            a.iter().filter_map(|x| x.address()).collect::<Vec<_>>().join(", ")
        }).unwrap_or_default();

        let cc = msg.cc().map(|a| {
            a.iter().filter_map(|x| x.address()).collect::<Vec<_>>().join(", ")
        }).unwrap_or_default();

        let subject = msg.subject().unwrap_or("(Sans objet)").to_string();
        let date = msg.date().map(|d| d.to_rfc3339()).unwrap_or_else(|| chrono::Utc::now().to_rfc3339());
        let text = msg.body_text(0).map(|s| s.to_string()).unwrap_or_default();
        let html = if include_body { msg.body_html(0).map(|s| s.to_string()).unwrap_or_default() } else { String::new() };
        let snippet: String = text.chars().take(120).collect();

        let attachments = if include_body {
            msg.attachments().enumerate().map(|(idx, att)| {
                let data = att.contents();
                MailAttachmentDto {
                    idx,
                    filename: att.attachment_name().unwrap_or("piece-jointe").to_string(),
                    content_type: att.content_type().map(|ct| format!("{}/{}", ct.c_type, ct.c_subtype.as_deref().unwrap_or("octet-stream"))).unwrap_or_else(|| "application/octet-stream".into()),
                    size: data.len(),
                    content_base64: B64.encode(data),
                }
            }).collect()
        } else {
            vec![]
        };

        MailMessageDto {
            uid, folder: folder.into(), seen: true, flagged: false,
            from, to, cc, subject, date, snippet,
            html, text: if include_body { text } else { String::new() }, attachments,
        }
    } else {
        MailMessageDto {
            uid, folder: folder.into(), seen: true, flagged: false,
            from: "(Inconnu)".into(), to: String::new(), cc: String::new(),
            subject: "(Message illisible)".into(), date: chrono::Utc::now().to_rfc3339(),
            snippet: String::new(), html: String::new(), text: String::from_utf8_lossy(raw).to_string(),
            attachments: vec![],
        }
    }
}

pub fn parse_eml_file(file_path: &str) -> Result<MailMessageDto, String> {
    let bytes = fs::read(file_path).map_err(|e| e.to_string())?;
    Ok(parse_raw_email_bytes(&bytes, "EML", chrono::Utc::now().timestamp() as u32, true))
}

pub fn send_mail(account_id: &str, payload: SendMailPayload) -> Result<String, String> {
    let (acc, pass) = find_account_with_pass(account_id)?;
    let default_from = if acc.name.is_empty() || acc.name.eq_ignore_ascii_case(&acc.email) {
        acc.email.clone()
    } else {
        format!("{} <{}>", acc.name, acc.email)
    };
    let from_str = if !payload.from_override.trim().is_empty() {
        payload.from_override.trim().to_string()
    } else {
        default_from.clone()
    };
    let from_mb: lettre::message::Mailbox = from_str.parse().map_err(|e| format!("Adresse expéditeur invalide : {}", e))?;

    let mut builder = Message::builder().from(from_mb.clone()).subject(payload.subject);
    if !payload.from_override.trim().is_empty() {
        if let Ok(sender_mb) = default_from.parse::<lettre::message::Mailbox>() {
            builder = builder.sender(sender_mb);
        }
    }

    let mut to_count = 0usize;
    for raw_addr in payload.to.split(|c| c == ',' || c == ';') {
        let addr = raw_addr.trim();
        if addr.is_empty() { continue; }
        let mb: lettre::message::Mailbox = addr.parse().map_err(|e| format!("Adresse destinataire invalide ({}) : {}", addr, e))?;
        builder = builder.to(mb);
        to_count += 1;
    }
    if to_count == 0 {
        return Err("Veuillez indiquer au moins un destinataire valide.".into());
    }
    for raw_addr in payload.cc.split(|c| c == ',' || c == ';') {
        let addr = raw_addr.trim();
        if !addr.is_empty() {
            if let Ok(mb) = addr.parse() { builder = builder.cc(mb); }
        }
    }
    for raw_addr in payload.bcc.split(|c| c == ',' || c == ';') {
        let addr = raw_addr.trim();
        if !addr.is_empty() {
            if let Ok(mb) = addr.parse() { builder = builder.bcc(mb); }
        }
    }
    let reply_addr = if !payload.reply_to.trim().is_empty() { payload.reply_to.trim() } else { acc.reply_to.trim() };
    if !reply_addr.is_empty() {
        if let Ok(mb) = reply_addr.parse() { builder = builder.reply_to(mb); }
    }
    if payload.priority == "high" {
        builder = builder.raw_header(lettre::message::header::HeaderValue::new(
            lettre::message::header::HeaderName::new_from_ascii_str("Importance"),
            "High".to_string(),
        ));
    } else if payload.priority == "low" {
        builder = builder.raw_header(lettre::message::header::HeaderValue::new(
            lettre::message::header::HeaderName::new_from_ascii_str("Importance"),
            "Low".to_string(),
        ));
    }
    if payload.request_read_receipt {
        builder = builder.raw_header(lettre::message::header::HeaderValue::new(
            lettre::message::header::HeaderName::new_from_ascii_str("Disposition-Notification-To"),
            from_mb.to_string(),
        ));
    }

    let has_html = !payload.html.trim().is_empty();
    let email = if payload.attachment_paths.is_empty() {
        if has_html {
            let alt = MultiPart::alternative()
                .singlepart(SinglePart::plain(payload.text))
                .singlepart(SinglePart::builder().header(ContentType::TEXT_HTML).body(payload.html));
            builder.multipart(alt).map_err(|e| e.to_string())?
        } else {
            builder.body(payload.text).map_err(|e| e.to_string())?
        }
    } else {
        let mut mp = if has_html {
            let alt = MultiPart::alternative()
                .singlepart(SinglePart::plain(payload.text))
                .singlepart(SinglePart::builder().header(ContentType::TEXT_HTML).body(payload.html));
            MultiPart::mixed().multipart(alt)
        } else {
            MultiPart::mixed().singlepart(SinglePart::plain(payload.text))
        };
        for p_str in &payload.attachment_paths {
            if let Ok(bytes) = fs::read(p_str) {
                let fname = Path::new(p_str).file_name().and_then(|s| s.to_str()).unwrap_or("fichier").to_string();
                let ct = "application/octet-stream".parse().unwrap();
                mp = mp.singlepart(Attachment::new(fname).body(bytes, ct));
            }
        }
        builder.multipart(mp).map_err(|e| e.to_string())?
    };

    let mailer = build_smtp_transport(&acc.smtp_host, acc.smtp_port, acc.smtp_secure, &acc.email, &pass, &acc.auth_type)?;
    mailer.send(&email).map_err(|e| format!("Erreur lors de l’envoi du message : {}", e))?;
    Ok("sent".into())
}

pub fn delete_message(account_id: &str, folder: &str, uid: u32) -> Result<bool, String> {
    let (acc, pass) = find_account_with_pass(account_id)?;
    let mut sess = ImapSession::connect(&acc.imap_host, acc.imap_port, acc.imap_secure, &acc.email, &pass, &acc.auth_type)?;
    sess.cmd(&format!("SELECT \"{}\"", folder.replace('"', "\\\"")))?;
    sess.cmd(&format!("UID STORE {} +FLAGS (\\Deleted)", uid))?;
    let _ = sess.cmd("EXPUNGE");
    sess.logout();
    Ok(true)
}

pub fn toggle_flag(account_id: &str, folder: &str, uid: u32, flagged: bool) -> Result<bool, String> {
    let (acc, pass) = find_account_with_pass(account_id)?;
    let mut sess = ImapSession::connect(&acc.imap_host, acc.imap_port, acc.imap_secure, &acc.email, &pass, &acc.auth_type)?;
    sess.cmd(&format!("SELECT \"{}\"", folder.replace('"', "\\\"")))?;
    let op = if flagged { "+FLAGS" } else { "-FLAGS" };
    sess.cmd(&format!("UID STORE {} {} (\\Flagged)", uid, op))?;
    sess.logout();
    Ok(true)
}

pub fn set_seen(account_id: &str, folder: &str, uid: u32, seen: bool) -> Result<bool, String> {
    let (acc, pass) = find_account_with_pass(account_id)?;
    let mut sess = ImapSession::connect(&acc.imap_host, acc.imap_port, acc.imap_secure, &acc.email, &pass, &acc.auth_type)?;
    sess.cmd(&format!("SELECT \"{}\"", folder.replace('"', "\\\"")))?;
    let op = if seen { "+FLAGS" } else { "-FLAGS" };
    sess.cmd(&format!("UID STORE {} {} (\\Seen)", uid, op))?;
    sess.logout();
    Ok(true)
}

pub fn move_message(account_id: &str, from_folder: &str, to_folder: &str, uid: u32) -> Result<bool, String> {
    if from_folder == to_folder {
        return Ok(true);
    }
    let (acc, pass) = find_account_with_pass(account_id)?;
    let mut sess = ImapSession::connect(&acc.imap_host, acc.imap_port, acc.imap_secure, &acc.email, &pass, &acc.auth_type)?;
    sess.cmd(&format!("SELECT \"{}\"", from_folder.replace('"', "\\\"")))?;
    sess.cmd(&format!("UID COPY {} \"{}\"", uid, to_folder.replace('"', "\\\"")))?;
    sess.cmd(&format!("UID STORE {} +FLAGS (\\Deleted)", uid))?;
    let _ = sess.cmd("EXPUNGE");
    sess.logout();
    Ok(true)
}

pub fn create_folder(account_id: &str, folder_name: &str) -> Result<bool, String> {
    let clean = folder_name.trim();
    if clean.is_empty() {
        return Err("Nom de dossier vide.".into());
    }
    let (acc, pass) = find_account_with_pass(account_id)?;
    let mut sess = ImapSession::connect(&acc.imap_host, acc.imap_port, acc.imap_secure, &acc.email, &pass, &acc.auth_type)?;
    sess.cmd(&format!("CREATE \"{}\"", clean.replace('"', "\\\"")))?;
    sess.logout();
    Ok(true)
}

/// Opens the system default browser for OAuth2 authorization, catches the redirect on localhost,
/// and exchanges the authorization code for an OAuth2 access token.
pub fn oauth_browser_login(provider: &str, client_id: &str, client_secret: &str) -> Result<String, String> {
    let cid = client_id.trim();
    if cid.is_empty() {
        return Err("CLIENT_ID_REQUIRED".into());
    }
    let listener = std::net::TcpListener::bind(("127.0.0.1", 0))
        .map_err(|e| format!("Impossible d’ouvrir le port de retour local : {}", e))?;
    let port = listener.local_addr().map_err(|e| e.to_string())?.port();
    let redirect_uri = format!("http://127.0.0.1:{}/callback", port);

    let auth_url = if provider == "hotmail" || provider == "outlook" {
        format!(
            "https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id={}&redirect_uri={}&response_type=code&scope=https%3A%2F%2Foutlook.office.com%2FIMAP.AccessAsUser.All%20https%3A%2F%2Foutlook.office.com%2FSMTP.Send%20offline_access",
            cid, redirect_uri
        )
    } else {
        format!(
            "https://accounts.google.com/o/oauth2/v2/auth?client_id={}&redirect_uri={}&response_type=code&scope=https%3A%2F%2Fmail.google.com%2F&access_type=offline&prompt=consent",
            cid, redirect_uri
        )
    };

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        let _ = std::process::Command::new("cmd")
            .args(["/C", "start", "", &auth_url])
            .creation_flags(0x08000000)
            .spawn();
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = std::process::Command::new("xdg-open").arg(&auth_url).spawn();
    }

    let (mut stream, _) = listener.accept().map_err(|e| format!("Délai d’attente dépassé : {}", e))?;
    let _ = stream.set_read_timeout(Some(Duration::from_secs(10)));
    let mut buf = [0u8; 4096];
    let n = stream.read(&mut buf).unwrap_or(0);
    let req = String::from_utf8_lossy(&buf[..n]);
    let first_line = req.lines().next().unwrap_or("");
    let target = first_line.split_whitespace().nth(1).unwrap_or("");

    let code = target
        .split_once("code=")
        .map(|(_, rest)| rest.split('&').next().unwrap_or("").to_string())
        .unwrap_or_default();

    let html_resp = if code.is_empty() {
        "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nConnection: close\r\n\r\n<html><body style='font-family:Segoe UI,sans-serif;text-align:center;padding:60px;background:#0f172a;color:#f8fafc;'><h2>❌ Autorisation annulée</h2><p>Vous pouvez fermer cet onglet.</p></body></html>"
    } else {
        "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nConnection: close\r\n\r\n<html><body style='font-family:Segoe UI,sans-serif;text-align:center;padding:60px;background:#0f172a;color:#f8fafc;'><h2 style='color:#34d399;'>✅ Autorisation réussie !</h2><p>Votre messagerie est connectée. Vous pouvez fermer cet onglet et revenir dans <strong>Toolityy Suite</strong>.</p></body></html>"
    };
    let _ = stream.write_all(html_resp.as_bytes());
    let _ = stream.flush();

    if code.is_empty() {
        return Err("Autorisation refusée ou annulée dans le navigateur.".into());
    }

    let (token_host, token_path) = if provider == "hotmail" || provider == "outlook" {
        ("login.microsoftonline.com", "/common/oauth2/v2.0/token")
    } else {
        ("oauth2.googleapis.com", "/token")
    };

    let mut body = format!(
        "code={}&client_id={}&redirect_uri={}&grant_type=authorization_code",
        code, cid, redirect_uri
    );
    let csec = client_secret.trim();
    if !csec.is_empty() {
        body.push_str(&format!("&client_secret={}", csec));
    }

    let tcp = TcpStream::connect((token_host, 443))
        .map_err(|e| format!("Connexion au serveur OAuth impossible : {}", e))?;
    let _ = tcp.set_read_timeout(Some(Duration::from_secs(15)));
    let connector = TlsConnector::new().map_err(|e| e.to_string())?;
    let mut tls = connector.connect(token_host, tcp).map_err(|e| e.to_string())?;
    let http_req = format!(
        "POST {} HTTP/1.1\r\nHost: {}\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
        token_path, token_host, body.len(), body
    );
    tls.write_all(http_req.as_bytes()).map_err(|e| e.to_string())?;
    let mut resp_raw = Vec::new();
    let _ = tls.read_to_end(&mut resp_raw);
    let resp_str = String::from_utf8_lossy(&resp_raw);
    let json_start = resp_str.find('{').ok_or_else(|| "Réponse OAuth invalide.".to_string())?;
    let json_end = resp_str.rfind('}').ok_or_else(|| "Réponse OAuth incomplète.".to_string())?;
    let json: serde_json::Value = serde_json::from_str(&resp_str[json_start..=json_end])
        .map_err(|e| format!("Réponse OAuth illisible : {}", e))?;
    let token = json.get("access_token").and_then(|v| v.as_str()).unwrap_or("").to_string();
    if token.is_empty() {
        let err_desc = json.get("error_description").and_then(|v| v.as_str()).unwrap_or("token vide");
        return Err(format!("Le serveur OAuth a refusé l’échange ({}).", err_desc));
    }
    Ok(token)
}
