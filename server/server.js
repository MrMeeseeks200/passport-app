require('dotenv').config();

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const app = express();

// Enable CORS for all routes
app.use(cors());
const PORT = process.env.PORT || 5000;

// RapidAPI credentials from environment
const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST;
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;

if (!RAPIDAPI_HOST || !RAPIDAPI_KEY) {
    console.error('❌ Error: RAPIDAPI_HOST and RAPIDAPI_KEY must be set in .env file');
    process.exit(1);
}

// Directory to store cached passport files
const CACHE_DIR = path.join(__dirname, '../public/cache');

// Ensure cache directory exists
if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    console.log('✓ Created cache directory:', CACHE_DIR);
}

/**
 * Check if a file exists and is within the current calendar month
 */
function isFileValid(filePath) {
    if (!fs.existsSync(filePath)) {
        return false;
    }

    try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (!data.meta || !data.meta.generated_at) {
            return false;
        }

        const fileDate = new Date(data.meta.generated_at);
        const now = new Date();

        // Check if same year and month
        const sameMonth =
            fileDate.getFullYear() === now.getFullYear() &&
            fileDate.getMonth() === now.getMonth();

        return sameMonth;
    } catch (error) {
        console.error('Error reading passport file:', error);
        return false;
    }
}

/**
 * Fetch passport data from RapidAPI
 */
async function fetchFromAPI(passportCode) {
    try {
        const response = await axios.post(
            'https://visa-requirement.p.rapidapi.com/v2/visa/map',
            { passport: passportCode },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'X-RapidAPI-Host': RAPIDAPI_HOST,
                    'X-RapidAPI-Key': RAPIDAPI_KEY,
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(`Error fetching from API for ${passportCode}:`, error.message);
        throw error;
    }
}

/**
 * Save passport data to file
 */
function saveToFile(passportCode, data) {
    const filePath = path.join(CACHE_DIR, `${passportCode.toLowerCase()}-local.json`);
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
        console.log(`✓ Saved passport data for ${passportCode} to ${filePath}`);
        return filePath;
    } catch (error) {
        console.error(`Error saving passport file for ${passportCode}:`, error);
        throw error;
    }
}

/**
 * Load or fetch passport data with caching logic
 */
async function loadPassportData(passportCode) {
    const lowercodeCode = passportCode.toLowerCase();
    const filePath = path.join(CACHE_DIR, `${lowercodeCode}-local.json`);

    // Check if we have a valid cached file
    if (isFileValid(filePath)) {
        console.log(`✓ Using cached file for ${passportCode}`);
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }

    // File doesn't exist or is outdated, fetch from API
    console.log(`📥 Fetching ${passportCode} from API...`);
    const data = await fetchFromAPI(passportCode);

    // Save to file
    saveToFile(passportCode, data);

    return data;
}

/**
 * API endpoint to get passport data
 */
app.get('/api/passport/:code', async (req, res) => {
    try {
        const passportCode = req.params.code.toUpperCase();
        const data = await loadPassportData(passportCode);
        res.json(data);
    } catch (error) {
        console.error(`Error in /api/passport/${req.params.code}:`, error.message);
        res.status(500).json({
            error: `Failed to load passport data for ${req.params.code}`,
            message: error.message,
        });
    }
});

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`\n🚀 Passport API server running on http://localhost:${PORT}`);
    console.log(`📁 Cache directory: ${CACHE_DIR}\n`);
});
