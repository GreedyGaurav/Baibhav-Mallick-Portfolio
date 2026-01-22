# Supabase Setup Guide

This project now uses **Supabase** (free tier) instead of Firebase. Follow these steps to set up:

## 1. Create a Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up for a free account
3. Create a new project

## 2. Set Up Storage Bucket

1. In your Supabase project dashboard, go to **Storage**
2. Click **Create a new bucket**
3. Name it: `artworks`
4. Make it **Public** (so images can be accessed)
5. Click **Create bucket**

## 3. Set Up Database Table

1. Go to **SQL Editor** in your Supabase dashboard
2. Run this SQL to create the artworks table:

```sql
CREATE TABLE artworks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  image_url TEXT NOT NULL,
  file_path TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (optional, for public read access)
ALTER TABLE artworks ENABLE ROW LEVEL SECURITY;

-- Create policy to allow public read access
CREATE POLICY "Allow public read access" ON artworks
  FOR SELECT USING (true);

-- Create policy to allow inserts (you'll use service role key for uploads)
CREATE POLICY "Allow authenticated inserts" ON artworks
  FOR INSERT WITH CHECK (true);

-- Create policy to allow deletes (for server-side operations)
-- Note: This is optional if using service role key in API routes
CREATE POLICY "Allow authenticated deletes" ON artworks
  FOR DELETE USING (true);
```

## 4. Get Your Supabase Credentials

1. Go to **Project Settings** → **API**
2. Copy these values:
   - **Project URL** (under Project URL)
   - **anon/public key** (also called "publishable key" - this is the one you need!)
   
   ⚠️ **Important**: Use the **anon/public/publishable key**, NOT the service_role/secret key. The anon key is safe to expose in client-side code (which is why it's in `NEXT_PUBLIC_`). The secret key should NEVER be exposed.

## 5. Update Your .env.local File

Add these environment variables to your `.env.local` file:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-project-url-here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Supabase Service Role Key (for server-side admin operations - NEVER expose to client!)
# Get this from Project Settings → API → service_role key (secret)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Upload Secret (keep your existing one)
UPLOAD_SECRET=your-secret-key-here
```

Replace:
- `your-project-url-here` with your Supabase Project URL
- `your-anon-key-here` with your Supabase **anon/public/publishable key** (NOT the secret key!)
- `your-service-role-key-here` with your Supabase **service_role key** (from Project Settings → API)
- `your-secret-key-here` with your upload secret (keep existing)

⚠️ **Important**: The `SUPABASE_SERVICE_ROLE_KEY` is used only in server-side API routes and bypasses Row Level Security. Never expose it in client-side code!

**Key Types Explained:**
- ✅ **anon/public/publishable key**: Safe for client-side use (what you need for `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- ❌ **service_role/secret key**: Server-side only, NEVER expose in client code

## 6. Storage Policies (Important!)

Go to **Storage** → **Policies** → Select `artworks` bucket:

1. **For public read access**, add this policy:
   - Policy name: `Public Read Access`
   - Allowed operation: `SELECT` (check the SELECT checkbox)
   - Policy definition: Use `bucket_id = 'artworks'` (as shown in the UI) or simply `true` - both work correctly
   - Target roles: Leave as default (public) - this makes it accessible to everyone
   - Click **Save policy**

2. **For uploads (INSERT)**, add this policy:
   - Policy name: `Allow Uploads`
   - Allowed operation: `INSERT` (check the INSERT checkbox)
   - Policy definition: Use `bucket_id = 'artworks'` or `true`
   - Target roles: Leave as default (public) - this allows uploads through your API
   - Click **Save policy**

   ⚠️ **Note**: Since your API route already has secret verification, allowing public INSERT is safe. The secret check in your code provides the actual security.

## Free Tier Limits

- **Database**: 500MB
- **Storage**: 1GB
- **Bandwidth**: 2GB/month
- **File size limit**: 50MB per file

## That's It!

Restart your dev server and your app should work with Supabase!

```bash
npm run dev
```
