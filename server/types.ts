import { z } from 'zod'

export const ToolParameterSchema = z.object({
  name: z.string(),
  type: z.enum(['string', 'number', 'boolean', 'object', 'array']),
  description: z.string(),
  required: z.boolean().default(false),
  default: z.any().optional(),
})

export const MCPToolSchema = z.object({
  name: z.string(),
  description: z.string(),
  parameters: z.array(ToolParameterSchema),
  implementation: z.string(),
  apiEndpoint: z.string().optional(),
  apiMethod: z.enum(['GET', 'POST', 'PUT', 'DELETE']).default('POST'),
  apiHeaders: z.record(z.string()).optional(),
})

export const MCPResourceSchema = z.object({
  name: z.string(),
  description: z.string(),
  uri: z.string(),
  mimeType: z.string().optional(),
})

export const MCPPromptSchema = z.object({
  name: z.string(),
  description: z.string(),
  template: z.string(),
  parameters: z.array(ToolParameterSchema),
})

export const MCPServerConfigSchema = z.object({
  name: z.string(),
  description: z.string(),
  version: z.string().default('1.0.0'),
  author: z.string().optional(),
  tools: z.array(MCPToolSchema),
  resources: z.array(MCPResourceSchema).default([]),
  prompts: z.array(MCPPromptSchema).default([]),
  environment: z.record(z.string()).default({}),
  dependencies: z.record(z.string()).default({}),
  runtime: z.enum(['node', 'cloudflare-worker']).default('node'),
})

export type ToolParameter = z.infer<typeof ToolParameterSchema>
export type MCPTool = z.infer<typeof MCPToolSchema>
export type MCPResource = z.infer<typeof MCPResourceSchema>
export type MCPPrompt = z.infer<typeof MCPPromptSchema>
export type MCPServerConfig = z.infer<typeof MCPServerConfigSchema>

export interface GeneratedMCPServer {
  config: MCPServerConfig
  files: {
    [filename: string]: string
  }
  packageJson: any
  deploymentConfig?: any
}