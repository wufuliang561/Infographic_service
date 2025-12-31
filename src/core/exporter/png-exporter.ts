import { createCanvas, loadImage } from 'canvas';
import type { ExportResult } from './types.js';
import { RenderError } from '../../utils/errors.js';
import { getLogger } from '../../utils/logger.js';

const logger = getLogger();

export class PNGExporter {
  async export(
    svg: string,
    width: number,
    height: number,
    options: { dpr?: number; quality?: number } = {}
  ): Promise<ExportResult> {
    try {
      const dpr = options.dpr || 2;
      const quality = options.quality || 0.95;

      logger.debug({
        width,
        height,
        dpr,
        quality,
      }, 'Exporting PNG');

      const canvas = createCanvas(width * dpr, height * dpr);
      const ctx = canvas.getContext('2d');

      ctx.scale(dpr, dpr);

      const svgDataURL = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
      const image = await loadImage(svgDataURL);
      ctx.drawImage(image, 0, 0, width, height);

      const buffer = canvas.toBuffer('image/png', {
        compressionLevel: 6,
        filters: canvas.PNG_FILTER_NONE,
      });

      logger.info({
        bufferSize: buffer.length,
        width: width * dpr,
        height: height * dpr,
      }, 'PNG exported successfully');

      return {
        data: buffer,
        mimeType: 'image/png',
        format: 'png',
      };
    } catch (error) {
      logger.error({ error }, 'PNG export failed');
      throw new RenderError(
        `PNG export failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  toBase64(buffer: Buffer): string {
    return buffer.toString('base64');
  }

  toDataURL(buffer: Buffer): string {
    return `data:image/png;base64,${this.toBase64(buffer)}`;
  }
}
