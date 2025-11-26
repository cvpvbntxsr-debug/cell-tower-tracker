# Cell Tower Tracker

A crowdsourced cell tower tracking website that allows users to contribute and visualize cellular network tower data. This project integrates with cellmapper data and provides an interactive map interface for tracking cell towers across different networks.

## Features

- **Interactive Map**: Visualize cell towers on an interactive map using Leaflet
- **User Contributions**: Allow users to contribute tower data including location, network, technology, and signal information
- **Data Filtering**: Filter towers by network provider and technology (5G, LTE, etc.)
- **Statistics Dashboard**: View network statistics and tower distribution
- **RESTful API**: Complete API for managing tower data
- **Data Scraper**: Import sample data and potentially scrape cellmapper data (with proper authorization)
- **SQLite Database**: Lightweight database for storing tower information

## Tech Stack

- **Backend**: Node.js, Express
- **Database**: SQLite3
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Mapping**: Leaflet.js with OpenStreetMap tiles
- **Data Scraping**: Axios, Cheerio

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cell-tower-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   ```bash
   cp .env.example .env
   ```

4. **Initialize database with sample data** (optional)
   ```bash
   npm run scrape -- --sample
   ```

5. **Start the server**
   ```bash
   npm start
   ```

   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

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
   - Required: Latitude and Longitude
   - Optional: Network, Technology, Cell ID, LAC, MCC, MNC, Signal Strength, Frequency, Address, Notes
4. Submit your contribution

### Tower List

- View all towers in a sortable table format
- See detailed information for each tower
- Track contribution sources (user vs. cellmapper)

### Statistics

- Total tower count
- Breakdown by network provider
- Breakdown by technology (5G, LTE, 4G, 3G, etc.)

## API Endpoints

### Get All Towers
```
GET /api/towers
Query Parameters:
  - network: Filter by network provider
  - technology: Filter by technology
  - verified: Filter by verification status (true/false)
```

### Get Tower by ID
```
GET /api/towers/:id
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
```

### Update Tower
```
PUT /api/towers/:id
Body: {
  // Any fields to update
}
```

### Delete Tower
```
DELETE /api/towers/:id
```

### Get Statistics
```
GET /api/stats
```

## Data Scraping

The project includes a scraper for importing data. Currently, it includes sample data functionality.

### Import Sample Data
```bash
npm run scrape -- --sample
```

### Cellmapper Integration

**IMPORTANT**: The cellmapper scraper is for educational purposes only. Before scraping cellmapper.net:

1. Review their `robots.txt` file
2. Check their Terms of Service
3. Request permission for bulk data access
4. Consider using their official API if available
5. Respect rate limits and be a good internet citizen

The scraper includes built-in delays and user-agent identification to be respectful of the service.

## Database Schema

### Towers Table
- `id`: Primary key
- `cell_id`: Cell identifier
- `lac`: Location Area Code
- `mcc`: Mobile Country Code
- `mnc`: Mobile Network Code
- `network`: Network provider name
- `latitude`: Tower latitude
- `longitude`: Tower longitude
- `signal_strength`: Signal strength in dBm
- `technology`: Network technology (5G, LTE, etc.)
- `frequency`: Frequency band
- `address`: Physical address
- `notes`: Additional notes
- `contributor_name`: Contributor's name
- `contributor_email`: Contributor's email
- `source`: Data source (user/cellmapper)
- `created_at`: Timestamp
- `verified`: Verification status

## Project Structure

```
cell-tower-tracker/
├── public/
│   ├── index.html      # Main HTML file
│   ├── styles.css      # Stylesheet
│   └── app.js          # Frontend JavaScript
├── server.js           # Express server
├── scraper.js          # Data scraper
├── package.json        # Dependencies
├── .env.example        # Environment variables template
├── .gitignore         # Git ignore rules
└── README.md          # This file
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for your own purposes.

## Disclaimer

This project is for educational and research purposes. Always respect the terms of service and privacy policies of data sources. The cellmapper scraping functionality should only be used with proper authorization.

## Future Enhancements

- User authentication and accounts
- Tower verification system
- Coverage heat maps
- Mobile app integration
- Real-time signal strength mapping
- Integration with official carrier APIs
- Photo uploads for tower locations
- Community voting on data accuracy
- Export data in various formats (CSV, JSON, KML)
- Advanced filtering and search

## Support

For issues, questions, or contributions, please open an issue on the GitHub repository.
