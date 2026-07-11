import React, { useMemo } from 'react';
import { useStore } from '../store/useStore';
import FileList from '../components/FileList';
import { Star } from 'lucide-react';

export default function Starred() {
  const files = useStore(state => state.files);

  const starredFiles = useMemo(() => {
    return files.filter(f => f.isStarred && !f.isDeleted);
  }, [files]);

  return (
    <div className="h-full flex flex-col p-4 md:p-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="p-2 bg-amber-500/10 rounded-lg">
          <Star className="w-5 h-5 text-amber-500" />
        </div>
        <h1 className="text-2xl font-semibold">Starred</h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-24">
        <FileList 
          files={starredFiles} 
          emptyMessage="No starred files yet."
        />
      </div>
    </div>
  );
}
