import express from "express";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, ThinkingLevel, GenerateContentResponse } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "2mb" }));

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function extractJson<T = Record<string, unknown>>(rawText: string): T {
  const trimmed = rawText.trim();
  const unfenced = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const firstBrace = unfenced.indexOf("{");
  const lastBrace = unfenced.lastIndexOf("}");
  const jsonSlice =
    firstBrace !== -1 && lastBrace > firstBrace
      ? unfenced.slice(firstBrace, lastBrace + 1)
      : unfenced;

  return JSON.parse(jsonSlice) as T;
}

function parseApiError(error: unknown): { status: number; message: string; details: string } {
  const rawMessage = error instanceof Error ? error.message : String(error);
  let code = 500;
  let upstreamStatus = "";

  try {
    const parsed = JSON.parse(rawMessage);
    if (parsed?.error?.code) code = Number(parsed.error.code);
    if (parsed?.error?.status) upstreamStatus = String(parsed.error.status);
  } catch {
    if (rawMessage.includes("429") || rawMessage.includes("RESOURCE_EXHAUSTED")) code = 429;
    else if (rawMessage.includes("503") || rawMessage.includes("UNAVAILABLE")) code = 503;
    else if (rawMessage.includes("403") || rawMessage.includes("PERMISSION_DENIED")) code = 403;
    else if (rawMessage.includes("400") || rawMessage.includes("API_KEY_INVALID")) code = 400;
  }

  if (code === 429 || upstreamStatus === "RESOURCE_EXHAUSTED") {
    return {
      status: 429,
      message: "Gemini API 요청 한도(할당량)를 초과했습니다. 잠시 후 다시 시도하거나 Settings > Secrets에서 API 키/요금제를 확인해주세요.",
      details: rawMessage,
    };
  }
  if (code === 503 || upstreamStatus === "UNAVAILABLE") {
    return {
      status: 503,
      message: "AI 모델 서버에 일시적으로 요청이 몰려 있습니다. 잠시 후 다시 시도해주세요.",
      details: rawMessage,
    };
  }
  if (code === 403 || code === 400 || upstreamStatus === "PERMISSION_DENIED" || upstreamStatus === "API_KEY_INVALID") {
    return {
      status: code,
      message: "Gemini API 키 인증에 실패했습니다. Settings > Secrets 패널의 GEMINI_API_KEY 설정을 확인해주세요.",
      details: rawMessage,
    };
  }

  return {
    status: 500,
    message: "AI 분석 요청 처리 중 오류가 발생했습니다.",
    details: rawMessage,
  };
}

async function generateWithRetry(
  ai: GoogleGenAI,
  params: {
    contents: string;
    systemInstruction: string;
    jsonMode?: boolean;
    useSearch?: boolean;
  }
): Promise<GenerateContentResponse> {
  const modelsToTry = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
  let lastError: unknown;

  for (const model of modelsToTry) {
    try {
      const config: Record<string, unknown> = {
        systemInstruction: params.systemInstruction,
      };

      if (model === "gemini-4-hydrogen") {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      }
      if (params.jsonMode && !params.useSearch) {
        config.responseMimeType = "application/json";
      }
      if (params.useSearch) {
        config.tools = [{ googleSearch: {} }];
      }

      return await ai.models.generateContent({
        model,
        contents: params.contents,
        config,
      });
    } catch (err: unknown) {
      lastError = err;
      const parsed = parseApiError(err);
      if (parsed.status === 503) {
        await new Promise((r) => setTimeout(r, 500));
        continue;
      }
      if (parsed.status === 429 && !params.useSearch) {
        await new Promise((r) => setTimeout(r, 500));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

const VALID_GENRES = [
  "현대판타지",
  "정통판타지",
  "무협",
  "아포칼립스",
  "스릴러/미스터리",
  "학원/아카데미",
  "로맨스판타지",
  "로맨스",
  "SF/사이버펑크",
];

const VALID_TRAITS = [
  "먼치킨",
  "냉철한 지략가",
  "사이다/단호함",
  "능동적/주체적",
  "흑막/계략",
  "착각계",
  "광기/마이웨이",
  "생존주의",
  "온화/다정함",
  "성장형/동료애",
];

const VALID_PLATFORMS = [
  "카카오페이지",
  "네이버시리즈",
  "노벨피아",
  "네이버웹툰",
  "문피아",
  "리디",
];

const COVER_PROXY_ALLOWLIST = new Set([
  "comicthumb-phinf.pstatic.net",
  "image-comic.pstatic.net",
  "shared-comic.pstatic.net",
  "img.ridicdn.net",
  "image.aladin.co.kr",
]);

function getRefererForCoverHost(hostname: string): string {
  if (hostname === "comicthumb-phinf.pstatic.net") return "https://series.naver.com/";
  if (hostname === "image-comic.pstatic.net" || hostname === "shared-comic.pstatic.net") {
    return "https://comic.naver.com/";
  }
  if (hostname === "img.ridicdn.net") return "https://ridibooks.com/";
  if (hostname === "image.aladin.co.kr") return "https://www.aladin.co.kr/";
  return "";
}

function normalizeTitleForCover(title: string): string {
  return title
    .replace(/\[[^\]]*\]/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();
}

function isTitleMatchForCover(candidateTitle: string, targetTitle: string): boolean {
  const normCandidate = normalizeTitleForCover(candidateTitle);
  const normTarget = normalizeTitleForCover(targetTitle);
  if (!normCandidate || !normTarget) return false;
  if (normCandidate === normTarget) return true;
  const minLen = Math.min(normCandidate.length, normTarget.length);
  if (minLen >= 4 && Math.abs(normCandidate.length - normTarget.length) <= 6) {
    return normCandidate.startsWith(normTarget) || normTarget.startsWith(normCandidate);
  }
  return false;
}

async function verifyCoverImageUrl(url: string, referer: string): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        ...(referer ? { Referer: referer } : {}),
      },
      signal: AbortSignal.timeout(3500),
    });
    const contentType = res.headers.get("content-type") || "";
    return res.ok && contentType.startsWith("image/");
  } catch {
    return false;
  }
}

