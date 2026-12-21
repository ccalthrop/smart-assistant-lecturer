use std::io::{Cursor, Read};

use lopdf::Document as PdfDocument;
use quick_xml::Reader;
use quick_xml::events::Event;
use zip::ZipArchive;

const MAX_EXTRACTED_CHARS: usize = 40_000;

/// Normalize extracted text so downstream LLM prompts receive clean UTF-8 without null bytes.
pub fn normalize_extracted_text(raw: &str) -> String {
    let cleaned: String = raw
        .chars()
        .filter(|&ch| ch != '\0' && (!ch.is_control() || matches!(ch, '\n' | '\r' | '\t')))
        .collect();

    let lines: Vec<&str> = cleaned.lines().map(str::trim_end).collect();

    let joined = lines.join("\n").trim().to_string();
    if joined.chars().count() > MAX_EXTRACTED_CHARS {
        joined.chars().take(MAX_EXTRACTED_CHARS).collect()
    } else {
        joined
    }
}

/// Extract plain text from `.pdf`, `.docx`, or plain-text / source-code files.
pub fn extract_text_from_bytes(bytes: &[u8], file_name: &str) -> laravel::Result<String> {
    let ext = file_name.rsplit('.').next().unwrap_or("").trim().to_ascii_lowercase();

    match ext.as_str() {
        "txt" | "md" | "sql" | "py" | "js" | "ts" | "tsx" | "jsx" | "rs" | "java" | "c" | "cpp" | "h" | "csv"
        | "json" | "html" | "css" => {
            let text = String::from_utf8_lossy(bytes);
            Ok(normalize_extracted_text(&text))
        }
        "pdf" => extract_pdf_text(bytes),
        "docx" => extract_docx_text(bytes),
        "" => Err(laravel::Error::msg(
            "Nama berkas tidak memiliki ekstensi yang dapat dikenali.",
        )),
        other => Err(laravel::Error::msg(format!(
            "Ekstensi berkas '.{other}' tidak didukung untuk ekstraksi teks otomatis."
        ))),
    }
}

fn extract_pdf_text(bytes: &[u8]) -> laravel::Result<String> {
    let doc = PdfDocument::load_mem(bytes).map_err(|err| laravel::Error::msg(format!("Gagal membaca PDF: {err}")))?;

    let mut page_numbers: Vec<u32> = doc.get_pages().keys().copied().collect();
    page_numbers.sort_unstable();

    if page_numbers.is_empty() {
        return Ok(String::new());
    }

    let raw = doc
        .extract_text(&page_numbers)
        .map_err(|err| laravel::Error::msg(format!("Gagal mengekstrak teks PDF: {err}")))?;

    Ok(normalize_extracted_text(&raw))
}

fn extract_docx_text(bytes: &[u8]) -> laravel::Result<String> {
    let cursor = Cursor::new(bytes);
    let mut archive =
        ZipArchive::new(cursor).map_err(|err| laravel::Error::msg(format!("Gagal membuka arsip DOCX: {err}")))?;

    let mut xml_content = String::new();
    {
        let mut entry = archive
            .by_name("word/document.xml")
            .map_err(|err| laravel::Error::msg(format!("Dokumen DOCX tidak valid (document.xml): {err}")))?;
        entry
            .read_to_string(&mut xml_content)
            .map_err(|err| laravel::Error::msg(format!("Gagal membaca XML DOCX: {err}")))?;
    }

    let mut reader = Reader::from_str(&xml_content);
    reader.config_mut().trim_text(false);

    let mut out = String::new();
    let mut buf = Vec::new();
    let mut inside_text = false;

    loop {
        match reader.read_event_into(&mut buf) {
            Ok(Event::Start(ref e)) => {
                let name = e.local_name();
                match name.as_ref() {
                    b"t" | b"delText" | b"instrText" => inside_text = true,
                    b"tab" => out.push('\t'),
                    b"br" | b"cr" => out.push('\n'),
                    _ => {}
                }
            }
            Ok(Event::Empty(ref e)) => match e.local_name().as_ref() {
                b"tab" => out.push('\t'),
                b"br" | b"cr" => out.push('\n'),
                _ => {}
            },
            Ok(Event::Text(e)) if inside_text => {
                let decoded = e
                    .unescape()
                    .map_err(|err| laravel::Error::msg(format!("Error decode XML DOCX: {err}")))?;
                out.push_str(&decoded);
            }
            Ok(Event::End(ref e)) => match e.local_name().as_ref() {
                b"t" | b"delText" | b"instrText" => inside_text = false,
                b"p" => out.push('\n'),
                _ => {}
            },
            Ok(Event::Eof) => break,
            Err(err) => {
                return Err(laravel::Error::msg(format!("Gagal mem-parsing XML DOCX: {err}")));
            }
            _ => {}
        }
        buf.clear();
    }

    Ok(normalize_extracted_text(&out))
}
