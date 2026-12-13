"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  MagnifyingGlass,
  GitBranch,
  Star,
  GitFork,
  ArrowSquareOut,
  Terminal,
  CheckCircle,
  Copy,
  Code,
  Sparkle,
  WarningCircle,
  Stack,
  Users,
  Compass,
  Translate,
  ClockCounterClockwise,
  Trash,
  X,
} from "@phosphor-icons/react";
import { AnalyzeResponse } from "@/lib/types";

const SAMPLE_REPOS = [
  { label: "WhatsThisGit (현재)", url: "krazyeom/whatsThisGit" },
  { label: "Next.js", url: "vercel/next.js" },
  { label: "Shadcn UI", url: "shadcn-ui/ui" },
  { label: "Linux", url: "torvalds/linux" },
  { label: "React", url: "facebook/react" },
];

const STORAGE_KEY = "whatsthisgit_history_v1";

interface HistoryRecord {
  fullName: string;
  owner: string;
  avatarUrl: string;
  oneLiner: string;
  stars: number;
  primaryLanguage: string | null;
  htmlUrl: string;
  analyzedAt: string;
}

export default function Home() {
  const [inputUrl, setInputUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showReadme, setShowReadme] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [historyReady, setHistoryReady] = useState(false);
  const [historyWarning, setHistoryWarning] = useState<string | null>(null);

  // Load history from localStorage on client mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setHistory(parsed.filter((item): item is HistoryRecord =>
            typeof item === "object" && item !== null &&
            typeof item.fullName === "string" && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(item.fullName) &&
            typeof item.owner === "string" &&
            typeof item.avatarUrl === "string" && /^https:\/\/avatars\.githubusercontent\.com\//.test(item.avatarUrl) &&
            typeof item.oneLiner === "string" &&
            typeof item.stars === "number" && Number.isFinite(item.stars) &&
            (item.primaryLanguage === null || typeof item.primaryLanguage === "string") &&
            typeof item.htmlUrl === "string" &&
            typeof item.analyzedAt === "string"
          ));
        }
      }
    } catch (e) {
      setHistoryWarning("기록을 불러오지 못했습니다. 브라우저 저장소 설정을 확인해 주세요.");
    } finally {
      setHistoryReady(true);
    }
  }, []);

  useEffect(() => {
    if (!historyReady) return;
    try {
      if (history.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      setHistoryWarning("기록을 브라우저에 저장하지 못했습니다. 새로고침하면 변경 사항이 사라질 수 있습니다.");
    }
  }, [history, historyReady]);

  const saveToHistory = (data: AnalyzeResponse) => {
    if (!data.metadata || !data.summary) return;

    const newRecord: HistoryRecord = {
      fullName: data.metadata.fullName,
      owner: data.metadata.owner,
      avatarUrl: data.metadata.avatarUrl,
      oneLiner: data.summary.oneLiner,
      stars: data.metadata.stars,
      primaryLanguage: data.metadata.primaryLanguage,
      htmlUrl: data.metadata.htmlUrl,
      analyzedAt: new Date().toLocaleDateString("ko-KR", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setHistory((prev) => {
      // Remove existing item with same fullName
      const filtered = prev.filter(
        (item) => item.fullName.toLowerCase() !== newRecord.fullName.toLowerCase()
      );
      return [newRecord, ...filtered];
    });
  };

  const deleteHistoryItem = (fullName: string) => {
    setHistory((prev) => prev.filter(
      (item) => item.fullName.toLowerCase() !== fullName.toLowerCase()
    ));
  };

  const clearAllHistory = () => setHistory([]);

  const handleAnalyze = async (targetUrl?: string) => {
    const urlToAnalyze = targetUrl || inputUrl;
    if (!urlToAnalyze.trim() || loading || !historyReady) return;

    setLoading(true);
    setError(null);
    setCopied(false);
    setShowOriginal(false);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlToAnalyze.trim() }),
      });

      const data: AnalyzeResponse = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "분석에 실패했습니다.");
      }

      setResult(data);
      if (targetUrl) setInputUrl(targetUrl);
      saveToHistory(data);
    } catch (err: any) {
      setError(err.message || "저장소를 분석하는 중 문제가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopySummary = () => {
    if (!result?.summary || !result.metadata) return;
    const text = `[${result.metadata.fullName}]
한줄 요약: ${result.summary.oneLiner}
하는 일: ${result.summary.whatItIs}
주요 기술: ${result.summary.techStack.languages.join(", ")} / ${result.summary.techStack.frameworks.join(", ")}
원문 주소: ${result.metadata.htmlUrl}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#090a0c] text-zinc-100 break-keep">
      {/* Top Navigation - Generous width */}
      <header className="border-b border-zinc-800/80 bg-[#0c0e11]/85 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-emerald-900/40 flex items-center justify-center text-emerald-400 shadow-sm shrink-0">
              <Compass weight="duotone" className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="font-bold text-lg tracking-tight whitespace-nowrap">
              <span className="text-emerald-400">W</span>hat
              <span className="text-emerald-400">s</span>ThisGit
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-800/50 font-mono whitespace-nowrap">
              v1.0
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://github.com/krazyeom/whatsThisGit"
              target="_blank"
              rel="noreferrer"
              className="text-xs sm:text-sm font-medium px-4 py-2 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 transition-all flex items-center gap-2 text-zinc-300 hover:text-white active:scale-[0.98] whitespace-nowrap"
            >
              <GitBranch className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>GitHub</span>
              <ArrowSquareOut className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content - Generous max-w-7xl layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-10 flex flex-col gap-10">
        {/* Hero Search Section - Expanded width for seamless headlines */}
        <section className="flex flex-col items-center text-center max-w-4xl lg:max-w-5xl mx-auto pt-6 pb-2 w-full">
          <h1 className="text-3xl sm:text-5xl lg:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
            <span className="inline-block">깃헙 주소만 넣으면</span>{" "}
            <span className="text-emerald-400 inline-block whitespace-nowrap">1초 만에</span>
            <br className="hidden sm:inline" />
            <span className="inline-block">무슨 프로젝트인지 알려드립니다</span>
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base lg:text-lg mb-8 leading-relaxed sm:whitespace-nowrap">
            <span className="inline-block">방대한 외국어 README를 직접 읽지 않아도,</span>{" "}
            <span className="inline-block">핵심 가치와 기술 스택을 한국어로 명쾌하게 요약 및 번역해드립니다.</span>
          </p>

          {/* Input Bar - Expanded to max-w-3xl for full url readability */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAnalyze();
            }}
            className="w-full max-w-3xl relative flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-500">
                <MagnifyingGlass className="w-5 h-5 shrink-0" />
              </div>
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="예: https://github.com/vercel/next.js 또는 owner/repo"
                className="w-full pl-11 pr-4 py-3.5 bg-zinc-900/90 border border-zinc-700/80 rounded-lg text-sm sm:text-base text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition shadow-lg"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-7 py-3.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span className="whitespace-nowrap">요약하기</span>
                  <Sparkle weight="bold" className="w-4 h-4 shrink-0" />
                </>
              )}
            </button>
          </form>

          {/* Quick Sample Tags */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
            <span className="text-xs text-zinc-400 font-mono whitespace-nowrap">빠른 예시:</span>
            {SAMPLE_REPOS.map((sample) => (
              <button
                key={sample.url}
                onClick={() => handleAnalyze(sample.url)}
                className="text-xs px-3 py-1.5 rounded-md bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-emerald-300 transition active:scale-[0.98] whitespace-nowrap cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </section>

        {/* Error State */}
        {error && (
          <div className="max-w-3xl mx-auto w-full p-4 rounded-lg bg-red-950/30 border border-red-800/60 text-red-300 flex items-start gap-3 break-keep">
            <WarningCircle className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
            <div className="text-sm">
              <p className="font-semibold whitespace-nowrap">오류 발생</p>
              <p className="text-zinc-400 mt-0.5 leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="max-w-5xl lg:max-w-6xl mx-auto w-full space-y-5 animate-pulse">
            <div className="h-32 bg-zinc-900/60 border border-zinc-800 rounded-xl" />
            <div className="h-36 bg-zinc-900/60 border border-zinc-800 rounded-xl" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="h-52 bg-zinc-900/60 border border-zinc-800 rounded-xl" />
              <div className="h-52 bg-zinc-900/60 border border-zinc-800 rounded-xl" />
              <div className="h-52 bg-zinc-900/60 border border-zinc-800 rounded-xl" />
            </div>
          </div>
        )}

        {/* Analysis Result - Expands comfortably up to max-w-6xl on PC */}
        <AnimatePresence>
          {result && result.metadata && result.summary && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="max-w-5xl lg:max-w-6xl mx-auto w-full flex flex-col gap-6"
            >
              {/* Repo Header Card */}
              <div className="p-6 sm:p-7 rounded-xl bg-zinc-900/80 border border-zinc-800/90 shadow-xl backdrop-blur-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
                  <div className="flex items-center gap-4 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={result.metadata.avatarUrl}
                      alt={result.metadata.owner}
                      className="w-14 h-14 rounded-xl border border-zinc-700/80 bg-zinc-800 object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight break-all">
                          {result.metadata.fullName}
                        </h2>
                        {result.metadata.isArchived && (
                          <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700 font-mono whitespace-nowrap">
                            ARCHIVED
                          </span>
                        )}
                      </div>
                      <a
                        href={result.metadata.htmlUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs sm:text-sm text-zinc-400 hover:text-emerald-400 inline-flex items-center gap-1.5 mt-1 transition truncate max-w-full"
                      >
                        <span className="truncate">{result.metadata.htmlUrl}</span>
                        <ArrowSquareOut className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
                    {result.summary.hasTranslation && (
                      <span className="text-xs px-3 py-1.5 rounded-md bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 font-mono flex items-center gap-1.5 whitespace-nowrap">
                        <Translate weight="bold" className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>한국어 완역</span>
                      </span>
                    )}
                    <button
                      onClick={handleCopySummary}
                      className="px-3.5 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-medium text-zinc-200 transition flex items-center gap-1.5 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="text-emerald-400">복사 완료</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span>요약 복사</span>
                        </>
                      )}
                    </button>
                    {result.summary.oneLinerOriginal && (
                      <button
                        onClick={() => setShowOriginal(!showOriginal)}
                        className="px-3 py-1.5 rounded-md bg-zinc-800/70 hover:bg-zinc-700 border border-zinc-700 text-xs text-zinc-400 hover:text-zinc-200 transition font-mono active:scale-[0.98] whitespace-nowrap cursor-pointer"
                      >
                        {showOriginal ? "번역본만 보기" : "원문 대조"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Metrics Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5">
                  <div className="flex items-center gap-2 text-zinc-300">
                    <Star weight="fill" className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-mono whitespace-nowrap">
                      스타 {result.metadata.stars.toLocaleString()}개
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-300">
                    <GitFork className="w-4 h-4 text-zinc-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-mono whitespace-nowrap">
                      포크 {result.metadata.forks.toLocaleString()}회
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-300">
                    <Code className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-mono whitespace-nowrap">
                      {result.metadata.primaryLanguage || "다중 언어"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-300 min-w-0">
                    <span className="text-xs sm:text-sm text-zinc-400 font-mono whitespace-nowrap">라이선스:</span>
                    <span className="text-xs sm:text-sm font-mono truncate">
                      {result.metadata.license || "미지정"}
                    </span>
                  </div>
                </div>
              </div>

              {/* One-Liner Box - Ample breathing room, word-level break */}
              <div className="p-6 sm:p-7 rounded-xl bg-gradient-to-r from-zinc-900 to-[#101416] border-l-4 border-l-emerald-500 border-y border-r border-zinc-800 shadow-md">
                <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
                  <Translate className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">한줄 핵심 요약</span>
                </div>
                <p
                  className="text-lg sm:text-2xl font-bold text-white leading-snug break-keep"
                  style={{ wordBreak: "keep-all" }}
                >
                  {result.summary.oneLiner}
                </p>

                {showOriginal && result.summary.oneLinerOriginal && (
                  <div className="mt-3 pt-2.5 border-t border-zinc-800/80 text-xs sm:text-sm font-mono text-zinc-400 break-keep">
                    <span className="text-zinc-500 font-sans">[원문]: </span>
                    {result.summary.oneLinerOriginal}
                  </div>
                )}

                <p
                  className="text-sm sm:text-base text-zinc-300 mt-3.5 leading-relaxed break-keep"
                  style={{ wordBreak: "keep-all" }}
                >
                  {result.summary.whatItIs}
                </p>

                {showOriginal && result.summary.whatItIsOriginal && (
                  <div className="mt-3 text-xs sm:text-sm font-mono text-zinc-400 bg-zinc-950/60 p-3 rounded-lg border border-zinc-800/60 break-keep">
                    <span className="text-zinc-500 font-sans">[원문 상세]: </span>
                    {result.summary.whatItIsOriginal}
                  </div>
                )}
              </div>

              {/* Bento Grid: 3 Distinct Cards with word-break keep-all */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* 1. Problems Solved & Key Features */}
                <div className="p-6 rounded-xl bg-zinc-900/70 border border-zinc-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-zinc-300 font-semibold mb-4">
                      <CheckCircle weight="duotone" className="w-5 h-5 text-emerald-400 shrink-0" />
                      <span className="text-sm sm:text-base whitespace-nowrap">해결하는 문제 및 핵심 가치</span>
                    </div>
                    <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-300">
                      {result.summary.problemsSolved.map((prob, i) => (
                        <li key={i} className="flex items-start gap-2 break-keep">
                          <span className="text-emerald-400 font-bold mt-0.5 shrink-0">•</span>
                          <span className="leading-relaxed">{prob}</span>
                        </li>
                      ))}
                      {result.summary.keyFeatures.slice(0, 2).map((feat, i) => (
                        <li key={`feat-${i}`} className="flex items-start gap-2 break-keep">
                          <span className="text-zinc-500 font-bold mt-0.5 shrink-0">•</span>
                          <span className="text-zinc-400 leading-relaxed">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-zinc-800 text-xs text-zinc-400 break-keep">
                    <span className="font-semibold text-zinc-300 whitespace-nowrap">상태 진단: </span>
                    <span className="leading-relaxed">{result.summary.readinessVerdict.reason}</span>
                  </div>
                </div>

                {/* 2. Tech Stack */}
                <div className="p-6 rounded-xl bg-zinc-900/70 border border-zinc-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-zinc-300 font-semibold mb-4">
                      <Stack weight="duotone" className="w-5 h-5 text-emerald-400 shrink-0" />
                      <span className="text-sm sm:text-base whitespace-nowrap">기술 스택 & 생태계</span>
                    </div>

                    <div className="space-y-4">
                      {result.summary.techStack.languages.length > 0 && (
                        <div>
                          <p className="text-xs text-zinc-400 font-mono mb-1.5 whitespace-nowrap">언어</p>
                          <div className="flex flex-wrap gap-1.5">
                            {result.summary.techStack.languages.map((lang) => (
                              <span
                                key={lang}
                                className="text-xs px-2.5 py-1 rounded bg-zinc-800 text-zinc-200 border border-zinc-700/80 font-mono whitespace-nowrap"
                              >
                                {lang}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {result.summary.techStack.frameworks.length > 0 && (
                        <div>
                          <p className="text-xs text-zinc-400 font-mono mb-1.5 whitespace-nowrap">프레임워크 / 도구</p>
                          <div className="flex flex-wrap gap-1.5">
                            {result.summary.techStack.frameworks.map((fw) => (
                              <span
                                key={fw}
                                className="text-xs px-2.5 py-1 rounded bg-zinc-800/70 text-zinc-300 border border-zinc-700/60 font-mono whitespace-nowrap"
                              >
                                {fw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {result.metadata.topics.length > 0 && (
                        <div>
                          <p className="text-xs text-zinc-400 font-mono mb-1.5 whitespace-nowrap">태그</p>
                          <div className="flex flex-wrap gap-1">
                            {result.metadata.topics.slice(0, 5).map((topic) => (
                              <span
                                key={topic}
                                className="text-[11px] px-2 py-0.5 rounded bg-zinc-950 text-zinc-400 border border-zinc-800 font-mono whitespace-nowrap"
                              >
                                #{topic}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 3. Target Audience & Quick Start */}
                <div className="p-6 rounded-xl bg-zinc-900/70 border border-zinc-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-zinc-300 font-semibold mb-4">
                      <Users weight="duotone" className="w-5 h-5 text-emerald-400 shrink-0" />
                      <span className="text-sm sm:text-base whitespace-nowrap">추천 대상 사용자</span>
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-zinc-300 mb-5">
                      {result.summary.targetAudience.map((aud, i) => (
                        <li key={i} className="flex items-start gap-2 break-keep">
                          <span className="text-emerald-400 font-bold shrink-0">✓</span>
                          <span className="leading-relaxed">{aud}</span>
                        </li>
                      ))}
                    </ul>

                    {result.summary.quickStartSnippet && (
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono mb-1.5 whitespace-nowrap">
                          <Terminal className="w-3.5 h-3.5 shrink-0" />
                          <span>빠른 시작 스니펫</span>
                        </div>
                        <pre className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-300 overflow-x-auto">
                          <code>{result.summary.quickStartSnippet}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Optional README snippet viewer toggle */}
              {result.rawReadmeSnippet && (
                <div className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-900/40">
                  <button
                    onClick={() => setShowReadme(!showReadme)}
                    className="w-full px-6 py-3.5 text-left flex items-center justify-between text-xs sm:text-sm text-zinc-400 hover:text-zinc-200 transition bg-zinc-900/60 cursor-pointer"
                  >
                    <span className="font-mono whitespace-nowrap">README.md 원문 발췌 미리보기</span>
                    <span className="whitespace-nowrap">{showReadme ? "접기 ▲" : "펼치기 ▼"}</span>
                  </button>
                  {showReadme && (
                    <div className="p-6 border-t border-zinc-800 text-xs sm:text-sm font-mono text-zinc-300 whitespace-pre-wrap max-h-96 overflow-y-auto bg-zinc-950/80 leading-relaxed break-all">
                      {result.rawReadmeSnippet}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search History Section - Persistent search records */}
        {historyWarning && <p role="status" className="mx-auto max-w-6xl text-sm text-zinc-300">{historyWarning}</p>}
        {history.length > 0 && (
          <section className="max-w-5xl lg:max-w-6xl mx-auto w-full pt-4">
            <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-zinc-800/80">
              <div className="flex items-center gap-2 text-zinc-200 font-semibold text-sm sm:text-base">
                <ClockCounterClockwise weight="bold" className="w-4 h-4 text-emerald-400" />
                <span>최근 분석한 저장소 기록</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-mono">
                  {history.length}
                </span>
              </div>
              <button
                onClick={clearAllHistory}
                className="text-xs text-zinc-500 hover:text-red-400 transition flex items-center gap-1 font-mono cursor-pointer active:scale-[0.98]"
              >
                <Trash className="w-3.5 h-3.5" />
                <span>전체 삭제</span>
              </button>
            </div>

            <p className="mb-4 text-sm text-zinc-400 break-keep">이 브라우저에 저장됩니다. 저장소를 선택하면 최신 내용을 다시 분석합니다.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {history.map((item) => (
                <div
                  key={item.fullName}
                  className="group p-4 rounded-xl bg-zinc-900/60 hover:bg-zinc-800/70 border border-zinc-800/80 hover:border-emerald-500/50 transition shadow-sm cursor-pointer relative flex flex-col justify-between gap-2.5 active:scale-[0.99]"
                >
                  <button
                    type="button"
                    onClick={() => handleAnalyze(item.fullName)}
                    disabled={loading}
                    aria-label={`${item.fullName} 다시 분석`}
                    className="absolute inset-0 rounded-xl focus-visible:outline-2 focus-visible:outline-emerald-400 disabled:cursor-wait"
                  />
                  <div className="flex items-start justify-between gap-3 pointer-events-none">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.avatarUrl}
                        alt={item.owner}
                        className="w-8 h-8 rounded-lg border border-zinc-700/60 bg-zinc-800 object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white group-hover:text-emerald-400 transition truncate">
                          {item.fullName}
                        </p>
                        <p className="text-[11px] text-zinc-500 font-mono">
                          {item.analyzedAt}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteHistoryItem(item.fullName)}
                      aria-label={`${item.fullName} 기록 삭제`}
                      title="기록에서 삭제"
                      className="relative z-10 pointer-events-auto p-2 rounded text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed break-keep">
                    {item.oneLiner}
                  </p>

                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 pt-2 border-t border-zinc-800/60">
                    <div className="flex items-center gap-1.5">
                      <Star weight="fill" className="w-3 h-3 text-emerald-400" />
                      <span>{item.stars.toLocaleString()}</span>
                    </div>
                    {item.primaryLanguage && (
                      <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                        {item.primaryLanguage}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Clean Production Footer - Generous max-w-7xl layout */}
      <footer className="border-t border-zinc-800/80 bg-[#0c0e11] py-7 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-zinc-400">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-zinc-400 whitespace-nowrap">
              Created b<span className="text-emerald-400 font-bold">y</span>{" "}
              <a
                href="https://github.com/krazyeom"
                target="_blank"
                rel="noreferrer"
                className="text-zinc-300 hover:text-white transition underline underline-offset-4 decoration-zinc-700 hover:decoration-emerald-400 font-medium"
              >
                kraz<span className="text-emerald-400 font-bold">y</span>eom
              </a>
            </span>
            <span className="text-zinc-700">|</span>
            <span className="whitespace-nowrap">
              Powered b<span className="text-emerald-400 font-bold">y</span>{" "}
              <span className="font-bold">
                <span className="text-emerald-400">W</span>hat
                <span className="text-emerald-400">s</span>ThisGit
              </span>
            </span>
          </div>

          <div className="flex items-center gap-3 text-zinc-500 text-xs sm:text-sm whitespace-nowrap">
            <span>Instant GitHub Repository Summarizer & Translator</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
