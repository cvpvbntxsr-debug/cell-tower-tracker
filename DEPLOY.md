# Deployment Guide for Cell Tower Tracker

This guide will walk you through deploying the Cell Tower Tracker to Netlify.

## Prerequisites

- A GitHub account
- A Netlify account (free tier works fine)
- A Supabase account (free tier works fine)

## Step-by-Step Deployment

### 1. Set Up Supabase (5 minutes)

1. Go to https://app.supabase.com
2. Click "New Project"
3. Fill in:
   - Project name: `cell-tower-tracker` (or any name you like)
   - Database password: Generate a strong password
   - Region: Choose closest to your users
4. Click "Create new project" and wait ~2 minutes for provisioning

### 2. Create Database Schema

1. In your Supabase project, click **SQL Editor** in the left sidebar
2. Copy the entire contents of `supabase-schema.sql` from this repository
3. Paste it into the SQL Editor
4. Click **Run** or press `Ctrl+Enter`
5. You should see "Success. No rows returned" - this is correct!

### 3. Get Supabase API Credentials

1. In Supabase, go to **Settings** (gear icon) → **API**
2. Copy and save these two values:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **Project API keys** → `anon` `public` key (long string starting with `eyJ...`)

### 4. Push to GitHub

If you haven't already:

```bash
git add .
git commit -m "Add Netlify deployment configuration"
git push origin main
```

### 5. Deploy to Netlify

1. Go to https://app.netlify.com
2. Click **Add new site** → **Import an existing project**
3. Click **GitHub** and authorize Netlify if needed
4. Select your `cell-tower-tracker` repository
5. Build settings should be auto-detected from `netlify.toml`:
   - Build command: (leave empty or default)
   - Publish directory: `public`
   - Functions directory: `netlify/functions`
6. Click **Deploy site**

### 6. Configure Environment Variables

1. In Netlify, go to **Site settings** → **Environment variables**
2. Click **Add a variable**
3. Add first variable:
   - Key: `SUPABASE_URL`
   - Value: Your Supabase Project URL from step 3
   - Click **Create variable**
4. Click **Add a variable** again
5. Add second variable:
   - Key: `SUPABASE_ANON_KEY`
   - Value: Your Supabase anon public key from step 3
   - Click **Create variable**

### 7. Trigger Redeploy

1. Go to **Deploys** tab
2. Click **Trigger deploy** → **Deploy site**
3. Wait for deployment to complete (~1 minute)

### 8. Test Your Site

1. Click on the site URL (looks like `random-name-123456.netlify.app`)
2. The site should load with the map
3. Try adding a test tower:
   - Go to "Contribute" tab
   - Click on the map to set a location
   - Fill in at least one network or technology
   - Click "Submit Tower Data"
4. Go back to "Map View" and you should see your tower!

## Custom Domain (Optional)

1. In Netlify, go to **Domain settings**
2. Click **Add custom domain**
3. Follow the instructions to configure your DNS

## Troubleshooting

### Map loads but shows "0 towers"

**Problem**: Environment variables not set or database not initialized

**Solution**:
1. Check Netlify environment variables are set correctly
2. Go to Supabase and run the schema SQL again
3. Check Supabase table browser - you should see sample data
4. Redeploy the site in Netlify

### "Missing Supabase environment variables" error

**Problem**: Environment variables not configured in Netlify

**Solution**:
1. Go to Netlify Site settings → Environment variables
2. Add both `SUPABASE_URL` and `SUPABASE_ANON_KEY`
3. Trigger a new deploy

### Functions returning 500 errors

**Problem**: Usually database connection or permissions

**Solution**:
1. Check Netlify function logs: **Functions** tab → Click on function → **Logs**
2. Verify Supabase credentials are correct
3. Check that Row Level Security policies are created (run schema SQL)
4. Verify Supabase project is active (not paused due to inactivity)

### Can't add towers - gets error

**Problem**: Database policies or schema not set up

**Solution**:
1. Go to Supabase SQL Editor
2. Run this to check if table exists:
   ```sql
   SELECT * FROM towers LIMIT 1;
   ```
3. If error, run the full `supabase-schema.sql` again

### Site deployed but shows blank page

**Problem**: Frontend not building or wrong publish directory

**Solution**:
1. Check `netlify.toml` has `publish = "public"`
2. Verify `public/index.html` exists in your repository
3. Check Netlify deploy logs for errors

## Monitoring

### Check Function Logs

1. Netlify dashboard → **Functions**
2. Click on any function
3. View logs and invocation count

### Check Database Usage

1. Supabase dashboard → **Database** → **Roles**
2. View connection count and activity

### Check Site Analytics

1. Netlify dashboard → **Analytics** (may require upgrade)
2. Or use Google Analytics by adding tracking code to `index.html`

## Updating the Site

To update your deployed site:

```bash
# Make your changes
git add .
git commit -m "Your update message"
git push origin main
```

Netlify will automatically detect the push and redeploy.

## Cost Considerations

### Free Tier Limits

**Netlify Free Tier:**
- 100 GB bandwidth/month
- 300 build minutes/month
- 125,000 function invocations/month
- Unlimited sites

**Supabase Free Tier:**
- 500 MB database space
- 50 GB bandwidth/month
- 2 GB file storage
- Up to 50,000 monthly active users

Both free tiers are generous and should handle most use cases!

## Security Recommendations

### 1. Restrict Database Access (Production)

If you want to restrict who can add towers:

1. Go to Supabase **Authentication** → **Policies**
2. Modify the INSERT policy to require authentication
3. Implement Supabase Auth in your frontend

### 2. Add API Rate Limiting

Consider adding rate limiting to prevent abuse:

1. Use Netlify's built-in rate limiting
2. Or implement rate limiting in your functions using Supabase

### 3. Input Validation

The functions already include basic validation, but consider adding:
- Coordinate range validation (lat: -90 to 90, lon: -180 to 180)
- String length limits
- HTML sanitization for user inputs

## Support

If you run into issues:

1. Check this troubleshooting guide first
2. Review Netlify function logs
3. Check Supabase database logs
4. Open an issue on GitHub with:
   - Error message
   - Steps to reproduce
   - Screenshots if applicable

Happy deploying!
