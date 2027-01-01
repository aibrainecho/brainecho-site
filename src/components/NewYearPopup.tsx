"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

/* ─────────────────────────────────────────────────────────────
   2027 새해 인사 팝업 (BQAE: BAOS-UX-001~003 / BAOS-MOTION-001~003)
   - 노출 기간: 2027-01-01 ~ 2027-01-31 (KST) — 기간 외 자동 미노출
   - "오늘 하루 보지 않기": localStorage에 당일 날짜 저장 → 자정(KST) 경과 후 재노출
   - 접근성: role=dialog / aria-modal / 포커스 트랩 / ESC 닫기 / 포커스 복원
   - 배경 스크롤 잠금, prefers-reduced-motion 시 모션 제거
   ───────────────────────────────────────────────────────────── */
const PERIOD_START = "2027-01-01";
const PERIOD_END = "2027-01-31";
const STORAGE_KEY = "brainecho-newyear-2027-hidden";

/** KST 기준 YYYY-MM-DD (en-CA 로케일 = ISO 날짜 형식) */
function kstToday(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
  } catch {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
}

function readHiddenDate(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // 저장소 차단 환경 → 팝업 정상 노출
  }
}

function writeHiddenDate(date: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, date);
  } catch {
    /* 저장소 차단 환경 무시 */
  }
}

export default function NewYearPopup() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  /* ── 마운트 후 노출 여부 판정 (초기 렌더·LCP 영향 없음) ── */
  useEffect(() => {
    const today = kstToday();
    if (today < PERIOD_START || today > PERIOD_END) return;

    const hidden = readHiddenDate();
    if (hidden && today <= hidden) return; // 오늘 하루 보지 않음

    setMounted(true);
    const t = window.setTimeout(() => setOpen(true), 600);
    return () => window.clearTimeout(t);
  }, []);

  /* ── prefers-reduced-motion ── */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setMounted(false); // 닫힘 후 DOM에서 제거 (숨은 다이얼로그 잔존 방지)
    lastFocusedRef.current?.focus?.();
  }, []);

  const hideToday = useCallback(() => {
    writeHiddenDate(kstToday());
    setOpen(false);
    setMounted(false);
  }, []);

  /* ── ESC 닫기 + 포커스 트랩 + 배경 스크롤 잠금 ── */
  useEffect(() => {
    if (!open) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);

    const f = window.setTimeout(() => closeBtnRef.current?.focus(), reducedMotion ? 0 : 250);

    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(f);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close, reducedMotion]);

  if (!mounted) return null;

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      style={{
        background: "rgba(15,23,42,0.55)",
        backdropFilter: "blur(6px)",
        opacity: open ? 1 : 0,
        transition: reducedMotion ? "none" : "opacity 0.3s ease-out",
        pointerEvents: open ? "auto" : "none",
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ny2027-title"
        aria-describedby="ny2027-desc"
        className="relative max-h-[90vh] w-full max-w-[420px] overflow-hidden rounded-3xl bg-white"
        style={{
          boxShadow: "0 25px 60px rgba(0,0,0,0.28)",
          transform: open ? "translateY(0) scale(1)" : "translateY(12px) scale(0.97)",
          opacity: open ? 1 : 0,
          transition: reducedMotion ? "none" : "transform 0.35s ease-out, opacity 0.3s ease-out",
        }}
      >
        <div className="max-h-[90vh] overflow-y-auto">
        {/* ── 상단 바: 로고 / 오늘 하루 보지 않기 / 닫기 ── */}
        <div className="flex items-center justify-between gap-2 px-5 pt-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <img src="/brand-logo.png?v=1" alt="BrainEcho" className="h-5 w-auto shrink-0" />
            <span className="truncate text-[11px] font-semibold tracking-tight text-slate-500">
              (주)브레인에코
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={hideToday}
              className="rounded-lg px-2.5 py-1.5 text-xs text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            >
              오늘 하루 보지 않기
            </button>
            <button
              type="button"
              ref={closeBtnRef}
              data-autofocus
              onClick={close}
              aria-label="2027 새해 인사 팝업 닫기"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* ── 본문 ── */}
        <div className="px-6 pb-2 pt-6 text-center sm:px-8">
          <p
            className="text-[10px] font-bold uppercase sm:text-[11px]"
            style={{ letterSpacing: "0.22em", color: "#0047AB" }}
          >
            2027 New Year Greeting
          </p>

          <h2
            id="ny2027-title"
            className="mt-4 text-[26px] font-black leading-snug tracking-tight text-slate-800 sm:text-3xl"
          >
            2027, 기술과 생태가
            <br />
            공존하는 <span style={{ color: "#00BFA5" }}>내일</span>
          </h2>

          <p id="ny2027-desc" className="mt-5 text-[13px] leading-relaxed text-slate-500 sm:text-sm">
            (주)브레인에코는 신뢰할 수 있는 AI 역량으로
            <br />
            지속 가능한 성장을 만들어가겠습니다.
            <br />
            <span className="mt-1 inline-block font-semibold text-slate-700">새해 복 많이 받으세요.</span>
          </p>

          <p className="mt-6 text-[11px] font-semibold tracking-[0.18em] text-slate-400">2027. 01</p>
        </div>

        {/* ── 하단 웨이브 (브랜드 블루 → 그린) ── */}
        <svg
          viewBox="0 0 420 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-[88px] w-full rounded-b-3xl sm:h-[112px]"
          style={{
            display: "block",
            animation: reducedMotion ? "none" : "nyWaveDrift 9s ease-in-out infinite alternate",
          }}
        >
          <defs>
            <linearGradient id="nyWaveA" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0047AB" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#2E86E0" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#00BFA5" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id="nyWaveB" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00BFA5" stopOpacity="0.5" />
              <stop offset="60%" stopColor="#56B800" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#7FFF00" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path
            d="M0,64 C90,22 150,96 230,58 C300,24 360,60 420,34 L420,120 L0,120 Z"
            fill="url(#nyWaveA)"
          />
          <path
            d="M0,88 C80,56 160,110 240,82 C310,58 370,88 420,70 L420,120 L0,120 Z"
            fill="url(#nyWaveB)"
          />
        </svg>
        </div>
      </div>
    </div>
  );
}
