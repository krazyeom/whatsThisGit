import { NextRequest, NextResponse } from "next/server";
import {
  parseRepoUrl,
  fetchGitHubRepo,
  analyzeHeuristically,
  summarizeWithAI,
} from "@/lib/github";
import { AnalyzeResponse } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json<AnalyzeResponse>(
        { success: false, error: "GitHub 저장소 주소를 입력해주세요." },
        { status: 400 }
      );
    }

    const parsed = parseRepoUrl(url);
    if (!parsed) {
      return NextResponse.json<AnalyzeResponse>(
        {
          success: false,
          error: "올바른 GitHub 주소 또는 owner/repo 형식(예: vercel/next.js)으로 입력해주세요.",
        },
        { status: 400 }
      );
    }

    const { metadata, readmeText, packageJsonDeps } = await fetchGitHubRepo(
      parsed.owner,
      parsed.repo
    );

    const heuristicSummary = await analyzeHeuristically(
      metadata,
      readmeText,
      packageJsonDeps
    );

    // AI 강화 요약 시도 (키가 있을 때만 실행, 없을 땐 휴리스틱 유지)
    const finalSummary = await summarizeWithAI(
      metadata,
      readmeText,
      heuristicSummary
    );

    return NextResponse.json<AnalyzeResponse>({
      success: true,
      metadata,
      summary: finalSummary,
      rawReadmeSnippet: readmeText ? readmeText.slice(0, 1500) : undefined,
    });
  } catch (error: any) {
    console.error("API error during repository analysis:", error);
    return NextResponse.json<AnalyzeResponse>(
      {
        success: false,
        error: error.message || "저장소 분석 중 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
