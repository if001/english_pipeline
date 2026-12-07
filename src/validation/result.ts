export interface ValidationIssue {
  code: string;
  message: string;
  path?: string;
}

export interface ValidationResult {
  ok: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export function emptyResult(): ValidationResult {
  return { ok: true, errors: [], warnings: [] };
}

export function addError(
  result: ValidationResult,
  code: string,
  message: string,
  path?: string,
): void {
  result.errors.push({ code, message, path });
  result.ok = false;
}

export function addWarning(
  result: ValidationResult,
  code: string,
  message: string,
  path?: string,
): void {
  result.warnings.push({ code, message, path });
}

export function mergeResults(...results: ValidationResult[]): ValidationResult {
  const merged = emptyResult();
  for (const result of results) {
    merged.errors.push(...result.errors);
    merged.warnings.push(...result.warnings);
  }
  merged.ok = merged.errors.length === 0;
  return merged;
}
