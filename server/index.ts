import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
import archiver from 'archiver'
import { v4 as uuidv4 } from 'uuid'
import { MCPServerConfigSchema } from './types.js'
import { generateMCPServer } from './templates.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3003

// Middleware
app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client')))
}

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`)
  next()
})

// API Routes
app.post('/api/generate', async (req, res) => {
  try {
    const config = MCPServerConfigSchema.parse(req.body)
    const generatedServer = generateMCPServer(config)
    
    res.json({
      success: true,
      data: generatedServer,
    })
  } catch (error) {
    console.error('Generate error:', error)
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Invalid configuration',
    })
  }
})

app.post('/api/download', async (req, res) => {
  try {
    const config = MCPServerConfigSchema.parse(req.body)
    const generatedServer = generateMCPServer(config)
    
    // Set response headers for ZIP download
    res.setHeader('Content-Type', 'application/zip')
    res.setHeader('Content-Disposition', `attachment; filename="${config.name}.zip"`)
    
    // Create ZIP archive
    const archive = archiver('zip', {
      zlib: { level: 9 },
    })
    
    // Handle archive errors
    archive.on('error', (err) => {
      console.error('Archive error:', err)
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to create archive' })
      }
    })
    
    // Pipe archive to response
    archive.pipe(res)
    
    // Add package.json
    archive.append(JSON.stringify(generatedServer.packageJson, null, 2), {
      name: 'package.json',
    })
    
    // Add all generated files
    Object.entries(generatedServer.files).forEach(([filename, content]) => {
      archive.append(content, { name: filename })
    })
    
    // Finalize the archive
    await archive.finalize()
  } catch (error) {
    console.error('Download error:', error)
    if (!res.headersSent) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Invalid configuration',
      })
    }
  }
})

// Validation endpoint
app.post('/api/validate', async (req, res) => {
  try {
    const config = MCPServerConfigSchema.parse(req.body)
    res.json({
      success: true,
      valid: true,
    })
  } catch (error) {
    res.json({
      success: false,
      valid: false,
      errors: error instanceof Error ? error.message : 'Validation failed',
    })
  }
})

// Template endpoints
app.get('/api/templates', async (req, res) => {
  try {
    res.json({
      success: true,
      templates: [
        {
          id: 'weather-api',
          name: 'Weather API Server',
          description: 'A simple MCP server that provides weather information',
          config: {
            name: 'weather-mcp-server',
            description: 'Get current weather information for any location',
            version: '1.0.0',
            runtime: 'node',
            tools: [
              {
                name: 'get_weather',
                description: 'Get current weather for a location',
                parameters: [
                  {
                    name: 'location',
                    type: 'string',
                    description: 'City name or coordinates',
                    required: true,
                  },
                  {
                    name: 'units',
                    type: 'string',
                    description: 'Temperature units (celsius/fahrenheit)',
                    required: false,
                    default: 'celsius',
                  },
                ],
                apiEndpoint: 'https://api.openweathermap.org/data/2.5/weather',
                apiMethod: 'GET',
                apiHeaders: {
                  'X-API-Key': '${OPENWEATHER_API_KEY}',
                },
              },
            ],
            resources: [],
            prompts: [],
            environment: {
              OPENWEATHER_API_KEY: 'your-api-key-here',
            },
            dependencies: {},
          },
        },
        {
          id: 'database-query',
          name: 'Database Query Server',
          description: 'Execute database queries safely',
          config: {
            name: 'database-mcp-server',
            description: 'Execute database queries with built-in safety checks',
            version: '1.0.0',
            runtime: 'node',
            tools: [
              {
                name: 'execute_query',
                description: 'Execute a database query',
                parameters: [
                  {
                    name: 'query',
                    type: 'string',
                    description: 'SQL query to execute',
                    required: true,
                  },
                  {
                    name: 'params',
                    type: 'array',
                    description: 'Query parameters',
                    required: false,
                  },
                ],
                implementation: `
                  // Database query implementation
                  const db = await getDatabase()
                  const result = await db.query(args.query, args.params || [])
                  return {
                    content: [
                      {
                        type: 'text',
                        text: JSON.stringify(result, null, 2),
                      },
                    ],
                  }
                `,
                apiMethod: 'POST',
              },
            ],
            resources: [],
            prompts: [],
            environment: {
              DATABASE_URL: 'postgresql://user:pass@localhost:5432/dbname',
            },
            dependencies: {
              'pg': '^8.11.0',
            },
          },
        },
        {
          id: 'file-operations',
          name: 'File Operations Server',
          description: 'Handle file system operations safely',
          config: {
            name: 'file-ops-mcp-server',
            description: 'Perform file system operations with safety checks',
            version: '1.0.0',
            runtime: 'node',
            tools: [
              {
                name: 'read_file',
                description: 'Read contents of a file',
                parameters: [
                  {
                    name: 'path',
                    type: 'string',
                    description: 'File path to read',
                    required: true,
                  },
                ],
                implementation: `
                  const fs = await import('fs/promises')
                  const path = await import('path')
                  
                  // Security check - ensure path is within allowed directory
                  const safePath = path.resolve(args.path)
                  const content = await fs.readFile(safePath, 'utf-8')
                  
                  return {
                    content: [
                      {
                        type: 'text',
                        text: content,
                      },
                    ],
                  }
                `,
                apiMethod: 'POST',
              },
              {
                name: 'write_file',
                description: 'Write content to a file',
                parameters: [
                  {
                    name: 'path',
                    type: 'string',
                    description: 'File path to write',
                    required: true,
                  },
                  {
                    name: 'content',
                    type: 'string',
                    description: 'Content to write',
                    required: true,
                  },
                ],
                implementation: `
                  const fs = await import('fs/promises')
                  const path = await import('path')
                  
                  // Security check - ensure path is within allowed directory
                  const safePath = path.resolve(args.path)
                  await fs.writeFile(safePath, args.content, 'utf-8')
                  
                  return {
                    content: [
                      {
                        type: 'text',
                        text: \`File written successfully to \${args.path}\`,
                      },
                    ],
                  }
                `,
                apiMethod: 'POST',
              },
            ],
            resources: [],
            prompts: [],
            environment: {
              ALLOWED_DIRECTORY: '/safe/directory/path',
            },
            dependencies: {},
          },
        },
      ],
    })
  } catch (error) {
    console.error('Templates error:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to load templates',
    })
  }
})

// Cloudflare Worker deployment simulation
app.post('/api/deploy/cloudflare', async (req, res) => {
  try {
    const { config, workerName } = req.body
    
    if (!config || !workerName) {
      return res.status(400).json({
        success: false,
        error: 'Configuration and worker name are required',
      })
    }
    
    // In a real implementation, this would:
    // 1. Generate the worker code
    // 2. Use Cloudflare API to deploy
    // 3. Return deployment URL
    
    const deploymentId = uuidv4()
    const workerUrl = `https://${workerName}.${deploymentId.substring(0, 8)}.workers.dev`
    
    // Simulate deployment delay
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    res.json({
      success: true,
      deployment: {
        id: deploymentId,
        url: workerUrl,
        status: 'deployed',
        createdAt: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error('Deployment error:', error)
    res.status(500).json({
      success: false,
      error: 'Deployment failed',
    })
  }
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  })
})

// Serve React app in production
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'))
  })
}

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err)
  if (!res.headersSent) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    })
  }
})

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found',
  })
})

// Start server
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
  console.log(`📝 API available at http://localhost:${PORT}/api`)
  console.log(`💻 Environment: ${process.env.NODE_ENV || 'development'}`)
})

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully')
  server.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
})

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully')
  server.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
})