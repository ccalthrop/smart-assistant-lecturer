import re
import docx

# Curated comprehensive list of foreign/technical terms & DB identifiers used in the modified/new paragraphs
FOREIGN_TERMS = [
    "Software Development Life Cycle",
    "Experimental Evaluation Scheme",
    "3-Point Partial Credit Rubric",
    "Point Partial Credit Rubric",
    "Entity Relationship Diagram",
    "Automated Writing Evaluation",
    "Automated Short Answer Grading",
    "Automated Essay Scoring",
    "Smart Assistant Lecturer",
    "Partial Credit Rubric",
    "Backend-as-a-Service",
    "Large Language Models",
    "Large Language Model",
    "Chain-of-Thought",
    "Knowledge Grounding",
    "Knowledge grounding",
    "Rank Order Alignment",
    "Catastrophic Penalty",
    "catastrophic penalty",
    "Partial Credit",
    "Use Case Diagram",
    "Activity Diagram",
    "Sequence Diagram",
    "Mean Absolute Error",
    "Grounding Context",
    "Context Grounding",
    "Concordant Pairs",
    "Discordant Pairs",
    "Baseline Scoring",
    "Binary Scoring",
    "Prompt Engineering",
    "prompt engineering",
    "Prompt Orchestrator",
    "prompt assembler modular",
    "sub-modul text cleansing",
    "Document Parser",
    "Data Cleaning",
    "provider-agnostic",
    "human-grade agreement",
    "open-weight",
    "ground truth",
    "step-by-step",
    "Step-by-Step",
    "Structured JSON",
    "hallucination",
    "pseudocode",
    "Waterfall Model",
    "middleware",
    "decoupling",
    "decoupled",
    "App Router",
    "Client SDK",
    "JSON Mode",
    "Primary Key",
    "Foreign Key",
    "One-to-Many",
    "Overridden",
    "override",
    "Override",
    "Use Case",
    "Reasoning",
    "Monitoring",
    "Dashboard",
    "Feedback",
    "Waterfall",
    "grounding",
    "workflow",
    "pipeline",
    "cleansing",
    "representative",
    "baseline",
    "nullable",
    "timestamp",
    "redirect",
    "Storage",
    "bucket",
    "slider",
    "breakdown",
    "fallback",
    "Graded",
    "Submit",
    "Review",
    "alert",
    "regex",
    "typo",
    "query",
    "queries",
    "plain text",
    "prompt",
    "error",
    "input",
    "log",
    # Specific code & DB identifiers
    "student-submissions",
    "reference_context",
    "raw_answer_text",
    "global_reasoning",
    "feedback_text",
    "rubric_scores",
    "student_name",
    "aspect_name",
    "course_code",
    "assignments",
    "submissions",
    "final_score",
    "totalWeight",
    "file_path",
    "ai_score",
    "due_date",
    "cot_log",
    "rubrics",
    "parseDocument()",
    "composeGradingPrompt()",
    "parseLLMResponse()",
    "reconcileRubricScores()",
    "computeWeightedTotal()",
]

# Sort longest first so multi-word phrases win over substrings
FOREIGN_TERMS_SORTED = sorted(set(FOREIGN_TERMS), key=lambda s: len(s), reverse=True)
# Compile regex with word boundaries for alphanumeric terms
escaped_patterns = []
for term in FOREIGN_TERMS_SORTED:
    esc = re.escape(term)
    if term.endswith("()"):
        escaped_patterns.append(esc)
    else:
        escaped_patterns.append(r"(?<![A-Za-z0-9_])" + esc + r"(?![A-Za-z0-9_])")

TERM_REGEX = re.compile("(" + "|".join(escaped_patterns) + ")")

def apply_italics_to_paragraph(p):
    text = p.text
    if not text.strip():
        return 0
    parts = TERM_REGEX.split(text)
    if len(parts) <= 1:
        return 0
    # Clear existing runs cleanly
    for r in list(p.runs):
        r._element.getparent().remove(r._element)
    italic_count = 0
    for idx, part in enumerate(parts):
        if not part:
            continue
        run = p.add_run(part)
        # Odd indices from capturing group split are matches
        if idx % 2 == 1:
            run.italic = True
            italic_count += 1
    return italic_count

def main():
    doc = docx.Document('reyvan final.docx')
    orig = docx.Document('reyvan_final_windows_original.docx')

    # 1. Restore full italic on English ABSTRACT paragraph (P137)
    for i in range(135, 141):
        p = doc.paragraphs[i]
        if "Evaluating short answer essays" in p.text:
            for r in p.runs:
                r.italic = True
            print(f"Restored 100% italic on English ABSTRACT (P{i})")

    # 2. Find all modified or new body/heading paragraphs (exclude captions, TOC, table of figures)
    orig_texts = set(p.text for p in orig.paragraphs)
    
    # Also include P667 (Heading 3 MAE) or any other heading that lost italics
    extra_targets = {"Perhitungan Step-by-Step Mean Absolute Error (MAE)"}
    
    total_paragraphs_restored = 0
    total_italic_runs_added = 0

    for i, p in enumerate(doc.paragraphs):
        st = p.style.name
        txt = p.text.strip()
        if not txt:
            continue
        # Skip front matter TOC / tables / captions / English Abstract (already handled)
        if st in ['table of figures', 'Caption', 'TOC 1', 'TOC 2', 'TOC 3'] or "Evaluating short answer essays" in txt or "Keywords:" in txt or "ABSTRACT" == txt:
            continue
        # Process if modified/new compared to original OR in extra_targets
        if (p.text not in orig_texts) or any(ex in txt for ex in extra_targets):
            # Only apply if paragraph currently has 0 italic runs (meaning its italics were stripped or it's newly added)
            cur_italics = sum(1 for r in p.runs if r.italic)
            if cur_italics == 0:
                cnt = apply_italics_to_paragraph(p)
                if cnt > 0:
                    total_paragraphs_restored += 1
                    total_italic_runs_added += cnt

    print(f"Restored italics on {total_paragraphs_restored} modified/new paragraphs (+{total_italic_runs_added} italic runs).")

    # Verify final italic count across entire document
    final_italics = sum(1 for p in doc.paragraphs for r in p.runs if r.italic and r.text.strip())
    orig_italics = sum(1 for p in orig.paragraphs for r in p.runs if r.italic and r.text.strip())
    print(f"Original (28 Nov 20:32) italic runs: {orig_italics}")
    print(f"Final restored italic runs        : {final_italics}")

    doc.save('reyvan final.docx')
    print("Saved reyvan final.docx successfully!")

if __name__ == "__main__":
    main()
