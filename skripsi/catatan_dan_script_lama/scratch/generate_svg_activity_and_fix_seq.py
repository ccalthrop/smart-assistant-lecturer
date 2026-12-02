import os
import subprocess

DIAGRAMS_DIR = 'docs/06_revisi_sidang_akhir/diagrams'
os.makedirs(DIAGRAMS_DIR, exist_ok=True)

def render_svg_to_png(svg_content, png_path, width=2200):
    svg_path = png_path.replace('.png', '.svg')
    with open(svg_path, 'w', encoding='utf-8') as f:
        f.write(svg_content)
    subprocess.run(['rsvg-convert', '-w', str(width), svg_path, '-o', png_path], check=True)
    os.remove(svg_path)
    print(f"Rendered {png_path}")

def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

# ==============================================================================
# CLEAN VERTICAL 2-COLUMN SWIMLANE ACTIVITY DIAGRAM BUILDER (ZERO CLIPPING)
# ==============================================================================
def build_swimlane_activity(filename, title, actor_label, nodes, edges):
    W = 1200
    lane_w = 500
    x_lane = [100, 600]
    cx_lane = [350, 850]
    top_y = 65
    header_h = 46
    row_h = 94

    max_row = max(n[1] for n in nodes.values())
    body_h = int((max_row + 1.1) * row_h)
    H = top_y + header_h + body_h + 30

    svg = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
        '<defs>',
        '  <marker id="act-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">',
        '    <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e293b"/>',
        '  </marker>',
        '</defs>',
        '<rect width="100%" height="100%" fill="#ffffff"/>',
        f'<text x="{W/2}" y="38" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#0f172a">{esc(title)}</text>',
    ]

    lane_titles = [actor_label, 'Sistem Smart Assistant Lecturer (SAL)']
    lane_bgs = ['#f8fafc', '#eff6ff']
    lane_hdr_bgs = ['#e2e8f0', '#dbeafe']
    lane_borders = ['#64748b', '#2563eb']

    for i in [0, 1]:
        lx = x_lane[i]
        svg.append(f'<rect x="{lx}" y="{top_y}" width="{lane_w}" height="{header_h + body_h}" fill="{lane_bgs[i]}" stroke="{lane_borders[i]}" stroke-width="2"/>')
        svg.append(f'<rect x="{lx}" y="{top_y}" width="{lane_w}" height="{header_h}" fill="{lane_hdr_bgs[i]}" stroke="{lane_borders[i]}" stroke-width="2"/>')
        svg.append(f'<text x="{lx + lane_w/2}" y="{top_y + 29}" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" font-weight="bold" fill="#0f172a">{esc(lane_titles[i])}</text>')

    node_boxes = {}
    for nid, (lane, row, kind, text) in nodes.items():
        cx = cx_lane[lane]
        cy = top_y + header_h + int((row + 0.55) * row_h)
        if kind == 'start':
            r = 14
            svg.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#0f172a"/>')
            node_boxes[nid] = (cx, cy, r*2, r*2, kind)
        elif kind == 'end':
            r_out, r_in = 17, 11
            svg.append(f'<circle cx="{cx}" cy="{cy}" r="{r_out}" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>')
            svg.append(f'<circle cx="{cx}" cy="{cy}" r="{r_in}" fill="#0f172a"/>')
            node_boxes[nid] = (cx, cy, r_out*2, r_out*2, kind)
        elif kind == 'decision':
            dw, dh = 200, 60
            pts = f"{cx},{cy-dh/2} {cx+dw/2},{cy} {cx},{cy+dh/2} {cx-dw/2},{cy}"
            svg.append(f'<polygon points="{pts}" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.2"/>')
            svg.append(f'<text x="{cx}" y="{cy+5}" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#0f172a">{esc(text)}</text>')
            node_boxes[nid] = (cx, cy, dw, dh, kind)
        else:
            lines = text.split('\n')
            bw = 420
            bh = 22 * len(lines) + 22
            bx = cx - bw / 2
            by = cy - bh / 2
            stroke_c = '#334155' if lane == 0 else '#1d4ed8'
            svg.append(f'<rect x="{bx}" y="{by}" width="{bw}" height="{bh}" rx="12" fill="#ffffff" stroke="{stroke_c}" stroke-width="2"/>')
            start_ty = cy - (len(lines) - 1) * 10 + 5
            for li, line in enumerate(lines):
                svg.append(f'<text x="{cx}" y="{start_ty + li * 21}" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" fill="#0f172a">{esc(line)}</text>')
            node_boxes[nid] = (cx, cy, bw, bh, kind)

    for edge in edges:
        src, dst = edge[0], edge[1]
        lbl = edge[2] if len(edge) > 2 else ''
        route = edge[3] if len(edge) > 3 else 'auto'

        sx, sy, sw, sh, skind = node_boxes[src]
        dx, dy, dw, dh, dkind = node_boxes[dst]

        path_d = ""
        lx, ly = 0, 0
        anchor = 'middle'

        if route == 'back_left':
            gutter_x = min(sx - sw/2, dx - dw/2) - 24
            path_d = f"M {sx - sw/2} {sy} L {gutter_x} {sy} L {gutter_x} {dy} L {dx - dw/2} {dy}"
            lx, ly = gutter_x - 8, (sy + dy) / 2
            anchor = 'end'
        elif route == 'back_right':
            gutter_x = max(sx + sw/2, dx + dw/2) + 24
            path_d = f"M {sx + sw/2} {sy} L {gutter_x} {sy} L {gutter_x} {dy} L {dx + dw/2} {dy}"
            lx, ly = gutter_x + 8, (sy + dy) / 2
            anchor = 'start'
        elif abs(sx - dx) < 5:
            if dy > sy:
                path_d = f"M {sx} {sy + sh/2} L {dx} {dy - dh/2}"
                lx, ly = sx + 10, (sy + sh/2 + dy - dh/2) / 2 + 4
                anchor = 'start'
            else:
                path_d = f"M {sx} {sy - sh/2} L {dx} {dy + dh/2}"
                lx, ly = sx + 10, (sy + dy) / 2
                anchor = 'start'
        elif abs(sy - dy) < 15:
            if dx > sx:
                path_d = f"M {sx + sw/2} {sy} L {dx - dw/2} {dy}"
            else:
                path_d = f"M {sx - sw/2} {sy} L {dx + dw/2} {dy}"
            lx, ly = (sx + dx) / 2, sy - 8
        else:
            if dy > sy:
                if skind == 'decision':
                    if dx < sx:
                        path_d = f"M {sx - sw/2} {sy} L {dx} {sy} L {dx} {dy - dh/2}"
                        lx, ly = (sx - sw/2 + dx) / 2, sy - 8
                    else:
                        path_d = f"M {sx + sw/2} {sy} L {dx} {sy} L {dx} {dy - dh/2}"
                        lx, ly = (sx + sw/2 + dx) / 2, sy - 8
                else:
                    mid_y = sy + sh/2 + 16
                    path_d = f"M {sx} {sy + sh/2} L {sx} {mid_y} L {dx} {mid_y} L {dx} {dy - dh/2}"
                    lx, ly = (sx + dx) / 2, mid_y - 6
            else:
                mid_y = sy - sh/2 - 16
                path_d = f"M {sx} {sy - sh/2} L {sx} {mid_y} L {dx} {mid_y} L {dx} {dy + dh/2}"
                lx, ly = (sx + dx) / 2, mid_y - 6

        svg.append(f'<path d="{path_d}" fill="none" stroke="#1e293b" stroke-width="2" marker-end="url(#act-arrow)"/>')
        if lbl:
            est_w = len(lbl) * 7.8 + 10
            if anchor == 'middle':
                svg.append(f'<rect x="{lx - est_w/2}" y="{ly - 13}" width="{est_w}" height="16" fill="#ffffff" opacity="0.92"/>')
            elif anchor == 'start':
                svg.append(f'<rect x="{lx - 4}" y="{ly - 13}" width="{est_w}" height="16" fill="#ffffff" opacity="0.92"/>')
            elif anchor == 'end':
                svg.append(f'<rect x="{lx - est_w + 4}" y="{ly - 13}" width="{est_w}" height="16" fill="#ffffff" opacity="0.92"/>')
            svg.append(f'<text x="{lx}" y="{ly}" text-anchor="{anchor}" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">{esc(lbl)}</text>')

    svg.append('</svg>')
    out_png = os.path.join(DIAGRAMS_DIR, filename)
    render_svg_to_png('\n'.join(svg), out_png, width=2200)

