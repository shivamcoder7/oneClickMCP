import React from 'react'
import { Template } from '../types'

interface TemplateGalleryProps {
  templates: Template[]
  onTemplateSelect: (template: Template) => void
  onNewServer: () => void
}

export default function TemplateGallery({ templates, onTemplateSelect, onNewServer }: TemplateGalleryProps) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Choose a Template
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Start with a pre-built template or create your own MCP server from scratch.
          Templates include common patterns and best practices.
        </p>
      </div>

      {/* Quick Start */}
      <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl p-8 border border-primary-100">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Create from Scratch
            </h3>
            <p className="text-gray-600">
              Build a custom MCP server with your own tools and configuration
            </p>
          </div>
          <button
            onClick={onNewServer}
            className="btn btn-primary px-6 py-3"
          >
            Start Building
          </button>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <div
            key={template.id}
            className="card hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => onTemplateSelect(template)}
          >
            <div className="card-header">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="card-title text-lg">{template.name}</h3>
                  <p className="text-gray-600 mt-2">{template.description}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    template.config.runtime === 'cloudflare-worker' 
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {template.config.runtime === 'cloudflare-worker' ? 'Worker' : 'Node.js'}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="card-content">
              <div className="space-y-4">
                {/* Tools preview */}
                {template.config.tools.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Tools ({template.config.tools.length})</h4>
                    <div className="space-y-1">
                      {template.config.tools.slice(0, 3).map((tool, idx) => (
                        <div key={idx} className="text-sm text-gray-600 flex items-center">
                          <span className="w-2 h-2 bg-primary-400 rounded-full mr-2" />
                          {tool.name}
                        </div>
                      ))}
                      {template.config.tools.length > 3 && (
                        <div className="text-sm text-gray-500">
                          +{template.config.tools.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Resources preview */}
                {template.config.resources?.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Resources ({template.config.resources.length})</h4>
                    <div className="text-sm text-gray-600">
                      {template.config.resources.slice(0, 2).map(r => r.name).join(', ')}
                      {template.config.resources.length > 2 && ` +${template.config.resources.length - 2} more`}
                    </div>
                  </div>
                )}

                {/* Environment variables */}
                {Object.keys(template.config.environment).length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Environment</h4>
                    <div className="text-sm text-gray-600">
                      {Object.keys(template.config.environment).slice(0, 2).join(', ')}
                      {Object.keys(template.config.environment).length > 2 && 
                        ` +${Object.keys(template.config.environment).length - 2} more`}
                    </div>
                  </div>
                )}

                <button className="w-full btn btn-primary mt-4">
                  Use Template
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {templates.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No templates available</h3>
          <p className="text-gray-600 mb-4">Start by creating a new MCP server from scratch.</p>
          <button onClick={onNewServer} className="btn btn-primary">
            Create New Server
          </button>
        </div>
      )}
    </div>
  )
}