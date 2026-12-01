// Extra fields for Commercial > Office listings. Offices have no bedrooms or
// bathrooms; instead the admin picks a Property Status and Layout Terms.
// Either one left empty is stored as null and hidden on the public site.

export const OFFICE_PROPERTY_STATUS_OPTIONS = ["Shell and Core", "Semi Fitout", "Fitted", "Fully Furnished"];
export const OFFICE_LAYOUT_TERMS_OPTIONS = ["Open Floor", "1 Room / 2 Rooms", "Cabin", "Partitioned"];

export const OFFICE_DETAIL_FIELDS = [
  { key: "propertyStatus", label: "Property Status", options: OFFICE_PROPERTY_STATUS_OPTIONS },
  { key: "layoutTerms", label: "Layout Terms", options: OFFICE_LAYOUT_TERMS_OPTIONS },
] as const;

export type OfficeDetailKey = (typeof OFFICE_DETAIL_FIELDS)[number]["key"];

export function isOfficeListing(listing: { propertyType?: string | null; category?: string | null } | null | undefined): boolean {
  return (listing?.propertyType || "Residential") === "Commercial" && listing?.category === "Office";
}

function clean(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed === "" ? null : trimmed;
}

// Picks the office fields out of an API request body. They are only kept for
// office listings, so switching a listing to another category clears them.
// With `onlyPresent`, keys missing from the body are left out so an update doesn't clear them.
export function officeDetailsFromBody(body: Record<string, unknown> | null | undefined, onlyPresent = false): Partial<Record<OfficeDetailKey, string | null>> {
  const details: Partial<Record<OfficeDetailKey, string | null>> = {};
  const office = isOfficeListing(body as { propertyType?: string; category?: string } | null | undefined);
  for (const { key } of OFFICE_DETAIL_FIELDS) {
    if (onlyPresent && !(key in (body ?? {})) && !("category" in (body ?? {}))) continue;
    details[key] = office ? clean(body?.[key]) : null;
  }
  return details;
}
