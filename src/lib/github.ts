import { RepoMetadata, AnalysisSummary } from "./types";
import { translateToKorean, translateListToKorean, isAlreadyKorean } from "./translator";

/**
 * 다양한 형식의 GitHub URL 또는 식별자를 { owner, repo }로 파싱합니다.
 */
export function parseRepoUrl(input: string): { owner: string; repo: string } | null {
  if (!input) return null;
  const trimmed = input.trim();

  // Pattern 1: https://github.com/owner/repo or http://github.com/owner/repo
  const webMatch = trimmed.match(
    /^(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+?)(?:\.git|\/.*)?$/
  );
  if (webMatch && webMatch[1] && webMatch[2]) {
    return { owner: webMatch[1], repo: webMatch[2] };
  }

  // Pattern 2: owner/repo (e.g. facebook/react, vercel/next.js)
  const shortMatch = trimmed.match(/^([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)$/);
  if (shortMatch && shortMatch[1] && shortMatch[2]) {
    return { owner: shortMatch[1], repo: shortMatch[2] };
  }

  return null;
}

/**
 * GitHub API를 호출하여 저장소 메타데이터와 README 내용을 가져옵니다.
 */
export async function fetchGitHubRepo(owner: string, repo: string) {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "WhatsThisGit-Analyzer",
  };

  if (process.env.GITHUB_TOKEN) {
    headers["Authorization"] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  // 1. Repo metadata
  const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers,
    next: { revalidate: 3600 },
  });

  if (!repoRes.ok) {
    if (repoRes.status === 404) {
      throw new Error(`저장소를 찾을 수 없습니다 (${owner}/${repo}). 비공개 저장소이거나 오타가 있는지 확인해주세요.`);
    }
    if (repoRes.status === 403) {
      throw new Error("GitHub API 요청 한도를 초과했습니다. 잠시 후 다시 시도하거나 GITHUB_TOKEN을 설정해주세요.");
    }
    throw new Error(`GitHub API 오류 (${repoRes.status}): ${repoRes.statusText}`);
  }

  const repoData = await repoRes.json();

  const metadata: RepoMetadata = {
    owner: repoData.owner?.login || owner,
    repo: repoData.name || repo,
    fullName: repoData.full_name || `${owner}/${repo}`,
    description: repoData.description || null,
    stars: repoData.stargazers_count ?? 0,
    forks: repoData.forks_count ?? 0,
    openIssues: repoData.open_issues_count ?? 0,
    primaryLanguage: repoData.language || null,
    license: repoData.license?.spdx_id || repoData.license?.name || null,
    defaultBranch: repoData.default_branch || "main",
    createdAt: repoData.created_at || "",
    updatedAt: repoData.updated_at || "",
    pushedAt: repoData.pushed_at || "",
    homepage: repoData.homepage || null,
    topics: repoData.topics || [],
    isArchived: Boolean(repoData.archived),
    avatarUrl: repoData.owner?.avatar_url || "https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png",
    htmlUrl: repoData.html_url || `https://github.com/${owner}/${repo}`,
  };

  // 2. Fetch README
  let readmeText = "";
  try {
    const readmeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, {
      headers,
      next: { revalidate: 3600 },
    });
    if (readmeRes.ok) {
      const readmeJson = await readmeRes.json();
      if (readmeJson.content && readmeJson.encoding === "base64") {
        readmeText = Buffer.from(readmeJson.content, "base64").toString("utf-8");
      }
    }
  } catch (err) {
    console.warn("Failed to fetch README:", err);
  }

  // 3. Optional package.json inspection
  let packageJsonDeps: string[] = [];
  try {
    const pkgRes = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${metadata.defaultBranch}/package.json`, {
      headers: { "User-Agent": "WhatsThisGit-Analyzer" },
      next: { revalidate: 3600 },
    });
    if (pkgRes.ok) {
      const pkg = await pkgRes.json();
      const deps = Object.keys(pkg.dependencies || {});
      packageJsonDeps = deps.slice(0, 10);
    }
  } catch {
    // Ignore non-node projects
  }

  return { metadata, readmeText, packageJsonDeps };
}

/**
 * README 텍스트에서 불필요한 배지, 주석, HTML 태그를 정제합니다.
 */
function cleanReadme(readme: string): string {
  return readme
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\[!\[.*?\]\(.*?\)\]\(.*?\)/g, "") // image links
    .replace(/!\[.*?\]\(.*?\)/g, "") // standalone images
    .replace(/<[^>]+>/g, " ") // html tags
    .replace(/https?:\/\/\S+/g, "") // raw urls
    .replace(/\r\n/g, "\n");
}

/**
 * README 및 메타데이터를 휴리스틱 분석하고, 외국어로 작성된 내용을 한국어로 자동 번역하여 반환합니다.
 */
export async function analyzeHeuristically(
  metadata: RepoMetadata,
  readme: string,
  packageDeps: string[]
): Promise<AnalysisSummary> {
  const cleaned = cleanReadme(readme);
  const lines = cleaned.split("\n").map((l) => l.trim()).filter(Boolean);

  // 1. One-liner 도출
  let rawOneLiner = metadata.description?.trim() || "";
  if (!rawOneLiner) {
    const firstMeaningfulLine = lines.find(
      (l) =>
        !l.startsWith("#") &&
        l.length > 20 &&
        !l.toLowerCase().includes("license") &&
        !l.toLowerCase().includes("table of contents")
    );
    rawOneLiner = firstMeaningfulLine || `${metadata.fullName} 저장소입니다.`;
  }

  // 2. What it is 상세 단락 구성
  const introParagraphs: string[] = [];
  for (const line of lines) {
    if (line.startsWith("#")) {
      if (introParagraphs.length >= 2) break;
      continue;
    }
    if (line.length > 25 && !line.startsWith("-") && !line.startsWith("*") && !line.startsWith("`")) {
      introParagraphs.push(line);
      if (introParagraphs.length >= 3) break;
    }
  }
  const rawWhatItIs = introParagraphs.join(" ") || rawOneLiner;

  // 3. Key features 추출 (목록 형태 줄 탐색)
  const rawKeyFeatures: string[] = [];
  const listItems = lines.filter((l) => /^[*-]\s+[A-Za-z0-9가-힣]/.test(l));
  for (const item of listItems) {
    const cleanItem = item.replace(/^[*-]\s+/, "").replace(/\*\*/g, "").trim();
    if (cleanItem.length > 10 && cleanItem.length < 150) {
      rawKeyFeatures.push(cleanItem);
      if (rawKeyFeatures.length >= 5) break;
    }
  }

  if (rawKeyFeatures.length === 0) {
    if (metadata.topics.length > 0) {
      rawKeyFeatures.push(`태그 기반 지원: ${metadata.topics.slice(0, 4).join(", ")}`);
    }
    if (metadata.primaryLanguage) {
      rawKeyFeatures.push(`${metadata.primaryLanguage} 기반 개발 스택 구성`);
    }
    rawKeyFeatures.push("오픈소스 커뮤니티 기여 및 확장 가능한 아키텍처");
  }

  // 4. 해결하는 문제 (Problems Solved)
  const rawProblemsSolved: string[] = [];
  if (rawKeyFeatures.length > 0) {
    rawProblemsSolved.push(rawKeyFeatures[0]);
  }
  if (rawKeyFeatures.length > 1) {
    rawProblemsSolved.push(rawKeyFeatures[1]);
  } else {
    rawProblemsSolved.push(`${metadata.primaryLanguage || "소프트웨어"} 환경에서의 생산성과 개발 편의성 증대`);
  }

  // 5. Target Audience
  const rawTargetAudience: string[] = [];
  if (metadata.primaryLanguage) {
    rawTargetAudience.push(`${metadata.primaryLanguage} 개발자 및 엔지니어링 팀`);
  } else {
    rawTargetAudience.push("소프트웨어 개발자 및 오픈소스 사용자");
  }
  if (metadata.topics.some((t) => t.includes("cli") || t.includes("tool"))) {
    rawTargetAudience.push("터미널 및 CLI 기반 자동화 도구를 선호하는 엔지니어");
  } else if (metadata.topics.some((t) => t.includes("frontend") || t.includes("react") || t.includes("ui"))) {
    rawTargetAudience.push("현대적인 웹 프론트엔드 인터페이스 구축이 필요한 제작자");
  } else {
    rawTargetAudience.push("해당 도메인의 효율적인 솔루션을 찾는 프로젝트 팀");
  }

  // 6. 외국어 감지 및 한국어 자동 번역 수행
  const needsTranslation =
    !isAlreadyKorean(rawOneLiner) ||
    !isAlreadyKorean(rawWhatItIs) ||
    rawProblemsSolved.some((p) => !isAlreadyKorean(p)) ||
    rawKeyFeatures.some((f) => !isAlreadyKorean(f));

  let oneLiner = rawOneLiner;
  let whatItIs = rawWhatItIs;
  let problemsSolved = rawProblemsSolved;
  let keyFeatures = rawKeyFeatures;
  let targetAudience = rawTargetAudience;

  if (needsTranslation) {
    const [tOneLiner, tWhatItIs, tProblems, tFeatures] = await Promise.all([
      translateToKorean(rawOneLiner),
      translateToKorean(rawWhatItIs),
      translateListToKorean(rawProblemsSolved),
      translateListToKorean(rawKeyFeatures),
    ]);

    oneLiner = tOneLiner.translated;
    whatItIs = tWhatItIs.translated;
    problemsSolved = tProblems;
    keyFeatures = tFeatures;
  }

  // 7. Tech Stack 분류
  const languages: string[] = metadata.primaryLanguage ? [metadata.primaryLanguage] : [];
  const frameworks: string[] = [];
  const tools: string[] = [];

  for (const topic of metadata.topics) {
    const t = topic.toLowerCase();
    if (["typescript", "javascript", "python", "rust", "go", "c++", "c#", "java", "ruby"].includes(t)) {
      if (!languages.includes(topic)) languages.push(topic);
    } else if (["react", "nextjs", "vue", "angular", "svelte", "express", "fastapi", "django", "tailwind"].includes(t)) {
      frameworks.push(topic);
    } else {
      tools.push(topic);
    }
  }

  for (const dep of packageDeps) {
    if (!frameworks.includes(dep) && !tools.includes(dep)) {
      if (dep.includes("react") || dep.includes("next") || dep.includes("vue") || dep.includes("tailwind")) {
        frameworks.push(dep);
      } else {
        tools.push(dep);
      }
    }
  }

  // 8. Quick Start Snippet 탐색
  let quickStartSnippet: string | null = null;
  const codeBlockMatch = readme.match(/```(?:bash|sh|shell|zsh)?\n([\s\S]*?)```/);
  if (codeBlockMatch && codeBlockMatch[1]) {
    const rawCode = codeBlockMatch[1].trim();
    if (
      rawCode.length < 500 &&
      (rawCode.includes("install") ||
        rawCode.includes("clone") ||
        rawCode.includes("npm") ||
        rawCode.includes("cargo") ||
        rawCode.includes("pip"))
    ) {
      quickStartSnippet = rawCode;
    }
  }

  // 9. Readiness Verdict
  let status: "active" | "experimental" | "mature" | "archived" = "active";
  let reason = "정기적인 커밋과 업데이트가 유지되고 있는 활성 프로젝트입니다.";

  if (metadata.isArchived) {
    status = "archived";
    reason = "저장소가 공식적으로 아카이브(읽기 전용) 처리된 상태입니다.";
  } else if (metadata.stars > 1000) {
    status = "mature";
    reason = `스타 수 ${metadata.stars.toLocaleString()}개로 업계에서 널리 검증된 성숙한 프로젝트입니다.`;
  } else if (metadata.stars < 15 && metadata.forks < 3) {
    status = "experimental";
    reason = "초기 개발 또는 프로토타입 단계의 프로젝트입니다.";
  }

  return {
    oneLiner,
    oneLinerOriginal: rawOneLiner !== oneLiner ? rawOneLiner : undefined,
    whatItIs,
    whatItIsOriginal: rawWhatItIs !== whatItIs ? rawWhatItIs : undefined,
    problemsSolved,
    targetAudience,
    keyFeatures,
    techStack: {
      languages,
      frameworks: frameworks.slice(0, 6),
      tools: tools.slice(0, 6),
    },
    quickStartSnippet,
    architectureNotes: metadata.topics.length > 0 ? `주요 태그: ${metadata.topics.join(", ")}` : null,
    readinessVerdict: { status, reason },
    engine: "heuristic",
    hasTranslation: needsTranslation,
  };
}

