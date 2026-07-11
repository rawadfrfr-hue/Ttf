import React, { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { User as UserIcon, LogOut, HardDrive } from 'lucide-react';
import { formatBytes } from '../lib/utils';
import toast from 'react-hot-toast';

export default function Account() {
  const { user, files } = useStore();

  const totalStorageUsed = useMemo(() => {
    return files.filter(f => !f.isDeleted && f.type === 'file').reduce((acc, file) => acc + (file.size || 0), 0);
  }, [files]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Failed to log out');
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 p-4 md:p-10">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
        <div className="flex items-center gap-4 mb-8 pb-8 border-b border-slate-800">
          <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center border border-indigo-500/20">
            <UserIcon className="w-8 h-8 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{user?.displayName || 'Cloud User'}</h1>
            <p className="text-slate-400">{user?.email}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium text-white flex items-center gap-2 mb-4">
              <HardDrive className="w-5 h-5 text-slate-400" />
              Storage Utilization
            </h3>
            <div className="bg-slate-950 rounded-xl p-6 border border-slate-800">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <p className="text-sm text-slate-400 mb-1">Total Space Used</p>
                  <p className="text-3xl font-light text-white">{formatBytes(totalStorageUsed)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-400 mb-1">Files</p>
                  <p className="text-xl font-medium text-white">
                    {files.filter(f => !f.isDeleted && f.type === 'file').length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors font-medium"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
