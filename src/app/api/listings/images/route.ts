import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkAdminSessionFromCookies } from "@/lib/adminAuth";

// GET /api/listings/images (admin)
// Every photo already uploaded for a listing, grouped by listing (newest first),
// so the admin can reuse them on another listing instead of uploading again.
// A photo used by several listings is shown once, under the newest of them.
export async function GET() {
  const session = await checkAdminSessionFromCookies();
  if (!session.authenticated) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const listings = await prisma.listing.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, image: true, galleryImages: true },
    });

    const seen = new Set<string>();
    const groups = [];
    for (const listing of listings) {
      const images = [listing.image, ...(listing.galleryImages || [])].filter(
        (url) => url && !seen.has(url) && (seen.add(url), true)
      );
      if (images.length) groups.push({ id: listing.id, title: listing.title, images });
    }

    return NextResponse.json({ success: true, data: groups });
  } catch (error) {
    console.error("Error fetching listing images:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch images" }, { status: 500 });
  }
}