/**
 * AI API(Gemini 또는 OpenAI)가 설정되어 있으면 더욱 정교한 한국어 요약을 생성합니다.
 */
export async function summarizeWithAI(
  metadata: RepoMetadata,
  readme: string,
  fallbackSummary: AnalysisSummary
): Promise<AnalysisSummary> {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!geminiKey && !openaiKey) {
    return fallbackSummary;
  }

  const prompt = `당신은 깃헙(GitHub) 오픈소스 분석 전문가입니다.
아래 저장소의 메타데이터와 README 발췌본을 분석하여, 개발자가 한눈에 이 프로젝트가 무엇인지 명확하게 파악할 수 있도록 JSON 형태로 분석 결과를 요약해주세요.

규칙:
1. 저장소의 설명과 README가 영어, 중국어, 일본어 등 외국어로 되어 있더라도, 반드시 자연스럽고 유려한 한국어로 번역 및 요약하여 작성하십시오.
2. 번역투나 상투적인 어구("~에 대해 논의하다", "혁신적인 변화를 이끌다", "매우 중요한 역할을 한다")를 일절 쓰지 말고, 간결하고 담백하며 전문적인 한국어로 작성하십시오.
3. 사실에 근거하여 명확하게 작성하십시오.

저장소 정보:
- 이름: ${metadata.fullName}
- 설명: ${metadata.description || "없음"}
- 언어: ${metadata.primaryLanguage || "미지정"}
- 태그: ${metadata.topics.join(", ") || "없음"}
- 스타 수: ${metadata.stars}

README 발췌:
${readme.slice(0, 4000)}

반환할 JSON 스키마 형식 (반드시 유효한 JSON만 반환):
{
  "oneLiner": "한 문장 핵심 요약 (반드시 자연스러운 한국어로 번역 및 작성)",
  "whatItIs": "이 프로젝트가 하는 일과 작동 방식에 대한 2~3문장 설명 (반드시 한국어)",
  "problemsSolved": ["해결하는 문제 1 (한국어)", "해결하는 문제 2 (한국어)", "해결하는 문제 3 (한국어)"],
  "targetAudience": ["주요 대상 사용자 1 (한국어)", "주요 대상 사용자 2 (한국어)"],
  "keyFeatures": ["핵심 기능 1 (한국어)", "핵심 기능 2 (한국어)", "핵심 기능 3 (한국어)", "핵심 기능 4 (한국어)"],
  "techStack": {
    "languages": ["언어 목록"],
    "frameworks": ["프레임워크/라이브러리 목록"],
    "tools": ["도구/인프라 목록"]
  },
  "readinessVerdict": {
    "status": "${fallbackSummary.readinessVerdict.status}",
    "reason": "프로젝트의 완성도 및 현 상태에 대한 객관적 평가 1문장"
  }
}`;

  try {
    if (geminiKey) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      if (response.ok) {
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          return {
            ...fallbackSummary,
            ...parsed,
            engine: "ai-enhanced",
            hasTranslation: true,
          };
        }
      }
    } else if (openaiKey) {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
        }),
      });
      if (response.ok) {
        const data = await response.json();
        const text = data.choices?.[0]?.message?.content;
        if (text) {
          const parsed = JSON.parse(text);
          return {
            ...fallbackSummary,
            ...parsed,
            engine: "ai-enhanced",
            hasTranslation: true,
          };
        }
      }
    }
  } catch (err) {
    console.error("AI summarization error, falling back to heuristic:", err);
  }

  return fallbackSummary;
}
