import React, { useState } from 'react';
import { X, FileText } from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useStore } from '../store/useStore';
import toast from 'react-hot-toast';

export default function NewTextModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [fileName, setFileName] = useState('');
  const [content, setContent] = useState('');
  const [uploading, setUploading] = useState(false);
  const { user, currentFolderId } = useStore();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim() || !user) return;
    
    setUploading(true);
    const toastId = toast.loading('Creating and uploading...');

    try {
      const actualFileName = fileName.endsWith('.txt') ? fileName : `${fileName}.txt`;
      
      // Create a File object from text content
      const file = new File([content], actualFileName, { type: 'text/plain' });
      
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      await addDoc(collection(db, 'files'), {
        name: actualFileName,
        type: 'file',
        mimeType: 'text/plain',
        url: data.url,
        size: file.size,
        parentId: currentFolderId,
        ownerUid: user.uid,
        isStarred: false,
        isDeleted: false,
        createdAt: Date.now(),
      });

      toast.success('Text file created', { id: toastId });
      setFileName('');
      setContent('');
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create file', { id: toastId });
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !uploading && onClose()} />
      <div className="relative bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl shadow-2xl p-6">
        <button onClick={() => !uploading && onClose()} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-indigo-500/10 rounded-lg">
            <FileText className="w-5 h-5 text-indigo-500" />
          </div>
          <h2 className="text-xl font-bold font-display text-white">New Text File</h2>
        </div>
        
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="File name (e.g., notes.txt)"
            required
            autoFocus
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type your notes here..."
            className="w-full h-64 bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:border-indigo-500 resize-none font-mono text-sm"
          />
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={uploading}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!fileName.trim() || uploading}
              className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {uploading ? 'Saving...' : 'Save File'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
