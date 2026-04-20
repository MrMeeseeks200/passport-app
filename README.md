# Passport Visa Strength Analyzer

A React application that visualizes visa strength across multiple passports on an interactive world map.

## Features

- **Multi-Passport Selection**: Select multiple country passports to compare visa advantages
- **Interactive World Map**: Color-coded countries based on combined visa strength
- **Strength Hierarchy**: 
  - 🟢 Green (best access)
  - 🟡 Yellow (moderate access)
  - 🟠 Orange (limited access)
  - 🔴 Red (restricted access)
- **Combined Strength Calculation**: When multiple passports are selected, the map shows the strongest visa option for each destination
- **Color Distribution Statistics**: See total count of each visa category for selected passports
- **Detailed Breakdown**: Hover or click on countries to see individual passport strength for that destination

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

1. Navigate to the app directory:
```bash
cd app
```

2. Install dependencies:
```bash
npm install
```

3. Ensure the JSON data files are accessible. The app expects the following files in the `public` folder:
   - `au-local.json`
   - `ca-local.json`
   - `gb-local.json`
   - `es-local.json`
   - `nz-local.json`
   - `destinations-local.json`
   - `passports-local.json`

   Copy these from the parent directory to the `public` folder if not already there:
```bash
cp ../*.json public/
```

## Running the App

Start the development server:
```bash
npm start
```

The app will open in your browser at [http://localhost:3000](http://localhost:3000).

## How to Use

1. **Select Passports**: Check the boxes in the "Select Passports" section to choose which country passports to compare
2. **View the Map**: The world map displays with countries color-coded based on the combined visa strength
3. **Analyze Colors**: 
   - Each color represents visa strength for that destination
   - When multiple passports are selected, the strongest visa option is shown
4. **Click on Countries**: Click any country on the map to see how each of your selected passports rates for entry to that country
5. **View Statistics**: The "Visa Strength Distribution" section shows the count of countries in each category

## Data Format

The app expects JSON files with the following structure:

### Passport File (e.g., au-local.json):
```json
{
  "data": {
    "passport": "AU",
    "colors": {
      "green": "AD,AE,AG,...",
      "yellow": "CA,CI,GB,...",
      "blue": "AF,AZ,BD,...",
      "red": "AU,CF,CG,..."
    }
  },
  "meta": {
    "version": "2.0",
    "generated_at": "..."
  }
}
```

### Destinations File (destinations-local.json):
```json
{
  "data": [
    {
      "iso_alpha2": "AF",
      "iso_alpha3": "AFG",
      "name": "Afghanistan"
    },
    ...
  ]
}
```

### Passports File (passports-local.json):
```json
{
  "data": [
    {
      "iso_alpha2": "AU",
      "iso_alpha3": "AUS",
      "name": "Australia"
    },
    ...
  ]
}
```

## Technical Stack

- **React 18**: UI framework
- **CSS Modules**: Component-scoped styling
- **Leaflet/GeoJSON**: Map visualization
- **Axios**: HTTP client for data fetching

## Building for Production

Create a production build:
```bash
npm run build
```

The optimized build will be in the `build/` directory.

## Troubleshooting

- **Map not displaying**: Ensure GeoJSON files are accessible. The app fetches world country data from a GitHub repository.
- **No data showing**: Check that all JSON files are in the `public` folder and properly formatted
- **Countries not colored**: Verify that country codes in the JSON files match ISO Alpha-2 standards

## License

MIT
