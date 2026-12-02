import os
import subprocess
import graphviz

DIAGRAMS_DIR = 'docs/06_revisi_sidang_akhir/diagrams'
os.makedirs(DIAGRAMS_DIR, exist_ok=True)
ACTOR_PNG = os.path.abspath(os.path.join(DIAGRAMS_DIR, 'actor.png'))

def render_svg_to_png(svg_content, png_path, width=2400):
    svg_path = png_path.replace('.png', '.svg')
    with open(svg_path, 'w', encoding='utf-8') as f:
        f.write(svg_content)
    subprocess.run(['rsvg-convert', '-w', str(width), svg_path, '-o', png_path], check=True)
    os.remove(svg_path)
    print(f"Rendered {png_path}")

# ==============================================================================
# 1. USE CASE DIAGRAM (UML 2.5 STANDARD - ACCURATE ROUTES)
# ==============================================================================
def build_use_case():
    dot = graphviz.Digraph('UseCaseDiagram', format='png')
    dot.attr(rankdir='LR', size='12,8', dpi='300', fontname='Arial')
    dot.attr('node', fontname='Arial')
    dot.attr('edge', fontname='Arial', color='#334155', penwidth='1.5', arrowhead='none')

    dot.node('dosen', '<<Actor>>\nDosen Pengampu', shape='none', image=ACTOR_PNG, labelloc='b', fontsize='14', fontcolor='#0f172a')
    dot.node('mahasiswa', '<<Actor>>\nMahasiswa', shape='none', image=ACTOR_PNG, labelloc='b', fontsize='14', fontcolor='#0f172a')

    with dot.subgraph(name='cluster_system') as sys:
        sys.attr(label='System Boundary: Smart Assistant Lecturer (SAL)', fontname='Arial Bold', fontsize='16', color='#0f172a', penwidth='2', style='rounded', bgcolor='#f8fafc', margin='25')
        sys.attr('node', shape='ellipse', style='filled', fillcolor='#ffffff', color='#1e293b', penwidth='1.5', fontsize='12', margin='0.15,0.08')
        sys.node('uc1', 'Buat Tugas & Grounding Context\n(/dosen/buat-tugas)')
        sys.node('uc2', 'Kelola Rubrik Penilaian\n(/dosen/buat-tugas)')
        sys.node('uc3', 'Lihat Dashboard Rekapitulasi Submisi\n(/dosen)')
        sys.node('uc4', 'Review Log Penalaran CoT AI\n(/dosen/validasi/[id])')
        sys.node('uc5', 'Koreksi & Override Nilai Manual\n(/dosen/validasi/[id])')
        sys.node('uc6', 'Unggah Berkas Jawaban & Submit\n(/mahasiswa)')
        sys.node('uc7', 'Lihat Skor & Umpan Balik AI\n(/mahasiswa/hasil/[id])')

    dot.edge('dosen', 'uc1')
    dot.edge('dosen', 'uc2')
    dot.edge('dosen', 'uc3')
    dot.edge('dosen', 'uc4')
    dot.edge('dosen', 'uc5')

    dot.edge('uc6', 'mahasiswa')
    dot.edge('uc7', 'mahasiswa')

    out_base = os.path.join(DIAGRAMS_DIR, 'uml_usecase_standard')
    dot.render(out_base, cleanup=True)
    print(f"Rendered {out_base}.png")