async function resolveOfficialCover(rawTitle: string): Promise<string | null> {
  const cleanTitle = rawTitle.trim();
  if (!cleanTitle) return null;

  const browserHeaders = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
  };

  // 1. Naver Series search
  try {
    const seriesRes = await fetch(
      `https://series.naver.com/search/search.series?t=all&q=${encodeURIComponent(cleanTitle)}`,
      { headers: browserHeaders, signal: AbortSignal.timeout(4000) }
    );
    if (seriesRes.ok) {
      const html = await seriesRes.text();
      const imgRegex = /<img[^>]*src="(https:\/\/comicthumb-phinf\.pstatic\.net\/[^"]+)"[^>]*alt="([^"]+)"/g;
      let match: RegExpExecArray | null;
      while ((match = imgRegex.exec(html)) !== null) {
        const rawSrc = match[1];
        const altTitle = match[2];
        if (isTitleMatchForCover(altTitle, cleanTitle)) {
          const cleanUrl = rawSrc.replace(/\?type=m\d+$/, "");
          if (await verifyCoverImageUrl(cleanUrl, "https://series.naver.com/")) {
            return `/api/cover-proxy?url=${encodeURIComponent(cleanUrl)}`;
          }
          const m260Url = `${cleanUrl}?type=m260`;
          if (await verifyCoverImageUrl(m260Url, "https://series.naver.com/")) {
            return `/api/cover-proxy?url=${encodeURIComponent(m260Url)}`;
          }
        }
      }
    }
  } catch {
    // ignore and try next provider
  }

  // 2. Naver Webtoon search API
  try {
    const nwRes = await fetch(
      `https://comic.naver.com/api/search/all?keyword=${encodeURIComponent(cleanTitle)}`,
      { headers: browserHeaders, signal: AbortSignal.timeout(4000) }
    );
    if (nwRes.ok) {
      const nwJson = (await nwRes.json()) as {
        searchWebtoonResult?: {
          searchViewList?: { titleName?: string; thumbnailUrl?: string }[];
        };
      };
      const items = nwJson?.searchWebtoonResult?.searchViewList || [];
      for (const item of items) {
        if (item.titleName && item.thumbnailUrl && isTitleMatchForCover(item.titleName, cleanTitle)) {
          const host = new URL(item.thumbnailUrl).hostname;
          if (COVER_PROXY_ALLOWLIST.has(host) && (await verifyCoverImageUrl(item.thumbnailUrl, "https://comic.naver.com/"))) {
            return `/api/cover-proxy?url=${encodeURIComponent(item.thumbnailUrl)}`;
          }
        }
      }
    }
  } catch {
    // ignore and try next provider
  }

  // 3. Ridibooks search API
  try {
    const ridiRes = await fetch(
      `https://search-api.ridibooks.com/search?keyword=${encodeURIComponent(cleanTitle)}&site=ridi-store`,
      { headers: browserHeaders, signal: AbortSignal.timeout(4000) }
    );
    if (ridiRes.ok) {
      const ridiJson = (await ridiRes.json()) as {
        books?: { b_id?: string; title?: string }[];
      };
      const books = ridiJson?.books || [];
      for (const book of books) {
        if (book.b_id && book.title && isTitleMatchForCover(book.title, cleanTitle)) {
          const coverUrl = `https://img.ridicdn.net/cover/${book.b_id}/xxlarge`;
          if (await verifyCoverImageUrl(coverUrl, "https://ridibooks.com/")) {
            return `/api/cover-proxy?url=${encodeURIComponent(coverUrl)}`;
          }
        }
      }
    }
  } catch {
    // ignore and try next provider
  }

  // 4. Aladin search
  try {
    const aladinRes = await fetch(
      `https://www.aladin.co.kr/search/wsearchresult.aspx?SearchTarget=All&SearchWord=${encodeURIComponent(cleanTitle)}`,
      { headers: browserHeaders, signal: AbortSignal.timeout(4000) }
    );
    if (aladinRes.ok) {
      const html = await aladinRes.text();
      const aladinRegex = /<a[^>]*class="bo3"[^>]*>([\s\S]*?)<\/a>[\s\S]{0,800}?(https:\/\/image\.aladin\.co\.kr\/product\/[^"'\s]+)/g;
      let match: RegExpExecArray | null;
      while ((match = aladinRegex.exec(html)) !== null) {
        const candidateTitle = match[1].replace(/<[^>]+>/g, "").trim();
        const coverUrl = match[2].replace(/\/cover(?:85|150|200)\//, "/cover500/");
        if (isTitleMatchForCover(candidateTitle, cleanTitle)) {
          if (await verifyCoverImageUrl(coverUrl, "https://www.aladin.co.kr/")) {
            return `/api/cover-proxy?url=${encodeURIComponent(coverUrl)}`;
          }
        }
      }
    }
  } catch {
    // ignore
  }

  return null;
}

// API: Health Check
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// API: Allowlisted Cover Image Proxy (avoids CDN hotlink/Referer issues)
app.get("/api/cover-proxy", async (req, res) => {
  const rawUrl = typeof req.query.url === "string" ? req.query.url : "";
  if (!rawUrl) {
    return res.status(400).json({ error: "url 파라미터가 필요합니다." });
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    return res.status(400).json({ error: "유효하지 않은 URL입니다." });
  }

  if (parsedUrl.protocol !== "https:" || !COVER_PROXY_ALLOWLIST.has(parsedUrl.hostname)) {
    return res.status(403).json({ error: "허용되지 않은 이미지 호스트입니다." });
  }

  try {
    const referer = getRefererForCoverHost(parsedUrl.hostname);
    const upstream = await fetch(parsedUrl.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        ...(referer ? { Referer: referer } : {}),
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: "표지 이미지를 불러오지 못했습니다." });
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return res.status(415).json({ error: "이미지 형식이 아닙니다." });
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(buffer);
  } catch (err) {
    console.error("Cover proxy error:", err);
    return res.status(502).json({ error: "표지 이미지 프록시 요청에 실패했습니다." });
  }
});

// API: AI Taste Curator
app.post("/api/ai-curator", async (req, res) => {
  try {
    const { userPrompt, currentCatalog } = req.body;

    if (!userPrompt || typeof userPrompt !== "string") {
      return res.status(400).json({ error: "취향 및 요청 내용을 입력해주세요." });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "GEMINI_API_KEY가 설정되지 않았습니다. Settings > Secrets 패널을 확인해주세요.",
      });
    }

    const systemInstruction = `당신은 한국 웹소설 및 웹툰 전문 수석 큐레이터이자 서사 분석가입니다.
사용자가 원하는 장르, 주인공 성격/성향(${VALID_TRAITS.join(", ")}), 서사 분위기(사이다, 피폐도, 로맨스 농도, 개그, 긴장감), 연재 플랫폼(${VALID_PLATFORMS.join(", ")}) 및 포맷 선호도를 분석하여 맞춤 작품을 추천하고 분석 리포트를 제공합니다.

tasteKeywords에는 가능하면 다음 표준 태그나 장르명도 자연스럽게 포함하세요: ${[...VALID_TRAITS, ...VALID_GENRES].join(", ")}.

반드시 다음 JSON 형식으로만 응답해야 합니다:
{
  "summary": "사용자의 취향 분석 요약 (2문장 이내)",
  "tasteKeywords": ["키워드1", "키워드2", "키워드3", "키워드4"],
  "recommendedIds": ["카탈로그에 존재하는 ID 중 가장 적합한 ID 1~3개"],
  "recommendations": [
    {
      "id": "작품 ID (카탈로그 매칭시 해당 ID, 카탈로그 외 추가 제안일 경우 null)",
      "title": "작품 제목",
      "type": "웹소설 또는 웹툰 또는 소설·웹툰",
      "platforms": ["카카오페이지", "네이버시리즈", "노벨피아", "네이버웹툰", "문피아", "리디 중 해당 플랫폼"],
      "matchScore": 95,
      "whyFit": "이 작품이 사용자의 취향과 주인공 성향에 꼭 맞는 이유",
      "protagonistFit": "주인공의 성격 매력 포인트",
      "angstWarning": "피폐/고구마 주의도 요약"
    }
  ],
  "curatorTip": "이런 취향을 가진 독자가 다음으로 주목하면 좋을 장르나 클리셰 팁"
}`;

    const prompt = `[등록된 카탈로그 작품 목록]
${JSON.stringify(currentCatalog || [], null, 2)}

[독자의 탐색 요청]
"${userPrompt}"

위 요청을 바탕으로 카탈로그 내 작품 중 가장 잘 맞는 작품을 2~3개 선별하고, 필요하다면 한국 웹소설/웹툰 대표작 중 1~2개를 추가 제안하여 JSON으로 반환하세요.`;

    const response = await generateWithRetry(ai, {
      contents: prompt,
      systemInstruction,
      jsonMode: true,
    });

    const parsed = extractJson(response.text || "{}");
    return res.json(parsed);
  } catch (error: unknown) {
    console.error("AI Curator Error:", error);
    const { status, message, details } = parseApiError(error);
    return res.status(status).json({
      error: message,
      details,
    });
  }
});

