import os
import docx
from docx.oxml import OxmlElement
from docx.text.paragraph import Paragraph

def insert_paragraph_after(paragraph, text=None, style=None):
    new_p = OxmlElement('w:p')
    paragraph._element.addnext(new_p)
    new_para = Paragraph(new_p, paragraph._parent)
    if text:
        new_para.text = text
    if style:
        new_para.style = style
    return new_para

def main():
    doc_path = 'reyvan final.docx'
    win_out_path = '/run/media/tanesheva/6AE4F887E4F85733/Users/haram/Downloads/reyvan final.docx'
    
    print(f"Loading {doc_path}...")
    doc = docx.Document(doc_path)
    
    # -------------------------------------------------------------------------
    # 1. FIX BAB 3: CAPTIONS, SUBBAB HEADINGS & IN-TEXT REFERENCES
    # -------------------------------------------------------------------------
    print("1. Updating Bab 3 Captions and Headings...")
    
    # Find P473 (the paragraph with image5.png)
    for i, p in enumerate(doc.paragraphs):
        # Look for image5 in paragraph
        if len(p._element.xpath('.//a:blip')) > 0 and 465 < i < 480:
            blip = p._element.xpath('.//a:blip/@r:embed')[0]
            rel = doc.part.rels[blip]
            if 'image5' in rel.target_ref:
                print(f"   Found image5 (Middleware Architecture) at P{i}")
                # Check next paragraph
                next_p = doc.paragraphs[i+1]
                if not next_p.text.startswith("Gambar 3."):
                    # Insert caption after image5!
                    cap_p = insert_paragraph_after(p, "Gambar 3. 9 Arsitektur Middleware Sistem Smart Assistant Lecturer", style='Caption')
                    print("   Inserted caption: Gambar 3. 9 Arsitektur Middleware Sistem Smart Assistant Lecturer")
                    
                    # Also insert Heading 3 above image5
                    prev_p = doc.paragraphs[i-1]
                    # We can insert heading before p by inserting after prev_p
                    h3_p = insert_paragraph_after(prev_p, "3.3.3. Perancangan Arsitektur Middleware Sistem", style='Heading 3')
                    print("   Inserted Heading 3: 3.3.3. Perancangan Arsitektur Middleware Sistem")
                break
                
    # Update text references and subsequent headings/captions in Bab 3
    for i, p in enumerate(doc.paragraphs):
        # P474 reference
        if "Berdasarkan Gambar 3.2, lapisan middleware mengorkestrasikan empat sub-modul utama secara" in p.text:
            p.text = p.text.replace("Berdasarkan Gambar 3.2,", "Berdasarkan Gambar 3.9,")
            print("   Updated reference to Gambar 3.9 in middleware text")
            
        # Heading 3 Struktur Prompt Modular
        if p.text.strip() == "Struktur Prompt Modular" and p.style.name == 'Heading 3':
            p.text = "3.3.4. Struktur Prompt Modular"
            print("   Updated Heading to 3.3.4. Struktur Prompt Modular")
            
        # Caption Gambar 3. 2 Struktur Prompt Modular -> Gambar 3. 10
        if p.text.strip() == "Gambar 3. 2 Struktur Prompt Modular":
            p.text = "Gambar 3. 10 Struktur Prompt Modular"
            print("   Updated Caption to Gambar 3. 10 Struktur Prompt Modular")
            
        # In-text reference to Gambar 3.3 for prompt modular
        if "Berdasarkan Gambar 3.3, rancangan struktur prompt modular dibangun secara terkompartementalisas" in p.text:
            p.text = p.text.replace("Berdasarkan Gambar 3.3,", "Berdasarkan Gambar 3.10,")
            print("   Updated in-text reference to Gambar 3.10")
            
        # Heading 3 Perancangan Basis Data (ERD)
        if p.text.strip() == "Perancangan Basis Data (Entity Relationship Diagram - Supabase)" and p.style.name == 'Heading 3':
            p.text = "3.3.5. Perancangan Basis Data (Entity Relationship Diagram - Supabase)"
            print("   Updated Heading to 3.3.5. Perancangan Basis Data")
            
        # ERD In-text and Caption
        if "disajikan melalui Entity Relationship Diagram (ERD) pada Gambar 3.10 berikut:" in p.text:
            p.text = p.text.replace("Gambar 3.10 berikut:", "Gambar 3.11 berikut:")
            print("   Updated in-text reference to Gambar 3.11 for ERD")
        if p.text.strip() == "Gambar 3. 10 Entity Relationship Diagram (ERD) Supabase":
            p.text = "Gambar 3. 11 Entity Relationship Diagram (ERD) Supabase"
            print("   Updated Caption to Gambar 3. 11 Entity Relationship Diagram (ERD) Supabase")
            
        # Heading 3 Sequence Diagram
        if p.text.strip() == "Perancangan Sequence Diagram" and p.style.name == 'Heading 3':
            p.text = "3.3.6. Perancangan Sequence Diagram"
            print("   Updated Heading to 3.3.6. Perancangan Sequence Diagram")
            
        # Sequence Diagram 1
        if "Sequence Diagram pertama (Gambar 3.11)" in p.text:
            p.text = p.text.replace("(Gambar 3.11)", "(Gambar 3.12)")
            print("   Updated in-text reference to Gambar 3.12")
        if p.text.strip() == "Gambar 3. 11 Sequence Diagram Use Case Pembuatan Tugas dan Knowledge Grounding":
            p.text = "Gambar 3. 12 Sequence Diagram Use Case Pembuatan Tugas dan Knowledge Grounding"
            print("   Updated Caption to Gambar 3. 12")
            
        # Sequence Diagram 2
        if "Sequence Diagram kedua (Gambar 3.12)" in p.text:
            p.text = p.text.replace("(Gambar 3.12)", "(Gambar 3.13)")
            print("   Updated in-text reference to Gambar 3.13")
        if p.text.strip() == "Gambar 3. 12 Sequence Diagram Use Case Submisi Jawaban dan Evaluasi AI":
            p.text = "Gambar 3. 13 Sequence Diagram Use Case Submisi Jawaban dan Evaluasi AI"
            print("   Updated Caption to Gambar 3. 13")
            
        # Sequence Diagram 3
        if "Sequence Diagram ketiga (Gambar 3.13)" in p.text:
            p.text = p.text.replace("(Gambar 3.13)", "(Gambar 3.14)")
            print("   Updated in-text reference to Gambar 3.14")
        if p.text.strip() == "Gambar 3. 13 Sequence Diagram Use Case Validasi dan Override Nilai Manual Dosen":
            p.text = "Gambar 3. 14 Sequence Diagram Use Case Validasi dan Override Nilai Manual Dosen"
            print("   Updated Caption to Gambar 3. 14")

    # Remove duplicate consecutive prompt reference paragraph if exists
    for i in range(len(doc.paragraphs)-1):
        if doc.paragraphs[i].text.startswith("Berdasarkan Gambar 3.10, rancangan struktur prompt") and \
           doc.paragraphs[i+1].text.startswith("Berdasarkan Gambar 3.10, rancangan struktur prompt"):
            doc.paragraphs[i+1].text = ""
            print("   Removed duplicate prompt reference paragraph.")

    # -------------------------------------------------------------------------
    # 2. UPDATE DAFTAR GAMBAR (FRONT MATTER)
    # -------------------------------------------------------------------------
    print("2. Updating DAFTAR GAMBAR in front matter...")
    
    # Complete, perfect list of all 21 figures in the thesis
    complete_figures = [
        "Gambar 2. 1 Arsitektur Transformer (Vaswani et al., 2017)\t21",
        "Gambar 2. 2 Arsitektur Middleware untuk Integrasi AI pada Platform Penilaian (Claes, 2025)\t26",
        "Gambar 3. 1 Use Case Diagram Smart Assistant Lecturer (Standar UML 2.5)\t36",
        "Gambar 3. 2 Activity Diagram Use Case Pembuatan Tugas & Grounding Context (/dosen/buat-tugas)\t38",
        "Gambar 3. 3 Activity Diagram Use Case Pengelolaan Rubrik Penilaian (/dosen/buat-tugas)\t39",
        "Gambar 3. 4 Activity Diagram Use Case Monitoring Dashboard Submisi (/dosen)\t40",
        "Gambar 3. 5 Activity Diagram Use Case Review Log Justifikasi CoT AI (/dosen/validasi/[id])\t41",
        "Gambar 3. 6 Activity Diagram Use Case Koreksi & Override Nilai Manual Dosen (/dosen/validasi/[id])\t42",
        "Gambar 3. 7 Activity Diagram Use Case Unggah Berkas Dokumen Jawaban Mahasiswa (/tugas/[id])\t43",
        "Gambar 3. 8 Activity Diagram Use Case Peninjauan Umpan Balik Formatif & Skor (/tugas/[id])\t44",
        "Gambar 3. 9 Arsitektur Middleware Sistem Smart Assistant Lecturer\t45",
        "Gambar 3. 10 Struktur Prompt Modular\t46",
        "Gambar 3. 11 Entity Relationship Diagram (ERD) Supabase\t48",
        "Gambar 3. 12 Sequence Diagram Use Case Pembuatan Tugas dan Knowledge Grounding\t51",
        "Gambar 3. 13 Sequence Diagram Use Case Submisi Jawaban dan Evaluasi AI\t52",
        "Gambar 3. 14 Sequence Diagram Use Case Validasi dan Override Nilai Manual Dosen\t53",
        "Gambar 4. 1 Halaman /dosen/buat-tugas\t58",
        "Gambar 4. 2 Halaman /dosen\t59",
        "Gambar 4. 3 Halaman /dosen/validasi/[id]\t60",
        "Gambar 4. 4 Halaman mahasiswa/tugas/[id]\t61",
        "Gambar 4. 5 Grafik Perbandingan Performa Skema Parameter Penilaian AI (Binary Scoring vs 3-Point Partial Credit)\t70"
    ]

    # Find where DAFTAR GAMBAR starts
    dg_start_idx = None
    for i, p in enumerate(doc.paragraphs):
        if p.text.strip() == "DAFTAR GAMBAR" and p.style.name.startswith("Heading"):
            dg_start_idx = i
            break
            
    if dg_start_idx is not None:
        print(f"   Found DAFTAR GAMBAR header at P{dg_start_idx}")
        # Find next section header (e.g. LAMPIRAN or BAB 1)
        dg_end_idx = None
        for i in range(dg_start_idx + 1, dg_start_idx + 30):
            if doc.paragraphs[i].style.name.startswith("Heading 1") and doc.paragraphs[i].text.strip() != "":
                dg_end_idx = i
                break
                
        print(f"   DAFTAR GAMBAR span: P{dg_start_idx+1} to P{dg_end_idx}")
        
        # Overwrite existing paragraphs with our new list
        curr_p_idx = dg_start_idx + 1
        for fig_text in complete_figures:
            if curr_p_idx < dg_end_idx:
                doc.paragraphs[curr_p_idx].text = fig_text
                doc.paragraphs[curr_p_idx].style = 'table of figures'
                curr_p_idx += 1
            else:
                # Need to insert
                prev_p = doc.paragraphs[curr_p_idx - 1]
                new_p = insert_paragraph_after(prev_p, fig_text, style='table of figures')
                curr_p_idx += 1
                
        print(f"   Updated {len(complete_figures)} figure items into DAFTAR GAMBAR!")

    print(f"Saving to {doc_path}...")
    doc.save(doc_path)
    
    print(f"Saving to Windows path: {win_out_path}...")
    try:
        doc.save(win_out_path)
        print("   Saved directly to Windows partition successfully!")
    except Exception as e:
        print(f"   Warning saving to Windows: {e}")

    print("SYNC COMPLETED SUCCESSFULLY!")

if __name__ == "__main__":
    main()