# ==============================================================================
# 2. 7 ACTIVITY DIAGRAMS (UML 2.5 STANDARD - ACCURATE CODE LOGIC)
# ==============================================================================
def make_activity_diagram(filename, title, actor_name, actor_steps, system_steps, edges):
    dot = graphviz.Digraph(filename, format='png')
    dot.attr(rankdir='TB', size='8,10', dpi='300', fontname='Arial')
    dot.attr('node', fontname='Arial', fontsize='11')
    dot.attr('edge', fontname='Arial', fontsize='10', color='#334155', penwidth='1.5')
    
    dot.attr(label=f'Activity Diagram: {title}\n ', labelloc='t', fontname='Arial Bold', fontsize='14')

    with dot.subgraph(name='cluster_actor') as a:
        a.attr(label=actor_name, fontname='Arial Bold', fontsize='12', bgcolor='#f8fafc', color='#64748b', style='rounded', margin='15')
        for nid, lbl in actor_steps:
            if nid.startswith('start'):
                a.node(nid, '', shape='circle', style='filled', fillcolor='#0f172a', width='0.3', height='0.3')
            elif nid.startswith('end'):
                a.node(nid, '', shape='doublecircle', style='filled', fillcolor='#0f172a', width='0.3', height='0.3')
            else:
                a.node(nid, lbl, shape='box', style='rounded,filled', fillcolor='#ffffff', color='#334155', penwidth='1.2', margin='0.15,0.08')

    with dot.subgraph(name='cluster_system') as s:
        s.attr(label='Sistem Smart Assistant Lecturer (SAL)', fontname='Arial Bold', fontsize='12', bgcolor='#eff6ff', color='#3b82f6', style='rounded', margin='15')
        for nid, lbl in system_steps:
            if nid.startswith('start'):
                s.node(nid, '', shape='circle', style='filled', fillcolor='#0f172a', width='0.3', height='0.3')
            elif nid.startswith('end'):
                s.node(nid, '', shape='doublecircle', style='filled', fillcolor='#0f172a', width='0.3', height='0.3')
            elif nid.startswith('dec'):
                s.node(nid, lbl, shape='diamond', style='filled', fillcolor='#ffffff', color='#2563eb', penwidth='1.2', width='0.8', height='0.5')
            else:
                s.node(nid, lbl, shape='box', style='rounded,filled', fillcolor='#ffffff', color='#1d4ed8', penwidth='1.2', margin='0.15,0.08')

    for src, dst, *lbl in edges:
        elbl = lbl[0] if lbl else ''
        dot.edge(src, dst, label=elbl)

    out_base = os.path.join(DIAGRAMS_DIR, filename)
    dot.render(out_base, cleanup=True)
    print(f"Rendered {out_base}.png")

