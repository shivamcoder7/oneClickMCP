import React, { useState, useEffect } from 'react'
import { MCPServerConfig, GeneratedMCPServer } from '../types'
import { api } from '../api'
import LoadingSpinner from './LoadingSpinner'

interface CodePreviewProps {
  config: MCPServerConfig
}

export default function CodePreview({ config }: CodePreviewProps) {
  const [generatedServer, setGeneratedServer] = useState<GeneratedMCPServer | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<string>('src/index.ts')

  useEffect(() => {
    if (config.name && config.description) {
      generatePreview()
    }
  }, [config])

  const generatePreview = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await api.generateServer(config)
      setGeneratedServer(result)
      
      // Set default selected file
      const files = Object.keys(result.files)
      if (files.includes('src/index.ts')) {
        setSelectedFile('src/index.ts')
      } else if (files.length > 0) {
        setSelectedFile(files[0])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate preview')
    } finally {
      setLoading(false)
    }
  }

  const downloadServer = async () => {
    try {
      const blob = await api.downloadServer(config)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${config.name}.zip`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Download failed:', err)
    }
  }

  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  if (!config.name || !config.description) {
    return (
      <div className="p-6">
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">Preview not available</h4>
          <p className="text-gray-600">Complete the server configuration to see the generated code.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
          <span className="ml-3 text-gray-600">Generating server code...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-red-800 font-medium">Error generating preview</span>
          </div>
          <p className="text-red-700 mt-1">{error}</p>
          <button
            onClick={generatePreview}
            className="mt-2 text-red-600 hover:text-red-700 text-sm"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (!generatedServer) {
    return null
  }

  const fileEntries = Object.entries(generatedServer.files)
  const packageJsonEntry = ['package.json', JSON.stringify(generatedServer.packageJson, null, 2)]

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">Generated Server Code</h3>
        <div className="flex space-x-3">
          <button
            onClick={generatePreview}
            className="btn btn-secondary"
          >
            Refresh Preview
          </button>
          <button
            onClick={downloadServer}
            className="btn btn-primary"
          >
            Download ZIP
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* File Tree */}
        <div className="space-y-2">
          <h4 className="font-medium text-gray-900 mb-3">Project Files</h4>
          
          <div
            className={`p-2 rounded cursor-pointer text-sm ${
              selectedFile === 'package.json'
                ? 'bg-primary-100 text-primary-800'
                : 'hover:bg-gray-100'
            }`}
            onClick={() => setSelectedFile('package.json')}
          >
            📄 package.json
          </div>
          
          {fileEntries.map(([filename]) => (
            <div
              key={filename}
              className={`p-2 rounded cursor-pointer text-sm ${
                selectedFile === filename
                  ? 'bg-primary-100 text-primary-800'
                  : 'hover:bg-gray-100'
              }`}
              onClick={() => setSelectedFile(filename)}
            >
              {filename.endsWith('.ts') ? '📘' : filename.endsWith('.json') ? '📄' : '📄'} {filename}
            </div>
          ))}
        </div>

        {/* Code Display */}
        <div className="lg:col-span-3">
          <div className="border rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-2 border-b flex items-center justify-between">
              <span className="font-mono text-sm text-gray-700">{selectedFile}</span>
              <button
                onClick={() => {
                  const content = selectedFile === 'package.json' 
                    ? packageJsonEntry[1] 
                    : generatedServer.files[selectedFile] || ''
                  copyToClipboard(content)
                }}
                className="text-gray-500 hover:text-gray-700 text-sm"
                title="Copy to clipboard"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
            </div>
            
            <div className="p-4">
              <pre className="text-sm text-gray-800 overflow-x-auto">
                <code>
                  {selectedFile === 'package.json' 
                    ? packageJsonEntry[1]
                    : generatedServer.files[selectedFile] || 'File not found'
                  }
                </code>
              </pre>
            </div>
          </div>

          {/* Server Statistics */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{config.tools.length}</div>
              <div className="text-sm text-blue-700">Tools</div>
            </div>
            
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{config.resources.length}</div>
              <div className="text-sm text-green-700">Resources</div>
            </div>
            
            <div className="bg-purple-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{config.prompts.length}</div>
              <div className="text-sm text-purple-700">Prompts</div>
            </div>
            
            <div className="bg-orange-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{Object.keys(generatedServer.files).length + 1}</div>
              <div className="text-sm text-orange-700">Files</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}