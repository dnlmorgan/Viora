import { NextRequest, NextResponse } from "next/server";
import { findPlacePhoto } from "@/lib/place-photos";

export async function GET(req: NextRequest) {
  const place = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  const destination = req.nextUrl.searchParams.get("destination")?.trim() ?? "";

  if (!place) {
    return NextResponse.json({ error: "Missing place query." }, { status: 400 });
  }

  try {
    const photo = await findPlacePhoto(place, destination || undefined);
    return NextResponse.json(
      { url: photo },
      {
        headers: {
          "Cache-Control": photo
            ? "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400"
            : "no-store",
        },
      },
    );
  } catch {
    return NextResponse.json({ url: null }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
