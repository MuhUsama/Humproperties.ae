import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Makes a full copy of a listing (every field, including photos, unit details,
// specifications and amenities). The copy starts hidden from the live site so
// the admin can edit it and publish it when ready.
export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const original = await prisma.listing.findUnique({ where: { id: params.id } });
    if (!original) {
      return NextResponse.json({ success: false, error: "Listing not found" }, { status: 404 });
    }

    // Leave out the fields the database fills in for a new record.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, createdAt, updatedAt, ...fields } = original;

    const copy = await prisma.listing.create({
      data: {
        ...fields,
        specifications: fields.specifications ?? undefined,
        amenities: fields.amenities ?? undefined,
        title: `${original.title} (Copy)`,
        isVisible: false,
      },
    });

    return NextResponse.json({ success: true, data: copy });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error duplicating listing:", error);
    return NextResponse.json(
      { success: false, error: "Failed to duplicate listing: " + message },
      { status: 500 }
    );
  }
}
