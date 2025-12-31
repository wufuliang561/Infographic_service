import { TEMPLATE_METADATA } from './metadata.js';
import { TemplateCategory, type TemplateMetadata } from './types.js';
import { getLogger } from '../../utils/logger.js';

const logger = getLogger();

export class TemplateRepository {
  private templates: Map<string, TemplateMetadata>;

  constructor() {
    this.templates = new Map(
      TEMPLATE_METADATA.map((t) => [t.name, t])
    );
    logger.info({ templateCount: this.templates.size }, 'Template repository initialized');
  }

  list(): TemplateMetadata[] {
    return Array.from(this.templates.values());
  }

  get(name: string): TemplateMetadata | undefined {
    return this.templates.get(name);
  }

  searchByCategory(category: TemplateCategory): TemplateMetadata[] {
    return this.list().filter((t) => t.category === category);
  }

  searchByKeywords(keywords: string[]): TemplateMetadata[] {
    const normalizedKeywords = keywords.map((k) => k.toLowerCase());

    const scored = this.list()
      .map((template) => ({
        template,
        score: this.calculateRelevanceScore(template, normalizedKeywords),
      }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score);

    logger.debug({
      queryKeywords: normalizedKeywords,
      resultsCount: scored.length,
    }, 'Template search completed');

    return scored.map(({ template }) => template);
  }

  private calculateRelevanceScore(
    template: TemplateMetadata,
    keywords: string[]
  ): number {
    let score = 0;

    for (const keyword of keywords) {
      if (template.keywords.some((k) => k.toLowerCase().includes(keyword))) {
        score += 3;
      }

      if (template.useCases.some((u) => u.toLowerCase().includes(keyword))) {
        score += 2;
      }

      if (template.description.toLowerCase().includes(keyword)) {
        score += 1;
      }
    }

    return score;
  }
}
