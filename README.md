# Cell Tower Tracker

A crowdsourced cell tower tracking website that allows users to contribute and visualize cellular network tower data. Built for **Netlify** with serverless functions and **Supabase** database.

## Features

- **Interactive Map**: Visualize cell towers on an interactive map using Leaflet
- **User Contributions**: Allow users to contribute tower data including location, network, technology, and signal information
- **Data Filtering**: Filter towers by network provider and technology (5G, LTE, etc.)
- **Statistics Dashboard**: View network statistics and tower distribution
- **Serverless API**: Netlify Functions for scalable backend
- **Cloud Database**: Supabase PostgreSQL database
- **Easy Deployment**: One-click deploy to Netlify

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Netlify Serverless Functions
- **Database**: Supabase (PostgreSQL)
- **Hosting**: Netlify
- **Mapping**: Leaflet.js with OpenStreetMap tiles

## Quick Deploy to Netlify

### Prerequisites

1. A [Netlify](https://netlify.com) account (free)
2. A [Supabase](https://supabase.com) account (free)

### Step 1: Set Up Supabase Database

1. Go to [Supabase](https://app.supabase.com) and create a new project
2. Wait for your database to be provisioned (takes ~2 minutes)
3. Go to the **SQL Editor** in your Supabase dashboard
4. Copy the contents of `supabase-schema.sql` and run it in the SQL Editor
5. Go to **Project Settings** → **API** and copy:
   - Project URL (e.g., `https://xxxxx.supabase.co`)
   - `anon` `public` API key

### Step 2: Deploy to Netlify

#### Option A: Deploy from Git

1. Push this repository to GitHub
2. Go to [Netlify](https://app.netlify.com)
3. Click **Add new site** → **Import an existing project**
4. Connect your GitHub account and select this repository
5. Build settings are automatically detected from `netlify.toml`
6. Click **Deploy site**

#### Option B: Deploy with Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Initialize Netlify site
netlify init

# Deploy
netlify deploy --prod
```

### Step 3: Configure Environment Variables

1. In your Netlify dashboard, go to **Site settings** → **Environment variables**
2. Add the following variables:
   - `SUPABASE_URL`: Your Supabase project URL
   - `SUPABASE_ANON_KEY`: Your Supabase anon/public key
3. Redeploy your site (or it will redeploy automatically)

### Step 4: Test Your Site

Your site is now live! Visit the URL provided by Netlify.

## Local Development

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cell-tower-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Supabase credentials:
   ```
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key-here
   ```

4. **Set up Supabase database**
   - Go to your Supabase SQL Editor
   - Run the SQL in `supabase-schema.sql`

5. **Start local development server**
   ```bash
   npm run dev
   ```

   This will start Netlify Dev at `http://localhost:8888`

## Usage

### Map View

- View all cell towers on an interactive map
- Click on markers to see detailed tower information
- Filter towers by network provider or technology
- Zoom and pan to explore different areas

### Contributing Data

1. Navigate to the "Contribute" tab
2. Click on the map to select tower location or enter coordinates manually
3. Fill in tower details:
   - **Required**: Latitude and Longitude
   - **Optional**: Network, Technology, Cell ID, LAC, MCC, MNC, Signal Strength, Frequency, Address, Notes
4. Submit your contribution

### Tower List

- View all towers in a table format
- See detailed information for each tower
- Track contribution sources (user vs. cellmapper vs. sample)

### Statistics

- Total tower count
- Breakdown by network provider
- Breakdown by technology (5G, LTE, 4G, 3G, etc.)

## API Endpoints

All API endpoints are serverless functions deployed on Netlify.

### Get All Towers
```
GET /api/towers
Query Parameters:
  - network: Filter by network provider
  - technology: Filter by technology type
  - verified: Filter by verification status (true/false)

Response: {
  towers: [...],
  count: number
}
```

### Add New Tower
```
POST /api/towers
Body: {
  latitude: number (required),
  longitude: number (required),
  cell_id: string,
  lac: string,
  mcc: string,
  mnc: string,
  network: string,
  signal_strength: number,
  technology: string,
  frequency: string,
  address: string,
  notes: string,
  contributor_name: string,
  contributor_email: string
}

Response: {
  message: string,
  id: number,
  tower: {...}
}
```

### Get Tower by ID
```
GET /api/towers/:id
Response: { tower object }
```

### Update Tower
```
PUT /api/towers/:id
Body: { fields to update }
Response: {
  message: string,
  tower: {...}
}
```

### Delete Tower
```
DELETE /api/towers/:id
Response: {
  message: string
}
```

### Get Statistics
```
GET /api/stats
Response: {
  total_towers: number,
  by_network: [{network, count}],
  by_technology: [{technology, count}]
}
```

## Database Schema

The Supabase database uses PostgreSQL with the following schema:

### Towers Table
- `id`: BIGSERIAL PRIMARY KEY
- `cell_id`: TEXT - Cell identifier
- `lac`: TEXT - Location Area Code
- `mcc`: TEXT - Mobile Country Code
- `mnc`: TEXT - Mobile Network Code
- `network`: TEXT - Network provider name
- `latitude`: DOUBLE PRECISION - Tower latitude (required)
- `longitude`: DOUBLE PRECISION - Tower longitude (required)
- `signal_strength`: INTEGER - Signal strength in dBm
- `technology`: TEXT - Network technology (5G, LTE, etc.)
- `frequency`: TEXT - Frequency band
- `address`: TEXT - Physical address
- `notes`: TEXT - Additional notes
- `contributor_name`: TEXT - Contributor's name
- `contributor_email`: TEXT - Contributor's email
- `source`: TEXT - Data source (default: 'user')
- `created_at`: TIMESTAMPTZ - Timestamp (auto)
- `verified`: BOOLEAN - Verification status (default: false)

## Project Structure

```
cell-tower-tracker/
├── public/
│   ├── index.html         # Main HTML file
│   ├── styles.css         # Stylesheet
│   └── app.js             # Frontend JavaScript
├── netlify/
│   └── functions/
│       ├── utils/
│       │   └── db.js      # Supabase utility functions
│       ├── towers.js      # Get all towers, create tower
│       ├── towers-id.js   # Get/update/delete single tower
│       └── stats.js       # Get statistics
├── netlify.toml           # Netlify configuration
├── supabase-schema.sql    # Database schema
├── package.json           # Dependencies
├── .env.example           # Environment variables template
├── .gitignore            # Git ignore rules
└── README.md             # This file
```

## Environment Variables

Required environment variables for Netlify:

```
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=your-anon-public-key
```

## Supabase Setup

The database includes:
- Row Level Security (RLS) enabled
- Public read/write policies (you can restrict these later)
- Indexes for better query performance
- Sample data for testing

### Securing Your Database

By default, the database allows public read and write access. To restrict access:

1. Go to **Authentication** → **Policies** in Supabase
2. Modify the RLS policies to require authentication
3. Implement user authentication in your app

## Troubleshooting

### Functions not working
- Check that environment variables are set in Netlify
- Check the Netlify function logs in the dashboard
- Ensure Supabase credentials are correct

### Database connection errors
- Verify your Supabase project is active
- Check that the API key hasn't been revoked
- Ensure the database schema has been created

### Map not loading
- Check browser console for errors
- Ensure you have internet connection (for map tiles)
- Verify Leaflet.js is loading from CDN

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for your own purposes.

## Cellmapper Integration

This project provides a framework for cellmapper data integration. The scraper is for educational purposes only.

**IMPORTANT**: Before scraping cellmapper.net:
1. Review their `robots.txt` file
2. Check their Terms of Service
3. Request permission for bulk data access
4. Consider using their official API if available
5. Respect rate limits and be a good internet citizen

## Future Enhancements

- User authentication with Supabase Auth
- Tower verification system
- Coverage heat maps
- Mobile app integration
- Real-time signal strength mapping
- Photo uploads for tower locations
- Community voting on data accuracy
- Export data in various formats (CSV, JSON, KML)
- Advanced filtering and search
- Email notifications for nearby towers

## Support

For issues or questions:
- Open an issue on GitHub
- Check Netlify documentation: https://docs.netlify.com
- Check Supabase documentation: https://supabase.com/docs

## Credits

- Built with [Netlify](https://netlify.com)
- Database by [Supabase](https://supabase.com)
- Maps by [Leaflet](https://leafletjs.com) and [OpenStreetMap](https://openstreetmap.org)
