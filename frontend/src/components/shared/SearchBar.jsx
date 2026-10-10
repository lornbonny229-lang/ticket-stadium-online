import React, { useState, useEffect } from 'react';
import { IoSearchOutline } from 'react-icons/io5';

/**
 * SearchBar component with debounced input
 * @param {function} onSearch - Callback function with search query
 * @param {string} placeholder - Input placeholder text
 * @param {number} debounceMs - Debounce delay in milliseconds (default: 300)
 */
const SearchBar = ({ onSearch, placeholder = 'Search...', debounceMs = 300 }) => {
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onSearch) {
        onSearch(searchTerm);
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [searchTerm, debounceMs, onSearch]);

  const handleChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchTerm);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <IoSearchOutline className="text-gray-400" size={20} />
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={handleChange}
          placeholder={placeholder}
          className="input-field pl-12"
        />
      </div>
    </form>
  );
};

export default SearchBar;
