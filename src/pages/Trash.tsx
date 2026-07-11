import React, { useMemo } from 'react';
import { useStore } from '../store/useStore';
import FileList from '../components/FileList';
import { Trash2 } from 'lucide-react';

export default function Trash() {
  const files = useStore(state => state.files);

  const deletedFiles = useMemo(() => {
    return files.filter(f => f.isDeleted);
  }, [files]);

  return (
    <div className="h-full flex flex-col p-4 md:p-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="p-2 bg-red-500/10 rounded-lg">
          <Trash2 className="w-5 h-5 text-red-500" />
        </div>
        <h1 className="text-2xl font-semibold">Trash</h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-24">
        <FileList 
          files={deletedFiles} 
          emptyMessage="Trash is empty."
          showDeleted={true}
        />
      </div>
    </div>
  );
}
