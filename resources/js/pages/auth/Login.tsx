import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

interface LoginPageProps {
    initialMode?: 'login' | 'register';
}

export default function Login({ initialMode = 'login' }: LoginPageProps) {
    const [mode, setMode] = useState<'login' | 'register'>(initialMode);

    const loginForm = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const registerForm = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'educator' as 'educator' | 'student',
        institution: '',
        student_id_number: '',
    });

    function handleLoginSubmit(event: React.FormEvent) {
        event.preventDefault();
        loginForm.post('/masuk');
    }

    function handleRegisterSubmit(event: React.FormEvent) {
        event.preventDefault();
        registerForm.post('/daftar');
    }

    return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col justify-between px-4 py-8 sm:px-6">
            <Head title={mode === 'login' ? 'Masuk — Evaliene' : 'Daftar — Evaliene'} />

            <header className="max-w-5xl w-full mx-auto flex items-center justify-between">
                <Link href="/" className="inline-flex items-center gap-3 group">
                    <img
                        src="/images/evaliene-logo-1024.png"
                        alt="Evaliene"
                        className="h-9 w-9 rounded-xl object-contain border border-[#E7E0D5] bg-white p-1"
                    />
                    <span className="font-serif text-xl font-semibold tracking-tight text-[#1C1917]">Evaliene</span>
                </Link>
                <Link href="/" className="text-sm font-medium text-[#57534E] hover:text-[#1C1917] transition-colors">
                    ← Kembali ke Beranda
                </Link>
            </header>

            <main className="w-full max-w-md mx-auto my-8">
                <div className="bg-white border border-[#E7E0D5] rounded-2xl shadow-sm p-6 sm:p-8">
                    <div className="flex rounded-xl bg-[#F4EFE6] p-1 mb-6">
                        <button
                            type="button"
                            onClick={() => setMode('login')}
                            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                                mode === 'login'
                                    ? 'bg-white text-[#1C1917] shadow-xs'
                                    : 'text-[#78716C] hover:text-[#1C1917]'
                            }`}
                        >
                            Masuk
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode('register')}
                            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                                mode === 'register'
                                    ? 'bg-white text-[#1C1917] shadow-xs'
                                    : 'text-[#78716C] hover:text-[#1C1917]'
                            }`}
                        >
                            Daftar Gratis (120 Kredit)
                        </button>
                    </div>

                    {mode === 'login' ? (
                        <form onSubmit={handleLoginSubmit} className="space-y-4">
                            <div>
                                <h1 className="font-serif text-2xl font-semibold text-[#1C1917]">
                                    Masuk ke Ruang Evaluasi
                                </h1>
                                <p className="mt-1 text-sm text-[#57534E]">
                                    Kelola rubrik, kelas, dan hasil koreksi otomatis Anda.
                                </p>
                            </div>

                            <div>
                                <label
                                    htmlFor="login-email"
                                    className="block text-xs font-medium uppercase tracking-wider text-[#57534E] mb-1.5"
                                >
                                    Email
                                </label>
                                <input
                                    id="login-email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    value={loginForm.data.email}
                                    onChange={(e) => loginForm.setData('email', e.target.value)}
                                    placeholder="nama@institusi.ac.id"
                                    className="w-full rounded-xl border border-[#DDD5C7] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/15"
                                />
                                {loginForm.errors.email && (
                                    <p className="mt-1.5 text-xs text-red-600">{loginForm.errors.email}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="login-password"
                                    className="block text-xs font-medium uppercase tracking-wider text-[#57534E] mb-1.5"
                                >
                                    Kata Sandi
                                </label>
                                <input
                                    id="login-password"
                                    type="password"
                                    required
                                    autoComplete="current-password"
                                    value={loginForm.data.password}
                                    onChange={(e) => loginForm.setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full rounded-xl border border-[#DDD5C7] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/15"
                                />
                                {loginForm.errors.password && (
                                    <p className="mt-1.5 text-xs text-red-600">{loginForm.errors.password}</p>
                                )}
                            </div>

                            <label className="flex items-center gap-2 text-sm text-[#57534E] select-none cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={loginForm.data.remember}
                                    onChange={(e) => loginForm.setData('remember', e.target.checked)}
                                    className="h-4 w-4 rounded border-[#DDD5C7] text-[#C2410C] focus:ring-[#C2410C]"
                                />
                                Ingat sesi saya di perangkat ini
                            </label>

                            <button
                                type="submit"
                                disabled={loginForm.processing}
                                className="w-full rounded-xl bg-[#1C1917] px-4 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#C2410C] transition-colors disabled:opacity-60"
                            >
                                {loginForm.processing ? 'Memproses...' : 'Masuk Sekarang'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleRegisterSubmit} className="space-y-4">
                            <div>
                                <h1 className="font-serif text-2xl font-semibold text-[#1C1917]">Buat Akun Evaliene</h1>
                                <p className="mt-1 text-sm text-[#57534E]">
                                    Langsung aktif dengan 120 kredit koreksi gratis per bulan.
                                </p>
                            </div>

                            <div>
                                <span className="block text-xs font-medium uppercase tracking-wider text-[#57534E] mb-1.5">
                                    Peran
                                </span>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => registerForm.setData('role', 'educator')}
                                        className={`rounded-xl border px-3 py-2 text-sm font-medium transition-all ${
                                            registerForm.data.role === 'educator'
                                                ? 'border-[#C2410C] bg-[#C2410C]/10 text-[#9A3412]'
                                                : 'border-[#DDD5C7] text-[#57534E] hover:border-[#A8A29E]'
                                        }`}
                                    >
                                        Dosen / Guru
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => registerForm.setData('role', 'student')}
                                        className={`rounded-xl border px-3 py-2 text-sm font-medium transition-all ${
                                            registerForm.data.role === 'student'
                                                ? 'border-[#C2410C] bg-[#C2410C]/10 text-[#9A3412]'
                                                : 'border-[#DDD5C7] text-[#57534E] hover:border-[#A8A29E]'
                                        }`}
                                    >
                                        Mahasiswa / Siswa
                                    </button>
                                </div>
                                {registerForm.errors.role && (
                                    <p className="mt-1.5 text-xs text-red-600">{registerForm.errors.role}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="reg-name"
                                    className="block text-xs font-medium uppercase tracking-wider text-[#57534E] mb-1.5"
                                >
                                    Nama Lengkap
                                </label>
                                <input
                                    id="reg-name"
                                    type="text"
                                    required
                                    value={registerForm.data.name}
                                    onChange={(e) => registerForm.setData('name', e.target.value)}
                                    placeholder="Dr. Budi Santoso, M.Kom"
                                    className="w-full rounded-xl border border-[#DDD5C7] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/15"
                                />
                                {registerForm.errors.name && (
                                    <p className="mt-1.5 text-xs text-red-600">{registerForm.errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="reg-email"
                                    className="block text-xs font-medium uppercase tracking-wider text-[#57534E] mb-1.5"
                                >
                                    Email
                                </label>
                                <input
                                    id="reg-email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    value={registerForm.data.email}
                                    onChange={(e) => registerForm.setData('email', e.target.value)}
                                    placeholder="budi@universitas.ac.id"
                                    className="w-full rounded-xl border border-[#DDD5C7] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/15"
                                />
                                {registerForm.errors.email && (
                                    <p className="mt-1.5 text-xs text-red-600">{registerForm.errors.email}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="reg-institution"
                                    className="block text-xs font-medium uppercase tracking-wider text-[#57534E] mb-1.5"
                                >
                                    Institusi / Sekolah (Opsional)
                                </label>
                                <input
                                    id="reg-institution"
                                    type="text"
                                    value={registerForm.data.institution}
                                    onChange={(e) => registerForm.setData('institution', e.target.value)}
                                    placeholder="Universitas / SMA"
                                    className="w-full rounded-xl border border-[#DDD5C7] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/15"
                                />
                            </div>

                            {registerForm.data.role === 'student' && (
                                <div>
                                    <label
                                        htmlFor="reg-nim"
                                        className="block text-xs font-medium uppercase tracking-wider text-[#57534E] mb-1.5"
                                    >
                                        NIM / NIS (Opsional)
                                    </label>
                                    <input
                                        id="reg-nim"
                                        type="text"
                                        value={registerForm.data.student_id_number}
                                        onChange={(e) => registerForm.setData('student_id_number', e.target.value)}
                                        placeholder="23012345"
                                        className="w-full rounded-xl border border-[#DDD5C7] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/15"
                                    />
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label
                                        htmlFor="reg-password"
                                        className="block text-xs font-medium uppercase tracking-wider text-[#57534E] mb-1.5"
                                    >
                                        Kata Sandi
                                    </label>
                                    <input
                                        id="reg-password"
                                        type="password"
                                        required
                                        autoComplete="new-password"
                                        value={registerForm.data.password}
                                        onChange={(e) => registerForm.setData('password', e.target.value)}
                                        placeholder="Min. 8 karakter"
                                        className="w-full rounded-xl border border-[#DDD5C7] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/15"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="reg-password-confirm"
                                        className="block text-xs font-medium uppercase tracking-wider text-[#57534E] mb-1.5"
                                    >
                                        Konfirmasi Sandi
                                    </label>
                                    <input
                                        id="reg-password-confirm"
                                        type="password"
                                        required
                                        autoComplete="new-password"
                                        value={registerForm.data.password_confirmation}
                                        onChange={(e) => registerForm.setData('password_confirmation', e.target.value)}
                                        placeholder="Ulangi sandi"
                                        className="w-full rounded-xl border border-[#DDD5C7] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/15"
                                    />
                                </div>
                            </div>
                            {registerForm.errors.password && (
                                <p className="text-xs text-red-600">{registerForm.errors.password}</p>
                            )}

                            <button
                                type="submit"
                                disabled={registerForm.processing}
                                className="w-full rounded-xl bg-[#1C1917] px-4 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#C2410C] transition-colors disabled:opacity-60"
                            >
                                {registerForm.processing ? 'Mendaftarkan...' : 'Buat Akun Sekarang'}
                            </button>
                        </form>
                    )}
                </div>
            </main>

            <footer className="max-w-5xl w-full mx-auto text-center text-xs text-[#78716C]">
                Evaliene · Penilaian Otomatis Berbasis Rubrik · SQLite WAL Engine
            </footer>
        </div>
    );
}
