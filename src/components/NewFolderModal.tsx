import React, { useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@radix-ui/react-dialog';
import { X, FolderPlus } from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useStore } from '../store/useStore';
import toast from 'react-hot-toast';

export default function NewFolderModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [folderName, setFolderName] = useState('');
  const { user, currentFolderId } = useStore();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim() || !user) return;

    try {
      await addDoc(collection(db, 'files'), {
        name: folderName.trim(),
        type: 'folder',
        parentId: currentFolderId,
        ownerUid: user.uid,
        isStarred: false,
        isDeleted: false,
        createdAt: Date.now(),
      });
      toast.success('Folder created');
      setFolderName('');
      onClose();
    } catch (error) {
      toast.error('Failed to create folder');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md shadow-2xl p-6">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-indigo-500/10 rounded-lg">
            <FolderPlus className="w-5 h-5 text-indigo-500" />
          </div>
          <h2 className="text-xl font-bold font-display text-white">New Folder</h2>
        </div>
        
        <form onSubmit={handleCreate}>
          <input
            type="text"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="Folder name"
            autoFocus
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:border-indigo-500 mb-6"
          />
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!folderName.trim()}
              className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Create Folder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
