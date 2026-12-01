"use client";

import { useState } from "react";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { OFFICE_DETAIL_FIELDS } from "@/lib/officeDetails";

const NOT_SPECIFIED = "Not specified";

interface OfficeDetailsFieldsProps {
  defaults?: Record<string, unknown>;
}

// Property Status and Layout Terms dropdowns, shown in place of Bedrooms and
// Bathrooms when a Commercial listing's category is Office.
export function OfficeDetailsFields({ defaults }: OfficeDetailsFieldsProps) {
  return (
    <>
      {OFFICE_DETAIL_FIELDS.map((field) => (
        <OfficeSelect key={field.key} name={field.key} label={field.label} options={[...field.options]} initial={String(defaults?.[field.key] ?? "")} />
      ))}
    </>
  );
}

function OfficeSelect({ name, label, options, initial }: { name: string; label: string; options: string[]; initial: string }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-brand-black uppercase tracking-wider">{label}</label>
      <CustomSelect
        name={name}
        value={value}
        onChange={(v) => setValue(v === NOT_SPECIFIED ? "" : v)}
        options={value ? [...options, NOT_SPECIFIED] : options}
        placeholder={`Select ${label}`}
      />
    </div>
  );
}
