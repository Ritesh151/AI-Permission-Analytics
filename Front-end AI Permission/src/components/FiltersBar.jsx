import React from 'react';
import Filters from './Filters';
import SearchBar from './SearchBar';
import './FiltersBar.css';

const FiltersBar = ({ data, filteredData, filters, onFilterChange, searchTerm, onSearchChange }) => {
  return (
    <div className="filters-bar">
      <div className="filters-bar-left">
        <Filters
          data={data}
          filteredData={filteredData}
          filters={filters}
          onFilterChange={onFilterChange}
        />
      </div>
      <div className="filters-bar-right">
        <SearchBar searchTerm={searchTerm} onSearchChange={onSearchChange} />
      </div>
    </div>
  );
};

export default FiltersBar;
