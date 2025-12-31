export interface ParseResult {
  valid: boolean;
  options?: any;
  errors?: string[];
  warnings?: string[];
}

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}
