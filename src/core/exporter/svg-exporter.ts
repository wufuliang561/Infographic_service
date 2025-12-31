import type { ExportResult } from './types.js';
import { getLogger } from '../../utils/logger.js';

const logger = getLogger();

export class SVGExporter {
  export(svg: string): ExportResult {
    logger.debug({ svgLength: svg.length }, 'Exporting SVG');

    return {
      data: svg,
      mimeType: 'image/svg+xml',
      format: 'svg',
    };
  }

  toBase64(svg: string): string {
    return Buffer.from(svg).toString('base64');
  }

  toDataURL(svg: string): string {
    const base64 = this.toBase64(svg);
    return `data:image/svg+xml;base64,${base64}`;
  }
}
