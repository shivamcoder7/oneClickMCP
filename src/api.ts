import { MCPServerConfig, GeneratedMCPServer, Template } from './types'

const API_BASE = '/api'

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message)
    this.name = 'ApiError'
  }
}

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new ApiError(error.error || `HTTP ${response.status}`, response.status)
  }

  return response.json()
}

export const api = {
  // Generate MCP server
  async generateServer(config: MCPServerConfig): Promise<GeneratedMCPServer> {
    const response = await apiRequest<{ success: boolean; data: GeneratedMCPServer }>('/generate', {
      method: 'POST',
      body: JSON.stringify(config),
    })
    return response.data
  },

  // Download generated server as ZIP
  async downloadServer(config: MCPServerConfig): Promise<Blob> {
    const response = await fetch(`${API_BASE}/download`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config),
    })

    if (!response.ok) {
      throw new ApiError('Download failed', response.status)
    }

    return response.blob()
  },

  // Validate configuration
  async validateConfig(config: MCPServerConfig): Promise<{ valid: boolean; errors?: string }> {
    const response = await apiRequest<{ success: boolean; valid: boolean; errors?: string }>('/validate', {
      method: 'POST',
      body: JSON.stringify(config),
    })
    return { valid: response.valid, errors: response.errors }
  },

  // Get templates
  async getTemplates(): Promise<Template[]> {
    const response = await apiRequest<{ success: boolean; templates: Template[] }>('/templates')
    return response.templates
  },

  // Deploy to Cloudflare Workers
  async deployToCloudflare(config: MCPServerConfig, workerName: string): Promise<{
    id: string
    url: string
    status: string
    createdAt: string
  }> {
    const response = await apiRequest<{
      success: boolean
      deployment: {
        id: string
        url: string
        status: string
        createdAt: string
      }
    }>('/deploy/cloudflare', {
      method: 'POST',
      body: JSON.stringify({ config, workerName }),
    })
    return response.deployment
  },

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return apiRequest('/health')
  },
}