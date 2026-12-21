import { Head, Link, router } from '@inertiajs/react';

interface WalletInfo {
    plan_id: string;
    monthly_quota: number;
    monthly_used: number;
    payg_credits: number;
}

interface UserInfo {
    id: number;
    name: string;
    email: string;
    role: string;
    institution?: string | null;
}

interface PlaceholderProps {
    workspace: 'educator' | 'student';
    title: string;
    user: UserInfo | null;
    wallet?: WalletInfo | null;
}

export default function Placeholder({ workspace, title, user, wallet }: PlaceholderProps) {
    const remainingMonthly = wallet ? Math.max(0, wallet.monthly_quota - wallet.monthly_used) : 0;

    return (
        <div className="min-h-screen bg-[#151412] text-[#FAF7F2] px-6 py-8">
            <Head title={`${title} — Evaliene`} />

            <header className="max-w-4xl mx-auto flex items-center justify-between border-b border-white/10 pb-5">
                <div className="flex items-center gap-3">
                    <img
                        src="/images/evaliene-logo-1024.png"
                        alt="Evaliene"
                        className="h-9 w-9 rounded-xl bg-[#FAF7F2] p-1 object-contain"
                    />
                    <div>
                        <p className="text-xs uppercase tracking-widest text-[#A8A29E]">
                            {workspace === 'educator' ? 'Workspace Pengajar' : 'Portal Pelajar'}
                        </p>
                        <h1 className="font-serif text-xl font-semibold">{title}</h1>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Link
                        href="/"
                        className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-[#D6D3D1] hover:bg-white/5"
                    >
                        Beranda
                    </Link>
                    {user ? (
                        <button
                            type="button"
                            onClick={() => router.post('/keluar')}
                            className="rounded-lg bg-[#C2410C] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-[#9A3412] transition-colors"
                        >
                            Keluar
                        </button>
                    ) : (
                        <Link
                            href="/masuk"
                            className="rounded-lg bg-[#FAF7F2] px-3.5 py-1.5 text-sm font-medium text-[#151412]"
                        >
                            Masuk
                        </Link>
                    )}
                </div>
            </header>

            <main className="max-w-4xl mx-auto mt-10 grid gap-6 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#1F1D1A] p-6">
                    <p className="text-xs uppercase tracking-wider text-[#A8A29E]">Status Autentikasi</p>
                    {user ? (
                        <div className="mt-3 space-y-1.5">
                            <p className="text-lg font-medium">{user.name}</p>
                            <p className="text-sm text-[#A8A29E]">{user.email}</p>
                            <p className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-xs uppercase tracking-wide text-[#FDBA74]">
                                {user.role}
                            </p>
                        </div>
                    ) : (
                        <p className="mt-3 text-sm text-[#A8A29E]">Mengakses portal pelajar publik (tanpa login).</p>
                    )}
                </div>

                {wallet && (
                    <div className="rounded-2xl border border-white/10 bg-[#1F1D1A] p-6">
                        <p className="text-xs uppercase tracking-wider text-[#A8A29E]">Dompet Kredit</p>
                        <div className="mt-3 space-y-1.5">
                            <p className="text-2xl font-semibold">
                                {remainingMonthly} / {wallet.monthly_quota}{' '}
                                <span className="text-sm font-normal text-[#A8A29E]">kuota bulan ini</span>
                            </p>
                            <p className="text-sm text-[#D6D3D1]">
                                Paket: <span className="uppercase font-medium">{wallet.plan_id}</span> · PAYG:{' '}
                                <span className="font-medium">{wallet.payg_credits}</span> kredit
                            </p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
