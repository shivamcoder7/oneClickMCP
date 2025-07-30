# OneClick MCP - MCP Server Builder

A modern web platform for creating and deploying Model Context Protocol (MCP) servers with an intuitive visual interface.

## Features

- **Visual Server Builder**: Create MCP servers through an intuitive web interface
- **Template Gallery**: Start with pre-built templates for common use cases
- **Tool Designer**: Visual interface for defining MCP tools with parameters and API integrations
- **Resource Management**: Define static and dynamic resources
- **Prompt Templates**: Create reusable prompt templates with parameters
- **Real-time Preview**: See generated code as you build
- **Multiple Deployment Options**: Deploy to Cloudflare Workers, Docker, or GitHub
- **Export Functionality**: Download complete server projects as ZIP files

## Technology Stack

- **Frontend**: React 18+ with TypeScript, Tailwind CSS
- **Backend**: Node.js with Express and TypeScript
- **Build Tool**: Vite for fast development
- **Validation**: Zod for schema validation
- **Code Generation**: Handlebars templates

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Modern web browser

### Installation

1. Clone the repository:
\`\`\`bash
git clone <repository-url>
cd OneClickMCP
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Start the development server:
\`\`\`bash
npm run dev
\`\`\`

4. Open your browser to `http://localhost:3000`

## Development

### Available Scripts

- `npm run dev` - Start development servers (frontend + backend)
- `npm run dev:client` - Start only the frontend development server
- `npm run dev:server` - Start only the backend development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

### Project Structure

\`\`\`
OneClickMCP/
├── src/                    # Frontend React application
│   ├── components/         # React components
│   ├── types.ts           # TypeScript type definitions
│   ├── api.ts             # API client functions
│   └── App.tsx            # Main application component
├── server/                 # Backend Fastify server
│   ├── index.ts           # Server entry point
│   ├── types.ts           # Backend type definitions
│   └── templates.ts       # MCP server code templates
├── public/                 # Static assets
└── dist/                  # Build output
\`\`\`

## Usage

### Creating an MCP Server

1. **Choose a Template** - Start from the template gallery or create from scratch
2. **Configure Server** - Set basic information, environment variables, and dependencies
3. **Design Tools** - Add tools with parameters and API integrations
4. **Add Resources** - Define static or dynamic resources (optional)
5. **Create Prompts** - Add reusable prompt templates (optional)
6. **Preview Code** - Review the generated server code
7. **Deploy** - Choose your deployment method

### Supported Input Types

The website collects the following inputs to create MCP servers:

#### Server Configuration
- **Name**: Server identifier
- **Description**: What the server does
- **Version**: Semantic version
- **Author**: Creator information
- **Runtime**: Node.js or Cloudflare Worker
- **Environment Variables**: Configuration values
- **Dependencies**: Additional npm packages

#### Tool Definition
- **Name**: Tool identifier
- **Description**: What the tool does
- **Parameters**: Input schema with types and validation
- **Implementation**: Custom JavaScript code or API endpoint
- **API Integration**: HTTP method, endpoint, headers

#### Resources (Optional)
- **Name**: Resource identifier
- **Description**: Resource purpose
- **URI**: Resource location
- **MIME Type**: Content type

#### Prompts (Optional)
- **Name**: Prompt identifier
- **Description**: Prompt purpose
- **Template**: Prompt text with parameter substitution
- **Parameters**: Template variables

### API Endpoints

- `POST /api/generate` - Generate MCP server code
- `POST /api/download` - Download server as ZIP
- `POST /api/validate` - Validate configuration
- `GET /api/templates` - Get available templates
- `POST /api/deploy/cloudflare` - Deploy to Cloudflare Workers

## Deployment Options

### Cloudflare Workers
- Serverless deployment with global edge locations
- Automatic scaling and high availability
- Built-in domain and SSL

### Docker
- Containerized deployment for any platform
- Includes Dockerfile and docker-compose.yml
- Easy local development and production deployment

### GitHub
- Version-controlled repository
- GitHub Actions for CI/CD
- Collaborative development

## Templates

The platform includes several pre-built templates:

- **Weather API Server**: Integration with weather services
- **Database Query Server**: Safe database query execution
- **File System Server**: File operations and management
- **HTTP Client Server**: Generic HTTP API wrapper

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

- Create an issue for bug reports or feature requests
- Check the documentation for usage questions
- See the MCP specification at https://modelcontextprotocol.io/docs

## Related Projects

- [Model Context Protocol](https://modelcontextprotocol.io/)
- [MCP SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Claude Desktop](https://claude.ai/desktop)