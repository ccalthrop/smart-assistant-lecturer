import os
import docx

DIAGRAMS_DIR = 'docs/06_revisi_sidang_akhir/diagrams'

def replace_blob(doc, target_substr, png_filename):
    path = os.path.join(DIAGRAMS_DIR, png_filename)
    with open(path, 'rb') as f:
        data = f.read()
    replaced = False
    for rId, rel in doc.part.rels.items():
        if target_substr in rel.target_ref:
            rel.target_part._blob = data
            print(f"   Replaced {rel.target_ref} <- {png_filename}")
            replaced = True
    if not replaced:
        print(f"   WARNING: {target_substr} not found in rels!")

def main():
    doc_path = 'reyvan final.docx'
    win_out_path = '/run/media/tanesheva/6AE4F887E4F85733/Users/haram/Downloads/reyvan final.docx'
    
    print(f"Loading {doc_path}...")
    doc = docx.Document(doc_path)

    # 1. Replace all 12 regenerated diagram images
    print("1. Replacing diagram image blobs with exact src-aligned diagrams...")
    replace_blob(doc, 'image16.png', 'uml_usecase_standard.png')
    replace_blob(doc, 'image17.png', 'ad_uc1_buat_tugas.png')
    replace_blob(doc, 'image18.png', 'ad_uc2_kelola_rubrik.png')
    replace_blob(doc, 'image19.png', 'ad_uc3_dashboard.png')
    replace_blob(doc, 'image20.png', 'ad_uc4_review_cot.png')
    replace_blob(doc, 'image21.png', 'ad_uc5_override_nilai.png')
    replace_blob(doc, 'image22.png', 'ad_uc6_unggah_jawaban.png')
    replace_blob(doc, 'image23.png', 'ad_uc7_lihat_feedback.png')
    replace_blob(doc, 'image24.png', 'erd_supabase_standard.png')
    replace_blob(doc, 'image7.png', 'seq_1_buat_tugas.png')
    replace_blob(doc, 'image8.png', 'seq_2_submit_grade.png')
    replace_blob(doc, 'image9.png', 'seq_3_validasi_override.png')

    # 2. Update routes & descriptions in paragraphs
    print("2. Updating route paths and descriptions to match src/app/...")
    for i, p in enumerate(doc.paragraphs):
        t = p.text
        
        if "mencakup 5 tabel utama (assignments, rubrics, submissions, rubric_scores, dan grading_jobs)" in t:
            p.text = t.replace(
                "mencakup 5 tabel utama (assignments, rubrics, submissions, rubric_scores, dan grading_jobs)",
                "mencakup 4 tabel utama yang digunakan dalam alur utama aplikasi (assignments, rubrics, submissions, dan rubric_scores)"
            )
            print(f"   Updated P{i} (4 tables in 3.1)")

        if "Portal Mahasiswa (/tugas/[id])" in t:
            p.text = t.replace("Portal Mahasiswa (/tugas/[id])", "Portal Mahasiswa (/mahasiswa dan /mahasiswa/hasil/[id])")
            print(f"   Updated P{i} (Portal Mahasiswa route)")

        if "Halaman /tugas/[id]: Mahasiswa mengunggah berkas dokumen jawaban" in t:
            p.text = "Halaman /mahasiswa: Mahasiswa mengunggah berkas dokumen jawaban (.pdf, .docx, .txt) atau memasukkan teks jawaban langsung."
            print(f"   Updated P{i} (/mahasiswa upload)")

        if "Halaman /tugas/[id]: Mahasiswa melihat visualisasi skor sementara dan rincian umpan balik" in t:
            p.text = "Halaman /mahasiswa/hasil/[id]: Mahasiswa melihat visualisasi skor capaian dan rincian umpan balik formatif per aspek secara responsif."
            print(f"   Updated P{i} (/mahasiswa/hasil/[id])")

        if "Activity Diagram Use Case Unggah Berkas Dokumen Jawaban Mahasiswa (/tugas/[id])" in t:
            p.text = t.replace("(/tugas/[id])", "(/mahasiswa)")
            print(f"   Updated P{i} (Gambar 3.7 route)")

        if "Activity Diagram Use Case Peninjauan Umpan Balik Formatif & Skor (/tugas/[id])" in t:
            p.text = t.replace("(/tugas/[id])", "(/mahasiswa/hasil/[id])")
            print(f"   Updated P{i} (Gambar 3.8 route)")

        if "Sequence Diagram 2: Tahap Submisi Mahasiswa dan Pipeline Evaluasi AI Engine (/tugas/[id])" in t:
            p.text = "Sequence Diagram Use Case Submisi Jawaban (/mahasiswa -> /api/submit) dan Evaluasi AI (/mahasiswa/hasil/[id] -> /api/grade)"
            print(f"   Updated P{i} (Sequence 2 desc)")

        if "Sequence Diagram 1: Tahap Pembuatan Tugas dan Grounding Dosen (/dosen/buat-tugas)" in t:
            p.text = "Sequence Diagram Use Case Pembuatan Tugas dan Knowledge Grounding (/dosen/buat-tugas)"
            print(f"   Updated P{i} (Sequence 1 desc)")

        if "Sequence Diagram 3: Tahap Validasi, Review CoT, dan Override Nilai Manual Dosen (/dosen/validasi/[id])" in t:
            p.text = "Sequence Diagram Use Case Validasi dan Override Nilai Manual Dosen (/dosen/validasi/[id])"
            print(f"   Updated P{i} (Sequence 3 desc)")

        if "Sequence Diagram pertama (Gambar 3.12) menggambarkan alur kerja Dosen Pengampu saat membuat tugas dan grounding acuan." in t:
            p.text = "Sequence Diagram pertama (Gambar 3.12) menggambarkan alur kerja Dosen Pengampu saat membuat tugas dan menyimpan rubrik langsung ke Supabase Client SDK."

        if "Sequence Diagram kedua (Gambar 3.13) menggambarkan alur kerja Mahasiswa saat mengunggah berkas jawaban dan inferensi pipeline AI." in t:
            p.text = "Sequence Diagram kedua (Gambar 3.13) menggambarkan alur kerja Mahasiswa melalui dua endpoint berurutan: POST /api/submit untuk unggah berkas dan ekstraksi teks, dilanjutkan dengan POST /api/grade saat membuka /mahasiswa/hasil/[id] untuk inferensi Groq API."

        if "Sequence Diagram ketiga (Gambar 3.14) menggambarkan alur kerja Dosen Pengampu saat validasi, review log CoT, dan override nilai manual." in t:
            p.text = "Sequence Diagram ketiga (Gambar 3.14) menggambarkan alur kerja Dosen Pengampu saat meninjau log CoT AI dan melakukan koreksi/override nilai manual langsung melalui Supabase Client SDK."

        if "Antarmuka Portal Mahasiswa (/tugas/[id]):" in t:
            p.text = "Antarmuka Portal Mahasiswa (/mahasiswa):"
            print(f"   Updated P{i} (Bab 4.1 Portal Mahasiswa)")

        if "Gambar 4. 4 Halaman mahasiswa/tugas/[id]" in t:
            p.text = t.replace("Halaman mahasiswa/tugas/[id]", "Halaman Portal Mahasiswa (/mahasiswa)")
            print(f"   Updated P{i} (Gambar 4.4 caption)")

    # 3. Update Kamus Data ERD (P503 to P545)
    print("3. Updating Kamus Data ERD (P503-P545) to exact 4 Supabase tables...")
    kamus_data = [
        ("Spesifikasi Atribut dan Kamus Data Supabase (4 Tabel Relasional Aktif):", None),
        ("Tabel assignments (Data Utama Tugas Dosen)", None),
        ("id (UUID, Primary Key): Identifikasi unik tugas.", None),
        ("course_code (VARCHAR): Kode mata kuliah (contoh: IF204).", None),
        ("title (VARCHAR): Judul tugas esai / praktikum.", None),
        ("model (VARCHAR): Nama model LLM (contoh: openai/gpt-oss-120b).", None),
        ("due_date (TIMESTAMPTZ): Tenggat waktu pengumpulan tugas (opsional/nullable).", None),
        ("question (TEXT): Naskah soal esai atau instruksi praktikum.", None),
        ("reference_context (TEXT): Konteks acuan Knowledge Grounding (kunci jawaban, skema tabel, & toleransi dosen).", None),
        ("created_at (TIMESTAMPTZ): Timestamp pembuatan tugas.", None),
        ("Tabel rubrics (Data Rubrik Penilaian Dosen)", None),
        ("id (UUID, Primary Key): Identifikasi unik aspek rubrik.", None),
        ("assignment_id (UUID, Foreign Key -> assignments.id): Relasi ke tugas terkait.", None),
        ("aspect_name (VARCHAR): Nama aspek penilaian (contoh: 'CREATE DATABASE').", None),
        ("weight (NUMERIC): Bobot persentase aspek (akumulasi total harus 100%).", None),
        ("description (TEXT): Deskripsi indikator penilaian bergradasi (Skor 0, 50, 100).", None),
        ("Tabel submissions (Data Submisi Mahasiswa & Hasil Penilaian)", None),
        ("id (UUID, Primary Key): Identifikasi unik dokumen submisi.", None),
        ("assignment_id (UUID, Foreign Key -> assignments.id): Relasi ke tugas.", None),
        ("nim (VARCHAR): Nomor Induk Mahasiswa.", None),
        ("student_name (VARCHAR): Nama lengkap mahasiswa.", None),
        ("file_path (TEXT): Path lokasi berkas di bucket Storage Supabase ('student-submissions').", None),
        ("raw_answer_text (TEXT): Teks jawaban gabungan/ekstraksi dari dokumen (.pdf/.docx/.txt).", None),
        ("ai_score (NUMERIC): Nilai total terbobot awal hasil evaluasi model AI.", None),
        ("final_score (NUMERIC): Nilai akhir resmi (berisi skor AI atau skor hasil override manual dosen).", None),
        ("status (VARCHAR): Status validasi submisi ('Graded' atau 'Overridden').", None),
        ("cot_log (TEXT): Log narasi penalaran Chain-of-Thought (global_reasoning) dari AI.", None),
        ("created_at (TIMESTAMPTZ): Waktu mahasiswa mengumpulkan jawaban.", None),
        ("Tabel rubric_scores (Data Rincian Skor & Feedback per Aspek)", None),
        ("id (UUID, Primary Key): Identifikasi unik rincian skor aspek.", None),
        ("submission_id (UUID, Foreign Key -> submissions.id): Relasi ke dokumen submisi.", None),
        ("aspect_name (VARCHAR): Nama aspek kriteria yang dinilai.", None),
        ("score (NUMERIC): Skor terbobot aspek tersebut (hasil AI atau hasil slider override dosen).", None),
        ("feedback_text (TEXT): Narasi umpan balik formatif spesifik dari AI untuk aspek tersebut.", None),
        ("Perancangan kardinalitas basis data Supabase meliputi relasi One-to-Many (1:N) dari tabel assignments ke tabel rubrics, relasi One-to-Many (1:N) dari assignments ke tabel submissions, serta relasi One-to-Many (1:N) dari tabel submissions ke tabel rubric_scores.", "Normal")
    ]

    # Locate P503 ("Spesifikasi Atribut dan Kamus Data Supabase:") and P545 ("Perancangan kardinalitas basis data")
    start_kd = None
    end_kd = None
    for i, p in enumerate(doc.paragraphs):
        if "Spesifikasi Atribut dan Kamus Data Supabase:" in p.text:
            start_kd = i
        if start_kd is not None and "Perancangan kardinalitas basis data Supabase meliputi" in p.text:
            end_kd = i
            break

    if start_kd is not None and end_kd is not None:
        print(f"   Kamus Data span: P{start_kd} to P{end_kd} ({end_kd - start_kd + 1} paragraphs)")
        # Replace contents cleanly
        span_len = end_kd - start_kd + 1
        # First clear all paragraphs in span
        for idx in range(start_kd, end_kd + 1):
            doc.paragraphs[idx].text = ""
            
        for k_idx, (new_txt, new_style) in enumerate(kamus_data):
            target_idx = start_kd + k_idx
            if target_idx <= end_kd:
                doc.paragraphs[target_idx].text = new_txt
                if new_style:
                    doc.paragraphs[target_idx].style = new_style
            else:
                # We have more lines than old span, shouldn't happen since 35 < 43, but just in case
                pass
        # Remove empty leftover paragraphs in span so there are no blank gaps
        for idx in range(end_kd, start_kd + len(kamus_data) - 1, -1):
            p_elm = doc.paragraphs[idx]._element
            p_elm.getparent().remove(p_elm)
        print("   Kamus Data updated cleanly without blank gaps!")

    # 4. Update Table 8 (Code snippet in Bab 4.2) to match actual src/app/api/grade/route.ts
    print("4. Updating Table 8 code snippet...")
    if len(doc.tables) > 8:
        t8 = doc.tables[8]
        cell_text = t8.rows[0].cells[0].text
        if "src/app/api/grade/route.ts" in cell_text:
            t8.rows[0].cells[0].text = (
                '// Location: src/app/api/grade/route.ts (Potongan Logika Utama Orchestrator)\n'
                'export async function POST(req: NextRequest) {\n'
                '  const { submissionId } = await req.json();\n'
                '  const supabase = createAdminClient();\n\n'
                '  // A. Ambil Data Jawaban, Tugas, dan Rubrik dari Supabase\n'
                '  const { data: submission } = await supabase.from("submissions").select("id, assignment_id, raw_answer_text, nim, student_name").eq("id", submissionId).single();\n'
                '  const { data: assignment } = await supabase.from("assignments").select("id, title, question, reference_context, model").eq("id", submission.assignment_id).single();\n'
                '  const { data: rubrics } = await supabase.from("rubrics").select("aspect_name, weight, description").eq("assignment_id", assignment.id);\n\n'
                '  // B. Rakit Prompt Modular via Sub-Modul Assembler\n'
                '  const prompt = composeGradingPrompt({\n'
                '    assignmentTitle: assignment.title,\n'
                '    assignmentInstructions: null,\n'
                '    soalEsai: assignment.question,\n'
                '    contextGrounding: assignment.reference_context,\n'
                '    studentAnswer: submission.raw_answer_text || "",\n'
                '    rubrics: rubrics.map(r => ({ aspect: r.aspect_name, weight: r.weight, description: r.description }))\n'
                '  });\n\n'
                '  // C. Eksekusi Inferensi API ke Groq Cloud (Model GPT-OSS 120B)\n'
                '  const provider = getLLMProvider({ provider: "groq", model: assignment.model });\n'
                '  const providerRawOutput = await provider.gradeEssay({ prompt });\n\n'
                '  // D. Parsing Respons JSON & Rekonsiliasi Skor\n'
                '  const parsedResult = parseLLMResponse(providerRawOutput);\n'
                '  const normalizedRubric = reconcileRubricScores(rubricDefinitions, parsedResult.rubric, parsedResult.holistic.score);\n'
                '  const calculatedTotalScore = computeWeightedTotal(normalizedRubric);\n\n'
                '  // E. Simpan Log Hasil Evaluasi ke Basis Data Supabase\n'
                '  await supabase.from("submissions").update({ ai_score: calculatedTotalScore, final_score: calculatedTotalScore, cot_log: parsedResult.global_reasoning }).eq("id", submission.id);\n'
                '  await supabase.from("rubric_scores").insert(aspectScores);\n\n'
                '  return NextResponse.json({ success: true });\n'
                '}'
            )
            print("   Updated Table 8 code snippet to match actual src/app/api/grade/route.ts!")

    print(f"Saving to {doc_path}...")
    doc.save(doc_path)
    print(f"Saving directly to Windows Downloads: {win_out_path}...")
    try:
        doc.save(win_out_path)
        print("   Saved directly to Windows partition successfully!")
    except Exception as e:
        print(f"   Warning saving to Windows: {e}")

    print("100% SYNCHRONIZATION WITH SRC/ COMPLETE!")

if __name__ == "__main__":
    main()
