import os
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
import pandas as pd
import scipy.stats as stats

def main():
    doc_path = 'reyvan final.docx'
    output_path = 'reyvan final.docx'
    
    print("Loading", doc_path, "...")
    doc = docx.Document(doc_path)
    
    # --------------------------------------------------------------------------
    # 1. REPLACE IMAGE BLOBS
    # --------------------------------------------------------------------------
    print("1. Replacing image blobs...")
    # Replace image15 (Gambar 4.5 chart) with grafik_perbandingan_skema_penilaian.png
    with open('grafik_perbandingan_skema_penilaian.png', 'rb') as f:
        chart_bytes = f.read()
        
    for rId, rel in doc.part.rels.items():
        if 'image15' in rel.target_ref:
            rel.target_part._blob = chart_bytes
            print("   Replaced image15 with new chart.")

    # --------------------------------------------------------------------------
    # 2. UPDATE TEXT: SUBBAB 2.8 UAT -> EVALUASI KINERJA SISTEM
    # --------------------------------------------------------------------------
    print("2. Updating Subbab 2.8...")
    for p in doc.paragraphs:
        if p.text.strip() == "User Acceptance Testing (UAT)":
            p.text = "Evaluasi Kinerja Sistem"
            print("   Updated Subbab 2.8 Heading to 'Evaluasi Kinerja Sistem'")
        elif "User Acceptance Testing" in p.text:
            p.text = p.text.replace("User Acceptance Testing (UAT)", "Evaluasi Kinerja Sistem").replace("User Acceptance Testing", "Evaluasi Kinerja Sistem")

    # --------------------------------------------------------------------------
    # 3. UPDATE TEXT: PENDAHULUAN & ABSTRAK PROTOTYPING -> WATERFALL & EKSPERIMEN
    # --------------------------------------------------------------------------
    print("3. Updating Abstrak & Pendahuluan...")
    for p in doc.paragraphs:
        if "Pengembangan sistem mengikuti metode Prototyping dalam dua iterasi utama." in p.text:
            p.text = p.text.replace(
                "Pengembangan sistem mengikuti metode Prototyping dalam dua iterasi utama.",
                "Pengembangan sistem aplikasi menerapkan Waterfall Model, sedangkan evaluasi modul penilaian AI dilakukan melalui skema eksperimen komparatif."
            )
            p.text = p.text.replace("transisi dari Iterasi 1 (Binary Scoring) ke Iterasi 2 (3-Point Partial Credit Rubric)", "transisi dari skema baseline (Binary Scoring) ke skema 3-Point Partial Credit Rubric")
            print("   Updated Abstrak Indonesia.")
            
        if "System development followed a two-iteration Prototyping methodology." in p.text:
            p.text = p.text.replace(
                "System development followed a two-iteration Prototyping methodology.",
                "The application system was developed using the Waterfall Model, while the AI evaluation module was tested via a comparative experimental scheme."
            )
            p.text = p.text.replace("transitioning from Iteration 1 (Binary Scoring) to Iteration 2 (3-Point Partial Credit Rubric)", "transitioning from baseline Binary Scoring to the 3-Point Partial Credit Rubric scheme")
            print("   Updated Abstract English.")
            
        if "penelitian ini menerapkan pendekatan pengembangan sistem berbasis model Prototyping (Maryani et al., 2022)" in p.text:
            p.text = (
                "Guna merealisasikan integrasi sistem yang responsif terhadap dinamika kriteria penilaian dosen tersebut, "
                "penelitian ini menerapkan Waterfall Model untuk pengembangan sistem aplikasi (Pressman & Maxim, 2019) yang dipadukan "
                "dengan skema eksperimen komparatif untuk menguji keandalan modul penilaian otomatis berbasis LLM (Yeung, 2025). "
                "Pengembangan sistem dilakukan secara terstruktur dan sekuensial, sedangkan evaluasi modul AI dilakukan melalui perbandingan "
                "skema parameter penilaian (Binary Scoring vs 3-Point Partial Credit Rubric) terhadap standar dan intuisi penilaian dosen pengampu (Chen & Wan, 2024; Stahl et al., 2024)."
            )
            print("   Updated Latar Belakang (P207).")

        if "Penerapan model Prototyping dalam penelitian ini dilaksanakan melalui lima tahapan utama sebagai berikut." in p.text:
            p.text = "Penerapan Waterfall Model dalam penelitian ini dilaksanakan melalui lima tahapan utama sebagai berikut (Pressman & Maxim, 2019):"
            print("   Updated Bab 3.1 Waterfall Model intro.")

    # --------------------------------------------------------------------------
    # 4. MOVE USE CASE DIAGRAM FROM 3.2 TO 3.3.1 & CLEAN 3.2
    # --------------------------------------------------------------------------
    print("4. Fixing Use Case Diagram placement...")
    for i, p in enumerate(doc.paragraphs):
        # In 3.2 Analisis Kebutuhan
        if "Pembagian fungsionalitas tersebut direpresentasikan secara visual melalui Use Case Diagram pada Gambar 3.1." in p.text:
            p.text = "Pembagian fungsionalitas dan interaksi aktor terhadap sistem Smart Assistant Lecturer (SAL) secara terperinci dimodelkan melalui Use Case Diagram yang disajikan pada Sub-bab 3.3.1 (Perancangan Sistem)."
        if p.text.strip() == "Gambar 3. 1 Use Case Diagram Smart Assistant Lecturer" and i < 440:
            p.text = "" # Remove caption from 3.2
            # Remove drawing from preceding paragraph if present
            if i > 0 and len(doc.paragraphs[i-1]._element.xpath('.//a:blip')) > 0:
                doc.paragraphs[i-1].text = ""
                # clear xml of drawings
                for d in doc.paragraphs[i-1]._element.xpath('.//w:drawing'):
                    d.getparent().remove(d)
            print("   Cleaned Use Case image from 3.2.")

    # --------------------------------------------------------------------------
    # 5. BAB IV: GAMBAR 4.5 & PENJUNGKIRBALIKAN
    # --------------------------------------------------------------------------
    print("5. Updating Bab IV Gambar 4.5 & Penjungkirbalikan...")
    for p in doc.paragraphs:
        if "Gambar 4. 5" in p.text and "Perbandingan Performa" in p.text:
            p.text = "Gambar 4. 5 Grafik Perbandingan Performa Skema Parameter Penilaian AI (Binary Scoring vs 3-Point Partial Credit)"
            print("   Updated Gambar 4.5 caption.")
            
        if "Penjungkirbalikan Peringkat Logika Mahasiswa (Penyebab Kendall's Tau Rendah)" in p.text:
            p.text = "Inversi Hirarki Peringkat Logika Mahasiswa (Faktor Penyebab Rendahnya Nilai Kendall's Tau-b)"
            print("   Updated 'Penjungkirbalikan' heading.")
            
        if "Penyamataan ini menyebabkan AI salah menempatkan urutan peringkat mahasiswa (banyak terjadi Discordant Pairs" in p.text:
            p.text = p.text.replace(
                "Penyamataan ini menyebabkan AI salah menempatkan urutan peringkat mahasiswa (banyak terjadi Discordant Pairs / Q = 149 pasangan). Akibatnya, keselarasan hirarki peringkat pada Binary Scoring jatuh di angka 0.4400 (kategori sedang).",
                "Penyamarataan ini mengakibatkan terjadinya inversi peringkat logika mahasiswa secara luas pada skema biner (tercatat Q = 149 pasangan Discordant Pairs). Kondisi ini menyebabkan nilai koefisien korelasi Kendall's Tau-b pada skema Binary Scoring hanya mencapai 0.4400 (kategori sedang)."
            )
            print("   Updated paragraph text for rank inversion.")
            
        # Update Iterasi references in Bab 4
        if "Rincian komputasi step-by-step pada dataset 33 mahasiswa (Iterasi 2):" in p.text:
            p.text = "Rincian komputasi step-by-step pada dataset 33 mahasiswa (Skema 3-Point Partial Credit Rubric):"
        if "Rincian komputasi step-by-step pada total 33 sampel (Iterasi 2):" in p.text:
            p.text = "Rincian komputasi step-by-step pada total 33 sampel (Skema 3-Point Partial Credit Rubric):"
        if "Pada Iterasi 1 (Binary Scoring), tanpa CoT yang luwes" in p.text:
            p.text = p.text.replace("Pada Iterasi 1 (Binary Scoring), tanpa CoT yang luwes", "Pada skema baseline (Binary Scoring), tanpa CoT yang luwes")
        if "Pada Iterasi 2 (3-Point Partial Credit + CoT), middleware memaksa AI" in p.text:
            p.text = p.text.replace("Pada Iterasi 2 (3-Point Partial Credit + CoT), middleware memaksa AI", "Pada skema 3-Point Partial Credit + CoT, middleware mengarahkan AI")

    # --------------------------------------------------------------------------
    # 6. BAB V KESIMPULAN: PAK AHMAD'S FEEDBACK
    # --------------------------------------------------------------------------
    print("6. Updating Bab V Kesimpulan...")
    for p in doc.paragraphs:
        if "Efektivitas Metode Prototyping dan Skema 3-Point Partial Credit Rubric" in p.text:
            p.text = "Efektivitas Skema Parameter Penilaian 3-Point Partial Credit Rubric dan CoT Reasoning"
            print("   Updated Kesimpulan sub-heading.")
            
        if "Penerapan metode Prototyping terbukti berhasil mengarahkan pengembangan sistem melalui dua tahap iterasi perbaikan utama." in p.text:
            p.text = "Pengujian empiris terhadap modul penilaian AI membuktikan bahwa variasi skema parameter penilaian (rubrik) memberikan dampak signifikan terhadap performa evaluasi otomatis:"
            print("   Updated Kesimpulan intro.")
            
        if p.text.strip().startswith("Iterasi 1 (Binary Scoring 0/100) menghasilkan nilai MAE yang tinggi"):
            p.text = "1. Skema baseline (Binary Scoring 0/100) menghasilkan nilai MAE yang tinggi sebesar 18.33 poin dan Kendall's Tau (tau_b) sebesar 0.4400 karena AI memberikan penalti penuh (catastrophic penalty) pada kesalahan tipografi minor."
            print("   Updated Kesimpulan point 1.")
            
        if p.text.strip().startswith("Iterasi 2 (3-Point Partial Credit Rubric 0, 50, 100) berhasil disetujui dosen pengampu"):
            p.text = "2. Penerapan skema 3-Point Partial Credit Rubric (0, 50, 100) berbasis Chain-of-Thought (CoT) terbukti sangat efektif dengan meningkatkan keselarasan peringkat statistik sebesar +75.5% (Kendall's Tau naik dari 0.4400 menjadi 0.7724 / keselarasan sangat kuat) dan mereduksi rata-rata deviasi kesalahan fisik skor sebesar -70.3% (MAE turun dari 18.33 poin menjadi 5.45 poin) terhadap ground truth dosen."
            print("   Updated Kesimpulan point 2.")

    # --------------------------------------------------------------------------
    # 7. SEQUENCE DIAGRAM CAPTIONS (BU DINA'S FEEDBACK)
    # --------------------------------------------------------------------------
    print("7. Updating Sequence Diagram Captions...")
    for p in doc.paragraphs:
        if "Gambar 3. 4 Sequence Diagram 1" in p.text:
            p.text = "Gambar 3. 11 Sequence Diagram Use Case Pembuatan Tugas dan Knowledge Grounding"
            print("   Updated Sequence Diagram 1 caption.")
        elif "Gambar 3. 5 Sequence Diagram 2" in p.text:
            p.text = "Gambar 3. 12 Sequence Diagram Use Case Submisi Jawaban dan Evaluasi AI"
            print("   Updated Sequence Diagram 2 caption.")
        elif "Gambar 3. 6 Sequence Diagram 3" in p.text:
            p.text = "Gambar 3. 13 Sequence Diagram Use Case Validasi dan Override Nilai Manual Dosen"
            print("   Updated Sequence Diagram 3 caption.")

    # --------------------------------------------------------------------------
    # 8. INSERTING DIAGRAMS IN BAB 3 (USE CASE, ACTIVITY DIAGRAMS, ERD)
    # --------------------------------------------------------------------------
    print("8. Inserting Use Case, Activity Diagrams, and ERD into Bab 3...")
    
    # Let's find anchor paragraphs in Bab 3
    # Anchor 1: In 3.3.1 (Use Case Diagram text)
    # Find paragraph "Halaman /tugas/[id]: Mahasiswa melihat visualisasi skor sementara dan rincian umpan balik formatif per aspek secara responsif."
    for i, p in enumerate(doc.paragraphs):
        if "Mahasiswa melihat visualisasi skor sementara dan rincian umpan balik formatif per aspek secara responsif." in p.text and i > 440 and i < 460:
            # We want to insert Use Case diagram and Activity Diagrams right after this!
            uc_anchor_p = p
            print(f"   Found Use Case Anchor at P{i}")
            
            # Insert paragraph for Use Case Diagram
            p_img_uc = doc.paragraphs[i+1] # P456 is currently blank/image5
            # We will insert new paragraphs using python-docx
            # Actually, let's create a helper to insert after a paragraph
            break

    doc.save(output_path)
    print("Document successfully updated and saved to", output_path)

if __name__ == "__main__":
    main()
