import React, { useState, useEffect } from 'react'
import { MCPServerConfig, Template } from './types'
import { api } from './api'
import ServerBuilder from './components/ServerBuilder'
import TemplateGallery from './components/TemplateGallery'
import Header from './components/Header'
import LoadingSpinner from './components/LoadingSpinner'

const defaultConfig: MCPServerConfig = {
  name: '',
  description: '',
  version: '1.0.0',
  author: '',
  tools: [],
  resources: [],
  prompts: [],
  environment: {},
  dependencies: {},
  runtime: 'node',
}

function App() {
  const [config, setConfig] = useState<MCPServerConfig>(defaultConfig)
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'builder' | 'templates'>('templates')

  useEffect(() => {
    loadTemplates()
  }, [])

  const loadTemplates = async () => {
    try {
      const templatesData = await api.getTemplates()
      setTemplates(templatesData)
    } catch (error) {
      console.error('Failed to load templates:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTemplateSelect = (template: Template) => {
    setConfig(template.config)
    setActiveTab('builder')
  }

  const handleNewServer = () => {
    setConfig(defaultConfig)
    setActiveTab('builder')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner />
          <p className="mt-4 text-gray-600 animate-pulse">Loading templates...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Navigation */}
          <div className="flex justify-center mb-12">
            <div className="inline-flex bg-white/80 backdrop-blur-sm rounded-2xl p-1.5 shadow-lg border border-gray-200/50">
              <button
                onClick={() => setActiveTab('templates')}
                className={`px-8 py-3 rounded-xl font-semibold transition-all duration-200 ${
                  activeTab === 'templates'
                    ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-500/25'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50/50'
                }`}
              >
                <span className="flex items-center space-x-2">
                  <span>🎨</span>
                  <span>Template Gallery</span>
                </span>
              </button>
              <button
                onClick={() => setActiveTab('builder')}
                className={`px-8 py-3 rounded-xl font-semibold transition-all duration-200 ${
                  activeTab === 'builder'
                    ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-500/25'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50/50'
                }`}
              >
                <span className="flex items-center space-x-2">
                  <span>🔧</span>
                  <span>Server Builder</span>
                </span>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="animate-fade-in">
            {activeTab === 'templates' ? (
              <TemplateGallery
                templates={templates}
                onTemplateSelect={handleTemplateSelect}
                onNewServer={handleNewServer}
              />
            ) : (
              <ServerBuilder
                config={config}
                onChange={setConfig}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App