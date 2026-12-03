use aes_gcm::aead::{Aead, KeyInit};
use aes_gcm::{Aes256Gcm, Nonce};
use base64::{engine::general_purpose::STANDARD as B64, Engine};
use rand::RngCore;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::fs;
use std::path::PathBuf;

pub fn get_appdata_root() -> PathBuf {
    let base = dirs::config_dir().unwrap_or_else(|| PathBuf::from("."));
    let root = base.join("Toolityy Suite");
    // Preserve existing user data if upgrading from earlier Toolityy 365 install
    let legacy = base.join("Toolityy 365");
    if !root.exists() && legacy.exists() {
        let _ = fs::rename(&legacy, &root);
    }
    let _ = fs::create_dir_all(root.join("mail-cache"));
    let _ = fs::create_dir_all(root.join("documents"));
    let _ = fs::create_dir_all(root.join("fonts"));
    root
}

fn sanitize_key(key: &str) -> String {
    key.chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '-' || c == '_' { c } else { '_' })
        .collect()
}

pub fn read_json_value(key: &str, fallback: serde_json::Value) -> serde_json::Value {
    let p = get_appdata_root().join(format!("{}.json", sanitize_key(key)));
    fs::read_to_string(p)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or(fallback)
}

pub fn write_json_value(key: &str, value: &serde_json::Value) -> Result<(), String> {
    let p = get_appdata_root().join(format!("{}.json", sanitize_key(key)));
    let txt = serde_json::to_string_pretty(value).map_err(|e| e.to_string())?;
    fs::write(p, txt).map_err(|e| e.to_string())
}

#[cfg(target_os = "windows")]
mod dpapi {
    use std::ptr;

    #[repr(C)]
    struct DataBlob {
        cb_data: u32,
        pb_data: *mut u8,
    }

    #[link(name = "crypt32")]
    extern "system" {
        fn CryptProtectData(
            p_data_in: *const DataBlob,
            sz_data_descr: *const u16,
            p_optional_entropy: *const DataBlob,
            pv_reserved: *mut std::ffi::c_void,
            p_prompt_struct: *mut std::ffi::c_void,
            dw_flags: u32,
            p_data_out: *mut DataBlob,
        ) -> i32;

        fn CryptUnprotectData(
            p_data_in: *const DataBlob,
            ppsz_data_descr: *mut *mut u16,
            p_optional_entropy: *const DataBlob,
            pv_reserved: *mut std::ffi::c_void,
            p_prompt_struct: *mut std::ffi::c_void,
            dw_flags: u32,
            p_data_out: *mut DataBlob,
        ) -> i32;
    }

    #[link(name = "kernel32")]
    extern "system" {
        fn LocalFree(h_mem: *mut std::ffi::c_void) -> *mut std::ffi::c_void;
    }

    pub fn protect(plain: &[u8]) -> Option<Vec<u8>> {
        let mut in_blob = DataBlob {
            cb_data: plain.len() as u32,
            pb_data: plain.as_ptr() as *mut u8,
        };
        let mut out_blob = DataBlob { cb_data: 0, pb_data: ptr::null_mut() };
        let ok = unsafe {
            CryptProtectData(&mut in_blob, ptr::null(), ptr::null(), ptr::null_mut(), ptr::null_mut(), 0x01, &mut out_blob)
        };
        if ok != 0 && !out_blob.pb_data.is_null() {
            let slice = unsafe { std::slice::from_raw_parts(out_blob.pb_data, out_blob.cb_data as usize) }.to_vec();
            unsafe { LocalFree(out_blob.pb_data as *mut _) };
            Some(slice)
        } else {
            None
        }
    }

    pub fn unprotect(cipher: &[u8]) -> Option<Vec<u8>> {
        let mut in_blob = DataBlob {
            cb_data: cipher.len() as u32,
            pb_data: cipher.as_ptr() as *mut u8,
        };
        let mut out_blob = DataBlob { cb_data: 0, pb_data: ptr::null_mut() };
        let ok = unsafe {
            CryptUnprotectData(&mut in_blob, ptr::null_mut(), ptr::null(), ptr::null_mut(), ptr::null_mut(), 0x01, &mut out_blob)
        };
        if ok != 0 && !out_blob.pb_data.is_null() {
            let slice = unsafe { std::slice::from_raw_parts(out_blob.pb_data, out_blob.cb_data as usize) }.to_vec();
            unsafe { LocalFree(out_blob.pb_data as *mut _) };
            Some(slice)
        } else {
            None
        }
    }
}