// API: Auto Analyze Work Synopsis for Registration
app.post("/api/analyze-work", async (req, res) => {
  try {
    const { title, synopsis } = req.body;

    if (!title || !synopsis) {
      return res.status(400).json({ error: "작품 제목과 줄거리를 입력해주세요." });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "GEMINI_API_KEY가 설정되지 않았습니다.",
      });
    }

    const systemInstruction = `당신은 웹소설/웹툰 데이터베이스 분류 전문가입니다.
사용자가 입력한 제목과 줄거리를 바탕으로 주인공의 성격 지표, 장르, 클리셰, 피폐도 및 사이다 지수를 정밀 분석하여 JSON으로 반환하세요.

genres는 반드시 다음 목록 중에서만 선택하세요: ${VALID_GENRES.join(", ")}
protagonistTraits는 가급적 다음 표준 성향 태그 중에서 2~4개를 선택하세요: ${VALID_TRAITS.join(", ")}

반드시 다음 JSON 형식으로만 응답해야 합니다:
{
  "genres": ["장르1", "장르2"],
  "protagonistName": "주인공 이름 (유추 가능 시, 없으면 '주인공')",
  "protagonistGender": "남" 또는 "여" 또는 "기타",
  "protagonistTraits": ["먼치킨", "냉철한 지략가"],
  "radar": {
    "intelligence": 85,
    "combatPower": 90,
    "decisiveness": 95,
    "empathy": 40,
    "scheming": 75
  },
  "tropes": ["회귀", "시스템", "아카데미"],
  "atmosphere": {
    "sweetness": 20,
    "ciderLevel": 90,
    "angstLevel": 15,
    "comedyLevel": 45,
    "worldBuilding": 85
  },
  "highlights": ["감상 포인트 1", "감상 포인트 2"],
  "curatorNotes": "이 작품의 핵심 매력을 한 줄로 요약한 추천평"
}`;

    const response = await generateWithRetry(ai, {
      contents: `제목: ${title}\n줄거리/설명:\n${synopsis}`,
      systemInstruction,
      jsonMode: true,
    });

    const parsed = extractJson(response.text || "{}");
    return res.json(parsed);
  } catch (error: unknown) {
    console.error("Analyze Work Error:", error);
    const { status, message, details } = parseApiError(error);
    return res.status(status).json({
      error: message,
      details,
    });
  }
});

