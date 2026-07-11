export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  mimeType?: string;
  url?: string;
  size?: number;
  parentId: string | null;
  ownerUid: string;
  isStarred: boolean;
  isDeleted: boolean;
  createdAt: number;
}
