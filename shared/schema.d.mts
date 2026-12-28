export type Field = { key: string; label: string; type: string; required?: boolean; requiredIf?: string; hint?: string; max?: number };
export type Section = { title: string; item?: string; list: boolean; name?: string; help?: string; fields: Field[] };
export const DAYS: string[];
export const SECTIONS: Record<string, Section>;
export function cleanPhone(value: unknown): string;
export function validateSection(key: string, data: unknown, opts?: { inlinePhotos?: boolean }): unknown;
