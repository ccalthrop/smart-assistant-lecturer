import { CaretDown, Plus, Trash } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";

export interface RubricRow {
  aspect_name: string;
  weight: number;
  description: string;
}

export interface QuestionRow {
  prompt: string;
  reference_context: string;
  weight: number;
  rubrics: RubricRow[];
}

export function splitEvenly(count: number): number[] {
  if (count <= 0) return [];
  const base = Math.floor(100 / count);
  const rem = 100 - base * count;
  return Array.from({ length: count }, (_, i) => base + (i < rem ? 1 : 0));
}

function AutoGrowTextarea({
  value,
  onChange,
  minRows = 3,
  className = "",
  ...rest
}: Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> & {
  value: string;
  onChange: (value: string) => void;
  minRows?: number;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={minRows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`overflow-hidden resize-none ${className}`}
      {...rest}
    />
  );
}

interface QuestionEditorCardProps {
  index: number;
  totalQuestions: number;
  question: QuestionRow;
  isOpen: boolean;
  onToggle: () => void;
  onChange: (patch: Partial<QuestionRow>) => void;
  onRemove: () => void;
}

const INPUT_CLASS =
  "w-full rounded-[10px] border border-[#DEDBD2] bg-white px-3.5 py-2.5 text-[14px] text-[#171715] placeholder:text-[#969089] transition-colors focus:border-[#55594A] focus:outline-none";

const LABEL_CLASS =
  "mb-1.5 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#77766F]";

