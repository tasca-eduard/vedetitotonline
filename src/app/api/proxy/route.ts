import { NextRequest, NextResponse } from "next/server";

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

function addCorsHeaders(response: NextResponse): NextResponse {
  response.headers.set("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  response.headers.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
  response.headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Range"
  );
  return response;
}

export async function OPTIONS() {
  return addCorsHeaders(
    new NextResponse(null, { status: 204 })
  );
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");

  if (!url) {
    return addCorsHeaders(
      NextResponse.json({ error: "Missing url parameter" }, { status: 400 })
    );
  }

  // Validate URL
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return addCorsHeaders(
      NextResponse.json({ error: "Invalid URL" }, { status: 400 })
    );
  }

  // Only allow http/https
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    return addCorsHeaders(
      NextResponse.json({ error: "Invalid protocol" }, { status: 400 })
    );
  }

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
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

    // If this is an M3U8 manifest, rewrite relative URLs to go through the proxy
    if (
      contentType.includes("mpegurl") ||
      contentType.includes("m3u8") ||
      url.endsWith(".m3u8")
    ) {
      let text = new TextDecoder().decode(body);
      const baseUrl = url.substring(0, url.lastIndexOf("/") + 1);

      // Rewrite relative URLs in the manifest
      text = text.replace(/^(?!#)(?!https?:\/\/)(.+\.(?:m3u8|ts|aac|mp4|fmp4|cmfv|cmfa))$/gm, (match) => {
        const absoluteUrl = match.startsWith("/")
          ? `${parsedUrl.protocol}//${parsedUrl.host}${match}`
          : `${baseUrl}${match}`;
        return `/api/proxy?url=${encodeURIComponent(absoluteUrl)}`;
      });

      return addCorsHeaders(
        new NextResponse(text, {
          headers: {
            "Content-Type": "application/vnd.apple.mpegurl",
            "Cache-Control": "no-cache, no-store",
          },
        })
      );
    }

    // For segments (ts, aac, etc.), stream through
    return addCorsHeaders(
      new NextResponse(body, {
        headers: {
          "Content-Type": contentType || "application/octet-stream",
          "Cache-Control": "public, max-age=5",
        },
      })
    );
  } catch (error) {
    return addCorsHeaders(
      NextResponse.json(
        { error: "Failed to fetch stream" },
        { status: 502 }
      )
    );
  }
}
