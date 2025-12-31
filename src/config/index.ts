import { readFileSync } from 'fs';
import { join, resolve } from 'path';
import yaml from 'js-yaml';
import { config as dotenvConfig } from 'dotenv';
import { ConfigSchema, type Config } from './schema.js';
import { DEFAULT_CONFIG } from './default.js';

export class ConfigLoader {
  private static instance: Config | null = null;

  static load(): Config {
    if (this.instance) {
      return this.instance;
    }

    dotenvConfig();

    const env = process.env.NODE_ENV || 'development';
    const configPath = resolve(process.cwd(), 'config', `${env}.yaml`);
    const defaultConfigPath = resolve(process.cwd(), 'config', 'default.yaml');

    let rawConfig: any = { ...DEFAULT_CONFIG };

    try {
      const defaultYaml = readFileSync(defaultConfigPath, 'utf-8');
      const defaultConfig = yaml.load(defaultYaml) as any;
      rawConfig = this.deepMerge(rawConfig, defaultConfig);
    } catch (error) {
      console.warn(`Failed to load default config: ${error}`);
    }

    try {
      const envYaml = readFileSync(configPath, 'utf-8');
      const envConfig = yaml.load(envYaml) as any;
      rawConfig = this.deepMerge(rawConfig, envConfig);
    } catch (error) {
      console.warn(`Failed to load ${env} config, using defaults`);
    }

    const config = this.resolveEnvVariables(rawConfig);
    const mergedConfig = this.mergeWithEnv(config);

    try {
      this.instance = ConfigSchema.parse(mergedConfig);
      return this.instance;
    } catch (error) {
      console.error('Configuration validation failed:', error);
      throw new Error(`Invalid configuration: ${error}`);
    }
  }

  private static deepMerge(target: any, source: any): any {
    const result = { ...target };
    for (const key in source) {
      if (source[key] instanceof Object && key in target) {
        result[key] = this.deepMerge(target[key], source[key]);
      } else {
        result[key] = source[key];
      }
    }
    return result;
  }

  private static resolveEnvVariables(config: any): any {
    const resolved = { ...config };
    for (const key in resolved) {
      if (typeof resolved[key] === 'string') {
        const match = resolved[key].match(/^\$\{(.+)\}$/);
        if (match) {
          const envVar = match[1];
          resolved[key] = process.env[envVar] || resolved[key];
        }
      } else if (resolved[key] instanceof Object) {
        resolved[key] = this.resolveEnvVariables(resolved[key]);
      }
    }
    return resolved;
  }

  private static mergeWithEnv(config: any): any {
    return {
      ...config,
      server: {
        ...config.server,
        port: process.env.PORT ? parseInt(process.env.PORT, 10) : config.server.port,
        host: process.env.HOST || config.server.host,
      },
      llm: {
        ...config.llm,
        apiKey: process.env.LLM_API_KEY || config.llm.apiKey,
        baseURL: process.env.LLM_BASE_URL || config.llm.baseURL,
        model: process.env.LLM_MODEL || config.llm.model,
      },
      logger: {
        ...config.logger,
        level: process.env.LOG_LEVEL || config.logger.level,
      },
    };
  }

  static reset(): void {
    this.instance = null;
  }
}

export type { Config } from './schema.js';
export { ConfigSchema } from './schema.js';
