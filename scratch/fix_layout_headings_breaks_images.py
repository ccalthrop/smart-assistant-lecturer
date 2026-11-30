import os
import re
import io
import docx
from PIL import Image
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

DIAGRAMS_DIR = 'docs/06_revisi_sidang_akhir/diagrams'

def replace_blob_by_target(doc, target_substr, png_filename):
    path = os.path.join(DIAGRAMS_DIR, png_filename)
    with open(path, 'rb') as f:
        data = f.read()
    for rId, rel in doc.part.rels.items():
        if rel.target_ref.endswith(target_substr):
            rel.target_part._blob = data
            print(f"   Replaced {rel.target_ref} <- {png_filename}")
            return True
    print(f"   WARNING: {target_substr} not found!")
    return False

def fix_drawing_aspect_ratio(p, doc, target_width_in=None, max_height_in=6.8):
    EMU_PER_INCH = 914400
    blips = p._element.xpath('.//a:blip/@r:embed')
    extents = p._element.xpath('.//wp:extent')
    a_exts = p._element.xpath('.//pic:spPr/a:xfrm/a:ext')
    if not (blips and extents):
        return False

    for b, wp_ext in zip(blips, extents):
        rel = doc.part.rels[b]
        im = Image.open(io.BytesIO(rel.target_part.blob))
        px_w, px_h = im.size
        ar = px_w / px_h

        if target_width_in is not None:
            w_in = target_width_in
        else:
            w_in = int(wp_ext.get('cx')) / EMU_PER_INCH

        h_in = w_in / ar
        if h_in > max_height_in:
            h_in = max_height_in
            w_in = h_in * ar

        new_cx = str(int(round(w_in * EMU_PER_INCH)))
        new_cy = str(int(round(h_in * EMU_PER_INCH)))
        wp_ext.set('cx', new_cx)
        wp_ext.set('cy', new_cy)
        for ax in a_exts:
            ax.set('cx', new_cx)
            ax.set('cy', new_cy)
    return True

def strip_leading_number_preserve_runs(p):
    """Strip manual '3.3.x. ' from Heading 3 without touching italics in other runs."""
    if not p.runs:
        return False
    full = p.text
    m = re.match(r'^\s*(\d+\.\d+\.\d+\.?\s+)', full)
    if not m:
        return False
    to_remove = len(m.group(1))
    for r in p.runs:
        if to_remove <= 0:
            break
        if len(r.text) <= to_remove:
            to_remove -= len(r.text)
            r.text = ''
        else:
            r.text = r.text[to_remove:]
            to_remove = 0
    return True