// API: Collect Real Webnovel/Webtoon Metadata via Google Search Grounding
app.post("/api/collect-work", async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== "string" || !query.trim()) {
      return res.status(400).json({ error: "수집할 작품명 또는 플랫폼 URL을 입력해주세요." });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "GEMINI_API_KEY가 설정되지 않았습니다.",
      });
    }

    const systemInstruction = `당신은 한국 웹소설·웹툰 아카이브 데이터 수집기입니다.
Google Search를 사용하여 사용자가 요청한 작품(제목, 작가, 또는 플랫폼 URL)의 실제 정보를 조사한 뒤, 반드시 아래 JSON 객체 하나만 출력하세요. 마크다운 설명 문구나 추가 텍스트 없이 JSON만 출력합니다.

genres는 반드시 다음 목록에서만 선택하세요: ${VALID_GENRES.join(", ")}
protagonistTraits는 다음 표준 태그 위주로 2~4개를 선택하세요: ${VALID_TRAITS.join(", ")}
platforms[].name은 반드시 다음 목록에서만 선택하세요: ${VALID_PLATFORMS.join(", ")}
type은 "novel"(웹소설), "webtoon"(웹툰), "cross"(웹소설+웹툰 모두 존재) 중 하나여야 합니다.

{
  "title": "정확한 작품 제목",
  "originalTitle": "영문/부제 또는 빈 문자열",
  "type": "novel",
  "author": "원작 작가명",
  "illustrator": "웹툰 작화가명 또는 빈 문자열",
  "genres": ["현대판타지"],
  "summary": "작품의 실제 줄거리 요약 (2~4문장, 한국어)",
  "protagonistName": "주인공 이름",
  "protagonistGender": "남",
  "protagonistTraits": ["먼치킨", "냉철한 지략가"],
  "radar": {
    "intelligence": 85,
    "combatPower": 90,
    "decisiveness": 90,
    "empathy": 45,
    "scheming": 80
  },
  "tropes": ["회귀", "먼치킨", "성장"],
  "atmosphere": {
    "sweetness": 15,
    "ciderLevel": 90,
    "angstLevel": 20,
    "comedyLevel": 45,
    "worldBuilding": 85
  },
  "platforms": [
    {
      "name": "카카오페이지",
      "status": "완결",
      "totalEpisodes": 200,
      "url": "확인된 공식 페이지 URL 또는 빈 문자열"
    }
  ],
  "highlights": ["핵심 감상 포인트 1", "핵심 감상 포인트 2"],
  "curatorNotes": "이 작품의 특징을 짚어주는 큐레이터 한줄평"
}`;

    let response: GenerateContentResponse;
    try {
      response = await generateWithRetry(ai, {
        contents: `다음 웹소설 또는 웹툰 작품의 공식 연재처, 작가, 회차, 연재상태, 줄거리, 주인공 성향 정보를 검색해 수집해주세요: "${query.trim()}"`,
        systemInstruction,
        useSearch: true,
      });
    } catch (searchErr: unknown) {
      const parsedSearchErr = parseApiError(searchErr);
      if (parsedSearchErr.status === 429 || parsedSearchErr.status === 403 || parsedSearchErr.status === 400) {
        response = await generateWithRetry(ai, {
          contents: `다음 한국 웹소설 또는 웹툰 작품에 대해 알고 있는 연재처, 작가, 연재상태, 줄거리, 주인공 성향 정보를 정리해 JSON으로 반환해주세요: "${query.trim()}"`,
          systemInstruction,
          jsonMode: true,
          useSearch: false,
        });
      } else {
        throw searchErr;
      }
    }

    const rawText = response.text || "{}";
    const parsed = extractJson<Record<string, unknown>>(rawText);

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const seenUris = new Set<string>();
    const sources: { title: string; uri: string }[] = [];

    for (const chunk of chunks) {
      const uri = chunk?.web?.uri;
      const title = chunk?.web?.title;
      if (uri && !seenUris.has(uri)) {
        seenUris.add(uri);
        sources.push({
          title: title || uri,
          uri,
        });
      }
    }

    const titleToLookup =
      typeof parsed.title === "string" && parsed.title.trim()
        ? parsed.title.trim()
        : query.trim();
    const officialCover = await resolveOfficialCover(titleToLookup);

    return res.json({
      ...parsed,
      ...(officialCover ? { coverImage: officialCover } : {}),
      sources: sources.slice(0, 5),
    });
  } catch (error: unknown) {
    console.error("Collect Work Error:", error);
    const { status, message, details } = parseApiError(error);
    return res.status(status).json({
      error: message,
      details,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
