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
    <div className="space-y-8">
      {/* Server Info Header */}
      <div className="card-elevated p-8 animated-border">
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row items-start justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-accent-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-2xl">
                    {config.name ? config.name.charAt(0).toUpperCase() : '?'}
                  </span>
                </div>
                <div>
                  <h2 className="text-3xl font-bold gradient-text">
                    {config.name || 'Untitled MCP Server'}
                  </h2>
                  <p className="text-gray-600 text-lg mt-1">
                    {config.description || 'No description provided yet'}
                  </p>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-4 mt-4">
                <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 text-sm font-semibold">
                  <span className="mr-1">📦</span>
                  v{config.version}
                </span>
                <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-semibold ${
                  config.runtime === 'cloudflare-worker' 
                    ? 'bg-gradient-to-r from-orange-100 to-orange-200 text-orange-800'
                    : 'bg-gradient-to-r from-success-100 to-success-200 text-success-800'
                }`}>
                  <span className={`w-2 h-2 rounded-full mr-2 ${
                    config.runtime === 'cloudflare-worker' ? 'bg-orange-500' : 'bg-success-500'
                  }`} />
                  {config.runtime === 'cloudflare-worker' ? 'Cloudflare Worker' : 'Node.js'}
                </span>
                {config.author && (
                  <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 text-sm font-semibold">
                    <span className="mr-1">👤</span>
                    {config.author}
                  </span>
                )}
              </div>
            </div>
            
            <div className="text-center lg:text-right">
              <div className="bg-gradient-to-br from-primary-50 to-accent-50 rounded-2xl p-6 min-w-[150px]">
                <div className="text-sm text-gray-600 font-medium mb-2">Total Components</div>
                <div className="text-4xl font-bold gradient-text mb-2">
                  {config.tools.length + config.resources.length + config.prompts.length}
                </div>
                <div className="flex justify-center space-x-2 text-xs text-gray-500">
                  <span>🔧 {config.tools.length}</span>
                  <span>📁 {config.resources.length}</span>
                  <span>💬 {config.prompts.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 shadow-lg overflow-hidden">
        <nav className="flex overflow-x-auto scrollbar-hide">
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as BuilderTab)}
              className={`flex-1 min-w-0 px-6 py-4 relative transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50/80'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <span className="text-lg">{tab.icon}</span>
                <span className="font-semibold text-sm">{tab.label}</span>
                {'count' in tab && tab.count > 0 && (
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    activeTab === tab.id 
                      ? 'bg-white/20 text-white' 
                      : 'bg-primary-100 text-primary-700'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </div>
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-accent-400 to-accent-500"></div>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="card-elevated animate-fade-in">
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