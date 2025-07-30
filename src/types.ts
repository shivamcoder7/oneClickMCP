export interface ToolParameter {
  name: string
  type: 'string' | 'number' | 'boolean' | 'object' | 'array'
  description: string
  required: boolean
  default?: any
}

export interface MCPTool {
  name: string
  description: string
  parameters: ToolParameter[]
  implementation: string
  apiEndpoint?: string
  apiMethod: 'GET' | 'POST' | 'PUT' | 'DELETE'
  apiHeaders?: Record<string, string>
}

export interface MCPResource {
  name: string
  description: string
  uri: string
  mimeType?: string
}

export interface MCPPrompt {
  name: string
  description: string
  template: string
  parameters: ToolParameter[]
}

export interface MCPServerConfig {
  name: string
  description: string
  version: string
  author?: string
  tools: MCPTool[]
  resources: MCPResource[]
  prompts: MCPPrompt[]
  environment: Record<string, string>
  dependencies: Record<string, string>
  runtime: 'node' | 'cloudflare-worker'
}

export interface GeneratedMCPServer {
  config: MCPServerConfig
  files: Record<string, string>
  packageJson: any
  deploymentConfig?: any
}

export interface Template {
  id: string
  name: string
  description: string
  config: MCPServerConfig
}