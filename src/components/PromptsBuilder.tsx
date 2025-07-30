import React, { useState } from 'react'
import { MCPPrompt, ToolParameter } from '../types'

interface PromptsBuilderProps {
  prompts: MCPPrompt[]
  onChange: (prompts: MCPPrompt[]) => void
}

const defaultPrompt: MCPPrompt = {
  name: '',
  description: '',
  template: '',
  parameters: [],
}

const defaultParameter: ToolParameter = {
  name: '',
  type: 'string',
  description: '',
  required: false,
}

export default function PromptsBuilder({ prompts, onChange }: PromptsBuilderProps) {
  const [selectedPrompt, setSelectedPrompt] = useState<number | null>(null)

  const addPrompt = () => {
    const newPrompt = { ...defaultPrompt }
    onChange([...prompts, newPrompt])
    setSelectedPrompt(prompts.length)
  }

  const updatePrompt = (index: number, updates: Partial<MCPPrompt>) => {
    const newPrompts = [...prompts]
    newPrompts[index] = { ...newPrompts[index], ...updates }
    onChange(newPrompts)
  }

  const deletePrompt = (index: number) => {
    const newPrompts = prompts.filter((_, i) => i !== index)
    onChange(newPrompts)
    setSelectedPrompt(null)
  }

  const addParameter = (promptIndex: number) => {
    const newParam = { ...defaultParameter }
    const newPrompts = [...prompts]
    newPrompts[promptIndex].parameters = [...newPrompts[promptIndex].parameters, newParam]
    onChange(newPrompts)
  }

  const updateParameter = (promptIndex: number, paramIndex: number, updates: Partial<ToolParameter>) => {
    const newPrompts = [...prompts]
    newPrompts[promptIndex].parameters[paramIndex] = { ...newPrompts[promptIndex].parameters[paramIndex], ...updates }
    onChange(newPrompts)
  }

  const deleteParameter = (promptIndex: number, paramIndex: number) => {
    const newPrompts = [...prompts]
    newPrompts[promptIndex].parameters = newPrompts[promptIndex].parameters.filter((_, i) => i !== paramIndex)
    onChange(newPrompts)
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Prompts</h3>
          <p className="text-sm text-gray-600">Define reusable prompt templates with parameters</p>
        </div>
        <button onClick={addPrompt} className="btn btn-primary">
          Add Prompt
        </button>
      </div>

      {prompts.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">No prompts defined</h4>
          <p className="text-gray-600 mb-4">Prompts are reusable templates for generating content.</p>
          <button onClick={addPrompt} className="btn btn-primary">
            Add Your First Prompt
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Prompts List */}
          <div className="space-y-2">
            {prompts.map((prompt, index) => (
              <div
                key={index}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedPrompt === index
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedPrompt(index)}
              >
                <h4 className="font-medium text-gray-900 truncate">
                  {prompt.name || 'Untitled Prompt'}
                </h4>
                <p className="text-sm text-gray-600 truncate">
                  {prompt.description || 'No description'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {prompt.parameters.length} parameters
                </p>
              </div>
            ))}
          </div>

          {/* Prompt Editor */}
          {selectedPrompt !== null && prompts[selectedPrompt] && (
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h4 className="text-lg font-medium text-gray-900">Edit Prompt</h4>
                <button
                  onClick={() => deletePrompt(selectedPrompt)}
                  className="text-red-600 hover:text-red-700 text-sm"
                >
                  Delete Prompt
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prompt Name *
                  </label>
                  <input
                    type="text"
                    className="input"
                    value={prompts[selectedPrompt].name}
                    onChange={(e) => updatePrompt(selectedPrompt, { name: e.target.value })}
                    placeholder="e.g., code_review"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    className="textarea"
                    rows={2}
                    value={prompts[selectedPrompt].description}
                    onChange={(e) => updatePrompt(selectedPrompt, { description: e.target.value })}
                    placeholder="Describe what this prompt does..."
                  />
                </div>

                {/* Parameters */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700">
                      Parameters
                    </label>
                    <button
                      onClick={() => addParameter(selectedPrompt)}
                      className="btn btn-secondary text-sm"
                    >
                      Add Parameter
                    </button>
                  </div>

                  {prompts[selectedPrompt].parameters.length === 0 ? (
                    <div className="text-center py-4 bg-gray-50 rounded-lg">
                      <p className="text-gray-500 text-sm">No parameters defined</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {prompts[selectedPrompt].parameters.map((param, paramIndex) => (
                        <div key={paramIndex} className="border rounded-lg p-3 bg-gray-50">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-2">
                            <input
                              type="text"
                              className="input"
                              value={param.name}
                              onChange={(e) => updateParameter(selectedPrompt, paramIndex, { name: e.target.value })}
                              placeholder="Parameter name"
                            />
                            
                            <select
                              className="input"
                              value={param.type}
                              onChange={(e) => updateParameter(selectedPrompt, paramIndex, { type: e.target.value as any })}
                            >
                              <option value="string">String</option>
                              <option value="number">Number</option>
                              <option value="boolean">Boolean</option>
                            </select>
                            
                            <button
                              onClick={() => deleteParameter(selectedPrompt, paramIndex)}
                              className="text-red-600 hover:text-red-700 text-sm"
                            >
                              Remove
                            </button>
                          </div>
                          
                          <input
                            type="text"
                            className="input"
                            value={param.description}
                            onChange={(e) => updateParameter(selectedPrompt, paramIndex, { description: e.target.value })}
                            placeholder="Parameter description"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prompt Template *
                  </label>
                  <textarea
                    className="textarea font-mono text-sm"
                    rows={8}
                    value={prompts[selectedPrompt].template}
                    onChange={(e) => updatePrompt(selectedPrompt, { template: e.target.value })}
                    placeholder={`Write your prompt template here. Use {{parameter_name}} to reference parameters.

Example:
Please review the following {{language}} code and provide feedback:

{{code}}

Focus on:
- Code quality
- Performance
- Security concerns`}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Use double curly braces {`{{parameter_name}}`} to reference parameters
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}