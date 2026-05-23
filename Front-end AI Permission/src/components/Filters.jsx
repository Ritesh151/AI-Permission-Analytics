import React, { useMemo } from 'react';
import './Filters.css';

const FILTER_COLUMNS = ['DistNam', 'TalNam', 'Proj_code', 'Typeofcrossing', 'AgreeDone'];

const Filters = ({ data, filteredData, filters, onFilterChange }) => {
  const uniqueValuesWithCounts = useMemo(() => {
    const result = {};
    if (!filteredData || filteredData.length === 0) return result;
    FILTER_COLUMNS.forEach((column) => {
      if (column === 'AgreeDone') {
        const counts = { 0: 0, 1: 0, null: 0 };
        filteredData.forEach((row) => {
          if (!row) return;
          const val = row[column];
          if (val === null || val === undefined) counts.null++;
          else if (val === 0 || val === '0') counts[0]++;
          else if (val === 1 || val === '1') counts[1]++;
        });
        result[column] = [
          { value: 0, count: counts[0] },
          { value: 1, count: counts[1] },
          { value: null, count: counts.null },
        ];
      } else {
        const countMap = {};
        filteredData.forEach((row) => {
          if (!row) return;
          const val = row[column];
          if (val === null || val === undefined || val === '') return;
          const key = String(val);
          countMap[key] = (countMap[key] || 0) + 1;
        });
        const sorted = Object.keys(countMap ?? {}).sort();
        result[column] = sorted.map((key) => ({ value: key, count: countMap[key] }));
      }
    });
    return result;
  }, [filteredData]);

  if (!data || data.length === 0) {
    return null;
  }

  const getSelectValue = (column, value) => {
    if (column === 'AgreeDone' && value === null) return '__null__';
    return String(value);
  };

  const getFilterValue = (column, selectValue) => {
    if (column === 'AgreeDone' && selectValue === '__null__') return null;
    return selectValue;
  };

  const handleFilterSelect = (column, e) => {
    const rawValue = e.target.value;
    const filterValue = rawValue === '' ? '' : getFilterValue(column, rawValue);
    onFilterChange(column, filterValue);
  };

  const getSelectedValue = (column, filterValue) => {
    if (filterValue === '' || filterValue === undefined) return '';
    if (column === 'AgreeDone' && filterValue === null) return '__null__';
    return String(filterValue);
  };

  const getSafeFilterValue = (column) => {
    const filterValue = filters?.[column];
    if (filterValue === '' || filterValue === undefined) return '';
    return filterValue;
  };

  const getDisplayValue = (column, value) => {
    if (column === 'AgreeDone' && value === null) return 'null';
    return String(value);
  };

  return (
    <div className="filters-container">
      <h3>Filters</h3>
      <div className="filters-grid">
        {FILTER_COLUMNS.map((column) => {
          const options = uniqueValuesWithCounts[column];
          if (!options || options.length === 0) return null;

          return (
            <div key={column} className="filter-item">
              <label htmlFor={`filter-${column}`}>{column}</label>
              <select
                id={`filter-${column}`}
                value={getSelectedValue(column, getSafeFilterValue(column))}
                onChange={(e) => handleFilterSelect(column, e)}
                className="filter-select"
              >
                <option value="">All</option>
                {options.map(({ value, count }) => (
                  <option key={getSelectValue(column, value)} value={getSelectValue(column, value)}>
                    {getDisplayValue(column, value)} ({count})
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Filters;