# ==============================================================================
# CLEAN VECTOR SVG SEQUENCE DIAGRAMS (PROPER ALT/ELSE SPACING, NO OVERLAP)
# ==============================================================================
def render_sequence_svg(filename, title, participants, items):
    """
    items: list of dicts/tuples:
      ('msg', step_num, src, dst, label, is_return, is_self)
      ('alt_start', cond_label)
      ('alt_else', else_label)
      ('alt_end',)
    """
    col_w = 340
    left_margin = 160
    top_margin = 85
    header_h = 74
    bottom_margin = 85

    # Calculate exact y positions for each item with clean extra space for alt/else labels
    rows = []
    cur_y = top_margin + header_h + 40
    alt_stack = []
    alt_boxes = []

    for it in items:
        kind = it[0]
        if kind == 'msg':
            rows.append((cur_y, it))
            cur_y += 60
        elif kind == 'alt_start':
            alt_stack.append({'y_top': cur_y - 25, 'cond': it[1], 'divs': []})
            cur_y += 38  # Reserve clean space so arrow never touches [cond]
        elif kind == 'alt_else':
            if alt_stack:
                alt_stack[-1]['divs'].append((cur_y - 22, it[1]))
            cur_y += 38  # Reserve clean space below divider
        elif kind == 'alt_end':
            if alt_stack:
                box = alt_stack.pop()
                box['y_bot'] = cur_y - 12
                alt_boxes.append(box)
            cur_y += 22

    n_cols = len(participants)
    total_w = left_margin * 2 + (n_cols - 1) * col_w
    total_h = cur_y + bottom_margin + 10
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
        '<rect width="100%" height="100%" fill="#ffffff"/>',
        f'<text x="{total_w/2}" y="42" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#0f172a">{esc(title)}</text>'
    ]

    y_line_start = top_margin + header_h
    y_line_end = cur_y + 10
    for pid, plabel, is_actor in participants:
        cx = x_pos[pid]
        svg.append(f'<line x1="{cx}" y1="{y_line_start}" x2="{cx}" y2="{y_line_end}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="8,6"/>')
        for y_box in [top_margin, y_line_end]:
            if is_actor:
                svg.append(f'<circle cx="{cx}" cy="{y_box+14}" r="10" fill="#e0e7ff" stroke="#1e3a8a" stroke-width="2"/>')
                svg.append(f'<line x1="{cx}" y1="{y_box+24}" x2="{cx}" y2="{y_box+44}" stroke="#1e3a8a" stroke-width="2"/>')
                svg.append(f'<line x1="{cx-14}" y1="{y_box+32}" x2="{cx+14}" y2="{y_box+32}" stroke="#1e3a8a" stroke-width="2"/>')
                svg.append(f'<line x1="{cx}" y1="{y_box+44}" x2="{cx-12}" y2="{y_box+58}" stroke="#1e3a8a" stroke-width="2"/>')
                svg.append(f'<line x1="{cx}" y1="{y_box+44}" x2="{cx+12}" y2="{y_box+58}" stroke="#1e3a8a" stroke-width="2"/>')
                svg.append(f'<text x="{cx}" y="{y_box+74}" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#0f172a">{esc(plabel)}</text>')
            else:
                lines = plabel.split('\n')
                bw, bh = 256, 56
                svg.append(f'<rect x="{cx - bw/2}" y="{y_box}" width="{bw}" height="{bh}" rx="6" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>')
                if len(lines) == 1:
                    svg.append(f'<text x="{cx}" y="{y_box + 34}" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#0f172a">{esc(lines[0])}</text>')
                else:
                    svg.append(f'<text x="{cx}" y="{y_box + 24}" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#0f172a">{esc(lines[0])}</text>')
                    svg.append(f'<text x="{cx}" y="{y_box + 44}" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#334155">{esc(lines[1])}</text>')

    # Alt boxes
    for box in alt_boxes:
        bx = left_margin - 45
        bw = total_w - 2 * left_margin + 90
        y_top = box['y_top']
        y_bot = box['y_bot']
        svg.append(f'<rect x="{bx}" y="{y_top}" width="{bw}" height="{y_bot - y_top}" fill="#f8fafc" fill-opacity="0.35" stroke="#475569" stroke-width="1.5"/>')
        svg.append(f'<polygon points="{bx},{y_top} {bx+60},{y_top} {bx+60},{y_top+20} {bx+50},{y_top+26} {bx},{y_top+26}" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>')
        svg.append(f'<text x="{bx+26}" y="{y_top+18}" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#0f172a">alt</text>')
        svg.append(f'<text x="{bx+74}" y="{y_top+19}" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#1e3a8a">[{esc(box["cond"])}]</text>')
        for y_div, else_cond in box['divs']:
            svg.append(f'<line x1="{bx}" y1="{y_div}" x2="{bx+bw}" y2="{y_div}" stroke="#475569" stroke-width="1.5" stroke-dasharray="6,4"/>')
            svg.append(f'<text x="{bx+16}" y="{y_div+20}" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#1e3a8a">[{esc(else_cond)}]</text>')

    # Messages
    for y, (_, step_num, src, dst, label, is_ret, is_self) in rows:
        x1, x2 = x_pos[src], x_pos[dst]
        txt_label = f"{step_num}. {label}"
        if is_self:
            loop_w, loop_h = 55, 24
            svg.append(f'<path d="M {x1} {y-12} L {x1+loop_w} {y-12} L {x1+loop_w} {y+loop_h-12} L {x1+4} {y+loop_h-12}" fill="none" stroke="#1e293b" stroke-width="2" marker-end="url(#arrow)"/>')
            svg.append(f'<text x="{x1+loop_w+10}" y="{y+4}" text-anchor="start" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#0f172a">{esc(txt_label)}</text>')
        else:
            if is_ret:
                svg.append(f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="#475569" stroke-width="1.8" stroke-dasharray="6,4" marker-end="url(#arrow-open)"/>')
            else:
                svg.append(f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="#1e293b" stroke-width="2" marker-end="url(#arrow)"/>')
            mid_x = (x1 + x2) / 2
            est_w = len(txt_label) * 7.8 + 18
            svg.append(f'<rect x="{mid_x - est_w/2}" y="{y - 25}" width="{est_w}" height="20" fill="#ffffff" opacity="0.92"/>')
            svg.append(f'<text x="{mid_x}" y="{y - 10}" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#0f172a">{esc(txt_label)}</text>')

    svg.append('</svg>')
    out_png = os.path.join(DIAGRAMS_DIR, filename)
    render_svg_to_png('\n'.join(svg), out_png, width=2600)

def build_all():
    # Regenerate all 7 activity diagrams with safe 100px gutters (zero clipping)
    build_swimlane_activity(
        'ad_uc1_buat_tugas.png',
        'Activity Diagram: Pembuatan Tugas & Grounding Context (/dosen/buat-tugas)',
        'Dosen Pengampu',
        {
            'start': (0, 0, 'start', ''),
            'a1':    (0, 0.8, 'action', 'Buka Halaman /dosen/buat-tugas &\nIsi Matkul, Judul, Model, Soal, Grounding'),
            'a2':    (0, 1.8, 'action', 'Klik "Kunci & Publikasikan Tugas"'),
            's1':    (1, 1.8, 'action', 'Validasi Kelengkapan Form (Required Fields)'),
            'dec1':  (1, 2.8, 'decision', 'Form Valid?'),
            's2':    (1, 3.8, 'action', 'Supabase Client SDK:\nINSERT INTO assignments (question, reference_context)'),
            'a3':    (0, 3.8, 'action', 'Terima Alert Sukses & Redirect ke /dosen'),
            'end':   (0, 4.7, 'end', '')
        },
        [
            ('start', 'a1'), ('a1', 'a2'), ('a2', 's1'), ('s1', 'dec1'),
            ('dec1', 's2', '[Valid]'), ('dec1', 'a1', '[Kosong]', 'back_left'),
            ('s2', 'a3'), ('a3', 'end')
        ]
    )

    build_swimlane_activity(
        'ad_uc2_kelola_rubrik.png',
        'Activity Diagram: Pengelolaan Rubrik Penilaian (/dosen/buat-tugas)',
        'Dosen Pengampu',
        {
            'start': (0, 0, 'start', ''),
            'a1':    (0, 0.8, 'action', 'Pilih Preset Template atau Tambah Baris Rubrik'),
            'a2':    (0, 1.8, 'action', 'Isi Nama Aspek, Bobot (%), &\nDeskripsi Kriteria (Skor 0, 50, 100)'),
            's1':    (1, 1.8, 'action', 'Hitung totalWeight Secara Real-Time'),
            'dec1':  (1, 2.8, 'decision', 'totalWeight == 100%?'),
            's2':    (1, 3.8, 'action', 'Disable Tombol Submit & Tampilkan Peringatan'),
            'a3':    (0, 3.8, 'action', 'Klik Submit Publikasikan Tugas'),
            's3':    (1, 4.8, 'action', 'Supabase Client SDK:\nINSERT INTO rubrics (assignment_id, aspect_name, weight)'),
            'a4':    (0, 4.8, 'action', 'Rubrik Tersimpan & Aktif'),
            'end':   (0, 5.7, 'end', '')
        },
        [
            ('start', 'a1'), ('a1', 'a2'), ('a2', 's1'), ('s1', 'dec1'),
            ('dec1', 's2', '[Tidak]'), ('s2', 'a2', '[Perbaiki Bobot]'),
            ('dec1', 'a3', '[Ya (100%)]'), ('a3', 's3'), ('s3', 'a4'), ('a4', 'end')
        ]
    )

    build_swimlane_activity(
        'ad_uc3_dashboard.png',
        'Activity Diagram: Monitoring Dashboard Submisi (/dosen)',
        'Dosen Pengampu',
        {
            'start': (0, 0, 'start', ''),
            'a1':    (0, 0.8, 'action', 'Buka Halaman Dashboard (/dosen)'),
            's1':    (1, 0.8, 'action', 'Supabase Client SDK:\nSELECT * FROM assignments ORDER BY created_at DESC'),
            's2':    (1, 1.8, 'action', 'SELECT id, nim, student_name, ai_score, final_score\nFROM submissions WHERE assignment_id = active.id'),
            's3':    (1, 2.8, 'action', 'Kalkulasi Rata-rata Kelas & Jumlah Submisi'),
            'a2':    (0, 2.8, 'action', 'Tinjau Statistik Kelas & Tabel Nilai Mahasiswa'),
            'dec1':  (0, 3.8, 'decision', 'Ekspor CSV?'),
            's4':    (1, 3.8, 'action', 'Generate & Download File rekap_nilai.csv'),
            'end':   (0, 4.8, 'end', '')
        },
        [
            ('start', 'a1'), ('a1', 's1'), ('s1', 's2'), ('s2', 's3'),
            ('s3', 'a2'), ('a2', 'dec1'), ('dec1', 's4', '[Ya]'),
            ('s4', 'end'), ('dec1', 'end', '[Selesai]')
        ]
    )

    build_swimlane_activity(
        'ad_uc4_review_cot.png',
        'Activity Diagram: Review Log Penalaran CoT AI (/dosen/validasi/[id])',
        'Dosen Pengampu',
        {
            'start': (0, 0, 'start', ''),
            'a1':    (0, 0.8, 'action', 'Klik Submisi Mahasiswa -> Buka /dosen/validasi/[id]'),
            's1':    (1, 0.8, 'action', 'Supabase Client SDK:\nFetch submissions, assignments, rubrics, rubric_scores'),
            's2':    (1, 1.8, 'action', 'Gabungkan Definisi Rubrik dengan Skor Aspek\n& Render Tampilan Lembar Validasi'),
            'a2':    (0, 1.8, 'action', 'Bandingkan raw_answer_text Mahasiswa\ndengan Soal & Referensi Dosen'),
            'a3':    (0, 2.8, 'action', 'Telaah Narasi Penalaran CoT (cot_log)\n& Skor Breakdown per Aspek'),
            'end':   (0, 3.7, 'end', '')
        },
        [
            ('start', 'a1'), ('a1', 's1'), ('s1', 's2'),
            ('s2', 'a2'), ('a2', 'a3'), ('a3', 'end')
        ]
    )

    build_swimlane_activity(
        'ad_uc5_override_nilai.png',
        'Activity Diagram: Koreksi & Override Nilai Manual (/dosen/validasi/[id])',
        'Dosen Pengampu',
        {
            'start': (0, 0, 'start', ''),
            'a1':    (0, 0.8, 'action', 'Tinjau Skor AI pada Lembar Validasi'),
            'dec1':  (0, 1.8, 'decision', 'Koreksi Nilai?'),
            'a2':    (0, 2.8, 'action', 'Geser Slider Skor Aspek\n(isOverridden = TRUE)'),
            'a3':    (0, 3.8, 'action', 'Klik "Simpan Perubahan Nilai"'),
            's1':    (1, 3.8, 'action', 'Supabase Client SDK:\nUPDATE rubric_scores SET score = aspect.score'),
            's2':    (1, 4.8, 'action', 'UPDATE submissions SET final_score,\nstatus = "Overridden" / "Graded"'),
            'a4':    (0, 4.8, 'action', 'Terima Alert Sukses & Redirect ke /dosen'),
            'end':   (0, 5.7, 'end', '')
        },
        [
            ('start', 'a1'), ('a1', 'dec1'),
            ('dec1', 'a2', '[Override Manual]'), ('a2', 'a3'),
            ('dec1', 'a3', '[Setujui AI]', 'back_left'),
            ('a3', 's1'), ('s1', 's2'), ('s2', 'a4'), ('a4', 'end')
        ]
    )

    build_swimlane_activity(
        'ad_uc6_unggah_jawaban.png',
        'Activity Diagram: Unggah Berkas Jawaban & Submit (/mahasiswa)',
        'Mahasiswa',
        {
            'start': (0, 0, 'start', ''),
            'a1':    (0, 0.8, 'action', 'Buka Portal Mahasiswa (/mahasiswa)'),
            'a2':    (0, 1.8, 'action', 'Pilih Tugas, Isi NIM, Nama, &\nUnggah Berkas (.pdf/.docx/.txt) atau Teks'),
            'a3':    (0, 2.8, 'action', 'Klik Tombol "Kumpulkan Tugas"'),
            's1':    (1, 2.8, 'action', 'POST /api/submit (FormData) &\nUpload File ke Bucket "student-submissions"'),
            's2':    (1, 3.8, 'action', 'Ekstraksi Teks via parseDocument() (unpdf / mammoth)'),
            's3':    (1, 4.8, 'action', 'INSERT INTO submissions\n(raw_answer_text, file_path, ai_score: null)'),
            's4':    (1, 5.8, 'action', 'Return { submissionId } &\nRedirect ke /mahasiswa/hasil/[id]'),
            'end':   (1, 6.7, 'end', '')
        },
        [
            ('start', 'a1'), ('a1', 'a2'), ('a2', 'a3'), ('a3', 's1'),
            ('s1', 's2'), ('s2', 's3'), ('s3', 's4'), ('s4', 'end')
        ]
    )

    build_swimlane_activity(
        'ad_uc7_lihat_feedback.png',
        'Activity Diagram: Peninjauan Skor & Umpan Balik AI (/mahasiswa/hasil/[id])',
        'Mahasiswa',
        {
            'start': (0, 0, 'start', ''),
            'a1':    (0, 0.8, 'action', 'Masuk ke Halaman /mahasiswa/hasil/[id]'),
            's1':    (1, 0.8, 'action', 'Query submissions dari Supabase'),
            'dec1':  (1, 1.8, 'decision', 'ai_score == null?'),
            's2':    (1, 2.8, 'action', 'POST /api/grade ({ submissionId }) &\ncomposeGradingPrompt() -> Groq API (GPT-OSS 120B)'),
            's3':    (1, 3.8, 'action', 'parseLLMResponse() & computeWeightedTotal()\n-> UPDATE submissions & INSERT rubric_scores'),
            's4':    (1, 4.8, 'action', 'Fetch & Render Skor serta Breakdown Feedback'),
            'a2':    (0, 4.8, 'action', 'Lihat Skor Akhir & Umpan Balik Formatif per Aspek'),
            'end':   (0, 5.7, 'end', '')
        },
        [
            ('start', 'a1'), ('a1', 's1'), ('s1', 'dec1'),
            ('dec1', 's2', '[Belum Dinilai]'), ('s2', 's3'), ('s3', 's4'),
            ('dec1', 's4', '[Sudah Dinilai]', 'back_right'),
            ('s4', 'a2'), ('a2', 'end')
        ]
    )

    # Regenerate Sequence 3 with clean non-overlapping alt/else blocks
    render_sequence_svg(
        'seq_3_validasi_override.png',
        'Sequence Diagram Use Case Validasi dan Override Nilai Manual Dosen',
        [
            ('dosen', 'Dosen Pengampu', True),
            ('fe', 'Frontend\n(/dosen/validasi/[id])', False),
            ('db', 'Supabase Database\n(Client SDK)', False),
        ],
        [
            ('msg', 1, 'dosen', 'fe', 'Buka Halaman Validasi Submisi Mahasiswa', False, False),
            ('msg', 2, 'fe', 'db', 'SELECT submissions, assignments, rubrics, & rubric_scores', False, False),
            ('msg', 3, 'db', 'fe', 'return Full Submission & AI CoT Detail', True, False),
            ('msg', 4, 'fe', 'dosen', 'Tampilkan Jawaban, cot_log AI, & Breakdown Skor', True, False),
            ('alt_start', 'Dosen Menyetujui Nilai AI'),
            ('msg', 5, 'dosen', 'fe', 'Pertahankan Skor AI & Klik Simpan', False, False),
            ('msg', 6, 'fe', 'db', 'UPDATE rubric_scores & submissions (status="Graded")', False, False),
            ('alt_else', 'Dosen Melakukan Override Nilai Manual'),
            ('msg', 7, 'dosen', 'fe', 'Geser Slider Skor Aspek -> isOverridden = true', False, False),
            ('msg', 8, 'fe', 'db', 'UPDATE rubric_scores (score) & submissions (final_score, status="Overridden")', False, False),
            ('alt_end',),
            ('msg', 9, 'db', 'fe', 'return status_updated', True, False),
            ('msg', 10, 'fe', 'dosen', 'Tampilkan Alert Sukses & Redirect ke /dosen', True, False),
        ]
    )

if __name__ == '__main__':
    build_all()
    print("FIXED ALL CLIPPING & OVERLAPS IN ACTIVITY & SEQUENCE 3!")
