import React, { useState } from 'react'
import { MCPServerConfig } from '../types'
import { api } from '../api'
import LoadingSpinner from './LoadingSpinner'

interface DeploymentPanelProps {
  config: MCPServerConfig
}

export default function DeploymentPanel({ config }: DeploymentPanelProps) {
  const [deploymentMethod, setDeploymentMethod] = useState<'cloudflare' | 'docker' | 'github'>('cloudflare')
  const [workerName, setWorkerName] = useState('')
  const [deploying, setDeploying] = useState(false)
  const [deploymentResult, setDeploymentResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const deployToCloudflare = async () => {
    if (!workerName.trim()) {
      setError('Worker name is required')
      return
    }

    setDeploying(true)
    setError(null)

    try {
      const result = await api.deployToCloudflare(config, workerName)
      setDeploymentResult(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Deployment failed')
    } finally {
      setDeploying(false)
    }
  }

  const downloadServer = async () => {
    try {
      const blob = await api.downloadServer(config)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${config.name}.zip`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed')
    }
  }

  const isConfigValid = config.name && config.description && config.tools.length > 0

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Deploy Your MCP Server</h3>
        <p className="text-gray-600">
          Choose how you want to deploy your MCP server. Make sure to complete your configuration first.
        </p>
      </div>

      {/* Configuration Validation */}
      {!isConfigValid && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-yellow-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <div>
              <span className="text-yellow-800 font-medium">Configuration incomplete</span>
              <p className="text-yellow-700 text-sm mt-1">
                Please complete your server configuration and add at least one tool before deploying.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Deployment Methods */}
      <div className="space-y-6">
        {/* Method Selection */}
        <div>
          <h4 className="font-medium text-gray-900 mb-4">Deployment Method</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => setDeploymentMethod('cloudflare')}
              className={`p-4 border rounded-lg text-left transition-colors ${
                deploymentMethod === 'cloudflare'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center mb-2">
                <span className="text-2xl mr-2">☁️</span>
                <span className="font-medium">Cloudflare Workers</span>
              </div>
              <p className="text-sm text-gray-600">
                Deploy as a serverless function with global edge locations
              </p>
            </button>

            <button
              onClick={() => setDeploymentMethod('docker')}
              className={`p-4 border rounded-lg text-left transition-colors ${
                deploymentMethod === 'docker'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center mb-2">
                <span className="text-2xl mr-2">🐳</span>
                <span className="font-medium">Docker</span>
              </div>
              <p className="text-sm text-gray-600">
                Containerized deployment for any platform
              </p>
            </button>

            <button
              onClick={() => setDeploymentMethod('github')}
              className={`p-4 border rounded-lg text-left transition-colors ${
                deploymentMethod === 'github'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center mb-2">
                <span className="text-2xl mr-2">🐙</span>
                <span className="font-medium">GitHub</span>
              </div>
              <p className="text-sm text-gray-600">
                Create a GitHub repository with your server code
              </p>
            </button>
          </div>
        </div>

        {/* Deployment Options */}
        {deploymentMethod === 'cloudflare' && (
          <div className="border rounded-lg p-6 bg-white">
            <h4 className="font-medium text-gray-900 mb-4">Cloudflare Workers Configuration</h4>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Worker Name *
                </label>
                <input
                  type="text"
                  className="input"
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value)}
                  placeholder="my-mcp-server"
                  pattern="[a-z0-9-]+"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Lowercase letters, numbers, and hyphens only
                </p>
              </div>

              {config.runtime !== 'cloudflare-worker' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <svg className="w-5 h-5 text-blue-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <span className="text-blue-800 font-medium">Runtime will be converted</span>
                      <p className="text-blue-700 text-sm mt-1">
                        Your server will be automatically converted to work with Cloudflare Workers.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={deployToCloudflare}
                  disabled={!isConfigValid || !workerName.trim() || deploying}
                  className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {deploying ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Deploying...
                    </>
                  ) : (
                    'Deploy to Cloudflare'
                  )}
                </button>
                
                <button
                  onClick={downloadServer}
                  disabled={!isConfigValid}
                  className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Download Code
                </button>
              </div>
            </div>
          </div>
        )}

        {deploymentMethod === 'docker' && (
          <div className="border rounded-lg p-6 bg-white">
            <h4 className="font-medium text-gray-900 mb-4">Docker Deployment</h4>
            
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h5 className="font-medium text-gray-900 mb-2">Instructions</h5>
                <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                  <li>Download your server code</li>
                  <li>Extract the ZIP file</li>
                  <li>Run <code className="bg-gray-200 px-1 rounded">docker build -t {config.name} .</code></li>
                  <li>Run <code className="bg-gray-200 px-1 rounded">docker run -p 3001:3001 {config.name}</code></li>
                </ol>
              </div>

              <button
                onClick={downloadServer}
                disabled={!isConfigValid}
                className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Download with Dockerfile
              </button>
            </div>
          </div>
        )}

        {deploymentMethod === 'github' && (
          <div className="border rounded-lg p-6 bg-white">
            <h4 className="font-medium text-gray-900 mb-4">GitHub Repository</h4>
            
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h5 className="font-medium text-gray-900 mb-2">Instructions</h5>
                <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                  <li>Download your server code</li>
                  <li>Create a new GitHub repository</li>
                  <li>Upload the extracted files to your repository</li>
                  <li>Configure GitHub Actions for automated deployment</li>
                </ol>
              </div>

              <button
                onClick={downloadServer}
                disabled={!isConfigValid}
                className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Download with GitHub Actions
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-red-800 font-medium">Deployment Error</span>
          </div>
          <p className="text-red-700 mt-1">{error}</p>
        </div>
      )}

      {/* Success Display */}
      {deploymentResult && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center mb-3">
            <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="text-green-800 font-medium">Deployment Successful!</span>
          </div>
          
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-green-700 font-medium">Worker URL: </span>
              <a
                href={deploymentResult.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-600 hover:text-green-800 underline"
              >
                {deploymentResult.url}
              </a>
            </div>
            <div>
              <span className="text-green-700 font-medium">Deployment ID: </span>
              <span className="text-green-700">{deploymentResult.id}</span>
            </div>
            <div>
              <span className="text-green-700 font-medium">Status: </span>
              <span className="text-green-700 capitalize">{deploymentResult.status}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}