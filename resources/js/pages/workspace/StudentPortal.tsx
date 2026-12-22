import { Link, useForm } from "@inertiajs/react";
import { FileArrowUp, PaperPlaneRight } from "@phosphor-icons/react";
import { EvalieneBrandMark } from "@/layouts/WorkspaceShell";
import "@/layouts/workspace-shell.css";

interface PublicAssignment {
  id: number;
  course_code: string | null;
  title: string;
  question: string;
  due_date: string | null;
  rubric_count: number;
  rubric_names: string[];
}

interface StudentPortalProps {
  user: { id: number; name: string; email: string; student_id_number?: string | null } | null;
  assignments: PublicAssignment[];
  selectedAssignmentId: number | null;
  locale?: "id" | "en";
}

export default function StudentPortal({
  user,
  assignments,
  selectedAssignmentId,
  locale = "id",
}: StudentPortalProps) {
  const isEn = locale === "en";
  const form = useForm({
    assignment_id: selectedAssignmentId ?? assignments[0]?.id ?? 0,
    nim: user?.student_id_number ?? "",
    student_name: user?.name ?? "",
    answer_text: "",
    locale,
    file: null as File | null,
  });

  const activeAssignment =
    assignments.find((a) => a.id === Number(form.data.assignment_id)) ?? assignments[0];

  function submit(event: React.FormEvent) {
    event.preventDefault();
    form.post("/mahasiswa", {
      forceFormData: true,
    });
  }

  return (
    <div className="min-h-screen bg-[#F6F4EE] text-[#171715]">
      <header className="border-b border-[#DEDBD2] bg-[#F4F2EF]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href={isEn ? "/en" : "/"}
            className="inline-flex items-center gap-2.5 font-serif text-xl text-[#171715]"
          >
            <EvalieneBrandMark size={26} />
            <span>Evaliene</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href={isEn ? "/mahasiswa" : "/en/student"}
              className="rounded-full border border-[#DEDBD2] bg-[#FBFAF8] px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#55594A] transition-colors hover:border-[#171715] hover:text-[#171715]"
            >
              {isEn ? "ID" : "EN"}
            </Link>
            {user ? (
              <Link href="/dosen" className="evaliene-app-btn">
                Workspace
              </Link>
            ) : (
              <Link href={isEn ? "/en/login" : "/masuk"} className="evaliene-app-btn">
                {isEn ? "Educator Sign In" : "Masuk Pengajar"}
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8">
          <p className="evaliene-ws-kicker">
            {isEn ? "Student Submission Portal" : "Portal Pengumpulan Tugas"}
          </p>
          <h1 className="evaliene-ws-title">
            {isEn ? "Submit Your Assignment" : "Kirim Jawaban Tugas"}
          </h1>
          <p className="evaliene-ws-sub">
            {isEn
              ? "No login required. Pick an active assignment, upload a file (.pdf, .docx, .sql, .py, .txt, etc.) or type your answer to receive rubric-based feedback."
              : "Tidak perlu login. Pilih tugas, unggah berkas (.pdf, .docx, .sql, .py, .txt, dll.) atau ketik jawaban langsung untuk menerima umpan balik berbasis rubrik."}
          </p>
        </div>

        {assignments.length === 0 ? (
          <div className="evaliene-ws-panel text-center py-12">
            <h2 className="font-serif text-xl text-[#171715]">
              {isEn ? "No active assignments yet" : "Belum ada tugas aktif"}
            </h2>
            <p className="mt-2 text-sm text-[#77766f]">
              {isEn
                ? "Ask your educator for an active assignment submission link."
                : "Hubungi dosen atau guru Anda untuk mendapatkan tautan pengumpulan tugas yang aktif."}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="evaliene-ws-panel lg:col-span-5 space-y-4 h-fit">
              <div>
                <label htmlFor="assignment_id" className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
                  Pilih Tugas Aktif
                </label>
                <select
                  id="assignment_id"
                  value={form.data.assignment_id}
                  onChange={(e) => form.setData("assignment_id", Number(e.target.value))}
                  className="w-full rounded-xl border border-[#DEDBD2] bg-[#FAF9F6] px-3 py-2.5 text-sm text-[#171715]"
                >
                  {assignments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.course_code ? `[${a.course_code}] ` : ""}
                      {a.title}
                    </option>
                  ))}
                </select>
                {form.errors.assignment_id && (
                  <p className="mt-1 text-xs text-[#7A271A]">{form.errors.assignment_id}</p>
                )}
              </div>

              {activeAssignment && (
                <div className="space-y-3 rounded-xl border border-[#ECE8E1] bg-[#FAF9F6] p-4">
                  <div className="flex items-center justify-between gap-2">
                    {activeAssignment.course_code && (
                      <span className="evaliene-ws-class-code">
                        {activeAssignment.course_code}
                      </span>
                    )}
                    <span className="text-[11px] text-[#77766f]">
                      {activeAssignment.rubric_count} aspek rubrik
                    </span>
                  </div>
                  <h2 className="font-serif text-lg text-[#171715]">
                    {activeAssignment.title}
                  </h2>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#252320]">
                    {activeAssignment.question}
                  </p>

                  {activeAssignment.rubric_names.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {activeAssignment.rubric_names.map((name) => (
                        <span
                          key={name}
                          className="rounded-full bg-[#E2E3D9] px-2.5 py-0.5 text-[11px] font-medium text-[#454A39]"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            <form onSubmit={submit} className="evaliene-ws-panel lg:col-span-7 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="nim" className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
                    NIM / NIS *
                  </label>
                  <input
                    id="nim"
                    type="text"
                    required
                    value={form.data.nim}
                    onChange={(e) => form.setData("nim", e.target.value)}
                    placeholder="23012345"
                    className="w-full rounded-xl border border-[#DEDBD2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#171715]"
                  />
                  {form.errors.nim && (
                    <p className="mt-1 text-xs text-[#7A271A]">{form.errors.nim}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="student_name" className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
                    Nama Lengkap *
                  </label>
                  <input
                    id="student_name"
                    type="text"
                    required
                    value={form.data.student_name}
                    onChange={(e) => form.setData("student_name", e.target.value)}
                    placeholder="Raka Pratama"
                    className="w-full rounded-xl border border-[#DEDBD2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#171715]"
                  />
                  {form.errors.student_name && (
                    <p className="mt-1 text-xs text-[#7A271A]">{form.errors.student_name}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="answer_text" className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
                  Jawaban Teks / Kode
                </label>
                <textarea
                  id="answer_text"
                  rows={8}
                  value={form.data.answer_text}
                  onChange={(e) => form.setData("answer_text", e.target.value)}
                  placeholder="Ketik jawaban esai, langkah hitungan, atau tempelkan kode program di sini..."
                  className="w-full rounded-xl border border-[#DEDBD2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#171715]"
                />
                {form.errors.answer_text && (
                  <p className="mt-1 text-xs text-[#7A271A]">{form.errors.answer_text}</p>
                )}
              </div>

              <div>
                <label htmlFor="file" className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
                  Atau Unggah Berkas (Maks. 12 MB)
                </label>
                <label
                  htmlFor="file"
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[#C7C2B6] bg-[#FAF9F6] px-4 py-3 text-sm text-[#55594A] hover:border-[#55594A]"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <FileArrowUp size={18} />
                    {form.data.file
                      ? form.data.file.name
                      : "Pilih PDF, DOCX, TXT, SQL, PY, JS, TS, atau CSV"}
                  </span>
                  <span className="rounded-md bg-white border border-[#DEDBD2] px-2.5 py-1 text-xs font-medium text-[#171715]">
                    Pilih File
                  </span>
                </label>
                <input
                  id="file"
                  type="file"
                  className="sr-only"
                  accept=".pdf,.docx,.txt,.md,.sql,.py,.js,.ts,.tsx,.jsx,.rs,.java,.c,.cpp,.h,.csv,.json"
                  onChange={(e) => form.setData("file", e.target.files?.[0] ?? null)}
                />
                {form.errors.file && (
                  <p className="mt-1 text-xs text-[#7A271A]">{form.errors.file}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={form.processing}
                className="evaliene-app-btn primary w-full justify-center py-3 inline-flex items-center gap-2 disabled:opacity-60"
              >
                <PaperPlaneRight size={16} />
                {form.processing ? "Mengirim & Mengevaluasi..." : "Kirim Jawaban Sekarang"}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
