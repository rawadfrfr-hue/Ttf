import React, { useState } from 'react';
import { Folder, File, Image as ImageIcon, Music, Video, Star, Trash2, MoreVertical, Download, ExternalLink } from 'lucide-react';
import { formatBytes, cn } from '../lib/utils';
import { format } from 'date-fns';
import { FileItem } from '../types';
import { useStore } from '../store/useStore';
import { db } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import FilePreviewModal from './FilePreviewModal';

interface FileListProps {
  files: FileItem[];
  onFolderClick?: (id: string) => void;
  emptyMessage?: string;
  showDeleted?: boolean;
}

export default function FileList({ files, onFolderClick, emptyMessage = 'No files here yet.', showDeleted = false }: FileListProps) {
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);

  const handleToggleStar = async (file: FileItem) => {
    try {
      await updateDoc(doc(db, 'files', file.id), {
        isStarred: !file.isStarred
      });
    } catch (error) {
      toast.error('Failed to update star');
    }
  };

  const handleToggleDelete = async (file: FileItem) => {
    try {
      await updateDoc(doc(db, 'files', file.id), {
        isDeleted: !file.isDeleted
      });
      toast.success(file.isDeleted ? 'Restored' : 'Moved to trash');
    } catch (error) {
      toast.error('Failed to update file state');
    }
  };

  const getFileIcon = (file: FileItem) => {
    if (file.type === 'folder') return <Folder className="w-6 h-6" />;
    
    const mime = file.mimeType || '';
    if (mime.startsWith('image/')) return <ImageIcon className="w-6 h-6" />;
    if (mime.startsWith('audio/')) return <Music className="w-6 h-6" />;
    if (mime.startsWith('video/')) return <Video className="w-6 h-6" />;
    
    return <File className="w-6 h-6" />;
  };

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-500">
        <Folder className="w-12 h-12 mb-4 opacity-50" />
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {files.map((file) => (
          <div 
            key={file.id}
            className="group relative bg-slate-900 border border-slate-800 rounded-2xl p-4 hover:border-indigo-500 transition-all cursor-pointer flex flex-col"
            onClick={() => file.type === 'folder' && onFolderClick ? onFolderClick(file.id) : setPreviewFile(file)}
          >
            <div className="flex justify-between items-start mb-4">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center",
                file.type === 'folder' ? "bg-slate-800 text-indigo-400" :
                file.mimeType?.startsWith('image/') ? "bg-indigo-500/10 text-indigo-400" :
                file.mimeType?.startsWith('audio/') ? "bg-emerald-500/10 text-emerald-400" :
                file.mimeType?.startsWith('video/') ? "bg-rose-500/10 text-rose-400" :
                "bg-amber-500/10 text-amber-400"
              )}>
                {getFileIcon(file)}
              </div>
              
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                <button 
                  onClick={() => handleToggleStar(file)}
                  className="p-1.5 text-slate-400 hover:text-amber-400 rounded-md hover:bg-slate-800"
                >
                  <Star className={`w-4 h-4 ${file.isStarred ? 'fill-amber-400 text-amber-400' : ''}`} />
                </button>
                
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button className="p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-slate-800">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content className="min-w-[160px] bg-slate-800 border border-slate-700 rounded-lg p-1 shadow-xl z-50 animate-in fade-in zoom-in-95">
                      {file.type === 'file' && (
                        <DropdownMenu.Item className="flex items-center gap-2 px-3 py-2 text-sm text-slate-200 outline-none hover:bg-slate-700 rounded cursor-pointer" onClick={() => window.open(file.url, '_blank')}>
                          <ExternalLink className="w-4 h-4" /> Open Link
                        </DropdownMenu.Item>
                      )}
                      <DropdownMenu.Item className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 outline-none hover:bg-slate-700 rounded cursor-pointer" onClick={() => handleToggleDelete(file)}>
                        <Trash2 className="w-4 h-4" /> {file.isDeleted ? 'Restore' : 'Delete'}
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              </div>
            </div>

            <h3 className="font-bold text-slate-200 truncate mb-1" title={file.name}>
              {file.name}
            </h3>
            
            <div className="mt-auto flex items-center justify-between text-xs text-slate-500">
              <span>{file.type === 'file' && file.size ? formatBytes(file.size) : `${format(file.createdAt, 'MMM d, yyyy')}`}</span>
              <span className="capitalize">{file.type === 'folder' ? 'Folder' : (file.mimeType?.split('/')[0] || 'File')}</span>
            </div>
          </div>
        ))}
      </div>

      <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
    </>
  );
}
