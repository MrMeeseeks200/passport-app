import React, { useState, useEffect } from 'react';
import styles from './App.module.css';
import CountrySelector from './components/CountrySelector';
import VisaMap from './components/VisaMap';
import ColorStats from './components/ColorStats';
import {
    loadPassportData,
    loadDestinations,
    loadPassports,
    calculateColorTotals,
    getDestinationBreakdown,
} from './utils/dataLoader';

function App() {
    const [passports, setPassports] = useState([]);
    const [destinations, setDestinations] = useState([]);
    const [selectedPassports, setSelectedPassports] = useState(['AU']);
    const [passportDataList, setPassportDataList] = useState([]);
    const [hoveredCountry, setHoveredCountry] = useState(null);
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [colorTotals, setColorTotals] = useState({ green: 0, yellow: 0, orange: 0, red: 0 });
    const [breakdown, setBreakdown] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load initial data
    useEffect(() => {
        async function initializeData() {
            setLoading(true);
            try {
                const [passportsList, destinationsList] = await Promise.all([
                    loadPassports(),
                    loadDestinations(),
                ]);

                setPassports(passportsList);
                setDestinations(destinationsList);
            } catch (error) {
                console.error('Failed to initialize app:', error);
            } finally {
                setLoading(false);
            }
        }

        initializeData();
    }, []);

    // Load passport data for selected passports and update colors
    useEffect(() => {
        async function loadSelectedPassports() {
            if (selectedPassports.length === 0) {
                setPassportDataList([]);
                return;
            }

            const dataList = await Promise.all(
                selectedPassports.map(code => loadPassportData(code))
            );
            const validData = dataList.filter(data => data !== null);
            setPassportDataList(validData);

            // Recalculate color totals
            if (validData.length > 0) {
                const totals = calculateColorTotals(validData, destinations);
                setColorTotals(totals);
            }

            // Clear breakdown if no selected country
            setSelectedCountry(null);
            setBreakdown(null);
        }

        if (destinations.length > 0) {
            loadSelectedPassports();
        }
    }, [selectedPassports, destinations]);

    // Update breakdown when country is selected/hovered
    useEffect(() => {
        if (selectedCountry && passportDataList.length > 0) {
            const selectedCountryData = destinations.find(
                d => d.iso_alpha2 === selectedCountry
            );
            if (selectedCountryData) {
                const passportObjects = selectedPassports
                    .map(code => passports.find(p => p.iso_alpha2 === code))
                    .filter(p => p !== undefined); // Filter out undefined passports

                const breakdownData = getDestinationBreakdown(
                    passportDataList,
                    selectedCountry,
                    passportObjects
                );
                setBreakdown(breakdownData);
            }
        } else {
            setBreakdown(null);
        }
    }, [selectedCountry, passportDataList, selectedPassports, passports, destinations]);

    const handleCountrySelect = (countryCode) => {
        setSelectedCountry(countryCode);
    };

    const selectedCountryName = selectedCountry
        ? destinations.find(d => d.iso_alpha2 === selectedCountry)?.name
        : null;

    return (
        <div className={styles.app}>
            <header className={styles.header}>
                <h1>Passport Visa Strength Analyzer</h1>
                <p>Compare visa strength across multiple passports</p>
            </header>

            <div className={styles.container}>
                <CountrySelector
                    passports={passports}
                    selectedPassports={selectedPassports}
                    onSelectionChange={setSelectedPassports}
                    loading={loading}
                />

                {loading && (
                    <div className={styles.message}>
                        Loading data...
                    </div>
                )}

                {!loading && selectedPassports.length > 0 && passportDataList.length === 0 && (
                    <div className={styles.errorMessage}>
                        ⚠️ Unable to load passport data. Please check the console for errors and ensure all JSON files are in the public folder.
                    </div>
                )}

                {!loading && selectedPassports.length === 0 && (
                    <div className={styles.message}>
                        ← Select at least one passport to get started
                    </div>
                )}

                {passportDataList.length > 0 && (
                    <>
                        <VisaMap
                            passportDataList={passportDataList}
                            destinations={destinations}
                            hoveredCountry={hoveredCountry}
                            onHoverCountry={setHoveredCountry}
                            onSelectCountry={handleCountrySelect}
                            selectedPassports={selectedPassports}
                            passportList={selectedPassports.map(code =>
                                passports.find(p => p.iso_alpha2 === code)
                            )}
                        />

                        <ColorStats
                            totals={colorTotals}
                            breakdown={breakdown}
                            selectedCountryName={selectedCountryName}
                            selectedCountryCode={selectedCountry}
                            selectedPassports={selectedPassports}
                            selectedPassportCount={selectedPassports.length}
                        />
                    </>
                )}
            </div>
        </div>
    );
}

export default App;
