import React, { useState } from 'react'
import { MCPServerConfig } from '../types'
import ServerConfigForm from './ServerConfigForm'
import ToolsBuilder from './ToolsBuilder'
import ResourcesBuilder from './ResourcesBuilder'
import PromptsBuilder from './PromptsBuilder'
import CodePreview from './CodePreview'
import DeploymentPanel from './DeploymentPanel'

interface ServerBuilderProps {
  config: MCPServerConfig
  onChange: (config: MCPServerConfig) => void
}

type BuilderTab = 'config' | 'tools' | 'resources' | 'prompts' | 'preview' | 'deploy'

export default function ServerBuilder({ config, onChange }: ServerBuilderProps) {
  const [activeTab, setActiveTab] = useState<BuilderTab>('config')

  const tabs = [
    { id: 'config', label: 'Configuration', icon: '⚙️' },
    { id: 'tools', label: 'Tools', icon: '🔧', count: config.tools.length },
    { id: 'resources', label: 'Resources', icon: '📁', count: config.resources.length },
    { id: 'prompts', label: 'Prompts', icon: '💬', count: config.prompts.length },
    { id: 'preview', label: 'Preview', icon: '👁️' },
    { id: 'deploy', label: 'Deploy', icon: '🚀' },
  ] as const

  return (
    <div className="space-y-6">
      {/* Server Info Header */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {config.name || 'Untitled MCP Server'}
            </h2>
            <p className="text-gray-600 mt-1">
              {config.description || 'No description provided'}
            </p>
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
              <span>v{config.version}</span>
              <span className="flex items-center">
                <span className={`w-2 h-2 rounded-full mr-1 ${
                  config.runtime === 'cloudflare-worker' ? 'bg-orange-500' : 'bg-green-500'
                }`} />
                {config.runtime === 'cloudflare-worker' ? 'Cloudflare Worker' : 'Node.js'}
              </span>
              {config.author && <span>by {config.author}</span>}
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-sm text-gray-500">Total Components</div>
            <div className="text-2xl font-bold text-gray-900">
              {config.tools.length + config.resources.length + config.prompts.length}
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 bg-white rounded-lg">
        <nav className="flex space-x-8 px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as BuilderTab)}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="flex items-center space-x-2">
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {'count' in tab && tab.count > 0 && (
                  <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                    {tab.count}
                  </span>
                )}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-lg border">
        {activeTab === 'config' && (
          <ServerConfigForm config={config} onChange={onChange} />
        )}
        
        {activeTab === 'tools' && (
          <ToolsBuilder
            tools={config.tools}
            onChange={(tools) => onChange({ ...config, tools })}
          />
        )}
        
        {activeTab === 'resources' && (
          <ResourcesBuilder
            resources={config.resources}
            onChange={(resources) => onChange({ ...config, resources })}
          />
        )}
        
        {activeTab === 'prompts' && (
          <PromptsBuilder
            prompts={config.prompts}
            onChange={(prompts) => onChange({ ...config, prompts })}
          />
        )}
        
        {activeTab === 'preview' && (
          <CodePreview config={config} />
        )}
        
        {activeTab === 'deploy' && (
          <DeploymentPanel config={config} />
        )}
      </div>
    </div>
  )
}