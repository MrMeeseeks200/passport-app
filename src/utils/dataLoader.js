// Passport strength hierarchy: lower number = stronger
const STRENGTH_HIERARCHY = {
    green: 0,
    yellow: 1,
    orange: 2,
    red: 3,
};

const COLOR_MAP = {
    green: '#22c55e',    // Green
    yellow: '#eab308',   // Yellow
    orange: '#f97316',   // Orange
    red: '#ef4444',      // Red
};

export async function loadPassportData(passportCode) {
    try {
        const lowerCode = passportCode.toLowerCase();
        console.log(`Fetching: /api/passport/${lowerCode}`);

        // Call backend API which handles caching and API calls
        const response = await fetch(`http://localhost:5000/api/passport/${lowerCode}`);

        if (!response.ok) {
            const text = await response.text();
            console.error(`Failed to load ${lowerCode}: HTTP ${response.status}`);
            console.error(`Response preview: ${text.substring(0, 200)}`);
            return null;
        }

        const data = await response.json();
        console.log(`✓ Loaded ${lowerCode} successfully`);
        return data;
    } catch (error) {
        console.error(`Error loading passport data for ${passportCode}:`, error);
        return null;
    }
}

export async function loadDestinations() {
    try {
        const url = '/destinations-local.json';
        console.log(`Fetching: ${url}`);
        const response = await fetch(url);
        if (!response.ok) {
            console.error(`Failed to load destinations: HTTP ${response.status}`);
            return [];
        }
        const data = await response.json();
        console.log(`✓ Loaded destinations (${data.data.length} countries)`);
        return data.data;
    } catch (error) {
        console.error('Failed to load destinations:', error);
        return [];
    }
}

export async function loadPassports() {
    try {
        const url = '/passports-local.json';
        console.log(`Fetching: ${url}`);
        const response = await fetch(url);
        if (!response.ok) {
            console.error(`Failed to load passports: HTTP ${response.status}`);
            return [];
        }
        const data = await response.json();
        console.log(`✓ Loaded passports (${data.data.length} passports)`);
        return data.data;
    } catch (error) {
        console.error('Failed to load passports:', error);
        return [];
    }
}

/**
 * Parse color strings into object with country codes
 */
function parseColorData(colorString) {
    if (!colorString) return new Set();
    return new Set(colorString.split(',').map(c => c.trim()));
}

/**
 * Convert blue category to orange for display
 */
function normalizeColor(color) {
    return color === 'blue' ? 'orange' : color;
}

/**
 * Get the strength of a passport for a destination country
 */
export function getPassportStrength(passportData, destinationCode) {
    if (!passportData) return null;

    // Handle both wrapped and unwrapped data formats
    const colors = passportData.colors || (passportData.data && passportData.data.colors);
    if (!colors) return null;

    for (const [color, countries] of Object.entries(colors)) {
        const countrySet = parseColorData(countries);
        if (countrySet.has(destinationCode)) {
            return normalizeColor(color);
        }
    }

    return null;
}

/**
 * Get combined strength from multiple passports (strongest wins)
 */
export function getCombinedStrength(strengths) {
    if (!strengths || strengths.length === 0) return null;

    const validStrengths = strengths.filter(s => s !== null);
    if (validStrengths.length === 0) return null;

    // Sort by hierarchy - lower number = stronger
    const sorted = validStrengths.sort(
        (a, b) => STRENGTH_HIERARCHY[a] - STRENGTH_HIERARCHY[b]
    );

    return sorted[0]; // Return the strongest
}

/**
 * Calculate color totals for selected passports
 */
export function calculateColorTotals(passportDataList, destinations) {
    const totals = {
        green: 0,
        yellow: 0,
        orange: 0,
        red: 0,
    };

    destinations.forEach(destination => {
        const strengths = passportDataList.map(data =>
            getPassportStrength(data, destination.iso_alpha2)
        );
        const combined = getCombinedStrength(strengths);

        if (combined) {
            totals[combined]++;
        }
    });

    return totals;
}

/**
 * Get detailed breakdown for a destination from selected passports
 */
export function getDestinationBreakdown(passportDataList, destinationCode, passportList) {
    const breakdown = passportDataList.map((data, index) => ({
        passport: passportList[index],
        strength: getPassportStrength(data, destinationCode),
    }));

    return breakdown;
}

export { STRENGTH_HIERARCHY, COLOR_MAP, STRENGTH_HIERARCHY as COLOR_STRENGTH };
