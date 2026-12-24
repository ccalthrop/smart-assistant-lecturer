import { router } from "@inertiajs/react";
import { useEffect, useState } from "react";

export type SkeletonVariant = "dashboard" | "form" | "split" | "sheet";

export function resolveSkeletonVariant(path: string): SkeletonVariant {
  if (path.startsWith("/dosen/buat-tugas")) return "form";
  if (path.startsWith("/dosen/validasi")) return "split";
  if (path.startsWith("/mahasiswa") || path.startsWith("/en/student")) return "sheet";
  return "dashboard";
}

export function useInertiaLoading(delayMs = 150) {
  const [state, setState] = useState<{ loading: boolean; targetPath: string }>({
    loading: false,
    targetPath: "",
  });

  useEffect(() => {
    let timer: number | null = null;

    const clearTimer = () => {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
    };

    const removeStart = router.on("start", (event) => {
      const visit = event.detail.visit;
      // Skip background partial reloads (e.g. status polling) and prefetches
      if (visit.prefetch || (visit.only && visit.only.length > 0)) {
        return;
      }
      const nextPath = visit.url.pathname;
      clearTimer();
      timer = window.setTimeout(() => {
        setState({ loading: true, targetPath: nextPath });
      }, delayMs);
    });

    const removeFinish = router.on("finish", () => {
      clearTimer();
      setState((prev) => (prev.loading ? { loading: false, targetPath: "" } : prev));
    });

    return () => {
      clearTimer();
      removeStart();
      removeFinish();
    };
  }, [delayMs]);

  return state;
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-[10px] bg-[#EAE6DE] ${className}`} />;
}

export function PageSkeleton({ variant = "dashboard" }: { variant?: SkeletonVariant }) {
  if (variant === "form") {
    return (
      <div className="mx-auto max-w-4xl space-y-5" aria-busy="true" aria-label="Memuat halaman">
        <div className="rounded-[16px] border border-[#E6E3DA] bg-white p-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="rounded-[16px] border border-[#E6E3DA] bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      </div>
    );
  }

  if (variant === "split") {
    return (
      <div className="mx-auto max-w-7xl space-y-5" aria-busy="true" aria-label="Memuat halaman">
        <div className="flex items-center justify-between rounded-[14px] border border-[#E6E3DA] bg-white px-5 py-4">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-36" />
            <Skeleton className="h-6 w-52" />
          </div>
          <div className="flex gap-4">
            <Skeleton className="h-10 w-16" />
            <Skeleton className="h-10 w-16" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-[16px] border border-[#E6E3DA] bg-white p-5 space-y-3">
            <Skeleton className="h-7 w-48 rounded-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="rounded-[16px] border border-[#E6E3DA] bg-white p-5 space-y-3">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <div className="flex justify-end gap-2 pt-2">
              <Skeleton className="h-9 w-28 rounded-full" />
              <Skeleton className="h-9 w-36 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "sheet") {
    return (
      <div className="mx-auto max-w-3xl space-y-5" aria-busy="true" aria-label="Memuat halaman">
        <div className="rounded-[18px] border border-[#E6E3DA] bg-white p-6 space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <div className="rounded-[18px] border border-[#E6E3DA] bg-white p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-11 w-full rounded-full" />
        </div>
      </div>
    );
  }

  // Default: dashboard
  return (
    <div className="mx-auto max-w-6xl space-y-6" aria-busy="true" aria-label="Memuat halaman">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-[14px] border border-[#E6E3DA] bg-white px-5 py-4 space-y-3">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-20" />
          </div>
        ))}
      </div>
      <div className="rounded-[16px] border border-[#E6E3DA] bg-white p-5 space-y-3.5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
      <div className="rounded-[16px] border border-[#E6E3DA] bg-white p-5 space-y-3">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  );
}
