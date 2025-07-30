import React, { useState } from 'react'
import { MCPResource } from '../types'

interface ResourcesBuilderProps {
  resources: MCPResource[]
  onChange: (resources: MCPResource[]) => void
}

const defaultResource: MCPResource = {
  name: '',
  description: '',
  uri: '',
  mimeType: '',
}

export default function ResourcesBuilder({ resources, onChange }: ResourcesBuilderProps) {
  const [selectedResource, setSelectedResource] = useState<number | null>(null)

  const addResource = () => {
    const newResource = { ...defaultResource }
    onChange([...resources, newResource])
    setSelectedResource(resources.length)
  }

  const updateResource = (index: number, updates: Partial<MCPResource>) => {
    const newResources = [...resources]
    newResources[index] = { ...newResources[index], ...updates }
    onChange(newResources)
  }

  const deleteResource = (index: number) => {
    const newResources = resources.filter((_, i) => i !== index)
    onChange(newResources)
    setSelectedResource(null)
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Resources</h3>
          <p className="text-sm text-gray-600">Define static or dynamic content that can be accessed by clients</p>
        </div>
        <button onClick={addResource} className="btn btn-primary">
          Add Resource
        </button>
      </div>

      {resources.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">No resources defined</h4>
          <p className="text-gray-600 mb-4">Resources provide access to files, data, or other content.</p>
          <button onClick={addResource} className="btn btn-primary">
            Add Your First Resource
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Resources List */}
          <div className="space-y-2">
            {resources.map((resource, index) => (
              <div
                key={index}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedResource === index
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedResource(index)}
              >
                <h4 className="font-medium text-gray-900 truncate">
                  {resource.name || 'Untitled Resource'}
                </h4>
                <p className="text-sm text-gray-600 truncate">
                  {resource.description || 'No description'}
                </p>
                <p className="text-xs text-gray-500 mt-1 truncate">
                  {resource.uri || 'No URI set'}
                </p>
              </div>
            ))}
          </div>

          {/* Resource Editor */}
          {selectedResource !== null && resources[selectedResource] && (
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h4 className="text-lg font-medium text-gray-900">Edit Resource</h4>
                <button
                  onClick={() => deleteResource(selectedResource)}
                  className="text-red-600 hover:text-red-700 text-sm"
                >
                  Delete Resource
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Resource Name *
                  </label>
                  <input
                    type="text"
                    className="input"
                    value={resources[selectedResource].name}
                    onChange={(e) => updateResource(selectedResource, { name: e.target.value })}
                    placeholder="e.g., api-docs"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    className="textarea"
                    rows={2}
                    value={resources[selectedResource].description}
                    onChange={(e) => updateResource(selectedResource, { description: e.target.value })}
                    placeholder="Describe what this resource provides..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URI *
                  </label>
                  <input
                    type="text"
                    className="input"
                    value={resources[selectedResource].uri}
                    onChange={(e) => updateResource(selectedResource, { uri: e.target.value })}
                    placeholder="e.g., file://docs/api.md or https://example.com/data.json"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    URI identifier for this resource
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    MIME Type
                  </label>
                  <select
                    className="input"
                    value={resources[selectedResource].mimeType || ''}
                    onChange={(e) => updateResource(selectedResource, { mimeType: e.target.value })}
                  >
                    <option value="">Auto-detect</option>
                    <option value="text/plain">Text</option>
                    <option value="text/markdown">Markdown</option>
                    <option value="application/json">JSON</option>
                    <option value="text/html">HTML</option>
                    <option value="text/csv">CSV</option>
                    <option value="application/xml">XML</option>
                    <option value="application/pdf">PDF</option>
                    <option value="image/png">PNG Image</option>
                    <option value="image/jpeg">JPEG Image</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}