// Machine-bound local AES-256-GCM key stored in %APPDATA%\Toolityy Suite\.local.key
// Protected via Windows DPAPI on Windows, combined with OS user profile identity
fn get_local_master_key() -> [u8; 32] {
    let key_path = get_appdata_root().join(".local.key");
    let raw = if let Ok(bytes) = fs::read(&key_path) {
        #[cfg(target_os = "windows")]
        let resolved = if bytes.len() == 32 {
            // Migrate legacy raw 32-byte key to DPAPI-protected blob
            let protected = dpapi::protect(&bytes)
                .expect("DPAPI CryptProtectData failed while migrating local key");
            fs::write(&key_path, &protected).expect("Failed to write DPAPI-protected key");
            bytes
        } else {
            dpapi::unprotect(&bytes)
                .filter(|b| b.len() == 32)
                .expect("DPAPI CryptUnprotectData failed: refusing to overwrite existing encrypted vault key")
        };
        #[cfg(not(target_os = "windows"))]
        let resolved = if bytes.len() == 32 {
            bytes
        } else {
            panic!("Corrupted .local.key: refusing to overwrite existing encrypted vault key");
        };
        resolved
    } else {
        let mut k = vec![0u8; 32];
        rand::thread_rng().fill_bytes(&mut k);
        #[cfg(target_os = "windows")]
        let to_write = dpapi::protect(&k).expect("DPAPI CryptProtectData failed while creating local key");
        #[cfg(not(target_os = "windows"))]
        let to_write = k.clone();
        fs::write(&key_path, &to_write).expect("Failed to persist protected local key");
        k
    };
    let mut hasher = Sha256::new();
    hasher.update(&raw);
    hasher.update(std::env::var("USERNAME").or_else(|_| std::env::var("USER")).unwrap_or_default().as_bytes());
    let digest = hasher.finalize();
    let mut out = [0u8; 32];
    out.copy_from_slice(&digest[..32]);
    out
}

pub fn encrypt_secret(plain: &str) -> String {
    if plain.is_empty() {
        return String::new();
    }
    let key = get_local_master_key();
    let cipher = Aes256Gcm::new_from_slice(&key).expect("AES key 32B");
    let mut iv = [0u8; 12];
    rand::thread_rng().fill_bytes(&mut iv);
    if let Ok(ct) = cipher.encrypt(Nonce::from_slice(&iv), plain.as_bytes()) {
        let mut combined = Vec::with_capacity(12 + ct.len());
        combined.extend_from_slice(&iv);
        combined.extend_from_slice(&ct);
        return format!("aes256:{}", B64.encode(combined));
    }
    String::new()
}

