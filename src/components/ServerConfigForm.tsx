import React from 'react'
import { MCPServerConfig } from '../types'

interface ServerConfigFormProps {
  config: MCPServerConfig
  onChange: (config: MCPServerConfig) => void
}

export default function ServerConfigForm({ config, onChange }: ServerConfigFormProps) {
  const updateConfig = (field: keyof MCPServerConfig, value: any) => {
    onChange({ ...config, [field]: value })
  }

  const updateEnvironment = (key: string, value: string) => {
    const newEnv = { ...config.environment }
    if (value) {
      newEnv[key] = value
    } else {
      delete newEnv[key]
    }
    onChange({ ...config, environment: newEnv })
  }

  const addEnvironmentVariable = () => {
    const key = prompt('Enter environment variable name:')
    if (key && !config.environment[key]) {
      updateEnvironment(key, '')
    }
  }

  const updateDependency = (name: string, version: string) => {
    const newDeps = { ...config.dependencies }
    if (version) {
      newDeps[name] = version
    } else {
      delete newDeps[name]
    }
    onChange({ ...config, dependencies: newDeps })
  }

  const addDependency = () => {
    const name = prompt('Enter package name:')
    if (name && !config.dependencies[name]) {
      updateDependency(name, '^1.0.0')
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Server Name *
            </label>
            <input
              type="text"
              className="input"
              value={config.name}
              onChange={(e) => updateConfig('name', e.target.value)}
              placeholder="my-mcp-server"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Version
            </label>
            <input
              type="text"
              className="input"
              value={config.version}
              onChange={(e) => updateConfig('version', e.target.value)}
              placeholder="1.0.0"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            className="textarea"
            rows={3}
            value={config.description}
            onChange={(e) => updateConfig('description', e.target.value)}
            placeholder="Describe what your MCP server does..."
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Author
            </label>
            <input
              type="text"
              className="input"
              value={config.author || ''}
              onChange={(e) => updateConfig('author', e.target.value)}
              placeholder="Your name"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Runtime
            </label>
            <select
              className="input"
              value={config.runtime}
              onChange={(e) => updateConfig('runtime', e.target.value)}
            >
              <option value="node">Node.js</option>
              <option value="cloudflare-worker">Cloudflare Worker</option>
            </select>
          </div>
        </div>
      </div>

      {/* Environment Variables */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Environment Variables</h3>
          <button
            onClick={addEnvironmentVariable}
            className="btn btn-secondary text-sm"
          >
            Add Variable
          </button>
        </div>
        
        {Object.keys(config.environment).length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <div className="text-gray-500 mb-2">No environment variables configured</div>
            <button onClick={addEnvironmentVariable} className="text-primary-600 hover:text-primary-700">
              Add your first environment variable
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(config.environment).map(([key, value]) => (
              <div key={key} className="flex items-center space-x-3">
                <div className="flex-1">
                  <input
                    type="text"
                    className="input"
                    value={key}
                    disabled
                    placeholder="Variable name"
                  />
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    className="input"
                    value={value}
                    onChange={(e) => updateEnvironment(key, e.target.value)}
                    placeholder="Variable value"
                  />
                </div>
                <button
                  onClick={() => updateEnvironment(key, '')}
                  className="text-red-600 hover:text-red-700 p-2"
                  title="Remove variable"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dependencies */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Dependencies</h3>
          <button
            onClick={addDependency}
            className="btn btn-secondary text-sm"
          >
            Add Dependency
          </button>
        </div>
        
        {Object.keys(config.dependencies).length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <div className="text-gray-500 mb-2">No additional dependencies</div>
            <button onClick={addDependency} className="text-primary-600 hover:text-primary-700">
              Add a dependency
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(config.dependencies).map(([name, version]) => (
              <div key={name} className="flex items-center space-x-3">
                <div className="flex-1">
                  <input
                    type="text"
                    className="input"
                    value={name}
                    disabled
                    placeholder="Package name"
                  />
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    className="input"
                    value={version}
                    onChange={(e) => updateDependency(name, e.target.value)}
                    placeholder="Version"
                  />
                </div>
                <button
                  onClick={() => updateDependency(name, '')}
                  className="text-red-600 hover:text-red-700 p-2"
                  title="Remove dependency"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Validation Status */}
      {(config.name && config.description) ? (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="text-green-800 font-medium">Configuration is valid</span>
          </div>
        </div>
      ) : (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-yellow-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <span className="text-yellow-800 font-medium">Please fill in required fields</span>
          </div>
        </div>
      )}
    </div>
  )
}