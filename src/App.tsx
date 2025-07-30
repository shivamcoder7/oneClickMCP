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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Navigation */}
          <div className="flex space-x-1 mb-8">
            <button
              onClick={() => setActiveTab('templates')}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                activeTab === 'templates'
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              Template Gallery
            </button>
            <button
              onClick={() => setActiveTab('builder')}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                activeTab === 'builder'
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              Server Builder
            </button>
          </div>

          {/* Content */}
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
      </main>
    </div>
  )
}

export default App