import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import MainDirectory from './MainDirectory';
import Trash from './Trash';
import Starred from './Starred';
import Account from './Account';
import FloatingActionButton from '../components/FloatingActionButton';
import { useStore } from '../store/useStore';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { FileItem } from '../types';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const user = useStore((state) => state.user);
  const setFiles = useStore((state) => state.setFiles);

  useEffect(() => {
    if (!user) return;

    // Listen to all files for the user
    const q = query(
      collection(db, 'files'),
      where('ownerUid', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const filesData: FileItem[] = [];
      snapshot.forEach((doc) => {
        filesData.push({ id: doc.id, ...doc.data() } as FileItem);
      });
      // Sort in-memory to prevent requiring composite indexes in Firestore
      filesData.sort((a, b) => b.createdAt - a.createdAt);
      setFiles(filesData);
    }, (error) => {
      console.error("Firestore onSnapshot error:", error);
      toast.error("Failed to sync database. " + error.message);
    });

    return () => unsubscribe();
  }, [user, setFiles]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative overflow-hidden">
        <main className="flex-1 overflow-y-auto bg-slate-950">
          <Routes>
            <Route path="/" element={<MainDirectory />} />
            <Route path="/trash" element={<Trash />} />
            <Route path="/starred" element={<Starred />} />
            <Route path="/account" element={<Account />} />
          </Routes>
        </main>
        <FloatingActionButton />
        
        {/* Footer Info */}
        <div className="absolute bottom-4 left-10 text-[9px] uppercase tracking-[0.2em] text-slate-600 flex items-center space-x-4 pointer-events-none hidden md:flex">
          <span>Backend: Railway</span>
          <span>•</span>
          <span>Storage: Catbox.moe</span>
          <span>•</span>
          <span>Project: zetta-cloud</span>
        </div>
      </div>
    </div>
  );
}
