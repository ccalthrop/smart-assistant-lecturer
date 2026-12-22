use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64};
use hmac::{Hmac, Mac};
use sha2::{Digest, Sha256};

use crate::models::BillingCycle;

type HmacSha256 = Hmac<Sha256>;

/// Replace `&` with `"dan"` and strip characters outside DOKU's allowed charset:
/// `a-z A-Z 0-9 . - / + , = _ : ' @ % ( )`
pub fn sanitize_doku_text(value: &str, fallback: &str) -> String {
    let replaced = value.replace('&', "dan");
    let mapped: String = replaced
        .chars()
        .map(|ch| {
            if ch.is_ascii_alphanumeric()
                || matches!(
                    ch,
                    ' ' | '.' | '-' | '/' | '+' | ',' | '=' | '_' | ':' | '\'' | '@' | '%' | '(' | ')'
                )
            {
                ch
            } else {
                ' '
            }
        })
        .collect();

    let collapsed: String = mapped.split_whitespace().collect::<Vec<_>>().join(" ");
    if collapsed.is_empty() {
        fallback.to_string()
    } else {
        collapsed
    }
}

/// Authoritative server-side IDR pricing catalog for paid plans.
pub fn resolve_plan_pricing(
    plan_id: &str,
    billing_cycle_input: Option<&str>,
    submitted_amount: i64,
) -> Option<(BillingCycle, i64, &'static str)> {
    match plan_id {
        "pro" => {
            let is_yearly = match billing_cycle_input {
                Some("yearly") | Some("annual") => true,
                Some("monthly") => false,
                _ => submitted_amount >= 700_000,
            };
            if is_yearly {
                Some((BillingCycle::Yearly, 63_000 * 12, "Evaliene - Pengajar (Tahunan)"))
            } else {
                Some((BillingCycle::Monthly, 79_000, "Evaliene - Pengajar (Bulanan)"))
            }
        }
        "team" => {
            let is_yearly = match billing_cycle_input {
                Some("yearly") | Some("annual") => true,
                Some("monthly") => false,
                _ => submitted_amount >= 2_000_000,
            };
            if is_yearly {
                Some((BillingCycle::Yearly, 199_000 * 12, "Evaliene - Tim dan Prodi (Tahunan)"))
            } else {
                Some((BillingCycle::Monthly, 249_000, "Evaliene - Tim dan Prodi (Bulanan)"))
            }
        }
        "payg" => Some((BillingCycle::OneTime, 39_000, "Evaliene - Pay-As-You-Go 250 Kredit")),
        _ => None,
    }
}

pub fn compute_digest(raw_body: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(raw_body.as_bytes());
    BASE64.encode(hasher.finalize())
}

pub fn build_component_signature(
    client_id: &str,
    request_id: &str,
    timestamp: &str,
    request_target: &str,
    digest: &str,
) -> String {
    format!(
        "Client-Id:{client_id}\nRequest-Id:{request_id}\nRequest-Timestamp:{timestamp}\nRequest-Target:{request_target}\nDigest:{digest}"
    )
}

pub fn sign_request(
    client_id: &str,
    request_id: &str,
    timestamp: &str,
    request_target: &str,
    raw_body: &str,
    secret_key: &str,
) -> laravel::Result<String> {
    let digest = compute_digest(raw_body);
    let component = build_component_signature(client_id, request_id, timestamp, request_target, &digest);

    let mut mac = HmacSha256::new_from_slice(secret_key.as_bytes())
        .map_err(|err| laravel::Error::msg(format!("Invalid DOKU secret key: {err}")))?;
    mac.update(component.as_bytes());

    Ok(format!("HMACSHA256={}", BASE64.encode(mac.finalize().into_bytes())))
}

pub fn verify_signature(
    client_id: &str,
    request_id: &str,
    timestamp: &str,
    request_target: &str,
    raw_body: &str,
    signature_header: &str,
    secret_key: &str,
) -> bool {
    let Some(encoded_sig) = signature_header.strip_prefix("HMACSHA256=") else {
        return false;
    };
    let Ok(sig_bytes) = BASE64.decode(encoded_sig.trim()) else {
        return false;
    };
    let digest = compute_digest(raw_body);
    let component = build_component_signature(client_id, request_id, timestamp, request_target, &digest);

    let Ok(mut mac) = HmacSha256::new_from_slice(secret_key.as_bytes()) else {
        return false;
    };
    mac.update(component.as_bytes());
    mac.verify_slice(&sig_bytes).is_ok()
}