def build_activity_diagrams():
    # UC1: Buat Tugas & Grounding Context
    make_activity_diagram(
        'ad_uc1_buat_tugas',
        'Use Case Pembuatan Tugas & Grounding Context (/dosen/buat-tugas)',
        'Dosen Pengampu',
        [
            ('start', ''),
            ('act1', 'Buka Halaman /dosen/buat-tugas'),
            ('act2', 'Input Kode Matkul, Judul, Model LLM,\nSoal Esai, & Referensi Grounding'),
            ('act3', 'Klik \"Kunci & Publikasikan Tugas\"'),
            ('act4', 'Menerima Alert Sukses & Redirect ke /dosen')
        ],
        [
            ('s1', 'Validasi Kelengkapan Form (Required Fields)'),
            ('dec1', 'Form Valid?'),
            ('s2', 'Supabase Client SDK:\nINSERT INTO assignments (course_code, title, model, question, reference_context)'),
            ('end', '')
        ],
        [
            ('start', 'act1'), ('act1', 'act2'), ('act2', 'act3'), ('act3', 's1'),
            ('s1', 'dec1'), ('dec1', 's2', '[Valid]'), ('dec1', 'act2', '[Tidak Valid]'),
            ('s2', 'act4'), ('act4', 'end')
        ]
    )

    # UC2: Kelola Rubrik Penilaian
    make_activity_diagram(
        'ad_uc2_kelola_rubrik',
        'Use Case Pengelolaan Rubrik Penilaian (/dosen/buat-tugas)',
        'Dosen Pengampu',
        [
            ('start', ''),
            ('act1', 'Pilih Preset Template atau Tambah Baris Rubrik'),
            ('act2', 'Definisikan Nama Aspek, Bobot (%),\n& Deskripsi Kriteria (0, 50, 100)'),
            ('act3', 'Klik Submit Publikasikan Tugas'),
            ('act4', 'Rubrik Tersimpan & Aktif')
        ],
        [
            ('s1', 'Hitung totalWeight Secara Real-Time'),
            ('dec1', 'totalWeight == 100%?'),
            ('s2', 'Tampilkan Peringatan & Disable Tombol Submit'),
            ('s3', 'Supabase Client SDK:\nINSERT INTO rubrics (assignment_id, aspect_name, weight, description)'),
            ('end', '')
        ],
        [
            ('start', 'act1'), ('act1', 'act2'), ('act2', 's1'), ('s1', 'dec1'),
            ('dec1', 's2', '[Tidak]'), ('s2', 'act2'),
            ('dec1', 'act3', '[Ya (100%)]'), ('act3', 's3'), ('s3', 'act4'), ('act4', 'end')
        ]
    )

    # UC3: Dashboard Monitoring
    make_activity_diagram(
        'ad_uc3_dashboard',
        'Use Case Monitoring Dashboard Submisi (/dosen)',
        'Dosen Pengampu',
        [
            ('start', ''),
            ('act1', 'Buka Halaman Dashboard (/dosen)'),
            ('act2', 'Pilih Tugas Aktif dari Daftar Tugas'),
            ('act3', 'Tinjau Statistik Kelas & Tabel Submisi'),
            ('act4', 'Klik \"Ekspor CSV\" (Opsional)'),
            ('end', '')
        ],
        [
            ('s1', 'Supabase Client SDK:\nSELECT * FROM assignments ORDER BY created_at DESC'),
            ('s2', 'Supabase Client SDK:\nSELECT id, nim, student_name, ai_score, final_score, status\nFROM submissions WHERE assignment_id = active.id'),
            ('s3', 'Hitung Rata-rata Kelas & Total Pengumpulan'),
            ('s4', 'Generate & Download File CSV Rekap Nilai')
        ],
        [
            ('start', 'act1'), ('act1', 's1'), ('s1', 's2'), ('s2', 's3'),
            ('s3', 'act3'), ('act3', 'act2'), ('act2', 's2'),
            ('act3', 'act4'), ('act4', 's4'), ('s4', 'end')
        ]
    )

    # UC4: Review Log CoT AI
    make_activity_diagram(
        'ad_uc4_review_cot',
        'Use Case Review Log Penalaran CoT AI (/dosen/validasi/[id])',
        'Dosen Pengampu',
        [
            ('start', ''),
            ('act1', 'Klik Submisi Mahasiswa -> Buka /dosen/validasi/[id]'),
            ('act2', 'Bandingkan raw_answer_text Mahasiswa\ndengan Soal & Referensi Dosen'),
            ('act3', 'Periksa Narasi Penalaran CoT (cot_log)\n& Skor Breakdown per Aspek'),
            ('end', '')
        ],
        [
            ('s1', 'Supabase Client SDK:\nSELECT submissions, assignments, rubrics, & rubric_scores'),
            ('s2', 'Gabungkan Definisi Rubrik dengan Skor Aspek\n& Render Tampilan Lembar Validasi')
        ],
        [
            ('start', 'act1'), ('act1', 's1'), ('s1', 's2'), ('s2', 'act2'), ('act2', 'act3'), ('act3', 'end')
        ]
    )

    # UC5: Koreksi & Override Nilai Manual
    make_activity_diagram(
        'ad_uc5_override_nilai',
        'Use Case Koreksi & Override Nilai Manual (/dosen/validasi/[id])',
        'Dosen Pengampu',
        [
            ('start', ''),
            ('act1', 'Tinjau Skor AI pada Lembar Validasi'),
            ('act2', 'Geser Slider Nilai Aspek atau Klik \"Reset ke Nilai AI\"'),
            ('act3', 'Klik \"Simpan Perubahan Nilai\"'),
            ('act4', 'Menerima Alert Sukses & Redirect ke /dosen')
        ],
        [
            ('dec1', 'Skor Diubah Manual?'),
            ('s1', 'Set isOverridden = TRUE & Hitung totalScore'),
            ('s2', 'Pertahankan isOverridden = FALSE (originalTotal)'),
            ('s3', 'Supabase Client SDK:\nUPDATE rubric_scores SET score = aspect.score'),
            ('s4', 'Supabase Client SDK:\nUPDATE submissions SET final_score, status = \"Overridden\" / \"Graded\"'),
            ('end', '')
        ],
        [
            ('start', 'act1'), ('act1', 'act2'), ('act2', 'dec1'),
            ('dec1', 's1', '[Ya]'), ('dec1', 's2', '[Tidak / Reset]'),
            ('s1', 'act3'), ('s2', 'act3'), ('act3', 's3'), ('s3', 's4'), ('s4', 'act4'), ('act4', 'end')
        ]
    )

    # UC6: Unggah Berkas & Submit Tugas Mahasiswa
    make_activity_diagram(
        'ad_uc6_unggah_jawaban',
        'Use Case Unggah Berkas Jawaban & Submit (/mahasiswa)',
        'Mahasiswa',
        [
            ('start', ''),
            ('act1', 'Buka Portal Mahasiswa (/mahasiswa)'),
            ('act2', 'Pilih Tugas Aktif, Isi NIM, Nama,\n& Unggah Berkas (.pdf/.docx/.txt) atau Teks'),
            ('act3', 'Klik Submit Jawaban')
        ],
        [
            ('s1', 'POST /api/submit (FormData)'),
            ('s2', 'Upload File ke Supabase Storage Bucket\n\"student-submissions\"'),
            ('s3', 'Ekstraksi Teks via parseDocument() (unpdf / mammoth)'),
            ('s4', 'INSERT INTO submissions\n(raw_answer_text, file_path, ai_score: null)'),
            ('s5', 'Return { submissionId } & Redirect ke\n/mahasiswa/hasil/[id]'),
            ('end', '')
        ],
        [
            ('start', 'act1'), ('act1', 'act2'), ('act2', 'act3'), ('act3', 's1'),
            ('s1', 's2'), ('s2', 's3'), ('s3', 's4'), ('s4', 's5'), ('s5', 'end')
        ]
    )

    # UC7: Lihat Skor & Umpan Balik AI
    make_activity_diagram(
        'ad_uc7_lihat_feedback',
        'Use Case Peninjauan Skor & Umpan Balik AI (/mahasiswa/hasil/[id])',
        'Mahasiswa',
        [
            ('start', ''),
            ('act1', 'Masuk ke Halaman /mahasiswa/hasil/[id]'),
            ('act2', 'Tunggu Proses Indikator Evaluasi AI'),
            ('act3', 'Lihat Skor Akhir & Umpan Balik Formatif per Aspek'),
            ('end', '')
        ],
        [
            ('s1', 'Query submissions dari Supabase'),
            ('dec1', 'ai_score === null?'),
            ('s2', 'Panggil POST /api/grade ({ submissionId })'),
            ('s3', 'composeGradingPrompt() + Inferensi Groq API (GPT-OSS 120B)'),
            ('s4', 'parseLLMResponse() + computeWeightedTotal()'),
            ('s5', 'UPDATE submissions (ai_score, final_score, cot_log)\n& INSERT INTO rubric_scores'),
            ('s6', 'Fetch & Render Skor serta Breakdown Feedback')
        ],
        [
            ('start', 'act1'), ('act1', 's1'), ('s1', 'dec1'),
            ('dec1', 's2', '[Belum Dinilai]'), ('dec1', 's6', '[Sudah Dinilai]'),
            ('s2', 'act2'), ('act2', 's3'), ('s3', 's4'), ('s4', 's5'), ('s5', 's6'),
            ('s6', 'act3'), ('act3', 'end')
        ]
    )

