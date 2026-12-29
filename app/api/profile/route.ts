import { lookup, LookupError } from "../../../lib/github";
export async function GET(request: Request) {
  try {
    const profile = await lookup(
      new URL(request.url).searchParams.get("user")?.trim() || "",
    );
    return Response.json(profile, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (e) {
    const error =
      e instanceof LookupError
        ? e
        : new LookupError("Unable to reach GitHub. Please try again.", 502);
    return Response.json({ error: error.message }, { status: error.status });
  }
}
