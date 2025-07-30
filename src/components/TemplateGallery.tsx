import React from 'react'
import { Template } from '../types'

interface TemplateGalleryProps {
  templates: Template[]
  onTemplateSelect: (template: Template) => void
  onNewServer: () => void
}

export default function TemplateGallery({ templates, onTemplateSelect, onNewServer }: TemplateGalleryProps) {
  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="section-header">
        <h2 className="section-title">
          Choose Your Starting Point
        </h2>
        <p className="section-subtitle">
          Jump-start your MCP server development with our carefully crafted templates, 
          or build something completely unique from the ground up. Each template includes 
          best practices and proven patterns. 🚀
        </p>
      </div>

      {/* Quick Start */}
      <div className="relative overflow-hidden">
        <div className="card-elevated p-8 animated-border">
          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-accent-500 to-accent-600 rounded-2xl flex items-center justify-center">
                    <span className="text-2xl">⚡</span>
                  </div>
                  <h3 className="text-2xl font-bold gradient-text">
                    Create from Scratch
                  </h3>
                </div>
                <p className="text-gray-600 text-lg leading-relaxed max-w-lg">
                  Unleash your creativity! Build a completely custom MCP server 
                  with your own tools, resources, and configuration.
                </p>
              </div>
              <button
                onClick={onNewServer}
                className="btn btn-accent px-8 py-4 text-lg font-bold"
              >
                <span className="flex items-center space-x-2">
                  <span>🎯</span>
                  <span>Start Building</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {templates.map((template, index) => (
          <div
            key={template.id}
            className="group card-elevated hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2 animate-slide-up"
            style={{ animationDelay: `${index * 100}ms` }}
            onClick={() => onTemplateSelect(template)}
          >
            <div className="card-header relative">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-primary-500/10 to-accent-500/10 rounded-bl-3xl"></div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="card-title text-xl mb-3 group-hover:gradient-text transition-all duration-300">
                      {template.name}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">{template.description}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-semibold ${
                    template.config.runtime === 'cloudflare-worker' 
                      ? 'bg-gradient-to-r from-orange-100 to-orange-200 text-orange-800'
                      : 'bg-gradient-to-r from-success-100 to-success-200 text-success-800'
                  }`}>
                    <span className="mr-1">
                      {template.config.runtime === 'cloudflare-worker' ? '☁️' : '🟢'}
                    </span>
                    {template.config.runtime === 'cloudflare-worker' ? 'Worker' : 'Node.js'}
                  </span>
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    <span>⚡</span>
                    <span>{template.config.tools.length + template.config.resources.length}</span>
                  </div>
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