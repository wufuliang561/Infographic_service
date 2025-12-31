import { JSDOM } from 'jsdom';
import { getLogger } from '../../utils/logger.js';

const logger = getLogger();

export class DOMFactory {
  private static instance: JSDOM;

  static getDOM(): JSDOM {
    if (!this.instance) {
      logger.info('Initializing JSDOM environment');

      this.instance = new JSDOM('<!DOCTYPE html><html><head></head><body></body></html>', {
        pretendToBeVisual: true,
        resources: 'usable',
        url: 'http://localhost',
      });

      (global as any).window = this.instance.window;
      (global as any).document = this.instance.window.document;
      (global as any).navigator = this.instance.window.navigator;
      (global as any).HTMLElement = this.instance.window.HTMLElement;
      (global as any).Element = this.instance.window.Element;
      (global as any).DocumentFragment = this.instance.window.DocumentFragment;

      logger.info('JSDOM environment initialized successfully');
    }

    return this.instance;
  }

  static createContainer(): HTMLElement {
    const dom = this.getDOM();
    const container = dom.window.document.createElement('div');
    container.id = `infographic-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    container.style.width = '100%';
    container.style.height = '100%';
    dom.window.document.body.appendChild(container);

    logger.debug({ containerId: container.id }, 'Container created');
    return container;
  }

  static cleanup(container: HTMLElement): void {
    try {
      if (container && container.parentNode) {
        container.parentNode.removeChild(container);
        logger.debug({ containerId: container.id }, 'Container cleaned up');
      }
    } catch (error) {
      logger.warn({ error }, 'Failed to cleanup container');
    }
  }
}
