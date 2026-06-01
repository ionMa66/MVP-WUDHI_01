import { supabase } from '@/lib/supabase';

export async function storageHealthCheck() {
  console.log('=== STORAGE HEALTH CHECK ===');
  console.log('URL:', import.meta.env.VITE_SUPABASE_URL);
  console.log('ANON_KEY (first 40 chars):', import.meta.env.VITE_SUPABASE_ANON_KEY?.slice(0, 40));
  console.log('---');

  const file = new File(
    ['storage test'],
    'storage-test.txt',
    {
      type: 'text/plain'
    }
  );

  const filePath = `healthcheck/${Date.now()}.txt`;
  
  console.log('Uploading to:', filePath);
  console.log('File:', file);
  
  const result = await supabase.storage
    .from('Products')
    .upload(filePath, file);

  console.log('UPLOAD RESULT:', result);
  console.log('=== END HEALTH CHECK ===');
  
  return result;
}
