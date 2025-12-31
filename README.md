# AntV Infographic Service

一个基于 LLM 的信息图自动生成服务，将文本描述转换为精美的 SVG/PNG 信息图。

## 核心特性

- **AI 驱动**: 使用 LLM 自动生成 AntV Infographic Syntax
- **智能模板推荐**: 基于内容特征自动选择最合适的可视化模板
- **多格式导出**: 支持 SVG 和 PNG 格式输出
- **高度可配置**: 支持自定义 Prompt、主题、模板
- **类型安全**: 全链路 TypeScript 实现
- **生产就绪**: 完善的日志、错误处理、健康检查

## 快速开始

### 1. 环境要求

- Node.js >= 18.0.0
- macOS / Linux（Windows 需要 WSL）

### 2. 安装依赖

```bash
npm install
```

**注意**: `canvas` 包需要系统依赖

**macOS**:
```bash
brew install cairo pango
```

**Ubuntu/Debian**:
```bash
sudo apt-get install libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
```

### 3. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入你的 LLM 配置：

```env
LLM_API_KEY=your-api-key-here
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4
```

### 4. 启动服务

**开发模式**:
```bash
npm run dev
```

**生产模式**:
```bash
npm run build
npm start
```

服务将运行在 `http://localhost:3000`

## API 使用

### 生成信息图

**端点**: `POST /api/generate`

**请求示例**:

```bash
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "content": "产品开发的五个阶段：需求分析、设计方案、开发实现、测试验证、上线运营",
    "format": "svg",
    "themePreferences": "科技蓝配色"
  }'
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `content` | string | 是 | 用户的文本描述 |
| `format` | 'svg' \| 'png' | 否 | 导出格式，默认 svg |
| `templateHint` | string | 否 | 手动指定模板名称 |
| `themePreferences` | string | 否 | 主题偏好描述 |
| `exportOptions.dpr` | number | 否 | PNG 分辨率倍数，默认 2 |
| `exportOptions.quality` | number | 否 | PNG 质量，默认 0.95 |

**响应示例**:

```json
{
  "success": true,
  "data": {
    "syntax": "infographic list-row-horizontal-icon-arrow\n\ndata\n  title: 产品开发五阶段\n  ...",
    "templateName": "list-row-horizontal-icon-arrow",
    "svg": "<svg width=\"800\" height=\"600\">...</svg>",
    "metadata": {
      "width": 800,
      "height": 600,
      "llmUsage": {
        "promptTokens": 1024,
        "completionTokens": 512,
        "totalTokens": 1536
      }
    }
  }
}
```

### 获取模板列表

**端点**: `GET /api/templates`

**查询参数**:
- `category`: 可选，按分类筛选（`list`, `sequence`, `compare`, `hierarchy`, `chart`, `quadrant`, `relation`）

**响应示例**:

```json
{
  "success": true,
  "data": [
    {
      "name": "list-row-horizontal-icon-arrow",
      "category": "list",
      "description": "横向列表，带图标和箭头",
      "keywords": ["列表", "流程", "步骤"],
      "useCases": ["产品开发流程", "历史事件"]
    }
  ]
}
```

### 健康检查

**端点**: `GET /api/health`

**响应**:

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "uptime": 3600,
    "version": "1.0.0"
  }
}
```

## 项目结构

```
infographic-service/
├── src/
│   ├── api/                  # API 层
│   │   ├── routes/           # 路由
│   │   ├── middlewares/      # 中间件
│   │   └── schemas/          # 请求/响应 Schema
│   ├── core/                 # 核心模块
│   │   ├── llm/              # LLM 客户端
│   │   ├── prompt/           # Prompt 管理
│   │   ├── template/         # 模板管理
│   │   ├── parser/           # Syntax 解析
│   │   ├── renderer/         # SVG 渲染
│   │   └── exporter/         # 导出器
│   ├── services/             # 服务编排层
│   ├── config/               # 配置管理
│   ├── utils/                # 工具函数
│   └── index.ts              # 应用入口
├── config/                   # 配置文件
├── prompts/                  # Prompt 模板
└── tests/                    # 测试
```

## 自定义 Prompt

编辑 `prompts/system.txt` 和 `prompts/examples.txt` 来自定义 LLM 的生成行为。

**system.txt**: 系统提示词，定义 LLM 的角色和任务

**examples.txt**: Few-shot 示例，提供生成样例

修改后重启服务即可生效。

## 配置说明

配置文件位于 `config/` 目录：

- `default.yaml`: 默认配置
- `development.yaml`: 开发环境配置
- `production.yaml`: 生产环境配置

通过环境变量 `NODE_ENV` 切换环境。

**主要配置项**:

```yaml
server:
  port: 3000
  host: 0.0.0.0

llm:
  apiKey: ${LLM_API_KEY}
  baseURL: ${LLM_BASE_URL}
  model: ${LLM_MODEL}
  temperature: 0.7

prompts:
  dir: ./prompts

rendering:
  defaultWidth: 800
  defaultHeight: 600

logger:
  level: info
  pretty: true
```

## 错误码

| 错误码 | HTTP 状态码 | 说明 |
|--------|------------|------|
| `VALIDATION_ERROR` | 400 | 请求参数验证失败 |
| `SYNTAX_ERROR` | 400 | LLM 生成的 Syntax 格式错误 |
| `LLM_ERROR` | 502 | LLM 服务调用失败 |
| `RENDER_ERROR` | 500 | SVG/PNG 渲染失败 |
| `INTERNAL_ERROR` | 500 | 内部服务器错误 |

## 开发

### 运行测试

```bash
npm test
```

### 代码检查

```bash
npm run lint
```

### 格式化代码

```bash
npm run format
```

## 技术栈

- **框架**: Fastify
- **语言**: TypeScript
- **LLM SDK**: OpenAI SDK
- **可视化**: @antv/infographic
- **SVG 渲染**: jsdom
- **PNG 导出**: node-canvas
- **验证**: Zod
- **配置**: js-yaml
- **日志**: Pino
- **测试**: Vitest

## 架构设计

本服务采用分层架构：

1. **API Layer**: Fastify 路由和中间件
2. **Service Layer**: 业务编排逻辑
3. **Core Modules**: 独立的功能模块（LLM、Prompt、Renderer 等）
4. **Infrastructure**: 配置、日志、错误处理

核心数据流：

```
用户文本
  ↓
模板推荐
  ↓
Prompt 编译
  ↓
LLM 生成 Syntax
  ↓
Syntax 验证
  ↓
SVG 渲染
  ↓
导出 SVG/PNG
```

## 性能优化

- **JSDOM 单例**: 复用 DOM 环境，减少初始化开销
- **Prompt 缓存**: 缓存加载的 Prompt 文件
- **模板推荐**: 默认使用规则引擎，快速匹配

## 部署

### Docker 部署

```bash
docker build -t infographic-service .
docker run -p 3000:3000 \
  -e LLM_API_KEY=your-key \
  -e LLM_BASE_URL=https://api.openai.com/v1 \
  -e LLM_MODEL=gpt-4 \
  infographic-service
```

### PM2 部署

```bash
npm install pm2 -g
pm2 start dist/index.js --name infographic-service
```

## License

MIT