# ==============================================================================
# 3. ERD SUPABASE (4 ACTIVE TABLES MATCHING SRC CODE)
# ==============================================================================
def build_erd():
    dot = graphviz.Digraph('ERD_Supabase', format='png')
    dot.attr(rankdir='LR', size='14,10', dpi='300', fontname='Arial')
    dot.attr('node', fontname='Arial', shape='none')
    dot.attr('edge', fontname='Arial', color='#334155', penwidth='1.5')

    dot.node('assignments', '''<
<table border="0" cellborder="1" cellspacing="0" cellpadding="6" bgcolor="#ffffff">
  <tr><td bgcolor="#1e3a8a" colspan="3"><font color="#ffffff"><b>assignments</b> (Tabel Tugas Dosen)</font></td></tr>
  <tr><td bgcolor="#f1f5f9"><b>PK</b></td><td><b>id</b></td><td>UUID</td></tr>
  <tr><td></td><td>course_code</td><td>VARCHAR</td></tr>
  <tr><td></td><td>title</td><td>VARCHAR</td></tr>
  <tr><td></td><td>model</td><td>VARCHAR</td></tr>
  <tr><td></td><td>due_date</td><td>TIMESTAMPTZ</td></tr>
  <tr><td></td><td>question</td><td>TEXT</td></tr>
  <tr><td></td><td>reference_context</td><td>TEXT</td></tr>
  <tr><td></td><td>created_at</td><td>TIMESTAMPTZ</td></tr>
</table>
>''')

    dot.node('rubrics', '''<
<table border="0" cellborder="1" cellspacing="0" cellpadding="6" bgcolor="#ffffff">
  <tr><td bgcolor="#1e3a8a" colspan="3"><font color="#ffffff"><b>rubrics</b> (Kriteria Rubrik)</font></td></tr>
  <tr><td bgcolor="#f1f5f9"><b>PK</b></td><td><b>id</b></td><td>UUID</td></tr>
  <tr><td bgcolor="#f1f5f9"><b>FK</b></td><td><b>assignment_id</b></td><td>UUID</td></tr>
  <tr><td></td><td>aspect_name</td><td>VARCHAR</td></tr>
  <tr><td></td><td>weight</td><td>NUMERIC</td></tr>
  <tr><td></td><td>description</td><td>TEXT</td></tr>
</table>
>''')

    dot.node('submissions', '''<
<table border="0" cellborder="1" cellspacing="0" cellpadding="6" bgcolor="#ffffff">
  <tr><td bgcolor="#1e3a8a" colspan="3"><font color="#ffffff"><b>submissions</b> (Submisi &amp; Nilai)</font></td></tr>
  <tr><td bgcolor="#f1f5f9"><b>PK</b></td><td><b>id</b></td><td>UUID</td></tr>
  <tr><td bgcolor="#f1f5f9"><b>FK</b></td><td><b>assignment_id</b></td><td>UUID</td></tr>
  <tr><td></td><td>nim</td><td>VARCHAR</td></tr>
  <tr><td></td><td>student_name</td><td>VARCHAR</td></tr>
  <tr><td></td><td>file_path</td><td>TEXT</td></tr>
  <tr><td></td><td>raw_answer_text</td><td>TEXT</td></tr>
  <tr><td></td><td>ai_score</td><td>NUMERIC</td></tr>
  <tr><td></td><td>final_score</td><td>NUMERIC</td></tr>
  <tr><td></td><td>status</td><td>VARCHAR</td></tr>
  <tr><td></td><td>cot_log</td><td>TEXT</td></tr>
  <tr><td></td><td>created_at</td><td>TIMESTAMPTZ</td></tr>
</table>
>''')

    dot.node('rubric_scores', '''<
<table border="0" cellborder="1" cellspacing="0" cellpadding="6" bgcolor="#ffffff">
  <tr><td bgcolor="#1e3a8a" colspan="3"><font color="#ffffff"><b>rubric_scores</b> (Skor Aspek)</font></td></tr>
  <tr><td bgcolor="#f1f5f9"><b>PK</b></td><td><b>id</b></td><td>UUID</td></tr>
  <tr><td bgcolor="#f1f5f9"><b>FK</b></td><td><b>submission_id</b></td><td>UUID</td></tr>
  <tr><td></td><td>aspect_name</td><td>VARCHAR</td></tr>
  <tr><td></td><td>score</td><td>NUMERIC</td></tr>
  <tr><td></td><td>feedback_text</td><td>TEXT</td></tr>
</table>
>''')

    dot.edge('assignments', 'rubrics', label=' 1 : N', taillabel='1', headlabel='1..*', fontcolor='#1e3a8a')
    dot.edge('assignments', 'submissions', label=' 1 : N', taillabel='1', headlabel='1..*', fontcolor='#1e3a8a')
    dot.edge('submissions', 'rubric_scores', label=' 1 : N', taillabel='1', headlabel='1..*', fontcolor='#1e3a8a')

    out_base = os.path.join(DIAGRAMS_DIR, 'erd_supabase_standard')
    dot.render(out_base, cleanup=True)
    print(f"Rendered {out_base}.png")

