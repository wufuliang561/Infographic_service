import type { LLMClient } from '../llm/client.js';
import { TemplateRepository } from './repository.js';
import { getLogger } from '../../utils/logger.js';

const logger = getLogger();

export class TemplateRecommender {
  constructor(
    private repository: TemplateRepository,
    private llmClient?: LLMClient
  ) {
    logger.info({
      hasLLMClient: !!llmClient,
    }, 'Template recommender initialized');
  }

  async recommend(content: string, method: 'llm' | 'rule' = 'rule'): Promise<string> {
    if (method === 'llm' && this.llmClient) {
      return this.recommendByLLM(content);
    }
    return this.recommendByRule(content);
  }

  private async recommendByLLM(content: string): Promise<string> {
    const templates = this.repository.list();
    const templateList = templates.map((t) => `- ${t.name}: ${t.description}`).join('\n');

    try {
      logger.debug('Using LLM for template recommendation');

      const response = await this.llmClient!.generate({
        messages: [
          {
            role: 'system',
            content: `你是一个模板推荐专家。根据用户内容，从以下模板中选择最合适的一个：\n\n${templateList}\n\n只返回模板名称，不要解释。`,
          },
          {
            role: 'user',
            content,
          },
        ],
        temperature: 0.3,
        maxTokens: 50,
      });

      const recommendedTemplate = response.content.trim();
      logger.info({ recommendedTemplate }, 'LLM template recommendation');
      return recommendedTemplate;
    } catch (error) {
      logger.warn({ error }, 'LLM recommendation failed, falling back to rule-based');
      return this.recommendByRule(content);
    }
  }

  private recommendByRule(content: string): string {
    logger.debug('Using rule-based template recommendation');

    const keywords = this.extractKeywords(content);
    const results = this.repository.searchByKeywords(keywords);

    if (results.length > 0) {
      const recommended = results[0].name;
      logger.info({
        recommendedTemplate: recommended,
        keywords,
        matchedCategory: results[0].category,
      }, 'Rule-based template recommendation');
      return recommended;
    }

    const defaultTemplate = 'list-row-horizontal-icon-arrow';
    logger.info({
      recommendedTemplate: defaultTemplate,
      reason: 'no match found, using default',
    }, 'Default template recommendation');
    return defaultTemplate;
  }

  private extractKeywords(content: string): string[] {
    const keywordPatterns = [
      { pattern: /(流程|步骤|过程|阶段|进程)/g, keyword: '流程' },
      { pattern: /(对比|比较|vs|versus|差异)/g, keyword: '对比' },
      { pattern: /(层级|树形|组织|架构|结构)/g, keyword: '层级' },
      { pattern: /(数据|统计|图表|占比|比例)/g, keyword: '数据' },
      { pattern: /(列表|清单|项目|特性)/g, keyword: '列表' },
      { pattern: /(矩阵|象限|分类)/g, keyword: '矩阵' },
      { pattern: /(关系|网络|连接|图谱)/g, keyword: '关系' },
    ];

    const keywords: string[] = [];
    for (const { pattern, keyword } of keywordPatterns) {
      if (pattern.test(content)) {
        keywords.push(keyword);
      }
    }

    return keywords.length > 0 ? keywords : ['列表'];
  }
}
