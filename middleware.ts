import { NextRequest, NextResponse } from "next/server";

const USERNAME = "webifyd";
const REALM = 'Basic realm="Webifyd Studio"';

type BasicCredentials = {
  username: string;
  password: string;
};

function parseBasicCredentials(header: string | null): BasicCredentials | null {
  if (!header?.startsWith("Basic ")) {
    return null;
  }

  const encoded = header.slice("Basic ".length).trim();
  if (encoded.length === 0) {
    return null;
  }

  let decoded: string;
  try {
    decoded = atob(encoded);
  } catch {
    return null;
  }

  const separatorIndex = decoded.indexOf(":");
  if (separatorIndex < 0) {
    return null;
  }

  return {
    username: decoded.slice(0, separatorIndex),
    password: decoded.slice(separatorIndex + 1),
  };
}

function unauthorized(): NextResponse {
  return new NextResponse("Unauthorized", {
    status: 401,
    headers: {
      "WWW-Authenticate": REALM,
    },
  });
}

export function middleware(request: NextRequest): NextResponse {
  const studioPassword = process.env.STUDIO_PASSWORD;

  if (!studioPassword) {
    return new NextResponse("Server misconfigured: STUDIO_PASSWORD not set", {
      status: 500,
    });
  }

  const credentials = parseBasicCredentials(
    request.headers.get("authorization"),
  );

  if (
    !credentials ||
    credentials.username !== USERNAME ||
    credentials.password !== studioPassword
  ) {
    return unauthorized();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico$|fonts/|logo/).*)"],
};