# ==============================================================================
# 4. VECTOR SVG SEQUENCE DIAGRAMS (UML 2.5 STANDARD)
# ==============================================================================
def render_sequence_svg(filename, title, participants, messages, alt_blocks=None):
    """
    participants: list of (id, label, is_actor)
    messages: list of (step_num, src_id, dst_id, label, is_return, is_self)
    alt_blocks: list of (start_step_idx, end_step_idx, condition_label, divider_step_idx, else_label)
    """
    col_w = 340
    left_margin = 140
    top_margin = 90
    header_h = 70
    step_h = 62
    bottom_margin = 80
    
    n_cols = len(participants)
    n_steps = len(messages)
    total_w = left_margin * 2 + (n_cols - 1) * col_w
    total_h = top_margin + header_h + (n_steps + 1) * step_h + bottom_margin

    x_pos = {p[0]: left_margin + i * col_w for i, p in enumerate(participants)}

    svg = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{total_w}" height="{total_h}" viewBox="0 0 {total_w} {total_h}">',
        '<defs>',
        '  <marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">',
        '    <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e293b"/>',
        '  </marker>',
        '  <marker id="arrow-open" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">',
        '    <path d="M 0 1 L 9 5 L 0 9" fill="none" stroke="#475569" stroke-width="1.5"/>',
        '  </marker>',
        '</defs>',
        f'<rect width="100%" height="100%" fill="#ffffff"/>',
        # Title
        f'<text x="{total_w/2}" y="42" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#0f172a">{title}</text>'
    ]

    # Lifelines & Top/Bottom Boxes
    y_line_start = top_margin + header_h
    y_line_end = total_h - bottom_margin
    for pid, plabel, is_actor in participants:
        cx = x_pos[pid]
        # Dashed lifeline
        svg.append(f'<line x1="{cx}" y1="{y_line_start}" x2="{cx}" y2="{y_line_end}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="8,6"/>')
        
        for y_box in [top_margin, y_line_end]:
            if is_actor:
                # Actor stick figure inside header
                svg.append(f'<circle cx="{cx}" cy="{y_box+14}" r="10" fill="#e0e7ff" stroke="#1e3a8a" stroke-width="2"/>')
                svg.append(f'<line x1="{cx}" y1="{y_box+24}" x2="{cx}" y2="{y_box+44}" stroke="#1e3a8a" stroke-width="2"/>')
                svg.append(f'<line x1="{cx-14}" y1="{y_box+32}" x2="{cx+14}" y2="{y_box+32}" stroke="#1e3a8a" stroke-width="2"/>')
                svg.append(f'<line x1="{cx}" y1="{y_box+44}" x2="{cx-12}" y2="{y_box+58}" stroke="#1e3a8a" stroke-width="2"/>')
                svg.append(f'<line x1="{cx}" y1="{y_box+44}" x2="{cx+12}" y2="{y_box+58}" stroke="#1e3a8a" stroke-width="2"/>')
                svg.append(f'<text x="{cx}" y="{y_box+74}" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#0f172a">{plabel}</text>')
            else:
                lines = plabel.replace("&", "&amp;").split('\n')
                bw = 250
                bh = 56
                svg.append(f'<rect x="{cx - bw/2}" y="{y_box}" width="{bw}" height="{bh}" rx="6" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>')
                if len(lines) == 1:
                    svg.append(f'<text x="{cx}" y="{y_box + 34}" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#0f172a">{lines[0]}</text>')
                else:
                    svg.append(f'<text x="{cx}" y="{y_box + 24}" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#0f172a">{lines[0]}</text>')
                    svg.append(f'<text x="{cx}" y="{y_box + 44}" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#334155">{lines[1]}</text>')

    # Alt Blocks
    if alt_blocks:
        for s_idx, e_idx, cond, div_idx, else_cond in alt_blocks:
            y_top = y_line_start + s_idx * step_h - 15
            y_bot = y_line_start + (e_idx + 1) * step_h - 10
            bx = left_margin - 40
            bw = total_w - 2 * left_margin + 80
            svg.append(f'<rect x="{bx}" y="{y_top}" width="{bw}" height="{y_bot - y_top}" fill="none" stroke="#475569" stroke-width="1.5"/>')
            # alt pentagon label
            svg.append(f'<polygon points="{bx},{y_top} {bx+60},{y_top} {bx+60},{y_top+20} {bx+50},{y_top+26} {bx},{y_top+26}" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>')
            svg.append(f'<text x="{bx+26}" y="{y_top+18}" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#0f172a">alt</text>')
            svg.append(f'<text x="{bx+75}" y="{y_top+18}" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#1e3a8a">[{cond}]</text>')
            if div_idx is not None:
                y_div = y_line_start + div_idx * step_h - 15
                svg.append(f'<line x1="{bx}" y1="{y_div}" x2="{bx+bw}" y2="{y_div}" stroke="#475569" stroke-width="1.5" stroke-dasharray="6,4"/>')
                svg.append(f'<text x="{bx+20}" y="{y_div+20}" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#1e3a8a">[{else_cond}]</text>')

    # Messages
    for idx, (step_num, src, dst, label, is_ret, is_self) in enumerate(messages, start=1):
        y = y_line_start + idx * step_h
        x1 = x_pos[src]
        x2 = x_pos[dst]
        txt_label = f"{step_num}. {label}".replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

        if is_self:
            # Self call loop
            loop_w = 55
            loop_h = 26
            svg.append(f'<path d="M {x1} {y-12} L {x1+loop_w} {y-12} L {x1+loop_w} {y+loop_h-12} L {x1+4} {y+loop_h-12}" fill="none" stroke="#1e293b" stroke-width="2" marker-end="url(#arrow)"/>')
            svg.append(f'<text x="{x1+loop_w+10}" y="{y+5}" text-anchor="start" font-family="Arial, sans-serif" font-size="14" fill="#0f172a">{txt_label}</text>')
        else:
            if is_ret:
                svg.append(f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="#475569" stroke-width="1.8" stroke-dasharray="6,4" marker-end="url(#arrow-open)"/>')
            else:
                svg.append(f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="#1e293b" stroke-width="2" marker-end="url(#arrow)"/>')
            
            mid_x = (x1 + x2) / 2
            # White pill behind text so lifeline doesn't cut text
            est_w = len(txt_label) * 7.8 + 16
            svg.append(f'<rect x="{mid_x - est_w/2}" y="{y - 24}" width="{est_w}" height="20" fill="#ffffff" opacity="0.92"/>')
            svg.append(f'<text x="{mid_x}" y="{y - 9}" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#0f172a">{txt_label}</text>')

    svg.append('</svg>')
    out_png = os.path.join(DIAGRAMS_DIR, filename)
    render_svg_to_png('\n'.join(svg), out_png, width=2600)

def build_sequences():
    # Sequence 1: Pembuatan Tugas & Knowledge Grounding (Direct Supabase Client SDK)
    render_sequence_svg(
        'seq_1_buat_tugas.png',
        'Sequence Diagram Use Case Pembuatan Tugas dan Knowledge Grounding',
        [
            ('dosen', 'Dosen Pengampu', True),
            ('fe', 'Frontend\n(/dosen/buat-tugas)', False),
            ('db', 'Supabase Database\n(Client SDK)', False),
        ],
        [
            (1, 'dosen', 'fe', 'Input Matkul, Judul, Model, Soal, Grounding, & Rubrik', False, False),
            (2, 'fe', 'fe', 'Validasi totalWeight == 100%', False, True),
            (3, 'fe', 'db', 'supabase.from("assignments").insert(...)', False, False),
            (4, 'db', 'fe', 'return newAssignment.id', True, False),
            (5, 'fe', 'db', 'supabase.from("rubrics").insert(rubricRows)', False, False),
            (6, 'db', 'fe', 'return status_success', True, False),
            (7, 'fe', 'dosen', 'Alert Sukses & Redirect ke /dosen', True, False),
        ]
    )

    # Sequence 2: Submisi Jawaban & Evaluasi AI (/mahasiswa -> /api/submit -> /mahasiswa/hasil/[id] -> /api/grade)
    render_sequence_svg(
        'seq_2_submit_grade.png',
        'Sequence Diagram Use Case Submisi Jawaban dan Evaluasi AI',
        [
            ('mhs', 'Mahasiswa', True),
            ('fe', 'Frontend\n(/mahasiswa & hasil/[id])', False),
            ('api', 'API Route\n(/api/submit & /api/grade)', False),
            ('supa', 'Supabase\n(Storage & Database)', False),
            ('groq', 'Groq API Cloud\n(GPT-OSS 120B)', False),
        ],
        [
            (1, 'mhs', 'fe', 'Isi NIM, Nama, Jawaban / File (.pdf/.docx) & Submit', False, False),
            (2, 'fe', 'api', 'POST /api/submit (FormData)', False, False),
            (3, 'api', 'supa', 'Upload File ke Bucket "student-submissions"', False, False),
            (4, 'supa', 'api', 'return file_path', True, False),
            (5, 'api', 'api', 'Ekstraksi Teks via parseDocument()', False, True),
            (6, 'api', 'supa', 'INSERT INTO submissions (ai_score: null)', False, False),
            (7, 'supa', 'api', 'return submission.id', True, False),
            (8, 'api', 'fe', 'return { success: true, submissionId }', True, False),
            (9, 'fe', 'fe', 'Redirect ke /mahasiswa/hasil/[id]', False, True),
            (10, 'fe', 'api', 'POST /api/grade ({ submissionId })', False, False),
            (11, 'api', 'supa', 'Fetch submissions, assignments, & rubrics', False, False),
            (12, 'supa', 'api', 'return Context Grounding & Criteria Data', True, False),
            (13, 'api', 'api', 'Rakit Prompt Modular: composeGradingPrompt()', False, True),
            (14, 'api', 'groq', 'POST /v1/chat/completions (JSON Mode)', False, False),
            (15, 'groq', 'api', 'return Structured JSON (CoT + Skor Aspek)', True, False),
            (16, 'api', 'api', 'parseLLMResponse() & computeWeightedTotal()', False, True),
            (17, 'api', 'supa', 'UPDATE submissions & INSERT rubric_scores', False, False),
            (18, 'supa', 'api', 'Status Saved', True, False),
            (19, 'api', 'fe', 'return { success: true }', True, False),
            (20, 'fe', 'mhs', 'Tampilkan Skor & Umpan Balik Formatif AI', True, False),
        ]
    )

    # Sequence 3: Validasi & Override Nilai Manual Dosen (/dosen/validasi/[id])
    render_sequence_svg(
        'seq_3_validasi_override.png',
        'Sequence Diagram Use Case Validasi dan Override Nilai Manual Dosen',
        [
            ('dosen', 'Dosen Pengampu', True),
            ('fe', 'Frontend\n(/dosen/validasi/[id])', False),
            ('db', 'Supabase Database\n(Client SDK)', False),
        ],
        [
            (1, 'dosen', 'fe', 'Buka Halaman Validasi Submisi Mahasiswa', False, False),
            (2, 'fe', 'db', 'SELECT submissions, assignments, rubrics, & rubric_scores', False, False),
            (3, 'db', 'fe', 'return Full Submission & AI CoT Detail', True, False),
            (4, 'fe', 'dosen', 'Tampilkan Jawaban, cot_log AI, & Breakdown Skor', True, False),
            (5, 'dosen', 'fe', 'Pertahankan Skor AI & Klik Simpan', False, False),
            (6, 'fe', 'db', 'UPDATE rubric_scores & submissions (status="Graded")', False, False),
            (7, 'dosen', 'fe', 'Geser Slider Skor Aspek -> isOverridden = true', False, False),
            (8, 'fe', 'db', 'UPDATE rubric_scores (score) & submissions (final_score, status="Overridden")', False, False),
            (9, 'db', 'fe', 'return status_updated', True, False),
            (10, 'fe', 'dosen', 'Tampilkan Alert Sukses & Redirect ke /dosen', True, False),
        ],
        alt_blocks=[
            (5, 8, 'Dosen Menyetujui Nilai AI', 7, 'Dosen Melakukan Override Nilai Manual')
        ]
    )

if __name__ == '__main__':
    build_use_case()
    build_activity_diagrams()
    build_erd()
    build_sequences()
    print("ALL DIAGRAMS REGENERATED ACCURATELY FROM SRC!")
