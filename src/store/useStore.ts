import { create } from 'zustand';
import { User, FileItem } from '../types';

interface AppState {
  user: User | null;
  setUser: (user: User | null) => void;
  currentFolderId: string | null;
  setCurrentFolderId: (id: string | null) => void;
  files: FileItem[];
  setFiles: (files: FileItem[]) => void;
  addFile: (file: FileItem) => void;
  updateFile: (id: string, updates: Partial<FileItem>) => void;
  removeFile: (id: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  currentFolderId: null,
  setCurrentFolderId: (id) => set({ currentFolderId: id }),
  files: [],
  setFiles: (files) => set({ files }),
  addFile: (file) => set((state) => ({ files: [...state.files, file] })),
  updateFile: (id, updates) => set((state) => ({
    files: state.files.map(f => f.id === id ? { ...f, ...updates } : f)
  })),
  removeFile: (id) => set((state) => ({ files: state.files.filter(f => f.id !== id) })),
  sidebarOpen: false,
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
}));
