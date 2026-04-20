import React, { useState, useEffect, useRef } from 'react';
import styles from './CountrySelector.module.css';

export function CountrySelector({ passports, selectedPassports, onSelectionChange, loading }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [filteredPassports, setFilteredPassports] = useState([]);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Filter passports based on search term
  useEffect(() => {
    const filtered = passports.filter(
      passport =>
        (passport.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          passport.iso_alpha2.toLowerCase().includes(searchTerm.toLowerCase())) &&
        !selectedPassports.includes(passport.iso_alpha2)
    );
    setFilteredPassports(filtered);
  }, [searchTerm, passports, selectedPassports]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectPassport = (passportCode) => {
    onSelectionChange([...selectedPassports, passportCode]);
    setSearchTerm('');
    setIsOpen(false);
  };

  const handleRemovePassport = (passportCode) => {
    onSelectionChange(selectedPassports.filter(p => p !== passportCode));
  };

  const getPassportName = (code) => {
    const passport = passports.find(p => p.iso_alpha2 === code);
    return passport ? passport.name : code;
  };

  if (loading) {
    return <div className={styles.selector}>Loading passports...</div>;
  }

  return (
    <div className={styles.selector} ref={containerRef}>
      <h3>Select Passports to Compare</h3>
      
      <div className={styles.selectedChips}>
        {selectedPassports.length === 0 ? (
          <span className={styles.placeholder}>Select passports...</span>
        ) : (
          selectedPassports.map(code => (
            <div key={code} className={styles.chip}>
              <span>{getPassportName(code)} ({code})</span>
              <button
                className={styles.chipRemove}
                onClick={() => handleRemovePassport(code)}
                aria-label={`Remove ${code}`}
              >
                ×
              </button>
            </div>
          ))
        )}
        <input
          ref={inputRef}
          type="text"
          placeholder={selectedPassports.length === 0 ? "Search countries..." : "Add more..."}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className={styles.searchInput}
        />
      </div>

      {isOpen && filteredPassports.length > 0 && (
        <div className={styles.dropdown}>
          {filteredPassports.map(passport => (
            <div
              key={passport.iso_alpha2}
              className={styles.option}
              onClick={() => handleSelectPassport(passport.iso_alpha2)}
            >
              <div className={styles.optionContent}>
                <span className={styles.optionName}>{passport.name}</span>
                <span className={styles.optionCode}>{passport.iso_alpha2}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {isOpen && filteredPassports.length === 0 && searchTerm && (
        <div className={styles.noResults}>
          No passports found matching "{searchTerm}"
        </div>
      )}
    </div>
  );
}

export default CountrySelector;
