use quick_xml::events::Event;
use quick_xml::Reader;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs::File;
use std::io::{Read, Write};
use std::path::Path;
use std::time::Instant;
use zip::write::SimpleFileOptions;
use zip::{CompressionMethod, ZipArchive, ZipWriter};

fn xml_escape(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
}

fn html_escape(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
}

// =========================================================================
// 1. NATIVE RUST .DOCX READER & WRITER (Handles hundreds of pages in ms!)
// =========================================================================
#[derive(Debug, Serialize, Deserialize)]
pub struct DocxReadResult {
    pub title: String,
    pub html: String,
    pub fonts: Vec<String>,
    pub paragraph_count: usize,
    pub word_count: usize,
    pub elapsed_ms: u128,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct DocxBlock {
    pub kind: String, // "h1" | "h2" | "h3" | "p" | "li"
    pub text: String,
    #[serde(default)]
    pub font: String,
}

pub fn read_docx_native(path_str: &str) -> Result<DocxReadResult, String> {
    let t0 = Instant::now();
    let p = Path::new(path_str);
    let title = p.file_stem().and_then(|s| s.to_str()).unwrap_or("document").to_string();

    let file = File::open(p).map_err(|e| format!("Ouverture .docx impossible : {}", e))?;
    let mut zip = ZipArchive::new(file).map_err(|e| format!("Archive .docx invalide : {}", e))?;
    let mut doc_xml = String::new();
    zip.by_name("word/document.xml")
        .map_err(|_| "word/document.xml introuvable dans le .docx".to_string())?
        .read_to_string(&mut doc_xml)
        .map_err(|e| e.to_string())?;

    let mut found_fonts: Vec<String> = Vec::new();
    // Also inspect word/styles.xml for default document font
    let mut default_doc_font = String::new();
    if let Ok(mut sf) = zip.by_name("word/styles.xml") {
        let mut sxml = String::new();
        let _ = sf.read_to_string(&mut sxml);
        let mut sr = Reader::from_str(&sxml);
        let mut sbuf = Vec::new();
        loop {
            match sr.read_event_into(&mut sbuf) {
                Ok(Event::Empty(e)) | Ok(Event::Start(e)) if e.local_name().as_ref() == b"rFonts" => {
                    for attr in e.attributes().flatten() {
                        if matches!(attr.key.local_name().as_ref(), b"ascii" | b"hAnsi") {
                            let f = String::from_utf8_lossy(&attr.value).trim().to_string();
                            if !f.is_empty() {
                                if default_doc_font.is_empty() { default_doc_font = f.clone(); }
                                if !found_fonts.contains(&f) { found_fonts.push(f); }
                            }
                        }
                    }
                }
                Ok(Event::Eof) | Err(_) => break,
                _ => {}
            }
            sbuf.clear();
        }
    }

    let mut reader = Reader::from_str(&doc_xml);
    reader.config_mut().trim_text(false);

    let mut buf = Vec::new();
    let mut in_p = false;
    let mut in_t = false;
    let mut cur_text = String::new();
    let mut cur_tag = "p".to_string();
    let mut cur_font = String::new();
    let mut html = String::with_capacity(doc_xml.len() / 2);
    let mut paragraph_count = 0usize;
    let mut word_count = 0usize;

    loop {
        match reader.read_event_into(&mut buf) {
            Ok(Event::Start(e)) => {
                let name = e.local_name();
                match name.as_ref() {
                    b"p" => {
                        in_p = true;
                        cur_text.clear();
                        cur_tag = "p".to_string();
                        cur_font.clear();
                    }
                    b"t" if in_p => {
                        in_t = true;
                    }
                    _ => {}
                }
            }
            Ok(Event::Empty(e)) => {
                let name = e.local_name();
                if in_p && name.as_ref() == b"pStyle" {
                    for attr in e.attributes().flatten() {
                        if attr.key.local_name().as_ref() == b"val" {
                            let val = String::from_utf8_lossy(&attr.value).to_ascii_lowercase();
                            if val.contains("heading1") || val.contains("titre1") || val == "title" {
                                cur_tag = "h1".into();
                            } else if val.contains("heading2") || val.contains("titre2") {
                                cur_tag = "h2".into();
                            } else if val.contains("heading3") || val.contains("titre3") {
                                cur_tag = "h3".into();
                            }
                        }
                    }
                } else if in_p && name.as_ref() == b"rFonts" {
                    for attr in e.attributes().flatten() {
                        if matches!(attr.key.local_name().as_ref(), b"ascii" | b"hAnsi") {
                            let f = String::from_utf8_lossy(&attr.value).trim().to_string();
                            if !f.is_empty() {
                                if cur_font.is_empty() { cur_font = f.clone(); }
                                if !found_fonts.contains(&f) { found_fonts.push(f); }
                            }
                        }
                    }
                } else if in_p && name.as_ref() == b"br" {
                    cur_text.push('\n');
                }
            }
            Ok(Event::Text(e)) if in_t => {
                if let Ok(t) = e.unescape() {
                    cur_text.push_str(&t);
                }
            }
            Ok(Event::End(e)) => {
                let name = e.local_name();
                if name.as_ref() == b"t" {
                    in_t = false;
                } else if name.as_ref() == b"p" && in_p {
                    in_p = false;
                    let trimmed = cur_text.trim();
                    if !trimmed.is_empty() {
                        paragraph_count += 1;
                        word_count += trimmed.split_whitespace().count();
                        let safe = html_escape(trimmed).replace('\n', "<br>");
                        let use_font = if !cur_font.is_empty() { cur_font.as_str() } else { default_doc_font.as_str() };
                        if !use_font.is_empty() {
                            html.push_str(&format!("<{0} style=\"font-family:'{1}', sans-serif;\">{2}</{0}>\n", cur_tag, html_escape(use_font), safe));
                        } else {
                            html.push_str(&format!("<{0}>{1}</{0}>\n", cur_tag, safe));
                        }
                    }
                }
            }
            Ok(Event::Eof) => break,
            Err(e) => return Err(format!("Erreur XML .docx : {}", e)),
            _ => {}
        }
        buf.clear();
    }

    if html.is_empty() {
        html = "<p></p>".into();
    }

    Ok(DocxReadResult {
        title,
        html,
        fonts: found_fonts,
        paragraph_count,
        word_count,
        elapsed_ms: t0.elapsed().as_millis(),
    })
}

pub fn write_docx_native(path_str: &str, blocks: Vec<DocxBlock>) -> Result<u64, String> {
    let file = File::create(path_str).map_err(|e| format!("Création .docx impossible : {}", e))?;
    let mut zip = ZipWriter::new(file);
    let opts = SimpleFileOptions::default().compression_method(CompressionMethod::Deflated);

    let mut body = String::new();
    for b in blocks {
        let style = match b.kind.as_str() {
            "h1" => "<w:pPr><w:pStyle w:val=\"Heading1\"/></w:pPr>",
            "h2" => "<w:pPr><w:pStyle w:val=\"Heading2\"/></w:pPr>",
            "h3" => "<w:pPr><w:pStyle w:val=\"Heading3\"/></w:pPr>",
            _ => "",
        };
        let rpr = if !b.font.trim().is_empty() {
            let f = xml_escape(b.font.trim());
            format!("<w:rPr><w:rFonts w:ascii=\"{0}\" w:hAnsi=\"{0}\"/></w:rPr>", f)
        } else {
            String::new()
        };
        let text = if b.kind == "li" {
            format!("• {}", b.text)
        } else {
            b.text
        };
        body.push_str(&format!(
            "<w:p>{}<w:r>{}<w:t xml:space=\"preserve\">{}</w:t></w:r></w:p>",
            style,
            rpr,
            xml_escape(&text)
        ));
    }

    let document_xml = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\
        <w:document xmlns:w=\"http://schemas.openxmlformats.org/wordprocessingml/2006/main\">\
        <w:body>{}<w:sectPr><w:pgSz w:w=\"11906\" w:h=\"16838\"/><w:pgMar w:top=\"1440\" w:right=\"1440\" w:bottom=\"1440\" w:left=\"1440\"/></w:sectPr></w:body></w:document>",
        body
    );