export function QuestionEditorCard({
  index,
  totalQuestions,
  question,
  isOpen,
  onToggle,
  onChange,
  onRemove,
}: QuestionEditorCardProps) {
  const rubricSum = question.rubrics.reduce(
    (acc, r) => acc + (Number.isFinite(Number(r.weight)) ? Number(r.weight) : 0),
    0,
  );
  const preview = question.prompt.trim().split("\n")[0] || "Belum diisi…";

  function updateRubric(rIdx: number, patch: Partial<RubricRow>) {
    onChange({
      rubrics: question.rubrics.map((r, i) => (i === rIdx ? { ...r, ...patch } : r)),
    });
  }

  function addRubric() {
    const weights = splitEvenly(question.rubrics.length + 1);
    onChange({
      rubrics: [
        ...question.rubrics.map((r, i) => ({ ...r, weight: weights[i] })),
        { aspect_name: "", weight: weights[weights.length - 1], description: "" },
      ],
    });
  }

  function removeRubric(rIdx: number) {
    if (question.rubrics.length <= 1) return;
    const remaining = question.rubrics.filter((_, i) => i !== rIdx);
    const weights = splitEvenly(remaining.length);
    onChange({ rubrics: remaining.map((r, i) => ({ ...r, weight: weights[i] })) });
  }

  function balanceRubrics() {
    const weights = splitEvenly(question.rubrics.length);
    onChange({ rubrics: question.rubrics.map((r, i) => ({ ...r, weight: weights[i] })) });
  }

  return (
    <div
      className={`rounded-[16px] border bg-white transition-colors ${
        isOpen ? "border-[#C9C4B8]" : "border-[#E6E3DA] hover:border-[#C9C4B8]"
      }`}
    >
      <div className="flex items-center gap-3 px-5 py-3.5">
        <button
          type="button"
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className="shrink-0 rounded-full bg-[#EFECE5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#171715] tabular-nums">
            Soal {index + 1}
          </span>
          {!isOpen && (
            <>
              <span className="truncate text-[13.5px] text-[#55594A]">{preview}</span>
              <span className="ml-auto shrink-0 font-mono text-[11px] text-[#969089] tabular-nums">
                {question.rubrics.length} kriteria
              </span>
            </>
          )}
        </button>

        <div className="flex items-center gap-2">
          {totalQuestions > 1 && (
            <>
              <div className="relative w-20">
                <input
                  type="number"
                  min={1}
                  max={100}
                  aria-label={`Bobot Soal ${index + 1}`}
                  value={question.weight}
                  onChange={(e) => onChange({ weight: Number(e.target.value) || 0 })}
                  className="w-full rounded-[8px] border border-[#DEDBD2] bg-[#FBFAF8] py-1 pl-2.5 pr-6 font-mono text-[12.5px] font-semibold text-[#171715] tabular-nums focus:border-[#55594A] focus:bg-white focus:outline-none"
                />
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10.5px] text-[#969089]">
                  %
                </span>
              </div>
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Hapus Soal ${index + 1}`}
                className="rounded-[8px] p-1.5 text-[#969089] transition-colors hover:bg-[#FAF1ED] hover:text-[#7A271A]"
              >
                <Trash size={14} />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onToggle}
            aria-label={isOpen ? "Lipat soal" : "Buka soal"}
            className="rounded-[8px] p-1.5 text-[#77766F] hover:bg-[#F6F4EE] hover:text-[#171715]"
          >
            <CaretDown size={14} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="space-y-4 border-t border-[#EFEDE9] px-5 py-4">
          <div>
            <label htmlFor={`q-prompt-${index}`} className={LABEL_CLASS}>
              Pertanyaan / Instruksi *
            </label>
            <AutoGrowTextarea
              id={`q-prompt-${index}`}
              required
              minRows={3}
              value={question.prompt}
              onChange={(prompt) => onChange({ prompt })}
              placeholder="Tuliskan soal lengkap yang akan dilihat pelajar..."
              className={`${INPUT_CLASS} leading-relaxed`}
            />
          </div>

          <div>
            <label htmlFor={`q-ref-${index}`} className={LABEL_CLASS}>
              Kunci / Referensi Pengajar (Privat)
            </label>
            <AutoGrowTextarea
              id={`q-ref-${index}`}
              minRows={2}
              value={question.reference_context}
              onChange={(reference_context) => onChange({ reference_context })}
              placeholder="Poin kunci jawaban, rumus, atau acuan teori yang dirahasiakan dari pelajar..."
              className="w-full rounded-[10px] border border-[#E6E3DA] bg-[#FBFAF8] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#252320] placeholder:text-[#969089] transition-colors focus:border-[#55594A] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-2.5 rounded-[12px] border border-[#EFEDE9] bg-[#FBFAF8] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#55594A]">
                  Kriteria Penilaian
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums ${
                    rubricSum === 100
                      ? "bg-[#E2E3D9] text-[#454A39]"
                      : "bg-[#FAF1ED] text-[#7A271A]"
                  }`}
                >
                  {rubricSum}%
                </span>
              </div>

              <div className="flex items-center gap-2">
                {question.rubrics.length > 1 && (
                  <button
                    type="button"
                    onClick={balanceRubrics}
                    className="text-[11.5px] font-medium text-[#55594A] underline underline-offset-4 hover:text-[#171715]"
                  >
                    Bagi rata
                  </button>
                )}
                <button
                  type="button"
                  onClick={addRubric}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DEDBD2] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#171715] hover:border-[#171715]"
                >
                  <Plus size={12} />
                  <span>Kriteria</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {question.rubrics.map((row, rIdx) => (
                <div
                  key={rIdx}
                  className="grid grid-cols-1 gap-2 rounded-[10px] border border-[#E6E3DA] bg-white p-2.5 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    required
                    value={row.aspect_name}
                    onChange={(e) => updateRubric(rIdx, { aspect_name: e.target.value })}
                    placeholder="Nama kriteria"
                    className="rounded-[8px] border border-[#DEDBD2] px-2.5 py-1.5 text-[13px] text-[#171715] focus:border-[#55594A] focus:outline-none sm:col-span-4"
                  />
                  <input
                    type="text"
                    value={row.description}
                    onChange={(e) => updateRubric(rIdx, { description: e.target.value })}
                    placeholder="Indikator skor penuh (opsional)"
                    className="rounded-[8px] border border-[#E6E3DA] px-2.5 py-1.5 text-[12.5px] text-[#55594A] placeholder:text-[#969089] focus:border-[#55594A] focus:outline-none sm:col-span-5"
                  />
                  <div className="flex items-center gap-1.5 sm:col-span-3">
                    <div className="relative flex-1">
                      <input
                        type="number"
                        min={1}
                        max={100}
                        required
                        value={row.weight}
                        onChange={(e) => updateRubric(rIdx, { weight: Number(e.target.value) || 0 })}
                        className="w-full rounded-[8px] border border-[#DEDBD2] py-1.5 pl-2.5 pr-6 font-mono text-[12.5px] text-[#171715] tabular-nums focus:border-[#55594A] focus:outline-none"
                      />
                      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10.5px] text-[#969089]">
                        %
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeRubric(rIdx)}
                      disabled={question.rubrics.length <= 1}
                      aria-label="Hapus kriteria"
                      className="rounded-[8px] p-1.5 text-[#969089] hover:text-[#7A271A] disabled:opacity-35"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
