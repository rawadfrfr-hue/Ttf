import express from 'express';
import path from 'path';
import multer from 'multer';
import FormData from 'form-data';
import axios from 'axios';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Ensure uploads directory exists
  if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads', { recursive: true });
  }

  // Middleware to parse JSON
  app.use(express.json());

  // Setup Multer for local temporary upload
  const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 200 * 1024 * 1024 }, // 200MB max
    fileFilter: (req, file, cb) => {
      const allowedExts = [
        '.zip', '.rar', '.7z', '.tar', '.gz',
        '.mp4', '.mkv', '.avi', '.mov', '.webm',
        '.mp3', '.wav', '.ogg', '.m4a',
        '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.bmp', '.ico',
        '.txt', '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.json', '.csv', '.md'
      ];
      const ext = path.extname(file.originalname).toLowerCase();
      if (allowedExts.includes(ext)) {
        cb(null, true);
      } else {
        cb(new Error(`File type not allowed (${ext}). Supported formats: ${allowedExts.join(', ')}`));
      }
    },
  });

  // API Route: Upload File with multiple fallbacks (tmpfiles.org -> pixeldrain.com -> catbox.moe)
  app.post('/api/upload', upload.single('file'), async (req, res) => {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded or invalid file type.' });
    }

    // Try Strategy 1: tmpfiles.org
    try {
      console.log('Attempting to upload to tmpfiles.org...');
      const formData = new FormData();
      formData.append('file', fs.createReadStream(file.path), file.originalname);

      const response = await axios.post('https://tmpfiles.org/api/v1/upload', formData, {
        headers: {
          ...formData.getHeaders(),
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        },
        timeout: 45000,
      });

      if (response.data && response.data.status === 'success' && response.data.data?.url) {
        const rawUrl = response.data.data.url;
        // Transform view page URL to direct download/preview URL
        const directUrl = rawUrl.replace('https://tmpfiles.org/', 'https://tmpfiles.org/dl/');
        console.log('Successfully uploaded to tmpfiles.org:', directUrl);

        // Cleanup local temp file
        fs.unlink(file.path, (err) => {
          if (err) console.error('Error deleting temp file:', err);
        });

        return res.json({ success: true, url: directUrl });
      }
      throw new Error('Invalid response structure from tmpfiles.org');
    } catch (error: any) {
      console.warn('tmpfiles.org upload failed, trying pixeldrain.com... Details:', error.message);
    }

    // Try Strategy 2: pixeldrain.com
    try {
      console.log('Attempting to upload to pixeldrain.com...');
      const formData = new FormData();
      formData.append('file', fs.createReadStream(file.path), file.originalname);

      const response = await axios.post('https://pixeldrain.com/api/file', formData, {
        headers: {
          ...formData.getHeaders(),
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        },
        timeout: 45000,
      });

      if (response.data && response.data.success && response.data.id) {
        const directUrl = `https://pixeldrain.com/api/file/${response.data.id}`;
        console.log('Successfully uploaded to pixeldrain.com:', directUrl);

        // Cleanup local temp file
        fs.unlink(file.path, (err) => {
          if (err) console.error('Error deleting temp file:', err);
        });

        return res.json({ success: true, url: directUrl });
      }
      throw new Error('Invalid response structure from pixeldrain.com');
    } catch (error: any) {
      console.warn('pixeldrain.com upload failed, trying catbox.moe... Details:', error.message);
    }

    // Try Strategy 3: catbox.moe (Original)
    try {
      console.log('Attempting to upload to catbox.moe...');
      const CATBOX_API_URL = process.env.CATBOX_API_URL || 'https://catbox.moe/user/api.php';
      const CATBOX_USERHASH = process.env.CATBOX_USERHASH || '';

      const formData = new FormData();
      formData.append('reqtype', 'fileupload');
      if (CATBOX_USERHASH) {
        formData.append('userhash', CATBOX_USERHASH);
      }
      formData.append('fileToUpload', fs.createReadStream(file.path), file.originalname);

      const response = await axios.post(CATBOX_API_URL, formData, {
        headers: {
          ...formData.getHeaders(),
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
        timeout: 45000,
      });

      const catboxUrl = typeof response.data === 'string' ? response.data.trim() : '';

      if (!catboxUrl.startsWith('http://') && !catboxUrl.startsWith('https://')) {
        console.error('Catbox upload failed with response:', response.data);
        throw new Error(catboxUrl || 'Catbox returned invalid response');
      }

      console.log('Successfully uploaded to catbox.moe:', catboxUrl);

      // Cleanup local temp file
      fs.unlink(file.path, (err) => {
        if (err) console.error('Error deleting temp file:', err);
      });

      return res.json({ success: true, url: catboxUrl });
    } catch (error: any) {
      console.error('All file upload services failed. Final error:', error.message);
      // Ensure temp file is cleaned up on complete failure
      fs.unlink(file.path, () => {});
      res.status(500).json({ 
        error: 'Upload failed across all cloud file hosting strategies.', 
        details: error.message 
      });
    }
  });

  // API Route: Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Global API Error Handler (prevents sending HTML on multer or route errors)
  app.use((err: any, req: any, res: any, next: any) => {
    console.error('Express API error:', err);
    res.status(err.status || 500).json({ 
      error: err.message || 'Internal Server Error'
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0' as any, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
