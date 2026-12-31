import { NextResponse } from "next/server";

// Proxy to the Express AI endpoint so the browser never needs the API
// origin/CORS and no keys ever reach the client. Guests are allowed.
export async function POST(request: Request) {
  const apiUrl = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Please type a message first." }, { status: 400 });
  }
  try {
    const response = await fetch(`${apiUrl}/api/ai/assistant`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(25000),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const message =
        data && typeof data === "object" && "message" in data
          ? String((data as { message: unknown }).message)
          : "The assistant is taking a tea break. Please try again.";
      return NextResponse.json({ message }, { status: response.status });
    }
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { message: "Could not reach the CaterPro Assistant. Please try again in a moment." },
      { status: 503 },
    );
  }
}