def main():
    doc_path = 'reyvan final.docx'
    win_path = '/run/media/tanesheva/6AE4F887E4F85733/Users/haram/Downloads/reyvan final.docx'

    print(f"Loading {doc_path}...")
    doc = docx.Document(doc_path)

    # -------------------------------------------------------------------------
    # 1. REPLACE REGENERATED ACTIVITY DIAGRAMS & SEQUENCE 3 BLOBS
    # -------------------------------------------------------------------------
    print("1. Replacing Activity Diagram & Sequence 3 image blobs...")
    replace_blob_by_target(doc, 'image5.png', 'ad_uc1_buat_tugas.png')
    replace_blob_by_target(doc, 'image6.png', 'ad_uc2_kelola_rubrik.png')
    replace_blob_by_target(doc, 'image7.png', 'ad_uc3_dashboard.png')
    replace_blob_by_target(doc, 'image8.png', 'ad_uc4_review_cot.png')
    replace_blob_by_target(doc, 'image9.png', 'ad_uc5_override_nilai.png')
    replace_blob_by_target(doc, 'image10.png', 'ad_uc6_unggah_jawaban.png')
    replace_blob_by_target(doc, 'image11.png', 'ad_uc7_lihat_feedback.png')
    replace_blob_by_target(doc, 'image17.png', 'seq_3_validasi_override.png')

    # -------------------------------------------------------------------------
    # 2. FIX ASPECT RATIOS ON ALL IMAGES IN THE DOCUMENT
    # -------------------------------------------------------------------------
    print("2. Fixing <wp:extent> and <a:ext> on all images (0.0% distortion)...")
    custom_widths = {
        'image4.png': 5.2,   # Use Case
        'image5.png': 5.7,   # AD 1
        'image6.png': 5.7,   # AD 2
        'image7.png': 5.7,   # AD 3
        'image8.png': 5.7,   # AD 4
        'image9.png': 5.7,   # AD 5
        'image10.png': 5.7,  # AD 6
        'image11.png': 5.7,  # AD 7
        'image14.png': 5.7,  # ERD
        'image15.png': 5.7,  # Seq 1
        'image16.png': 5.7,  # Seq 2
        'image17.png': 5.7,  # Seq 3
    }
    fixed_imgs = 0
    for i, p in enumerate(doc.paragraphs):
        blips = p._element.xpath('.//a:blip/@r:embed')
        if blips:
            rel = doc.part.rels[blips[0]]
            fname = os.path.basename(rel.target_ref)
            tw = custom_widths.get(fname, None)
            if fix_drawing_aspect_ratio(p, doc, target_width_in=tw, max_height_in=6.8):
                fixed_imgs += 1
    print(f"   Fixed aspect ratio extents for {fixed_imgs} embedded figures.")

    # -------------------------------------------------------------------------
    # 3. FIX DOUBLE SUBBAB NUMBERING IN HEADINGS
    # -------------------------------------------------------------------------
    print("3. Fixing double subbab numbering on Headings...")
    for i, p in enumerate(doc.paragraphs):
        if p.style.name in ['Heading 2', 'Heading 3']:
            if strip_leading_number_preserve_runs(p):
                print(f"   Stripped manual number in P{i}: -> {p.text.strip()!r}")
        # Fix empty Heading 1 paragraphs at P154 and P169 (keep sectPr!)
        if p.style.name == 'Heading 1' and not p.text.strip():
            p.style = 'Normal'
            print(f"   Converted empty Heading 1 at P{i} to Normal style.")

    # -------------------------------------------------------------------------
    # 4. FIX PAGE BREAKS BEFORE EVERY NEW BAB / MAJOR HEADING 1
    # -------------------------------------------------------------------------
    print("4. Fixing page_break_before and trimming stray blank spacers...")
    pb_targets = {
        'ABSTRACT',
        'DAFTAR ISI',
        'DAFTAR TABEL',
        'TEORI DASAR',
        'METODOLOGI PENELITIAN',
        'PEMBAHASAN DAN HASIL',
        'KESIMPULAN DAN SARAN',
        'DAFTAR PUSTAKA',
        'LAMPIRAN',
    }

    # First remove manual leading/trailing newlines inside Heading 1 runs (e.g. ' \nTEORI DASAR')
    for i, p in enumerate(doc.paragraphs):
        if p.style.name == 'Heading 1' and p.text.strip():
            for r in p.runs:
                r.text = r.text.replace('\n', '').strip() if r.text.strip() == '' else r.text.replace('\n', '')
            # Ensure clean trim on first/last run
            if p.runs:
                p.runs[0].text = p.runs[0].text.lstrip()
                p.runs[-1].text = p.runs[-1].text.rstrip()

            t = p.text.strip()
            if t in pb_targets:
                p.paragraph_format.page_break_before = True
                print(f"   Enabled page_break_before=True on P{i} ({t!r})")

    # Remove manual w:br type='page' and empty spacer paragraphs right before pb_targets safely
    paras_snapshot = list(doc.paragraphs)
    for i, p in enumerate(paras_snapshot):
        if p.style.name == 'Heading 1' and p.text.strip() in pb_targets:
            k = i - 1
            while k >= 0 and not paras_snapshot[k].text.strip():
                xml_k = paras_snapshot[k]._element.xml
                if 'sectPr' in xml_k:
                    break
                for br in paras_snapshot[k]._element.xpath('.//w:br[@w:type="page"]'):
                    br.getparent().remove(br)
                if len(paras_snapshot[k]._element.xpath('.//a:blip')) == 0:
                    elm = paras_snapshot[k]._element
                    if elm.getparent() is not None:
                        elm.getparent().remove(elm)
                k -= 1

    # Also ensure every heading in DAFTAR GAMBAR has clean text without double spaces
    doc.save(doc_path)
    print(f"Saved {doc_path}")
    doc.save(win_path)
    print(f"Saved {win_path}")

if __name__ == "__main__":
    main()
