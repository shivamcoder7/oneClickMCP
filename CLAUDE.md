# OneClickMCP Project

## Project Overview
A web platform for creating and deploying MCP (Model Context Protocol) servers. This is a React + TypeScript frontend with an Express.js backend that helps users build, configure, and deploy MCP servers.

## Development Setup
- **Frontend**: React 18 with TypeScript and Vite
- **Backend**: Express.js with TypeScript
- **Styling**: Tailwind CSS
- **Build Tools**: Vite, TSX for server development

## Key Commands
- `npm run dev` - Start both client and server in development mode
- `npm run build` - Build both client and server for production
- `npm run lint` - Run ESLint on TypeScript files
- `npm run type-check` - Run TypeScript type checking

## Project Structure
- `/src/` - React frontend source code
- `/server/` - Express.js backend source code
- `/src/components/` - React components
- Main components: ServerBuilder, ToolsBuilder, ResourcesBuilder, PromptsBuilder, DeploymentPanel

## Development Notes
- Uses concurrent development setup (client + server running simultaneously)
- TypeScript throughout with strict type checking
- Tailwind CSS for styling
- Express server handles MCP server generation and deployment


## MCP Server Templates
- **Node.js Template**: Standard MCP server using @modelcontextprotocol/sdk
- **Cloudflare Worker Template**: Modern template using workers-mcp package with:
  - ProxyToSelf pattern for simplified server setup
  - Cloudflare AI binding support for AI-powered tools
  - Authentication support (Google/GitHub OAuth)
  - Compatible with Cloudflare Workers AI models

## Template Features
- Support for tools, resources, and prompts
- API endpoint integration
- Custom implementation support
- Environment variable configuration
- TypeScript types and error handling