pub fn decrypt_secret(encoded: &str) -> String {
    if encoded.is_empty() {
        return String::new();
    }
    if let Some(rest) = encoded.strip_prefix("aes256:") {
        if let Ok(raw) = B64.decode(rest) {
            if raw.len() > 12 {
                let key = get_local_master_key();
                let cipher = Aes256Gcm::new_from_slice(&key).expect("AES key 32B");
                if let Ok(pt) = cipher.decrypt(Nonce::from_slice(&raw[..12]), &raw[12..]) {
                    return String::from_utf8(pt).unwrap_or_default();
                }
            }
        }
    }
    String::new()
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecentFile {
    pub path: String,
    pub name: String,
    pub size: u64,
    #[serde(rename = "openedAt")]
    pub opened_at: String,
}

pub fn get_recents() -> Vec<RecentFile> {
    let v = read_json_value("recents", serde_json::json!([]));
    serde_json::from_value(v).unwrap_or_default()
}

pub fn add_recent_file(path: &str, name: &str, size: u64) -> Vec<RecentFile> {
    let mut list: Vec<RecentFile> = get_recents()
        .into_iter()
        .filter(|r| r.path != path)
        .collect();
    list.insert(
        0,
        RecentFile {
            path: path.to_string(),
            name: name.to_string(),
            size,
            opened_at: chrono::Utc::now().to_rfc3339(),
        },
    );
    list.truncate(25);
    if let Ok(val) = serde_json::to_value(&list) {
        let _ = write_json_value("recents", &val);
    }
    list
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VaultEntryStored {
    pub id: String,
    pub title: String,
    pub category: String,
    pub username: String,
    pub url: String,
    pub password_enc: String,
    pub notes_enc: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VaultEntryDto {
    #[serde(default)]
    pub id: String,
    pub title: String,
    pub category: String,
    pub username: String,
    pub url: String,
    pub password: String,
    pub notes: String,
    #[serde(default)]
    pub updated_at: String,
}

pub fn list_vault_entries() -> Vec<VaultEntryDto> {
    let v = read_json_value("vault", serde_json::json!([]));
    let stored: Vec<VaultEntryStored> = serde_json::from_value(v).unwrap_or_default();
    stored
        .into_iter()
        .map(|s| VaultEntryDto {
            id: s.id,
            title: s.title,
            category: s.category,
            username: s.username,
            url: s.url,
            password: decrypt_secret(&s.password_enc),
            notes: decrypt_secret(&s.notes_enc),
            updated_at: s.updated_at,
        })
        .collect()
}

pub fn save_vault_entry(mut entry: VaultEntryDto) -> Result<Vec<VaultEntryDto>, String> {
    let v = read_json_value("vault", serde_json::json!([]));
    let mut stored: Vec<VaultEntryStored> = serde_json::from_value(v).unwrap_or_default();
    if entry.id.is_empty() {
        entry.id = format!("vlt_{}", chrono::Utc::now().timestamp_millis());
    }
    let clean = VaultEntryStored {
        id: entry.id.clone(),
        title: entry.title,
        category: entry.category,
        username: entry.username,
        url: entry.url,
        password_enc: encrypt_secret(&entry.password),
        notes_enc: encrypt_secret(&entry.notes),
        updated_at: chrono::Utc::now().to_rfc3339(),
    };
    if let Some(pos) = stored.iter().position(|x| x.id == clean.id) {
        stored[pos] = clean;
    } else {
        stored.insert(0, clean);
    }
    let val = serde_json::to_value(&stored).map_err(|e| e.to_string())?;
    write_json_value("vault", &val)?;
    Ok(list_vault_entries())
}

pub fn vault_authenticate_os(reason: &str) -> Result<bool, String> {
    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x08000000;
        let safe_reason = reason.replace('\'', " ").replace('"', " ");
        let script = format!(
            "$ErrorActionPreference='Stop'; \
             Add-Type -AssemblyName System.Runtime.WindowsRuntime; \
             [Windows.Security.Credentials.UI.UserConsentVerifier,Windows.Security.Credentials.UI,ContentType=WindowsRuntime] | Out-Null; \
             $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {{ $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' }})[0]; \
             function Await($WinRtTask, $ResultType) {{ $asTask = $asTaskGeneric.MakeGenericMethod($ResultType); $netTask = $asTask.Invoke($null, @($WinRtTask)); $netTask.Wait(-1) | Out-Null; $netTask.Result }}; \
             $avail = Await ([Windows.Security.Credentials.UI.UserConsentVerifier]::CheckAvailabilityAsync()) ([Windows.Security.Credentials.UI.UserConsentVerifierAvailability]); \
             if ($avail -ne 'Available') {{ Write-Output ('UNAVAILABLE:' + $avail); exit 0 }}; \
             $res = Await ([Windows.Security.Credentials.UI.UserConsentVerifier]::RequestVerificationAsync('{}')) ([Windows.Security.Credentials.UI.UserConsentVerificationResult]); \
             Write-Output ('RESULT:' + $res)",
            safe_reason
        );
        let out = std::process::Command::new("powershell")
            .args(["-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-Command", &script])
            .creation_flags(CREATE_NO_WINDOW)
            .output()
            .map_err(|e| format!("HELLO_UNAVAILABLE:{}", e))?;
        let stdout = String::from_utf8_lossy(&out.stdout).trim().to_string();
        if stdout.contains("RESULT:Verified") {
            return Ok(true);
        }
        if stdout.contains("UNAVAILABLE:") || stdout.is_empty() {
            return Err("HELLO_NOT_CONFIGURED".into());
        }
        return Ok(false);
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = reason;
        Err("HELLO_NOT_CONFIGURED".into())
    }
}

pub fn vault_has_pin() -> bool {
    let v = read_json_value("vault_pin", serde_json::json!({}));
    v.get("hash").and_then(|x| x.as_str()).map(|s| !s.is_empty()).unwrap_or(false)
}

pub fn vault_set_pin(pin: &str) -> Result<bool, String> {
    let clean = pin.trim();
    if clean.len() < 4 {
        return Err("Le code PIN / mot de passe maître doit contenir au moins 4 caractères.".into());
    }
    let mut salt = [0u8; 16];
    rand::thread_rng().fill_bytes(&mut salt);
    let mut hasher = Sha256::new();
    hasher.update(&salt);
    hasher.update(clean.as_bytes());
    let digest = hasher.finalize();
    let hash_hex: String = digest.iter().map(|b| format!("{:02x}", b)).collect();
    let salt_b64 = B64.encode(salt);
    write_json_value("vault_pin", &serde_json::json!({ "salt": salt_b64, "hash": encrypt_secret(&hash_hex) }))?;
    Ok(true)
}

pub fn vault_verify_pin(pin: &str) -> Result<bool, String> {
    let v = read_json_value("vault_pin", serde_json::json!({}));
    let salt_b64 = v.get("salt").and_then(|x| x.as_str()).unwrap_or("");
    let enc_hash = v.get("hash").and_then(|x| x.as_str()).unwrap_or("");
    if salt_b64.is_empty() || enc_hash.is_empty() {
        return Err("NO_PIN_SET".into());
    }
    let salt = B64.decode(salt_b64).map_err(|_| "Données PIN invalides".to_string())?;
    let expected = decrypt_secret(enc_hash);
    let mut hasher = Sha256::new();
    hasher.update(&salt);
    hasher.update(pin.trim().as_bytes());
    let digest = hasher.finalize();
    let actual: String = digest.iter().map(|b| format!("{:02x}", b)).collect();
    Ok(actual == expected)
}

pub fn delete_vault_entry(id: &str) -> Result<Vec<VaultEntryDto>, String> {
    let v = read_json_value("vault", serde_json::json!([]));
    let stored: Vec<VaultEntryStored> = serde_json::from_value(v).unwrap_or_default();
    let next: Vec<VaultEntryStored> = stored.into_iter().filter(|x| x.id != id).collect();
    let val = serde_json::to_value(&next).map_err(|e| e.to_string())?;
    write_json_value("vault", &val)?;
    Ok(list_vault_entries())
}
