export enum TemplateCategory {
  LIST = 'list',
  SEQUENCE = 'sequence',
  COMPARE = 'compare',
  HIERARCHY = 'hierarchy',
  CHART = 'chart',
  QUADRANT = 'quadrant',
  RELATION = 'relation',
}

export interface TemplateMetadata {
  name: string;
  category: TemplateCategory;
  description: string;
  keywords: string[];
  useCases: string[];
  dataStructure: {
    requiresValue: boolean;
    requiresChildren: boolean;
    maxDepth?: number;
  };
}
