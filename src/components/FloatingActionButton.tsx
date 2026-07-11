import React, { useState, useRef } from 'react';
import { Plus, Upload, FolderPlus, FileText, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import NewFolderModal from './NewFolderModal';
import NewTextModal from './NewTextModal';

import { cn } from '../lib/utils';

export default function FloatingActionButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [isTextModalOpen, setIsTextModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { user, currentFolderId } = useStore();

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    // Check size limit: 200MB
    if (file.size > 200 * 1024 * 1024) {
      toast.error('File size exceeds 200MB limit.');
      return;
    }

    const toastId = toast.loading(`Uploading ${file.name}...`);
    setIsOpen(false);

    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      await addDoc(collection(db, 'files'), {
        name: file.name,
        type: 'file',
        mimeType: file.type || 'application/octet-stream',
        url: data.url,
        size: file.size,
        parentId: currentFolderId,
        ownerUid: user.uid,
        isStarred: false,
        isDeleted: false,
        createdAt: Date.now(), // using client time or serverTimestamp()
      });

      toast.success('File uploaded successfully', { id: toastId });
    } catch (err: any) {
      toast.error(err.message || 'Upload failed', { id: toastId });
    }
  };

  return (
    <>
      <div className="absolute bottom-8 right-8 flex flex-col items-end z-40">
        <div className={`flex flex-col items-end mb-4 transition-all duration-300 origin-bottom ${isOpen ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-90 translate-y-10 pointer-events-none'}`}>
          <div className="w-56 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden ring-1 ring-white/10 p-2 flex flex-col space-y-1">
            <button 
              onClick={() => { setIsTextModalOpen(true); setIsOpen(false); }}
              className="flex items-center space-x-3 p-3 hover:bg-slate-700 rounded-xl transition-all"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-300">
                <FileText className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-200">New Text File</div>
                <div className="text-[10px] text-slate-400">Quick editor</div>
              </div>
            </button>
            
            <button 
              onClick={() => { setIsFolderModalOpen(true); setIsOpen(false); }}
              className="flex items-center space-x-3 p-3 hover:bg-slate-700 rounded-xl transition-all"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-300">
                <FolderPlus className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-200">New Folder</div>
                <div className="text-[10px] text-slate-400">Nested hierarchy</div>
              </div>
            </button>

            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-3 p-3 hover:bg-slate-700 rounded-xl transition-all"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white">
                <Upload className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-200">Upload File</div>
                <div className="text-[10px] text-slate-400">Max 200MB • Catbox.moe</div>
              </div>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleUploadFile} 
              className="hidden" 
            />
          </div>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-14 h-14 bg-indigo-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 transform hover:scale-105 active:scale-95 transition-all ring-4 ring-indigo-500/20 z-50",
            isOpen ? "rotate-45" : ""
          )}
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <NewFolderModal isOpen={isFolderModalOpen} onClose={() => setIsFolderModalOpen(false)} />
      <NewTextModal isOpen={isTextModalOpen} onClose={() => setIsTextModalOpen(false)} />
    </>
  );
}
