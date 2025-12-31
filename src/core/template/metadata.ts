import { TemplateCategory, type TemplateMetadata } from './types.js';

export const TEMPLATE_METADATA: TemplateMetadata[] = [
  {
    name: 'list-row-horizontal-icon-arrow',
    category: TemplateCategory.LIST,
    description: '横向列表，带图标和箭头，适合展示流程或步骤',
    keywords: ['列表', '流程', '步骤', '时间线', '进程'],
    useCases: ['产品开发流程', '历史事件', '操作步骤', '项目阶段'],
    dataStructure: {
      requiresValue: false,
      requiresChildren: false,
    },
  },
  {
    name: 'list-column-vertical-icon',
    category: TemplateCategory.LIST,
    description: '纵向列表，带图标',
    keywords: ['列表', '清单', '项目', '特性'],
    useCases: ['产品特性', '功能列表', '任务清单'],
    dataStructure: {
      requiresValue: false,
      requiresChildren: false,
    },
  },
  {
    name: 'sequence-zigzag-steps',
    category: TemplateCategory.SEQUENCE,
    description: 'Z字形步骤序列',
    keywords: ['流程', '步骤', '顺序', '路径'],
    useCases: ['业务流程', '操作指南', '工作流'],
    dataStructure: {
      requiresValue: false,
      requiresChildren: false,
    },
  },
  {
    name: 'compare-binary-horizontal',
    category: TemplateCategory.COMPARE,
    description: '二元对比，横向布局',
    keywords: ['对比', '比较', 'vs', '差异'],
    useCases: ['产品对比', '方案对比', '优缺点分析'],
    dataStructure: {
      requiresValue: false,
      requiresChildren: true,
      maxDepth: 2,
    },
  },
  {
    name: 'hierarchy-tree-vertical',
    category: TemplateCategory.HIERARCHY,
    description: '垂直树形层级结构',
    keywords: ['层级', '树形', '组织', '架构', '结构'],
    useCases: ['组织架构', '分类体系', '知识图谱', '系统架构'],
    dataStructure: {
      requiresValue: false,
      requiresChildren: true,
      maxDepth: 5,
    },
  },
  {
    name: 'chart-pie-plain',
    category: TemplateCategory.CHART,
    description: '饼图，纯文本标签',
    keywords: ['数据', '占比', '统计', '份额', '比例'],
    useCases: ['市场份额', '用户分布', '预算分配', '资源占比'],
    dataStructure: {
      requiresValue: true,
      requiresChildren: false,
    },
  },
  {
    name: 'chart-bar-horizontal',
    category: TemplateCategory.CHART,
    description: '横向柱状图',
    keywords: ['数据', '统计', '对比', '排名'],
    useCases: ['数据对比', '排名展示', '性能指标'],
    dataStructure: {
      requiresValue: true,
      requiresChildren: false,
    },
  },
  {
    name: 'quadrant-matrix',
    category: TemplateCategory.QUADRANT,
    description: '四象限矩阵',
    keywords: ['矩阵', '分类', '象限', '分析'],
    useCases: ['战略分析', '优先级划分', '能力评估'],
    dataStructure: {
      requiresValue: false,
      requiresChildren: true,
      maxDepth: 2,
    },
  },
  {
    name: 'relation-network',
    category: TemplateCategory.RELATION,
    description: '关系网络图',
    keywords: ['关系', '网络', '连接', '图谱'],
    useCases: ['关系图谱', '网络拓扑', '依赖关系'],
    dataStructure: {
      requiresValue: false,
      requiresChildren: true,
      maxDepth: 3,
    },
  },
];
