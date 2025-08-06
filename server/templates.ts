import Handlebars from 'handlebars'
import { MCPServerConfig } from './types.js'

// Node.js MCP Server Template
export const nodeServerTemplate = `#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js'

{{#if resources.length}}
import {
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'
{{/if}}

{{#if prompts.length}}
import {
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'
{{/if}}

const server = new Server(
  {
    name: '{{name}}',
    version: '{{version}}',
  },
  {
    capabilities: {
      tools: {},
      {{#if resources.length}}
      resources: {},
      {{/if}}
      {{#if prompts.length}}
      prompts: {},
      {{/if}}
    },
  }
)

// Tool handlers
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {{#each tools}}
      {
        name: '{{name}}',
        description: '{{description}}',
        inputSchema: {
          type: 'object',
          properties: {
            {{#each parameters}}
            {{name}}: {
              type: '{{type}}',
              description: '{{description}}',
              {{#if default}}default: {{json default}},{{/if}}
            },
            {{/each}}
          },
          required: [{{#each parameters}}{{#if required}}'{{name}}'{{#unless @last}},{{/unless}}{{/if}}{{/each}}],
        },
      },
      {{/each}}
    ],
  }
})

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params

  switch (name) {
    {{#each tools}}
    case '{{name}}':
      try {
        {{#if apiEndpoint}}
        // API-based tool implementation
        const response = await fetch('{{apiEndpoint}}', {
          method: '{{apiMethod}}',
          headers: {
            'Content-Type': 'application/json',
            {{#each apiHeaders}}
            '{{@key}}': '{{this}}',
            {{/each}}
          },
          body: JSON.stringify(args),
        })
        
        if (!response.ok) {
          throw new Error(\`API request failed: \${response.statusText}\`)
        }
        
        const result = await response.json()
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        }
        {{else}}
        // Custom implementation
        {{{implementation}}}
        {{/if}}
      } catch (error) {
        throw new McpError(
          ErrorCode.InternalError,
          \`Error executing {{name}}: \${error instanceof Error ? error.message : String(error)}\`
        )
      }
    {{/each}}
    
    default:
      throw new McpError(
        ErrorCode.MethodNotFound,
        \`Unknown tool: \${name}\`
      )
  }
})

{{#if resources.length}}
// Resource handlers
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {{#each resources}}
      {
        name: '{{name}}',
        description: '{{description}}',
        uri: '{{uri}}',
        {{#if mimeType}}mimeType: '{{mimeType}}',{{/if}}
      },
      {{/each}}
    ],
  }
})

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params
  
  switch (uri) {
    {{#each resources}}
    case '{{uri}}':
      return {
        contents: [
          {
            {{#if mimeType}}
            mimeType: '{{mimeType}}',
            {{/if}}
            text: 'Resource content for {{name}}',
          },
        ],
      }
    {{/each}}
    
    default:
      throw new McpError(
        ErrorCode.InvalidRequest,
        \`Unknown resource: \${uri}\`
      )
  }
})
{{/if}}

{{#if prompts.length}}
// Prompt handlers
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {{#each prompts}}
      {
        name: '{{name}}',
        description: '{{description}}',
        arguments: [
          {{#each parameters}}
          {
            name: '{{name}}',
            description: '{{description}}',
            required: {{required}},
          },
          {{/each}}
        ],
      },
      {{/each}}
    ],
  }
})

server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params
  
  switch (name) {
    {{#each prompts}}
    case '{{name}}':
      return {
        description: '{{description}}',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: \`{{{template}}}\`,
            },
          },
        ],
      }
    {{/each}}
    
    default:
      throw new McpError(
        ErrorCode.InvalidRequest,
        \`Unknown prompt: \${name}\`
      )
  }
})
{{/if}}

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
  console.error('{{name}} MCP server running on stdio')
}

main().catch((error) => {
  console.error('Server error:', error)
  process.exit(1)
})
`

