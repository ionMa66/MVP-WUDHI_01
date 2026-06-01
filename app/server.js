import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Multer memory storage to receive files in memory
const upload = multer({ storage: multer.memoryStorage() });

// Serve static files from dist directory
app.use(express.static(path.join(__dirname, 'dist'), {
  maxAge: '1h',
}));

// Admin upload endpoint: create bucket if missing and upload file using service role key
// MUST BE BEFORE the SPA fallback wildcard to ensure it's not intercepted
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    console.log('=== ENTERED /api/upload ===');
    const file = req.file;
    if (!file) {
      const payload = { ok: false, error: 'No file provided' };
      console.log('RETURNING RESPONSE:', 400, payload);
      return res.status(400).json(payload);
    }

    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      const payload = { ok: false, error: 'Server misconfigured: SUPABASE_SERVICE_ROLE_KEY or VITE_SUPABASE_URL missing' };
      console.log('RETURNING RESPONSE:', 500, payload);
      return res.status(500).json(payload);
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });

    console.log('SUPABASE URL:', supabaseUrl);
    console.log('SERVICE KEY EXISTS:', !!serviceRoleKey);

    const { data: buckets, error } = await supabaseAdmin.storage.listBuckets();

    console.log('PROJECT BUCKETS:', buckets);
    console.log('ERROR:', error);

    const bucket = 'Products';
    const normalizedFileName = `${Date.now()}-${file.originalname.replace(/\s+/g, '-').toLowerCase()}`;
    const filePath = `uploads/${normalizedFileName}`;

    // Try upload, create bucket if it doesn't exist
    const { error: uploadError } = await supabaseAdmin.storage.from(bucket).upload(filePath, file.buffer, {
      cacheControl: '3600',
      upsert: false,
    });

    if (uploadError) {
      // If bucket not found, attempt to create it and retry once
      const msg = String(uploadError.message || uploadError);
      if (msg.toLowerCase().includes('not found') || msg.toLowerCase().includes('bucket')) {
        // Attempt to create bucket
        try {
          await supabaseAdmin.storage.createBucket(bucket, { public: true });
        } catch (createErr) {
          console.error('Failed to create bucket:', createErr);
          const payload = { ok: false, error: 'Failed to create bucket automatically. Please create the bucket `products` in Supabase Storage.' };
          console.log('RETURNING RESPONSE:', 500, payload);
          return res.status(500).json(payload);
        }

        // retry upload
        const { error: retryErr } = await supabaseAdmin.storage.from(bucket).upload(filePath, file.buffer, {
          cacheControl: '3600',
          upsert: false,
        });

        if (retryErr) {
          console.error('Retry upload failed:', retryErr);
          const payload = { ok: false, error: retryErr.message || retryErr };
          console.log('RETURNING RESPONSE:', 500, payload);
          return res.status(500).json(payload);
        }
      } else {
        console.error('Upload error:', uploadError);
        const payload = { ok: false, error: uploadError.message || uploadError };
        console.log('RETURNING RESPONSE:', 500, payload);
        return res.status(500).json(payload);
      }
    }

    const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(filePath);
    const payload = { ok: true, publicUrl: data?.publicUrl || null };
    console.log('RETURNING RESPONSE:', 200, payload);
    return res.status(200).json(payload);
  } catch (err) {
    console.error('Unexpected upload error:', err);
    const payload = { ok: false, error: String(err) };
    console.log('RETURNING RESPONSE:', 500, payload);
    return res.status(500).json(payload);
  }
});

// SPA fallback - CRITICAL for React Router
// This MUST be LAST so all API routes and static files are processed first
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'), (err) => {
    if (err) {
      console.error('Error sending index.html:', err);
      res.status(500).send('Error loading application');
    }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Wudhi marketplace running on http://localhost:${PORT}`);
  console.log(`📦 Serving files from: ${path.join(__dirname, 'dist')}`);
});
