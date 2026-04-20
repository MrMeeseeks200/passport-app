import React from 'react';
import styles from './ColorStats.module.css';
import { COLOR_MAP } from '../utils/dataLoader';

const EXTENDED_COLOR_MAP = {
    ...COLOR_MAP,
    blue: '#3b82f6', // Blue for passport countries
};

const COLOR_DESCRIPTIONS = {
    blue: 'Passport Country',
    green: 'Visa not required, Freedom of movement',
    yellow: 'eTA, Visa Waiver Registration',
    orange: 'Visa on Arrival or eVisa',
    red: 'Visa required, Online visa required, Not admitted',
};

export function ColorStats({ totals, breakdown, selectedCountryName = null, selectedCountryCode = null, selectedPassports = [], selectedPassportCount = 0 }) {
    return (
        <div className={styles.statsContainer}>
            <div className={styles.totalSection}>
                <h3>Visa Strength Distribution</h3>
                <div className={styles.colorGrid}>
                    {selectedPassportCount > 0 && (
                        <div key="blue" className={styles.colorCard}>
                            <div
                                className={styles.colorBox}
                                style={{ backgroundColor: EXTENDED_COLOR_MAP.blue }}
                            />
                            <div className={styles.colorLabel}>
                                <span className={styles.colorName}>Blue</span>
                                <span className={styles.colorDescription}>{COLOR_DESCRIPTIONS.blue}</span>
                                <span className={styles.colorCount}>{selectedPassportCount} {selectedPassportCount === 1 ? 'passport country' : 'passport countries'}</span>
                            </div>
                        </div>
                    )}
                    {Object.entries(totals).map(([color, count]) => (
                        <div key={color} className={styles.colorCard}>
                            <div
                                className={styles.colorBox}
                                style={{ backgroundColor: COLOR_MAP[color] }}
                            />
                            <div className={styles.colorLabel}>
                                <span className={styles.colorName}>{color.charAt(0).toUpperCase() + color.slice(1)}</span>
                                <span className={styles.colorDescription}>{COLOR_DESCRIPTIONS[color]}</span>
                                <span className={styles.colorCount}>{count} countries</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {breakdown && breakdown.length > 0 && (
                <div className={styles.breakdownSection}>
                    <h3>Passport Strength for {selectedCountryName}</h3>
                    <div className={styles.breakdownList}>
                        {breakdown.map((item, idx) => {
                            // Safety check - item or passport might be undefined
                            if (!item || !item.passport) {
                                return null;
                            }

                            // Check if this passport IS the selected country (and it's a passport country)
                            const isSelectedPassportCountry = item.passport.iso_alpha2 === selectedCountryCode;

                            let displayStrength, displayColor, displayTextColor;

                            if (isSelectedPassportCountry && selectedPassports.includes(selectedCountryCode)) {
                                // Only this specific passport shows blue
                                displayStrength = 'Passport Country';
                                displayColor = '#3b82f6';
                                displayTextColor = 'white';
                            } else if (item.strength) {
                                // Other passports show their visa strength
                                displayStrength = item.strength.toUpperCase();
                                displayColor = COLOR_MAP[item.strength];
                                displayTextColor = 'white';
                            } else {
                                // No strength found
                                displayStrength = 'N/A';
                                displayColor = '#ddd';
                                displayTextColor = '#666';
                            }

                            return (
                                <div key={idx} className={styles.breakdownItem}>
                                    <span className={styles.passportName}>
                                        {item.passport.name} ({item.passport.iso_alpha2})
                                    </span>
                                    <div className={styles.strengthBadge} style={{ backgroundColor: displayColor, color: displayTextColor }}>
                                        {displayStrength}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

export default ColorStats;