// Cloudflare Worker Template using workers-mcp
export const cloudflareWorkerTemplate = `import { ProxyToSelf, Tool } from 'workers-mcp'

interface Env {
  {{#if hasAI}}
  AI: Ai
  {{/if}}
  {{#each environment}}
  {{@key}}: string
  {{/each}}
}

{{#each tools}}
const {{camelCase name}}: Tool = {
  name: '{{name}}',
  description: '{{description}}',
  inputSchema: {
    type: 'object',
    properties: {
      {{#each parameters}}
      {{name}}: {
        type: '{{type}}',
        description: '{{description}}',
        {{#if default}}default: {{json default}},{{/if}}
      },
      {{/each}}
    },
    required: [{{#each parameters}}{{#if required}}'{{name}}'{{#unless @last}},{{/unless}}{{/if}}{{/each}}],
  },
  handler: async (args: any, env: Env) => {
    try {
      {{#if apiEndpoint}}
      // API-based tool implementation
      const response = await fetch('{{apiEndpoint}}', {
        method: '{{apiMethod}}',
        headers: {
          'Content-Type': 'application/json',
          {{#each apiHeaders}}
          '{{@key}}': '{{this}}',
          {{/each}}
        },
        body: JSON.stringify(args),
      })
      
      if (!response.ok) {
        throw new Error(\`API request failed: \${response.statusText}\`)
      }
      
      const result = await response.json()
      return [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2),
        },
      ]
      {{else if hasAI}}
      // AI-powered tool implementation
      const prompt = \`Execute {{name}} with parameters: \${JSON.stringify(args)}\`
      
      const response = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
        messages: [
          { role: 'user', content: prompt }
        ]
      })
      
      return [
        {
          type: 'text',
          text: response.response || 'AI processing completed',
        },
      ]
      {{else}}
      // Custom implementation
      {{{implementation}}}
      {{/if}}
    } catch (error) {
      throw new Error(\`Error executing {{name}}: \${error instanceof Error ? error.message : String(error)}\`)
    }
  },
}

{{/each}}

const tools = [
  {{#each tools}}
  {{camelCase name}},
  {{/each}}
]

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const proxy = new ProxyToSelf({
      name: '{{name}}',
      version: '{{version}}',
      tools,
    })

    return proxy.fetch(request, env)
  },
}
`

// Package.json template for Node.js
export const nodePackageTemplate = {
  "name": "{{name}}",
  "version": "{{version}}",
  "description": "{{description}}",
  "type": "module",
  "bin": {
    "{{name}}": "dist/index.js"
  },
  "scripts": {
    "build": "tsc",
    "dev": "tsx src/index.ts",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^0.5.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.0.0"
  }
}

// Wrangler config for Cloudflare Workers
export const wranglerConfigTemplate = `name = "{{name}}"
main = "src/index.ts"
compatibility_date = "2024-12-18"
node_compat = true

{{#if hasAI}}
[[ai]]
binding = "AI"
{{/if}}

[vars]
{{#each environment}}
{{@key}} = "{{this}}"
{{/each}}
`

// Cloudflare Worker Template with Authentication
export const cloudflareWorkerAuthTemplate = `import { ProxyToSelf, Tool } from 'workers-mcp'
import { GoogleHandler } from './auth/google-handler'
import { GitHubHandler } from './auth/github-handler'

interface Env {
  {{#if hasAI}}
  AI: Ai
  {{/if}}
  GOOGLE_CLIENT_ID: string
  GOOGLE_CLIENT_SECRET: string
  GITHUB_CLIENT_ID: string
  GITHUB_CLIENT_SECRET: string
  {{#each environment}}
  {{@key}}: string
  {{/each}}
}

{{#each tools}}
const {{camelCase name}}: Tool = {
  name: '{{name}}',
  description: '{{description}}',
  requiresAuth: {{requiresAuth}},
  inputSchema: {
    type: 'object',
    properties: {
      {{#each parameters}}
      {{name}}: {
        type: '{{type}}',
        description: '{{description}}',
        {{#if default}}default: {{json default}},{{/if}}
      },
      {{/each}}
    },
    required: [{{#each parameters}}{{#if required}}'{{name}}'{{#unless @last}},{{/unless}}{{/if}}{{/each}}],
  },
  handler: async (args: any, env: Env, user?: any) => {
    {{#if requiresAuth}}
    if (!user) {
      throw new Error('Authentication required for this tool')
    }
    {{/if}}
    
    try {
      {{#if apiEndpoint}}
      // API-based tool implementation
      const response = await fetch('{{apiEndpoint}}', {
        method: '{{apiMethod}}',
        headers: {
          'Content-Type': 'application/json',
          {{#if requiresAuth}}
          'Authorization': \`Bearer \${user.accessToken}\`,
          {{/if}}
          {{#each apiHeaders}}
          '{{@key}}': '{{this}}',
          {{/each}}
        },
        body: JSON.stringify(args),
      })
      
      if (!response.ok) {
        throw new Error(\`API request failed: \${response.statusText}\`)
      }
      
      const result = await response.json()
      return [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2),
        },
      ]
      {{else if hasAI}}
      // AI-powered tool implementation
      const prompt = \`Execute {{name}} with parameters: \${JSON.stringify(args)}\`
      
      const response = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
        messages: [
          { role: 'user', content: prompt }
        ]
      })
      
      return [
        {
          type: 'text',
          text: response.response || 'AI processing completed',
        },
      ]
      {{else}}
      // Custom implementation
      {{{implementation}}}
      {{/if}}
    } catch (error) {
      throw new Error(\`Error executing {{name}}: \${error instanceof Error ? error.message : String(error)}\`)
    }
  },
}

{{/each}}

const tools = [
  {{#each tools}}
  {{camelCase name}},
  {{/each}}
]

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    
    // Handle OAuth callbacks
    if (url.pathname === '/auth/google/callback') {
      const handler = new GoogleHandler(env)
      return handler.handleCallback(request)
    }
    
    if (url.pathname === '/auth/github/callback') {
      const handler = new GitHubHandler(env)
      return handler.handleCallback(request)
    }
    
    const proxy = new ProxyToSelf({
      name: '{{name}}',
      version: '{{version}}',
      tools,
      authProviders: {
        google: {
          clientId: env.GOOGLE_CLIENT_ID,
          clientSecret: env.GOOGLE_CLIENT_SECRET,
          redirectUri: \`\${url.origin}/auth/google/callback\`,
        },
        github: {
          clientId: env.GITHUB_CLIENT_ID,
          clientSecret: env.GITHUB_CLIENT_SECRET,
          redirectUri: \`\${url.origin}/auth/github/callback\`,
        },
      },
    })

    return proxy.fetch(request, env)
  },
}`

