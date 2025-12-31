import { Infographic } from '@antv/infographic';
import { DOMFactory } from './dom-factory.js';
import type { RenderOptions, RenderResult } from './types.js';
import { RenderError } from '../../utils/errors.js';
import { getLogger } from '../../utils/logger.js';

const logger = getLogger();

export class SVGRenderer {
  async render(syntax: string, options: RenderOptions = {}): Promise<RenderResult> {
    const container = options.container || DOMFactory.createContainer();
    const shouldCleanup = !options.container;

    try {
      logger.debug({
        syntaxLength: syntax.length,
        hasCustomContainer: !!options.container,
      }, 'Starting SVG render');

      const infographic = new Infographic(container, {
        syntax,
        width: options.width,
        height: options.height,
      });

      await infographic.render();

      const svgDataURL = infographic.toDataURL('svg');
      if (!svgDataURL) {
        throw new RenderError('Failed to generate SVG data URL');
      }

      const svg = this.dataURLToString(svgDataURL);

      const { width, height } = this.extractSVGDimensions(svg);

      logger.info({ width, height, svgLength: svg.length }, 'SVG rendered successfully');

      return { svg, width, height };
    } catch (error) {
      logger.error({ error }, 'SVG rendering failed');
      throw new RenderError(
        `SVG rendering failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    } finally {
      if (shouldCleanup) {
        DOMFactory.cleanup(container);
      }
    }
  }

  private dataURLToString(dataURL: string): string {
    const prefix = 'data:image/svg+xml;charset=utf-8,';
    if (dataURL.startsWith(prefix)) {
      return decodeURIComponent(dataURL.substring(prefix.length));
    }

    const base64Prefix = 'data:image/svg+xml;base64,';
    if (dataURL.startsWith(base64Prefix)) {
      const base64 = dataURL.substring(base64Prefix.length);
      return Buffer.from(base64, 'base64').toString('utf-8');
    }

    return dataURL;
  }

  private extractSVGDimensions(svg: string): { width: number; height: number } {
    const widthMatch = svg.match(/width="(\d+(?:\.\d+)?)"/);
    const heightMatch = svg.match(/height="(\d+(?:\.\d+)?)"/);

    const width = widthMatch ? parseFloat(widthMatch[1]) : 800;
    const height = heightMatch ? parseFloat(heightMatch[1]) : 600;

    return { width, height };
  }
}
