import React, { useState, useEffect } from 'react';
import { FiSearch } from 'react-icons/fi';

/**
 * SearchBar Component
 * @param {Object} props
 * @param {Function} props.onSearch - Search handler
 * @param {string} props.placeholder - Placeholder text
 * @param {string} props.value - Controlled value
 */
const SearchBar = ({ onSearch, placeholder = 'Search...', value = '' }) => {
  const [searchTerm, setSearchTerm] = useState(value);

  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onSearch) {
        onSearch(searchTerm);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, onSearch]);

  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <FiSearch className="text-gray-400" size={20} />
      </div>
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={placeholder}
        className="input-field pl-10"
      />
    </div>
  );
};

export default SearchBar;