export function generateMCPServer(config: MCPServerConfig) {
  // Register Handlebars helpers
  Handlebars.registerHelper('json', function(context) {
    return JSON.stringify(context)
  })
  
  Handlebars.registerHelper('camelCase', function(str: string) {
    return str.replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase())
  })

  const template = config.runtime === 'cloudflare-worker' 
    ? cloudflareWorkerTemplate 
    : nodeServerTemplate

  const compiledTemplate = Handlebars.compile(template)
  const serverCode = compiledTemplate(config)

  const files: { [key: string]: string } = {
    'src/index.ts': serverCode,
  }

  let packageJson: any
  
  if (config.runtime === 'cloudflare-worker') {
    packageJson = {
      name: config.name,
      version: config.version,
      description: config.description,
      main: 'src/index.ts',
      scripts: {
        dev: 'wrangler dev',
        deploy: 'workers-mcp docgen src/index.ts && wrangler deploy',
        start: 'wrangler dev',
      },
      dependencies: {
        'workers-mcp': '^0.0.10',
        ...config.dependencies,
      },
      devDependencies: {
        '@cloudflare/workers-types': '^4.0.0',
        wrangler: '^3.60.3',
        typescript: '^5.5.2',
      },
    }

    const wranglerTemplate = Handlebars.compile(wranglerConfigTemplate)
    files['wrangler.toml'] = wranglerTemplate(config)
  } else {
    const packageTemplate = Handlebars.compile(JSON.stringify(nodePackageTemplate, null, 2))
    packageJson = JSON.parse(packageTemplate(config))
    
    // Add custom dependencies
    packageJson.dependencies = {
      ...packageJson.dependencies,
      ...config.dependencies,
    }
  }

  // Add TypeScript config
  files['tsconfig.json'] = JSON.stringify({
    compilerOptions: {
      target: 'ES2022',
      module: 'ESNext',
      moduleResolution: 'bundler',
      allowSyntheticDefaultImports: true,
      esModuleInterop: true,
      allowImportingTsExtensions: true,
      resolveJsonModule: true,
      isolatedModules: true,
      declaration: true,
      outDir: 'dist',
      rootDir: 'src',
      strict: true,
      skipLibCheck: true,
    },
    include: ['src'],
    exclude: ['node_modules', 'dist'],
  }, null, 2)

  // Add README
  files['README.md'] = `# ${config.name}

${config.description}

## Installation

\`\`\`bash
npm install
\`\`\`

## Development

\`\`\`bash
npm run dev
\`\`\`

## Build

\`\`\`bash
npm run build
\`\`\`

${config.runtime === 'cloudflare-worker' ? `
## Deploy to Cloudflare Workers

\`\`\`bash
npm run deploy
\`\`\`
` : `
## Usage

\`\`\`bash
npm start
\`\`\`
`}

## Tools

${config.tools.map(tool => `- **${tool.name}**: ${tool.description}`).join('\n')}
`

  return {
    config,
    files,
    packageJson,
  }
}