"use client";

import { useState } from "react";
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
} from "@phosphor-icons/react";
import { AnalyzeResponse } from "@/lib/types";

const SAMPLE_REPOS = [
  { label: "WhatsThisGit (현재)", url: "krazyeom/whatsThisGit" },
  { label: "Next.js", url: "vercel/next.js" },
  { label: "Shadcn UI", url: "shadcn-ui/ui" },
  { label: "Linux", url: "torvalds/linux" },
  { label: "React", url: "facebook/react" },
];

export default function Home() {
  const [inputUrl, setInputUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showReadme, setShowReadme] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);

  const handleAnalyze = async (targetUrl?: string) => {
    const urlToAnalyze = targetUrl || inputUrl;
    if (!urlToAnalyze.trim()) return;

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
    <div className="min-h-[100dvh] flex flex-col bg-[#090a0c] text-zinc-100">
      {/* Top Navigation */}
      <header className="border-b border-zinc-800/80 bg-[#0c0e11]/85 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-emerald-900/40 flex items-center justify-center text-emerald-400 shadow-sm">
              <Compass weight="duotone" className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              <span className="text-emerald-400">W</span>hat
              <span className="text-emerald-400">s</span>ThisGit
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-800/50 font-mono">
              v1.0
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://github.com/krazyeom/whatsThisGit"
              target="_blank"
              rel="noreferrer"
              className="text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 transition-all flex items-center gap-1.5 text-zinc-300 hover:text-white active:scale-[0.98]"
            >
              <GitBranch className="w-4 h-4 text-emerald-400" />
              <span>GitHub</span>
              <ArrowSquareOut className="w-3.5 h-3.5 text-zinc-400" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">
        {/* Hero Search Section */}
        <section className="flex flex-col items-center text-center max-w-3xl mx-auto pt-4 pb-2">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-3 leading-tight">
            깃헙 주소만 넣으면{" "}
            <span className="text-emerald-400 inline-block">1초 만에</span>
            <br />
            무슨 프로젝트인지 알려드립니다
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base max-w-xl mb-7 leading-relaxed">
            방대한 외국어 README를 직접 읽지 않아도, 핵심 가치와 기술 스택을 한국어로 명쾌하게 요약 및 번역해드립니다.
          </p>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAnalyze();
            }}
            className="w-full max-w-2xl relative flex flex-col sm:flex-row gap-2"
          >
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                <MagnifyingGlass className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="예: https://github.com/vercel/next.js 또는 owner/repo"
                className="w-full pl-10 pr-4 py-3.5 bg-zinc-900/90 border border-zinc-700/80 rounded-lg text-sm sm:text-base text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition shadow-lg"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>요약하기</span>
                  <Sparkle weight="bold" className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Sample Tags */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
            <span className="text-xs text-zinc-400 font-mono">빠른 예시:</span>
            {SAMPLE_REPOS.map((sample) => (
              <button
                key={sample.url}
                onClick={() => handleAnalyze(sample.url)}
                className="text-xs px-2.5 py-1 rounded bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-emerald-300 transition active:scale-[0.98] cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </section>

        {/* Error State */}
        {error && (
          <div className="max-w-2xl mx-auto w-full p-4 rounded-lg bg-red-950/30 border border-red-800/60 text-red-300 flex items-start gap-3">
            <WarningCircle className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
            <div className="text-sm">
              <p className="font-semibold">오류 발생</p>
              <p className="text-zinc-400 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="max-w-4xl mx-auto w-full space-y-4 animate-pulse">
            <div className="h-28 bg-zinc-900/60 border border-zinc-800 rounded-xl" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="h-44 bg-zinc-900/60 border border-zinc-800 rounded-xl" />
              <div className="h-44 bg-zinc-900/60 border border-zinc-800 rounded-xl" />
              <div className="h-44 bg-zinc-900/60 border border-zinc-800 rounded-xl" />
            </div>
          </div>
        )}

        {/* Analysis Result */}
        <AnimatePresence>
          {result && result.metadata && result.summary && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="max-w-4xl mx-auto w-full flex flex-col gap-6"
            >
              {/* Repo Header Card */}
              <div className="p-6 rounded-xl bg-zinc-900/80 border border-zinc-800/90 shadow-xl backdrop-blur-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800/80">
                  <div className="flex items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={result.metadata.avatarUrl}
                      alt={result.metadata.owner}
                      className="w-12 h-12 rounded-xl border border-zinc-700/80 bg-zinc-800 object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                          {result.metadata.fullName}
                        </h2>
                        {result.metadata.isArchived && (
                          <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700 font-mono">
                            ARCHIVED
                          </span>
                        )}
                      </div>
                      <a
                        href={result.metadata.htmlUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-zinc-400 hover:text-emerald-400 inline-flex items-center gap-1 mt-0.5 transition"
                      >
                        <span>{result.metadata.htmlUrl}</span>
                        <ArrowSquareOut className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                    {result.summary.hasTranslation && (
                      <span className="text-xs px-2.5 py-1 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 font-mono flex items-center gap-1">
                        <Translate weight="bold" className="w-3.5 h-3.5 text-emerald-400" />
                        <span>한국어 완역</span>
                      </span>
                    )}
                    <button
                      onClick={handleCopySummary}
                      className="px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-medium text-zinc-200 transition flex items-center gap-1.5 active:scale-[0.98] cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">복사 완료</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-zinc-400" />
                          <span>요약 복사</span>
                        </>
                      )}
                    </button>
                    {result.summary.oneLinerOriginal && (
                      <button
                        onClick={() => setShowOriginal(!showOriginal)}
                        className="px-2.5 py-1.5 rounded-md bg-zinc-800/70 hover:bg-zinc-700 border border-zinc-700 text-xs text-zinc-400 hover:text-zinc-200 transition font-mono active:scale-[0.98] cursor-pointer"
                      >
                        {showOriginal ? "번역본만 보기" : "원문 대조"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Metrics Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                  <div className="flex items-center gap-2 text-zinc-300">
                    <Star weight="fill" className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-mono">
                      스타 {result.metadata.stars.toLocaleString()}개
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-300">
                    <GitFork className="w-4 h-4 text-zinc-400" />
                    <span className="text-xs font-mono">
                      포크 {result.metadata.forks.toLocaleString()}회
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-300">
                    <Code className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-mono">
                      {result.metadata.primaryLanguage || "다중 언어"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-300">
                    <span className="text-xs text-zinc-400 font-mono">라이선스:</span>
                    <span className="text-xs font-mono truncate">
                      {result.metadata.license || "미지정"}
                    </span>
                  </div>
                </div>
              </div>

              {/* One-Liner Box (with Korean Translation & optional original toggle) */}
              <div className="p-6 rounded-xl bg-gradient-to-r from-zinc-900 to-[#101416] border-l-4 border-l-emerald-500 border-y border-r border-zinc-800 shadow-md">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-emerald-400">
                    <Translate className="w-4 h-4" />
                    <span>한줄 핵심 요약 (한국어)</span>
                  </div>
                </div>
                <p className="text-lg sm:text-xl font-bold text-white leading-snug">
                  {result.summary.oneLiner}
                </p>

                {showOriginal && result.summary.oneLinerOriginal && (
                  <div className="mt-2 pt-2 border-t border-zinc-800/80 text-xs font-mono text-zinc-400">
                    <span className="text-zinc-500 font-sans">[원문]: </span>
                    {result.summary.oneLinerOriginal}
                  </div>
                )}

                <p className="text-sm text-zinc-300 mt-3 leading-relaxed">
                  {result.summary.whatItIs}
                </p>

                {showOriginal && result.summary.whatItIsOriginal && (
                  <div className="mt-2 text-xs font-mono text-zinc-400 bg-zinc-950/60 p-2.5 rounded border border-zinc-800/60">
                    <span className="text-zinc-500 font-sans">[원문 상세]: </span>
                    {result.summary.whatItIsOriginal}
                  </div>
                )}
              </div>

              {/* Bento Grid: 3 Distinct Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* 1. Problems Solved & Key Features (Translated) */}
                <div className="p-5 rounded-xl bg-zinc-900/70 border border-zinc-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-zinc-300 font-semibold mb-3">
                      <CheckCircle weight="duotone" className="w-5 h-5 text-emerald-400" />
                      <span className="text-sm">해결하는 문제 및 핵심 가치</span>
                    </div>
                    <ul className="space-y-2 text-xs text-zinc-300">
                      {result.summary.problemsSolved.map((prob, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-emerald-400 font-bold mt-0.5">•</span>
                          <span>{prob}</span>
                        </li>
                      ))}
                      {result.summary.keyFeatures.slice(0, 2).map((feat, i) => (
                        <li key={`feat-${i}`} className="flex items-start gap-2">
                          <span className="text-zinc-500 font-bold mt-0.5">•</span>
                          <span className="text-zinc-400">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-800 text-[11px] text-zinc-400">
                    <span className="font-semibold text-zinc-300">상태 진단: </span>
                    {result.summary.readinessVerdict.reason}
                  </div>
                </div>

                {/* 2. Tech Stack */}
                <div className="p-5 rounded-xl bg-zinc-900/70 border border-zinc-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-zinc-300 font-semibold mb-3">
                      <Stack weight="duotone" className="w-5 h-5 text-emerald-400" />
                      <span className="text-sm">기술 스택 & 생태계</span>
                    </div>

                    <div className="space-y-3">
                      {result.summary.techStack.languages.length > 0 && (
                        <div>
                          <p className="text-[11px] text-zinc-400 font-mono mb-1">언어</p>
                          <div className="flex flex-wrap gap-1.5">
                            {result.summary.techStack.languages.map((lang) => (
                              <span
                                key={lang}
                                className="text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 border border-zinc-700/80 font-mono"
                              >
                                {lang}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {result.summary.techStack.frameworks.length > 0 && (
                        <div>
                          <p className="text-[11px] text-zinc-400 font-mono mb-1">프레임워크 / 도구</p>
                          <div className="flex flex-wrap gap-1.5">
                            {result.summary.techStack.frameworks.map((fw) => (
                              <span
                                key={fw}
                                className="text-xs px-2 py-0.5 rounded bg-zinc-800/70 text-zinc-300 border border-zinc-700/60 font-mono"
                              >
                                {fw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {result.metadata.topics.length > 0 && (
                        <div>
                          <p className="text-[11px] text-zinc-400 font-mono mb-1">태그</p>
                          <div className="flex flex-wrap gap-1">
                            {result.metadata.topics.slice(0, 5).map((topic) => (
                              <span
                                key={topic}
                                className="text-[11px] px-1.5 py-0.5 rounded bg-zinc-950 text-zinc-400 border border-zinc-800 font-mono"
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
                <div className="p-5 rounded-xl bg-zinc-900/70 border border-zinc-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-zinc-300 font-semibold mb-3">
                      <Users weight="duotone" className="w-5 h-5 text-emerald-400" />
                      <span className="text-sm">추천 대상 사용자</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-zinc-300 mb-4">
                      {result.summary.targetAudience.map((aud, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-emerald-400 font-bold">✓</span>
                          <span>{aud}</span>
                        </li>
                      ))}
                    </ul>

                    {result.summary.quickStartSnippet && (
                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 font-mono mb-1">
                          <Terminal className="w-3.5 h-3.5" />
                          <span>빠른 시작 스니펫</span>
                        </div>
                        <pre className="p-2.5 rounded bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-zinc-300 overflow-x-auto">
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
                    className="w-full px-5 py-3 text-left flex items-center justify-between text-xs text-zinc-400 hover:text-zinc-200 transition bg-zinc-900/60 cursor-pointer"
                  >
                    <span className="font-mono">README.md 원문 발췌 미리보기</span>
                    <span>{showReadme ? "접기 ▲" : "펼치기 ▼"}</span>
                  </button>
                  {showReadme && (
                    <div className="p-5 border-t border-zinc-800 text-xs font-mono text-zinc-300 whitespace-pre-wrap max-h-96 overflow-y-auto bg-zinc-950/80">
                      {result.rawReadmeSnippet}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Clean Production Footer (No internal ports, no PM2 labels) */}
      <footer className="border-t border-zinc-800/80 bg-[#0c0e11] py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400">
          <div>
            <span className="font-medium text-zinc-400">
              Created b<span className="text-emerald-400 font-bold">y</span> kraz
              <span className="text-emerald-400 font-bold">y</span>eom
            </span>
            <span className="mx-2 text-zinc-700">|</span>
            <span>
              Powered b<span className="text-emerald-400 font-bold">y</span>{" "}
              <span className="font-bold">
                <span className="text-emerald-400">W</span>hat
                <span className="text-emerald-400">s</span>ThisGit
              </span>
            </span>
          </div>

          <div className="flex items-center gap-3 text-zinc-500 text-xs">
            <span>Instant GitHub Repository Summarizer & Translator</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