    let styles_xml = r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:color w:val="1D4ED8"/><w:sz w:val="40"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:rPr><w:b/><w:color w:val="0F172A"/><w:sz w:val="30"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:rPr><w:b/><w:color w:val="334155"/><w:sz w:val="26"/></w:rPr></w:style>
</w:styles>"#;

    let content_types = r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>"#;

    let root_rels = r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"#;

    let doc_rels = r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>"#;

    for (name, data) in [
        ("[Content_Types].xml", content_types),
        ("_rels/.rels", root_rels),
        ("word/_rels/document.xml.rels", doc_rels),
        ("word/styles.xml", styles_xml),
        ("word/document.xml", document_xml.as_str()),
    ] {
        zip.start_file(name, opts).map_err(|e| e.to_string())?;
        zip.write_all(data.as_bytes()).map_err(|e| e.to_string())?;
    }
    zip.finish().map_err(|e| e.to_string())?;
    Ok(std::fs::metadata(path_str).map(|m| m.len()).unwrap_or(0))
}

// =========================================================================
// 2. NATIVE RUST .XLSX READER & WRITER (Multi-sheet + Formulas!)
// =========================================================================
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SheetData {
    pub name: String,
    pub cells: HashMap<String, String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct XlsxReadResult {
    pub title: String,
    pub sheets: Vec<SheetData>,
    pub total_cells: usize,
    pub elapsed_ms: u128,
}

pub fn read_xlsx_native(path_str: &str) -> Result<XlsxReadResult, String> {
    let t0 = Instant::now();
    let p = Path::new(path_str);
    let title = p.file_stem().and_then(|s| s.to_str()).unwrap_or("classeur").to_string();

    let file = File::open(p).map_err(|e| format!("Ouverture .xlsx impossible : {}", e))?;
    let mut zip = ZipArchive::new(file).map_err(|e| format!("Archive .xlsx invalide : {}", e))?;

    // 1. Parse sharedStrings.xml if present
    let mut shared_strings: Vec<String> = Vec::new();
    if let Ok(mut ss) = zip.by_name("xl/sharedStrings.xml") {
        let mut xml = String::new();
        let _ = ss.read_to_string(&mut xml);
        let mut r = Reader::from_str(&xml);
        let mut buf = Vec::new();
        let mut in_si = false;
        let mut in_t = false;
        let mut cur = String::new();
        loop {
            match r.read_event_into(&mut buf) {
                Ok(Event::Start(e)) => match e.local_name().as_ref() {
                    b"si" => { in_si = true; cur.clear(); }
                    b"t" if in_si => { in_t = true; }
                    _ => {}
                },
                Ok(Event::Text(e)) if in_t => {
                    if let Ok(t) = e.unescape() { cur.push_str(&t); }
                }
                Ok(Event::End(e)) => match e.local_name().as_ref() {
                    b"t" => { in_t = false; }
                    b"si" => { in_si = false; shared_strings.push(cur.clone()); }
                    _ => {}
                },
                Ok(Event::Eof) | Err(_) => break,
                _ => {}
            }
            buf.clear();
        }
    }

    // 2. Parse sheet names from xl/workbook.xml
    let mut sheet_names: Vec<String> = Vec::new();
    if let Ok(mut wb) = zip.by_name("xl/workbook.xml") {
        let mut xml = String::new();
        let _ = wb.read_to_string(&mut xml);
        let mut r = Reader::from_str(&xml);
        let mut buf = Vec::new();
        loop {
            match r.read_event_into(&mut buf) {
                Ok(Event::Empty(e)) | Ok(Event::Start(e)) if e.local_name().as_ref() == b"sheet" => {
                    for a in e.attributes().flatten() {
                        if a.key.local_name().as_ref() == b"name" {
                            sheet_names.push(String::from_utf8_lossy(&a.value).to_string());
                        }
                    }
                }
                Ok(Event::Eof) | Err(_) => break,
                _ => {}
            }
            buf.clear();
        }
    }

    // 3. Enumerate worksheet XML files
    let mut ws_paths: Vec<String> = Vec::new();
    for i in 0..zip.len() {
        if let Ok(f) = zip.by_index(i) {
            let n = f.name().to_string();
            if n.starts_with("xl/worksheets/sheet") && n.ends_with(".xml") {
                ws_paths.push(n);
            }
        }
    }
    ws_paths.sort();

    let mut sheets = Vec::new();
    let mut total_cells = 0usize;

    for (idx, ws_path) in ws_paths.iter().enumerate() {
        let mut xml = String::new();
        if let Ok(mut f) = zip.by_name(ws_path) {
            let _ = f.read_to_string(&mut xml);
        }
        let mut cells = HashMap::new();
        let mut r = Reader::from_str(&xml);
        let mut buf = Vec::new();
        let mut cur_ref = String::new();
        let mut cur_type = String::new();
        let mut in_f = false;
        let mut in_v = false;
        let mut in_t = false;
        let mut cur_f = String::new();
        let mut cur_v = String::new();

        loop {
            match r.read_event_into(&mut buf) {
                Ok(Event::Start(e)) => match e.local_name().as_ref() {
                    b"c" => {
                        cur_ref.clear();
                        cur_type.clear();
                        cur_f.clear();
                        cur_v.clear();
                        for a in e.attributes().flatten() {
                            match a.key.local_name().as_ref() {
                                b"r" => cur_ref = String::from_utf8_lossy(&a.value).to_ascii_uppercase(),
                                b"t" => cur_type = String::from_utf8_lossy(&a.value).to_string(),
                                _ => {}
                            }
                        }
                    }
                    b"f" => { in_f = true; }
                    b"v" => { in_v = true; }
                    b"t" => { in_t = true; }
                    _ => {}
                },
                Ok(Event::Text(e)) => {
                    if let Ok(t) = e.unescape() {
                        if in_f { cur_f.push_str(&t); }
                        else if in_v || in_t { cur_v.push_str(&t); }
                    }
                }
                Ok(Event::End(e)) => match e.local_name().as_ref() {
                    b"f" => { in_f = false; }
                    b"v" => { in_v = false; }
                    b"t" => { in_t = false; }
                    b"c" => {
                        if !cur_ref.is_empty() {
                            let val = if !cur_f.is_empty() {
                                format!("={}", cur_f)
                            } else if cur_type == "s" {
                                cur_v.trim().parse::<usize>()
                                    .ok()
                                    .and_then(|i| shared_strings.get(i).cloned())
                                    .unwrap_or_default()
                            } else {
                                cur_v.clone()
                            };
                            if !val.is_empty() {
                                cells.insert(cur_ref.clone(), val);
                                total_cells += 1;
                            }
                        }
                    }
                    _ => {}
                },
                Ok(Event::Eof) | Err(_) => break,
                _ => {}
            }
            buf.clear();
        }

        let name = sheet_names
            .get(idx)
            .cloned()
            .unwrap_or_else(|| format!("Feuille {}", idx + 1));
        sheets.push(SheetData { name, cells });
    }

    if sheets.is_empty() {
        sheets.push(SheetData { name: "Feuille 1".into(), cells: HashMap::new() });
    }

    Ok(XlsxReadResult {
        title,
        sheets,
        total_cells,
        elapsed_ms: t0.elapsed().as_millis(),
    })
}

pub fn write_xlsx_native(path_str: &str, sheets: Vec<SheetData>) -> Result<u64, String> {
    let file = File::create(path_str).map_err(|e| format!("Création .xlsx impossible : {}", e))?;
    let mut zip = ZipWriter::new(file);
    let opts = SimpleFileOptions::default().compression_method(CompressionMethod::Deflated);

    let safe_sheets = if sheets.is_empty() {
        vec![SheetData { name: "Feuille 1".into(), cells: HashMap::new() }]
    } else {
        sheets
    };

    let mut ct_overrides = String::new();
    let mut wb_sheets = String::new();
    let mut wb_rels = String::new();

    for (idx, sh) in safe_sheets.iter().enumerate() {
        let sid = idx + 1;
        ct_overrides.push_str(&format!(
            "<Override PartName=\"/xl/worksheets/sheet{0}.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml\"/>",
            sid
        ));
        wb_sheets.push_str(&format!(
            "<sheet name=\"{}\" sheetId=\"{}\" r:id=\"rId{}\"/>",
            xml_escape(&sh.name),
            sid,
            sid
        ));
        wb_rels.push_str(&format!(
            "<Relationship Id=\"rId{0}\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet\" Target=\"worksheets/sheet{0}.xml\"/>",
            sid
        ));

        // Group cells by row number
        let mut by_row: HashMap<usize, Vec<(usize, String, String)>> = HashMap::new();
        for (k, v) in &sh.cells {
            if v.is_empty() { continue; }
            let up = k.to_ascii_uppercase();
            let split = up.chars().take_while(|c| c.is_ascii_alphabetic()).count();
            if split == 0 || split == up.len() { continue; }
            if let (Some(col), Ok(row)) = (crate::calc_engine::col_to_index(&up[..split]), up[split..].parse::<usize>()) {
                by_row.entry(row).or_default().push((col, up, v.clone()));
            }
        }
        let mut row_nums: Vec<usize> = by_row.keys().copied().collect();
        row_nums.sort();

        let mut sheet_rows = String::new();
        for rnum in row_nums {
            let mut cols = by_row.remove(&rnum).unwrap();
            cols.sort_by_key(|x| x.0);
            sheet_rows.push_str(&format!("<row r=\"{}\">", rnum));
            for (_, cell_ref, raw_val) in cols {
                if let Some(formula) = raw_val.strip_prefix('=') {
                    sheet_rows.push_str(&format!(
                        "<c r=\"{}\"><f>{}</f></c>",
                        cell_ref,
                        xml_escape(formula)
                    ));
                } else if let Ok(num) = raw_val.trim().replace(',', ".").parse::<f64>() {
                    sheet_rows.push_str(&format!("<c r=\"{}\"><v>{}</v></c>", cell_ref, num));
                } else {
                    sheet_rows.push_str(&format!(
                        "<c r=\"{}\" t=\"inlineStr\"><is><t>{}</t></is></c>",
                        cell_ref,
                        xml_escape(&raw_val)
                    ));
                }
            }
            sheet_rows.push_str("</row>");
        }

        let ws_xml = format!(
            "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\
            <worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\">\
            <sheetData>{}</sheetData></worksheet>",
            sheet_rows
        );
        zip.start_file(format!("xl/worksheets/sheet{}.xml", sid), opts).map_err(|e| e.to_string())?;
        zip.write_all(ws_xml.as_bytes()).map_err(|e| e.to_string())?;
    }

    let content_types = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\
        <Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">\
        <Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/>\
        <Default Extension=\"xml\" ContentType=\"application/xml\"/>\
        <Override PartName=\"/xl/workbook.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\"/>\
        {}</Types>",
        ct_overrides
    );
    let root_rels = r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>"#;
    let workbook_xml = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\
        <workbook xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\">\
        <sheets>{}</sheets></workbook>",
        wb_sheets
    );
    let workbook_rels = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\
        <Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">{}</Relationships>",
        wb_rels
    );

    for (name, data) in [
        ("[Content_Types].xml", content_types.as_str()),
        ("_rels/.rels", root_rels),
        ("xl/workbook.xml", workbook_xml.as_str()),
        ("xl/_rels/workbook.xml.rels", workbook_rels.as_str()),
    ] {
        zip.start_file(name, opts).map_err(|e| e.to_string())?;
        zip.write_all(data.as_bytes()).map_err(|e| e.to_string())?;
    }
    zip.finish().map_err(|e| e.to_string())?;
    Ok(std::fs::metadata(path_str).map(|m| m.len()).unwrap_or(0))
}

