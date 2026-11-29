import re
import docx
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def make_rpr(sz="24", italic=False, bold=False, no_proof=False):
    rpr = OxmlElement('w:rPr')
    if bold:
        rpr.append(OxmlElement('w:b'))
    if not italic:
        i0 = OxmlElement('w:i')
        i0.set(qn('w:val'), '0')
        ics0 = OxmlElement('w:iCs')
        ics0.set(qn('w:val'), '0')
        rpr.append(i0)
        rpr.append(ics0)
    if no_proof:
        rpr.append(OxmlElement('w:noProof'))
    col = OxmlElement('w:color')
    col.set(qn('w:val'), 'auto')
    rpr.append(col)
    if sz:
        s = OxmlElement('w:sz')
        s.set(qn('w:val'), sz)
        scs = OxmlElement('w:szCs')
        scs.set(qn('w:val'), sz)
        rpr.append(s)
        rpr.append(scs)
    return rpr

def make_run(text=None, fld_type=None, instr=None, sz="24", italic=False, bold=False, no_proof=False):
    r = OxmlElement('w:r')
    r.append(make_rpr(sz=sz, italic=italic, bold=bold, no_proof=no_proof))
    if fld_type:
        fc = OxmlElement('w:fldChar')
        fc.set(qn('w:fldCharType'), fld_type)
        r.append(fc)
    elif instr:
        it = OxmlElement('w:instrText')
        it.set(qn('xml:space'), 'preserve')
        it.text = instr
        r.append(it)
    elif text is not None:
        t = OxmlElement('w:t')
        t.set(qn('xml:space'), 'preserve')
        t.text = text
        r.append(t)
    return r

def convert_caption_to_seq(p, prefix, seq_name, num_display, title_text, style='Caption', center=True):
    # Clear existing runs/children except pPr
    p_elm = p._element
    for child in list(p_elm):
        if not child.tag.endswith('pPr'):
            p_elm.remove(child)
    
    p.style = style
    # Ensure spacing and alignment in pPr
    pPr = p_elm.get_or_add_pPr()
    for tag_name in ['jc', 'spacing']:
        for old in pPr.findall(qn(f'w:{tag_name}')):
            pPr.remove(old)
    spacing = OxmlElement('w:spacing')
    spacing.set(qn('w:line'), '360')
    spacing.set(qn('w:lineRule'), 'auto')
    pPr.append(spacing)
    if center:
        jc = OxmlElement('w:jc')
        jc.set(qn('w:val'), 'center')
        pPr.append(jc)

    # Build: prefix + [SEQ field] + " " + title_text
    p_elm.append(make_run(text=prefix))
    p_elm.append(make_run(fld_type='begin'))
    p_elm.append(make_run(instr=f' SEQ {seq_name} \\* ARABIC '))
    p_elm.append(make_run(fld_type='separate'))
    p_elm.append(make_run(text=str(num_display), no_proof=True))
    p_elm.append(make_run(fld_type='end'))
    p_elm.append(make_run(text=f' {title_text}'))

def build_toc_paragraph(p, instr_text, placeholder_lines):
    p_elm = p._element
    for child in list(p_elm):
        if not child.tag.endswith('pPr'):
            p_elm.remove(child)
    p.style = 'table of figures'
    pPr = p_elm.get_or_add_pPr()
    for old in pPr.findall(qn('w:tabs')):
        pPr.remove(old)
    tabs = OxmlElement('w:tabs')
    tab = OxmlElement('w:tab')
    tab.set(qn('w:val'), 'right')
    tab.set(qn('w:leader'), 'dot')
    tab.set(qn('w:pos'), '7927')
    tabs.append(tab)
    pPr.append(tabs)

    p_elm.append(make_run(fld_type='begin', sz=None))
    p_elm.append(make_run(instr=instr_text, sz=None))
    p_elm.append(make_run(fld_type='separate', sz=None))
    for idx, line in enumerate(placeholder_lines):
        if idx > 0:
            r_br = OxmlElement('w:r')
            r_br.append(OxmlElement('w:br'))
            p_elm.append(r_br)
        # split line by tab if any
        if '\t' in line:
            left, right = line.rsplit('\t', 1)
            p_elm.append(make_run(text=left, sz=None, no_proof=True))
            r_tab = OxmlElement('w:r')
            r_tab.append(OxmlElement('w:tab'))
            p_elm.append(r_tab)
            p_elm.append(make_run(text=right, sz=None, no_proof=True))
        else:
            p_elm.append(make_run(text=line, sz=None, no_proof=True))
    p_elm.append(make_run(fld_type='end', sz=None))

