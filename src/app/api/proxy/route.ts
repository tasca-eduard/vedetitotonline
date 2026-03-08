import { NextRequest, NextResponse } from "next/server";

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

// Some streams require specific Referer headers
const REFERER_MAP: Record<string, string> = {
  "romaniatv.net": "https://www.romaniatv.net/",
  "antenaplay.ro": "https://www.antenaplay.ro/",
  "kanald.ro": "https://www.kanald.ro/",
};

function getReferer(hostname: string): string | null {
  for (const [domain, referer] of Object.entries(REFERER_MAP)) {
    if (hostname.includes(domain)) return referer;
  }
  return null;
}

function addCorsHeaders(response: NextResponse): NextResponse {
  response.headers.set("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  response.headers.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
  response.headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Range"
  );
  return response;
}

function isM3U8(contentType: string, url: string): boolean {
  return (
    contentType.includes("mpegurl") ||
    contentType.includes("m3u8") ||
    contentType.includes("apple") ||
    url.endsWith(".m3u8") ||
    url.includes(".m3u8?")
  );
}

export async function OPTIONS() {
  return addCorsHeaders(new NextResponse(null, { status: 204 }));
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");

  if (!url) {
    return addCorsHeaders(
      NextResponse.json({ error: "Missing url parameter" }, { status: 400 })
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return addCorsHeaders(
      NextResponse.json({ error: "Invalid URL" }, { status: 400 })
    );
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    return addCorsHeaders(
      NextResponse.json({ error: "Invalid protocol" }, { status: 400 })
    );
  }

  try {
    const headers: Record<string, string> = {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    };

    const referer = getReferer(parsedUrl.hostname);
    if (referer) {
      headers["Referer"] = referer;
      headers["Origin"] = new URL(referer).origin;
    }

    const response = await fetch(url, {
      headers,
      redirect: "follow",
    });

    if (!response.ok) {
      return addCorsHeaders(
        NextResponse.json(
          { error: `Upstream returned ${response.status}` },
          { status: response.status }
        )
      );
    }

    const contentType = response.headers.get("content-type") || "";
    const body = await response.arrayBuffer();

    // Determine the final URL after redirects
    const finalUrl = response.url || url;
    let finalParsed: URL;
    try {
      finalParsed = new URL(finalUrl);
    } catch {
      finalParsed = parsedUrl;
    }

    if (isM3U8(contentType, finalUrl)) {
      let text = new TextDecoder().decode(body);
      const baseUrl = finalUrl.substring(0, finalUrl.lastIndexOf("/") + 1);

      // Rewrite relative URLs in the manifest to go through proxy
      text = text.replace(
        /^(?!#)(?!https?:\/\/)(\S+)$/gm,
        (match) => {
          const trimmed = match.trim();
          if (!trimmed) return match;
          const absoluteUrl = trimmed.startsWith("/")
            ? `${finalParsed.protocol}//${finalParsed.host}${trimmed}`
            : `${baseUrl}${trimmed}`;
          return `/api/proxy?url=${encodeURIComponent(absoluteUrl)}`;
        }
      );

      // Also rewrite absolute URLs that point to the same host
      text = text.replace(
        /^(https?:\/\/\S+)$/gm,
        (match) => {
          return `/api/proxy?url=${encodeURIComponent(match.trim())}`;
        }
      );

      return addCorsHeaders(
        new NextResponse(text, {
          headers: {
            "Content-Type": "application/vnd.apple.mpegurl",
            "Cache-Control": "no-cache, no-store",
          },
        })
      );
    }

    // For segments (ts, aac, etc.), pass through
    return addCorsHeaders(
      new NextResponse(body, {
        headers: {
          "Content-Type": contentType || "application/octet-stream",
          "Cache-Control": "public, max-age=5",
        },
      })
    );
  } catch {
    return addCorsHeaders(
      NextResponse.json(
        { error: "Failed to fetch stream" },
        { status: 502 }
      )
    );
  }
}
