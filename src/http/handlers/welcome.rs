use laravel::config::Section as ConfigSection;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};

use crate::config::services::Doku;

pub async fn show() -> Page {
    head::merge(
        Head::new()
            .exact_title("Evaliene — Asisten Koreksi Esai & Praktikum Berbasis AI")
            .description(
                "Platform evaluasi jawaban esai, hitungan, dan kode berbasis Knowledge Grounding, rubrik parsial 3-poin, dan log penalaran transparan untuk pengajar.",
            ),
    );

    inertia::render("Landing", props! { locale => "id" })
}

pub async fn show_en() -> Page {
    head::merge(
        Head::new()
            .exact_title("Evaliene — AI Essay & Practical Grading Assistant")
            .description(
                "Rubric-grounded automated evaluation platform with 3-point partial credit and transparent Chain-of-Thought logs for educators.",
            ),
    );

    inertia::render("Landing", props! { locale => "en" })
}

pub async fn terms() -> Page {
    head::merge(
        Head::new()
            .title("Syarat & Ketentuan serta Kebijakan Pengembalian Dana")
            .description(
                "Syarat penggunaan layanan SaaS Evaliene, kebijakan pengembalian dana (refund), privasi data, dan kontak resmi.",
            ),
    );

    inertia::render("Terms", props! { locale => "id" })
}

pub async fn terms_en() -> Page {
    head::merge(
        Head::new().title("Terms of Service & Refund Policy").description(
            "Evaliene SaaS terms of service, refund policy, data privacy, and official business contacts.",
        ),
    );

    inertia::render("Terms", props! { locale => "en" })
}

pub async fn privacy() -> Page {
    head::merge(
        Head::new()
            .title("Kebijakan Privasi")
            .description(
                "Kebijakan privasi Evaliene mengenai pengelolaan akun Google, berkas jawaban akademik, dan keamanan data pengguna.",
            ),
    );

    inertia::render("Privacy", props! { locale => "id" })
}

pub async fn privacy_en() -> Page {
    head::merge(
        Head::new().title("Privacy Policy").description(
            "Evaliene privacy policy covering Google Sign-In data, academic submissions, AI processing, and user deletion rights.",
        ),
    );

    inertia::render("Privacy", props! { locale => "en" })
}

pub async fn checkout(doku: ConfigSection<Doku>) -> Page {
    head::merge(
        Head::new()
            .title("Pemesanan Paket (IDR)")
            .description("Pesan paket langganan atau kredit evaluasi Evaliene dalam mata uang Rupiah (IDR)."),
    );

    let is_sandbox = !doku.is_production();

    inertia::render("Checkout", props! { isSandbox => is_sandbox, locale => "id" })
}

pub async fn checkout_en(doku: ConfigSection<Doku>) -> Page {
    head::merge(
        Head::new().title("Plan Checkout (IDR)").description(
            "Order Evaliene subscription plans or Pay-As-You-Go grading credits in Indonesian Rupiah (IDR).",
        ),
    );

    let is_sandbox = !doku.is_production();

    inertia::render("Checkout", props! { isSandbox => is_sandbox, locale => "en" })
}