def main():
    doc_path = 'reyvan final.docx'
    win_path = '/run/media/tanesheva/6AE4F887E4F85733/Users/haram/Downloads/reyvan final.docx'
    doc = docx.Document(doc_path)

    # 1. Convert Bab 3 & Bab 4 Captions without SEQ fields into real Word SEQ fields
    print("1. Converting all Gambar 3.x, Gambar 4.x, and Lampiran 3 captions to Word SEQ fields...")
    seq_3_count = 0
    seq_4_count = 0
    for i, p in enumerate(doc.paragraphs):
        if i < 200:
            continue
        t = p.text.strip()
        has_seq = 'SEQ ' in p._element.xml
        
        # Match Gambar 3. N Title
        m3 = re.match(r'^Gambar\s+3\.\s*(\d+)\s+(.+)$', t)
        if m3 and not has_seq:
            num, title = m3.group(1), m3.group(2).strip()
            convert_caption_to_seq(p, 'Gambar 3. ', 'Gambar_3.', num, title)
            seq_3_count += 1
            continue
            
        # Match Gambar 4. N Title
        m4 = re.match(r'^Gambar\s+4\.\s*(\d+)\s+(.+)$', t)
        if m4 and not has_seq:
            num, title = m4.group(1), m4.group(2).strip()
            convert_caption_to_seq(p, 'Gambar 4. ', 'Gambar_4.', num, title)
            seq_4_count += 1
            continue

        # Match Lampiran 3
        if t.startswith('Lampiran 3') and not has_seq:
            title = t.replace('Lampiran 3', '', 1).strip()
            convert_caption_to_seq(p, 'Lampiran ', 'Lampiran', '3', title, style='Caption', center=False)
            print(f"   Converted P{i} Lampiran 3 to SEQ Lampiran field!")

    print(f"   Converted {seq_3_count} Gambar_3. captions and {seq_4_count} Gambar_4. captions to SEQ fields.")

    # 2. Restore DAFTAR GAMBAR (P171-P191) to 3 live Word TOC fields ("Gambar 2.", "Gambar 3.", "Gambar 4.")
    print("2. Converting DAFTAR GAMBAR to 3 live Word TOC fields...")
    dg_idx = None
    for i, p in enumerate(doc.paragraphs):
        if p.text.strip() == 'DAFTAR GAMBAR':
            dg_idx = i
            break

    if dg_idx is not None:
        # Collect lines currently in P171..P191 grouped by chapter
        bab2_lines, bab3_lines, bab4_lines = [], [], []
        end_idx = dg_idx + 1
        while end_idx < len(doc.paragraphs):
            txt = doc.paragraphs[end_idx].text.strip()
            if doc.paragraphs[end_idx].style.name.startswith('Heading 1') and txt:
                break
            if txt.startswith('Gambar 2.'):
                bab2_lines.append(txt)
            elif txt.startswith('Gambar 3.'):
                bab3_lines.append(txt)
            elif txt.startswith('Gambar 4.'):
                bab4_lines.append(txt)
            end_idx += 1

        # Build 3 TOC paragraphs cleanly at dg_idx+1, dg_idx+2, dg_idx+3 and remove extra static lines
        build_toc_paragraph(doc.paragraphs[dg_idx + 1], ' TOC \\h \\z \\c "Gambar 2." ', bab2_lines)
        build_toc_paragraph(doc.paragraphs[dg_idx + 2], ' TOC \\h \\z \\c "Gambar 3." ', bab3_lines)
        build_toc_paragraph(doc.paragraphs[dg_idx + 3], ' TOC \\h \\z \\c "Gambar 4." ', bab4_lines)

        # Remove leftover paragraphs from dg_idx+4 up to end_idx-1 (leaving 1 blank line if needed)
        for rem_i in range(end_idx - 1, dg_idx + 3, -1):
            p_elm = doc.paragraphs[rem_i]._element
            p_elm.getparent().remove(p_elm)
        print("   Installed live TOC fields for Gambar 2., Gambar 3., and Gambar 4.!")

    # 3. Enable <w:updateFields w:val="true"/> in word/settings.xml
    settings_elm = doc.settings._element
    existing_uf = settings_elm.find(qn('w:updateFields'))
    if existing_uf is None:
        uf = OxmlElement('w:updateFields')
        uf.set(qn('w:val'), 'true')
        settings_elm.insert(0, uf)
    else:
        existing_uf.set(qn('w:val'), 'true')
    print("3. Enabled <w:updateFields w:val='true'/> in word/settings.xml!")

    doc.save(doc_path)
    print(f"Saved {doc_path}")
    doc.save(win_path)
    print(f"Saved {win_path}")

if __name__ == "__main__":
    main()