// =========================================================================
// 3. NATIVE RUST .PPTX READER & WRITER
// =========================================================================
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PptxSlideData {
    pub title: String,
    pub body: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PptxReadResult {
    pub title: String,
    pub slides: Vec<PptxSlideData>,
    pub fonts: Vec<String>,
    pub elapsed_ms: u128,
}

pub fn read_pptx_native(path_str: &str) -> Result<PptxReadResult, String> {
    let t0 = Instant::now();
    let p = Path::new(path_str);
    let title = p.file_stem().and_then(|s| s.to_str()).unwrap_or("presentation").to_string();

    let file = File::open(p).map_err(|e| format!("Ouverture .pptx impossible : {}", e))?;
    let mut zip = ZipArchive::new(file).map_err(|e| format!("Archive .pptx invalide : {}", e))?;

    let mut slide_paths: Vec<(usize, String)> = Vec::new();
    for i in 0..zip.len() {
        if let Ok(f) = zip.by_index(i) {
            let n = f.name().to_string();
            if n.starts_with("ppt/slides/slide") && n.ends_with(".xml") {
                let num = n
                    .trim_start_matches("ppt/slides/slide")
                    .trim_end_matches(".xml")
                    .parse::<usize>()
                    .unwrap_or(0);
                slide_paths.push((num, n));
            }
        }
    }
    slide_paths.sort_by_key(|x| x.0);

    let mut slides = Vec::new();
    let mut found_fonts: Vec<String> = Vec::new();
    for (idx, (_, sp)) in slide_paths.iter().enumerate() {
        let mut xml = String::new();
        if let Ok(mut f) = zip.by_name(sp) {
            let _ = f.read_to_string(&mut xml);
        }
        let mut r = Reader::from_str(&xml);
        let mut buf = Vec::new();
        let mut paras: Vec<String> = Vec::new();
        let mut cur_p = String::new();
        let mut in_p = false;
        let mut in_t = false;
        loop {
            match r.read_event_into(&mut buf) {
                Ok(Event::Start(e)) => match e.local_name().as_ref() {
                    b"p" => { in_p = true; cur_p.clear(); }
                    b"t" if in_p => { in_t = true; }
                    _ => {}
                },
                Ok(Event::Empty(e)) if e.local_name().as_ref() == b"latin" => {
                    for attr in e.attributes().flatten() {
                        if attr.key.local_name().as_ref() == b"typeface" {
                            let f = String::from_utf8_lossy(&attr.value).trim().to_string();
                            if !f.is_empty() && !f.starts_with('+') && !found_fonts.contains(&f) {
                                found_fonts.push(f);
                            }
                        }
                    }
                }
                Ok(Event::Text(e)) if in_t => {
                    if let Ok(t) = e.unescape() { cur_p.push_str(&t); }
                }
                Ok(Event::End(e)) => match e.local_name().as_ref() {
                    b"t" => { in_t = false; }
                    b"p" => {
                        in_p = false;
                        let tr = cur_p.trim();
                        if !tr.is_empty() { paras.push(tr.to_string()); }
                    }
                    _ => {}
                },
                Ok(Event::Eof) | Err(_) => break,
                _ => {}
            }
            buf.clear();
        }
        let s_title = paras.first().cloned().unwrap_or_else(|| format!("Diapositive {}", idx + 1));
        let s_body = if paras.len() > 1 { paras[1..].join("\n") } else { String::new() };
        slides.push(PptxSlideData { title: s_title, body: s_body });
    }

    Ok(PptxReadResult {
        title,
        slides,
        fonts: found_fonts,
        elapsed_ms: t0.elapsed().as_millis(),
    })
}

pub fn write_pptx_native(path_str: &str, slides: Vec<PptxSlideData>) -> Result<u64, String> {
    let file = File::create(path_str).map_err(|e| format!("Création .pptx impossible : {}", e))?;
    let mut zip = ZipWriter::new(file);
    let opts = SimpleFileOptions::default().compression_method(CompressionMethod::Deflated);

    let safe_slides = if slides.is_empty() {
        vec![PptxSlideData { title: "Nouvelle présentation".into(), body: String::new() }]
    } else {
        slides
    };

    let mut ct_slides = String::new();
    let mut pres_sld_ids = String::new();
    let mut pres_rels = String::new();

    for (idx, s) in safe_slides.iter().enumerate() {
        let sid = idx + 1;
        ct_slides.push_str(&format!(
            "<Override PartName=\"/ppt/slides/slide{0}.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.presentationml.slide+xml\"/>",
            sid
        ));
        pres_sld_ids.push_str(&format!("<p:sldId id=\"{}\" r:id=\"rId{}\"/>", 255 + sid, sid));
        pres_rels.push_str(&format!(
            "<Relationship Id=\"rId{0}\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide\" Target=\"slides/slide{0}.xml\"/>",
            sid
        ));

        let body_paras: String = s
            .body
            .lines()
            .map(|l| format!("<a:p><a:r><a:rPr lang=\"fr-FR\" sz=\"2200\"/><a:t>{}</a:t></a:r></a:p>", xml_escape(l)))
            .collect();

        let slide_xml = format!(
            "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\
            <p:sld xmlns:a=\"http://schemas.openxmlformats.org/drawingml/2006/main\" xmlns:p=\"http://schemas.openxmlformats.org/presentationml/2006/main\">\
            <p:cSld><p:spTree>\
            <p:nvGrpSpPr><p:cNvPr id=\"1\" name=\"\"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>\
            <p:sp><p:nvSpPr><p:cNvPr id=\"2\" name=\"Titre\"/><p:cNvSpPr txBox=\"1\"/><p:nvPr/></p:nvSpPr>\
            <p:spPr><a:xfrm><a:off x=\"685800\" y=\"548640\"/><a:ext cx=\"10820400\" cy=\"1143000\"/></a:xfrm><a:prstGeom prst=\"rect\"><a:avLst/></a:prstGeom></p:spPr>\
            <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang=\"fr-FR\" sz=\"3600\" b=\"1\"/><a:t>{}</a:t></a:r></a:p></p:txBody></p:sp>\
            <p:sp><p:nvSpPr><p:cNvPr id=\"3\" name=\"Corps\"/><p:cNvSpPr txBox=\"1\"/><p:nvPr/></p:nvSpPr>\
            <p:spPr><a:xfrm><a:off x=\"685800\" y=\"1900000\"/><a:ext cx=\"10820400\" cy=\"4400000\"/></a:xfrm><a:prstGeom prst=\"rect\"><a:avLst/></a:prstGeom></p:spPr>\
            <p:txBody><a:bodyPr/><a:lstStyle/>{}</p:txBody></p:sp>\
            </p:spTree></p:cSld></p:sld>",
            xml_escape(&s.title),
            if body_paras.is_empty() { "<a:p/>".to_string() } else { body_paras }
        );
        zip.start_file(format!("ppt/slides/slide{}.xml", sid), opts).map_err(|e| e.to_string())?;
        zip.write_all(slide_xml.as_bytes()).map_err(|e| e.to_string())?;
    }

    let content_types = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\
        <Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">\
        <Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/>\
        <Default Extension=\"xml\" ContentType=\"application/xml\"/>\
        <Override PartName=\"/ppt/presentation.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml\"/>\
        {}</Types>",
        ct_slides
    );
    let root_rels = r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>"#;
    let pres_xml = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\
        <p:presentation xmlns:p=\"http://schemas.openxmlformats.org/presentationml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\">\
        <p:sldIdLst>{}</p:sldIdLst><p:sldSz cx=\"12192000\" cy=\"6858000\"/><p:notesSz cx=\"6858000\" cy=\"9144000\"/></p:presentation>",
        pres_sld_ids
    );
    let pres_rels_xml = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\
        <Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">{}</Relationships>",
        pres_rels
    );

    for (name, data) in [
        ("[Content_Types].xml", content_types.as_str()),
        ("_rels/.rels", root_rels),
        ("ppt/presentation.xml", pres_xml.as_str()),
        ("ppt/_rels/presentation.xml.rels", pres_rels_xml.as_str()),
    ] {
        zip.start_file(name, opts).map_err(|e| e.to_string())?;
        zip.write_all(data.as_bytes()).map_err(|e| e.to_string())?;
    }
    zip.finish().map_err(|e| e.to_string())?;
    Ok(std::fs::metadata(path_str).map(|m| m.len()).unwrap_or(0))
}
