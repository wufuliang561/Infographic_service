export type ExportFormat = 'svg' | 'png';

export interface ExportOptions {
  format: ExportFormat;
  dpr?: number;
  quality?: number;
}

export interface ExportResult {
  data: Buffer | string;
  mimeType: string;
  format: ExportFormat;
}
