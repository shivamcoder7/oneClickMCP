import React, { useState } from 'react'
import { MCPTool, ToolParameter } from '../types'

interface ToolsBuilderProps {
  tools: MCPTool[]
  onChange: (tools: MCPTool[]) => void
}

const defaultTool: MCPTool = {
  name: '',
  description: '',
  parameters: [],
  implementation: '',
  apiMethod: 'POST',
}

const defaultParameter: ToolParameter = {
  name: '',
  type: 'string',
  description: '',
  required: false,
}

export default function ToolsBuilder({ tools, onChange }: ToolsBuilderProps) {
  const [selectedTool, setSelectedTool] = useState<number | null>(null)
  const [showAddTool, setShowAddTool] = useState(false)

  const addTool = () => {
    const newTool = { ...defaultTool }
    onChange([...tools, newTool])
    setSelectedTool(tools.length)
    setShowAddTool(false)
  }

  const updateTool = (index: number, updates: Partial<MCPTool>) => {
    const newTools = [...tools]
    newTools[index] = { ...newTools[index], ...updates }
    onChange(newTools)
  }

  const deleteTool = (index: number) => {
    const newTools = tools.filter((_, i) => i !== index)
    onChange(newTools)
    setSelectedTool(null)
  }

  const addParameter = (toolIndex: number) => {
    const newParam = { ...defaultParameter }
    const newTools = [...tools]
    newTools[toolIndex].parameters = [...newTools[toolIndex].parameters, newParam]
    onChange(newTools)
  }

  const updateParameter = (toolIndex: number, paramIndex: number, updates: Partial<ToolParameter>) => {
    const newTools = [...tools]
    newTools[toolIndex].parameters[paramIndex] = { ...newTools[toolIndex].parameters[paramIndex], ...updates }
    onChange(newTools)
  }

  const deleteParameter = (toolIndex: number, paramIndex: number) => {
    const newTools = [...tools]
    newTools[toolIndex].parameters = newTools[toolIndex].parameters.filter((_, i) => i !== paramIndex)
    onChange(newTools)
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">Tools</h3>
        <button
          onClick={() => setShowAddTool(true)}
          className="btn btn-primary"
        >
          Add Tool
        </button>
      </div>

      {tools.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
            </svg>
          </div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">No tools defined</h4>
          <p className="text-gray-600 mb-4">Tools are the core functionality of your MCP server.</p>
          <button onClick={addTool} className="btn btn-primary">
            Add Your First Tool
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tools List */}
          <div className="space-y-2">
            {tools.map((tool, index) => (
              <div
                key={index}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedTool === index
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedTool(index)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 truncate">
                      {tool.name || 'Untitled Tool'}
                    </h4>
                    <p className="text-sm text-gray-600 truncate">
                      {tool.description || 'No description'}
                    </p>
                    <div className="flex items-center mt-2 text-xs text-gray-500">
                      <span>{tool.parameters.length} parameters</span>
                      {tool.apiEndpoint && (
                        <>
                          <span className="mx-2">•</span>
                          <span>API: {tool.apiMethod}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {showAddTool && (
              <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg">
                <button
                  onClick={addTool}
                  className="w-full text-left text-gray-600 hover:text-gray-900"
                >
                  + Add new tool
                </button>
              </div>
            )}
          </div>

          {/* Tool Editor */}
          {selectedTool !== null && tools[selectedTool] && (
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h4 className="text-lg font-medium text-gray-900">Edit Tool</h4>
                <button
                  onClick={() => deleteTool(selectedTool)}
                  className="text-red-600 hover:text-red-700 text-sm"
                >
                  Delete Tool
                </button>
              </div>

              <div className="space-y-4">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tool Name *
                    </label>
                    <input
                      type="text"
                      className="input"
                      value={tools[selectedTool].name}
                      onChange={(e) => updateTool(selectedTool, { name: e.target.value })}
                      placeholder="e.g., get_weather"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      API Method
                    </label>
                    <select
                      className="input"
                      value={tools[selectedTool].apiMethod}
                      onChange={(e) => updateTool(selectedTool, { apiMethod: e.target.value as any })}
                    >
                      <option value="GET">GET</option>
                      <option value="POST">POST</option>
                      <option value="PUT">PUT</option>
                      <option value="DELETE">DELETE</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    className="textarea"
                    rows={2}
                    value={tools[selectedTool].description}
                    onChange={(e) => updateTool(selectedTool, { description: e.target.value })}
                    placeholder="Describe what this tool does..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    API Endpoint (optional)
                  </label>
                  <input
                    type="url"
                    className="input"
                    value={tools[selectedTool].apiEndpoint || ''}
                    onChange={(e) => updateTool(selectedTool, { apiEndpoint: e.target.value })}
                    placeholder="https://api.example.com/endpoint"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Leave empty to use custom implementation below
                  </p>
                </div>

                {/* Parameters */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700">
                      Parameters
                    </label>
                    <button
                      onClick={() => addParameter(selectedTool)}
                      className="btn btn-secondary text-sm"
                    >
                      Add Parameter
                    </button>
                  </div>

                  {tools[selectedTool].parameters.length === 0 ? (
                    <div className="text-center py-6 bg-gray-50 rounded-lg">
                      <p className="text-gray-500 text-sm">No parameters defined</p>
                      <button
                        onClick={() => addParameter(selectedTool)}
                        className="text-primary-600 hover:text-primary-700 text-sm mt-1"
                      >
                        Add your first parameter
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {tools[selectedTool].parameters.map((param, paramIndex) => (
                        <div key={paramIndex} className="border rounded-lg p-4 bg-gray-50">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                            <input
                              type="text"
                              className="input"
                              value={param.name}
                              onChange={(e) => updateParameter(selectedTool, paramIndex, { name: e.target.value })}
                              placeholder="Parameter name"
                            />
                            
                            <select
                              className="input"
                              value={param.type}
                              onChange={(e) => updateParameter(selectedTool, paramIndex, { type: e.target.value as any })}
                            >
                              <option value="string">String</option>
                              <option value="number">Number</option>
                              <option value="boolean">Boolean</option>
                              <option value="object">Object</option>
                              <option value="array">Array</option>
                            </select>
                            
                            <label className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                checked={param.required}
                                onChange={(e) => updateParameter(selectedTool, paramIndex, { required: e.target.checked })}
                                className="rounded border-gray-300"
                              />
                              <span className="text-sm">Required</span>
                            </label>
                            
                            <button
                              onClick={() => deleteParameter(selectedTool, paramIndex)}
                              className="text-red-600 hover:text-red-700 text-sm"
                            >
                              Remove
                            </button>
                          </div>
                          
                          <input
                            type="text"
                            className="input"
                            value={param.description}
                            onChange={(e) => updateParameter(selectedTool, paramIndex, { description: e.target.value })}
                            placeholder="Parameter description"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Custom Implementation */}
                {!tools[selectedTool].apiEndpoint && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Custom Implementation
                    </label>
                    <textarea
                      className="textarea font-mono text-sm"
                      rows={8}
                      value={tools[selectedTool].implementation}
                      onChange={(e) => updateTool(selectedTool, { implementation: e.target.value })}
                      placeholder={`// Implement your tool logic here
return {
  content: [
    {
      type: 'text',
      text: 'Tool result here',
    },
  ],
}`}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Write JavaScript code to implement this tool. The 'args' object contains the parameters.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}