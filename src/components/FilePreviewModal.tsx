import React, { useState, useEffect } from 'react';
import { X, ExternalLink, Download, FileText, Loader2 } from 'lucide-react';
import { FileItem } from '../types';

export default function FilePreviewModal({ file, onClose }: { file: FileItem | null, onClose: () => void }) {
  const [textContent, setTextContent] = useState<string>('');
  const [loadingText, setLoadingText] = useState<boolean>(false);

  if (!file || file.type === 'folder') return null;

  const mime = file.mimeType || '';
  const isImage = mime.startsWith('image/');
  const isAudio = mime.startsWith('audio/');
  const isVideo = mime.startsWith('video/');
  const isText = 
    mime.startsWith('text/') || 
    file.name.endsWith('.txt') || 
    file.name.endsWith('.md') || 
    file.name.endsWith('.json') || 
    file.name.endsWith('.csv') || 
    file.name.endsWith('.js') || 
    file.name.endsWith('.ts') || 
    file.name.endsWith('.html') || 
    file.name.endsWith('.css');

  useEffect(() => {
    if (!file || !isText) {
      setTextContent('');
      return;
    }

    setLoadingText(true);
    fetch(file.url)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load file content');
        return res.text();
      })
      .then((text) => {
        setTextContent(text);
        setLoadingText(false);
      })
      .catch((err) => {
        console.error(err);
        setTextContent('Error loading text preview. Please download the file to view its content.');
        setLoadingText(false);
      });
  }, [file, isText]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-slate-900 border border-slate-800 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900 z-10">
          <h2 className="text-lg font-semibold truncate pr-4 text-white">{file.name}</h2>
          <div className="flex items-center gap-2">
            <a 
              href={file.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              title="Open in new tab"
            >
              <ExternalLink className="w-5 h-5" />
            </a>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center min-h-[300px] bg-black/50">
          {isImage ? (
            <img src={file.url} alt={file.name} className="max-w-full max-h-[70vh] object-contain rounded" />
          ) : isAudio ? (
            <audio src={file.url} controls className="w-full max-w-md" autoPlay />
          ) : isVideo ? (
            <video src={file.url} controls className="max-w-full max-h-[70vh] rounded" autoPlay />
          ) : isText ? (
            <div className="w-full h-full max-h-[70vh] flex flex-col">
              {loadingText ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" />
                  <p className="text-slate-400 text-sm">Loading preview...</p>
                </div>
              ) : (
                <pre className="w-full text-left bg-slate-950 p-4 rounded-lg overflow-auto font-mono text-sm text-slate-300 border border-slate-800 whitespace-pre-wrap select-text">
                  {textContent}
                </pre>
              )}
            </div>
          ) : (
            <div className="text-center">
              <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ExternalLink className="w-8 h-8 text-slate-500" />
              </div>
              <p className="text-slate-400 mb-4">No preview available for this file type.</p>
              <a 
                href={file.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors"
              >
                <Download className="w-4 h-4" /> Download File
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
