import React, { useEffect, useMemo } from 'react';
import { useStore } from '../store/useStore';
import FileList from '../components/FileList';
import { ChevronRight, Home } from 'lucide-react';

export default function MainDirectory() {
  const { files, currentFolderId, setCurrentFolderId } = useStore();

  const currentFiles = useMemo(() => {
    return files.filter(f => f.parentId === currentFolderId && !f.isDeleted);
  }, [files, currentFolderId]);

  // Build breadcrumbs
  const breadcrumbs = useMemo(() => {
    const crumbs = [];
    let currentId = currentFolderId;
    
    while (currentId) {
      const folder = files.find(f => f.id === currentId);
      if (folder) {
        crumbs.unshift({ id: folder.id, name: folder.name });
        currentId = folder.parentId;
      } else {
        break;
      }
    }
    
    return crumbs;
  }, [files, currentFolderId]);

  // Set top level folder logic
  useEffect(() => {
    // We don't reset here on mount, we let global state persist navigation
  }, []);

  return (
    <div className="h-full flex flex-col">
      <header className="h-20 border-b border-slate-800 flex items-center justify-between px-4 md:px-10 bg-slate-950/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center space-x-2 text-sm font-medium text-slate-500 overflow-x-auto scrollbar-hide">
          <button 
            onClick={() => setCurrentFolderId(null)}
            className="hover:text-slate-200 transition-colors whitespace-nowrap"
          >
            Main Directory
          </button>
          
          {breadcrumbs.map((crumb) => (
            <React.Fragment key={crumb.id}>
              <span>/</span>
              <button 
                onClick={() => setCurrentFolderId(crumb.id)}
                className="text-slate-200 hover:text-white transition-colors whitespace-nowrap"
              >
                {crumb.name}
              </button>
            </React.Fragment>
          ))}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto pb-24 p-4 md:p-10">
        <FileList 
          files={currentFiles} 
          onFolderClick={(id) => setCurrentFolderId(id)}
          emptyMessage="This folder is empty."
        />
      </div>
    </div>
  );
}
