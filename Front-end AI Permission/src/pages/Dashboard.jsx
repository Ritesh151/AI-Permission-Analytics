import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import axios from 'axios';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import DataTableVirtual from '../components/DataTableVirtual';
import ErrorBoundary from '../components/ErrorBoundary';
import ColumnControlPanel from '../components/ColumnControlPanel';
import { safeObjectValues } from '../utils/objectUtils';
import './Dashboard.css';

const MemoDataTableVirtual = React.memo(DataTableVirtual);

const Dashboard = () => {
  const tableRef = useRef(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [srSearch, setSrSearch] = useState("");
  const [lastUpdated, setLastUpdated] = useState('');
  const [visibleColumns, setVisibleColumns] = useState([]);
  const [filters, setFilters] = useState({
    DistNam: "", 
    TalNam: "",
    Proj_code: "",
    Typeofcrossing: "",
    AgreeDone: ""
  });

  const fetchData = useCallback(async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/data');
      const rawData = Array.isArray(response?.data?.data) ? response.data.data : [];
      
      // DATA SAFETY BEFORE SET - CRITICAL
      const cleanedData = rawData.filter(
        (row) => row && typeof row === "object"
      );
      
      setData(cleanedData);
      setError(null);
    } catch (err) {
      setError('Failed to fetch data. Please check if the backend server is running.');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
      setLastUpdated(new Date().toLocaleString());
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // SAFE DATA
  const safeData = useMemo(() => Array.isArray(data) ? data : [], [data]);

  const allColumns = useMemo(() => {
    if (!Array.isArray(safeData) || safeData.length === 0) return [];
    if (!safeData[0] || typeof safeData[0] !== 'object') return [];
    return Object.keys(safeData[0]);
  }, [safeData]);

  useEffect(() => {
    const saved = localStorage.getItem("visibleColumns");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const savedCols = Array.isArray(parsed) ? parsed : [];
        const sanitized = savedCols.filter((c) => allColumns.includes(c));
        setVisibleColumns(sanitized.length > 0 ? sanitized : allColumns);
      } catch {
        setVisibleColumns(allColumns);
      }
    } else {
      setVisibleColumns(allColumns);
    }
  }, [allColumns]);

  useEffect(() => {
    localStorage.setItem(
      "visibleColumns",
      JSON.stringify(visibleColumns)
    );
  }, [visibleColumns]);


  const toggleColumn = useCallback((col) => {
    setVisibleColumns((prev) =>
      prev.includes(col)
        ? prev.filter((c) => c !== col)
        : [...prev, col]
    );
  }, []);

  const selectAll = useCallback(() => setVisibleColumns(allColumns), [allColumns]);
  const deselectAll = useCallback(() => setVisibleColumns([]), []);

  const parsedSrNumbers = useMemo(() => {
    if (!srSearch.trim()) return [];

    return srSearch
      .split(",")
      .map(s => s.trim())
      .filter(Boolean)
      .map(Number)
      .filter(n => !isNaN(n));
  }, [srSearch]);


  const filteredData = useMemo(() => {
    // Guard: ensure data is an array before processing
    if (!Array.isArray(data)) {
      console.log('Dashboard: Data is not an array, returning empty array');
      return [];
    }

    let result = data;

    // Apply filters
    result = result.filter(row => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        if (value === 'null') return row?.[key] == null;
        return String(row?.[key]) === String(value);
      });
    });

    // Apply search
    if (searchTerm) {
      const lowerSearchTerm = searchTerm.toLowerCase();
      result = result.filter((row) => {
        // Guard: ensure row is an object before Object.values
        if (row == null || typeof row !== 'object') {
          return false;
        }
        const values = safeObjectValues(row);
        return values.filter(v => v != null).some((value) =>
          String(value).toLowerCase().includes(lowerSearchTerm)
        );
      });
    }

    // ADD SR NO SEARCH (NEW)
    if (parsedSrNumbers.length > 0) {
      result = result.filter(row =>
        parsedSrNumbers.includes(Number(row["Sr No"]))
      );
    }

    return result;
  }, [searchTerm, data, filters, parsedSrNumbers]);

  const getUnique = useCallback((key, dataset) => {
    const source = Array.isArray(dataset) ? dataset : [];
    return [...new Set(source.map((row) => row?.[key] ?? null))];
  }, []);

  const getCounts = useCallback((key, dataset) => {
    const source = Array.isArray(dataset) ? dataset : [];
    const map = {};

    source.forEach((row) => {
      let value = row?.[key];

      if (value === null || value === undefined) {
        value = 'NULL';
      } else {
        value = String(value);
      }

      map[value] = (map[value] || 0) + 1;
    });

    return map;
  }, []);

  const talukaCascadeData = useMemo(() => {
    return safeData.filter((row) => {
      return !filters.DistNam || row?.DistNam === filters.DistNam;
    });
  }, [safeData, filters.DistNam]);

  const projectCascadeData = useMemo(() => {
    return safeData.filter((row) => {
      return (
        (!filters.DistNam || row?.DistNam === filters.DistNam) &&
        (!filters.TalNam || row?.TalNam === filters.TalNam)
      );
    });
  }, [safeData, filters.DistNam, filters.TalNam]);

  const typeCascadeData = useMemo(() => {
    return safeData.filter((row) => {
      return (
        (!filters.DistNam || row?.DistNam === filters.DistNam) &&
        (!filters.TalNam || row?.TalNam === filters.TalNam) &&
        (!filters.Proj_code || row?.Proj_code === filters.Proj_code)
      );
    });
  }, [safeData, filters.DistNam, filters.TalNam, filters.Proj_code]);

  const agreeCascadeData = useMemo(() => {
    return safeData.filter((row) => {
      return (
        (!filters.DistNam || row?.DistNam === filters.DistNam) &&
        (!filters.TalNam || row?.TalNam === filters.TalNam) &&
        (!filters.Proj_code || row?.Proj_code === filters.Proj_code) &&
        (!filters.Typeofcrossing || row?.Typeofcrossing === filters.Typeofcrossing)
      );
    });
  }, [safeData, filters.DistNam, filters.TalNam, filters.Proj_code, filters.Typeofcrossing]);

  const distOptions = useMemo(() => getUnique('DistNam', safeData), [getUnique, safeData]);
  const talOptions = useMemo(() => getUnique('TalNam', talukaCascadeData), [getUnique, talukaCascadeData]);
  const projOptions = useMemo(() => getUnique('Proj_code', projectCascadeData), [getUnique, projectCascadeData]);
  const typeOptions = useMemo(() => getUnique('Typeofcrossing', typeCascadeData), [getUnique, typeCascadeData]);
  const agreeOptions = useMemo(() => getUnique('AgreeDone', agreeCascadeData), [getUnique, agreeCascadeData]);

  const distCounts = useMemo(() => getCounts('DistNam', safeData), [getCounts, safeData]);
  const talCounts = useMemo(() => getCounts('TalNam', talukaCascadeData), [getCounts, talukaCascadeData]);
  const projCounts = useMemo(() => getCounts('Proj_code', projectCascadeData), [getCounts, projectCascadeData]);
  const typeCounts = useMemo(() => getCounts('Typeofcrossing', typeCascadeData), [getCounts, typeCascadeData]);
  const agreeCounts = useMemo(() => getCounts('AgreeDone', agreeCascadeData), [getCounts, agreeCascadeData]);

  const handleFilterChange = useCallback((key, value) => {
    setFilters((prev) => {
      const updated = { ...prev, [key]: value };

      if (key === 'DistNam') {
        updated.TalNam = '';
        updated.Proj_code = '';
        updated.Typeofcrossing = '';
        updated.AgreeDone = '';
      }

      if (key === 'TalNam') {
        updated.Proj_code = '';
        updated.Typeofcrossing = '';
        updated.AgreeDone = '';
      }

      if (key === 'Proj_code') {
        updated.Typeofcrossing = '';
        updated.AgreeDone = '';
      }

      if (key === 'Typeofcrossing') {
        updated.AgreeDone = '';
      }

      return updated;
    });
  }, []);

  useEffect(() => {
    if (tableRef.current) {
      console.log('Scroll dimensions - scrollWidth:', tableRef.current.scrollWidth, 'clientWidth:', tableRef.current.clientWidth);
    }
  }, [filteredData]);


  const handleSearchChange = useCallback((term) => {
    setSearchTerm(term);
  }, []);

  const scrollLeft = () => {
    if (!tableRef.current) return;
    tableRef.current.scrollLeft -= 300;
  };

  const scrollRight = () => {
    if (!tableRef.current) return;
    tableRef.current.scrollRight();
  };

  const handleExport = () => {
    const exportDataRaw = filteredData;
    if (!Array.isArray(exportDataRaw) || exportDataRaw.length === 0) {
      alert("No data to export");
      return;
    }

    const exportColumns = Array.isArray(visibleColumns) && visibleColumns.length > 0
      ? visibleColumns
      : Array.from(
          new Set(
            exportDataRaw.flatMap(row => Object.keys(row || {}))
          )
        );

    // Normalize Data
    const formattedData = exportDataRaw.map(row => {
      const newRow = {};
      exportColumns.forEach(col => {
        newRow[col] = row?.[col] ?? "";
      });
      return newRow;
    });

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array"
    });

    const fileData = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });

    saveAs(fileData, "MMIPL_Data.xlsx");
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="flex items-center justify-center h-full">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-gray-800">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <div className="flex items-center justify-center h-full">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-red-600">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <style>{`
        html, body, #root {
          height: 100%;
          overflow: hidden;
        }

        .dashboard {
          height: 100vh;
          display: flex;
          flex-direction: column;
          padding: 10px;
          gap: 10px;
          overflow: hidden;
        }

        .top-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-shrink: 0;
        }

        .stats-container {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .stat-box {
          background: #ffffff;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 13px;
          box-shadow: 0 1px 4px rgba(0,0,0,0.08);
          white-space: nowrap;
        }

        .table-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-height: 0;
          background: #fff;
          border-radius: 10px;
        }

        .sr-search-box {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .sr-input {
          padding: 7px 12px;
          border-radius: 8px;
          border: 1px solid #d1d5db;
          width: 220px;
          font-size: 13px;
          outline: none;
          transition: border-color 150ms ease;
        }

        .sr-input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .sr-btn {
          padding: 7px 14px;
          border: none;
          background: #2563eb;
          color: white;
          border-radius: 8px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          transition: background 150ms ease;
        }

        .sr-btn:hover {
          background: #1d4ed8;
        }

      `}</style>
      <div className="top-section">
        <div className="toolbar">
          <div className="top-bar">
            <h1 className="text-xl font-bold text-gray-800">Dashboard</h1>
            <div className="stats-container">
              <div className="stats-left">
                <div className="stat-box">Loaded: {data.length}</div>
                <div className="stat-box">Showing: {filteredData.length}</div>
                <div className="stat-box">Updated: {lastUpdated}</div>
              </div>
              <div className="stats-right">
                <button onClick={scrollLeft}>◀</button>
                <button onClick={scrollRight}>▶</button>
                <button onClick={handleExport} className="export-btn-green">
                  Export Excel
                </button>
                <ColumnControlPanel
                  allColumns={allColumns}
                  visibleColumns={visibleColumns}
                  onToggleColumn={toggleColumn}
                  onSelectAll={selectAll}
                  onDeselectAll={deselectAll}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="filters-container">
          <div className="filters">
              <select
                value={filters.DistNam}
                onChange={(e) => handleFilterChange('DistNam', e.target.value)}
                className="filter-select"
              >
                <option value="">All District</option>
                {distOptions.map((val, i) => (
                  <option key={i} value={val === null ? 'null' : String(val)}>
                    {val === null ? 'NULL' : val} ({distCounts[val === null ? 'NULL' : String(val)] || 0})
                  </option>
                ))}
              </select>

              <select
                value={filters.TalNam}
                onChange={(e) => handleFilterChange('TalNam', e.target.value)}
                className="filter-select"
              >
                <option value="">All Taluka</option>
                {talOptions.map((val, i) => (
                  <option key={i} value={val === null ? 'null' : String(val)}>
                    {val === null ? 'NULL' : val} ({talCounts[val === null ? 'NULL' : String(val)] || 0})
                  </option>
                ))}
              </select>

              <select
                value={filters.Proj_code}
                onChange={(e) => handleFilterChange('Proj_code', e.target.value)}
                className="filter-select"
              >
                <option value="">All Project</option>
                {projOptions.map((val, i) => (
                  <option key={i} value={val === null ? 'null' : String(val)}>
                    {val === null ? 'NULL' : val} ({projCounts[val === null ? 'NULL' : String(val)] || 0})
                  </option>
                ))}
              </select>

              <select
                value={filters.Typeofcrossing}
                onChange={(e) => handleFilterChange('Typeofcrossing', e.target.value)}
                className="filter-select"
              >
                <option value="">All Crossing Type</option>
                {typeOptions.map((val, i) => (
                  <option key={i} value={val === null ? 'null' : String(val)}>
                    {val === null ? 'NULL' : val} ({typeCounts[val === null ? 'NULL' : String(val)] || 0})
                  </option>
                ))}
              </select>

              <select
                value={filters.AgreeDone}
                onChange={(e) => handleFilterChange('AgreeDone', e.target.value)}
                className="filter-select"
              >
                <option value="">All Agree</option>
                {agreeOptions.map((val, i) => (
                  <option key={i} value={val === null ? 'null' : String(val)}>
                    {val === null ? 'NULL' : val} ({agreeCounts[val === null ? 'NULL' : String(val)] || 0})
                  </option>
                ))}
              </select>

              <div className="sr-search-box">
                <input
                  type="text"
                  placeholder="Search Sr No (e.g. 1,2,3)"
                  value={srSearch}
                  onChange={(e) => setSrSearch(e.target.value)}
                  className="sr-input"
                />
                <button type="button" onClick={() => {}} className="sr-btn">
                  Search
                </button>
              </div>
            </div>
        </div>
      </div>

      <div className="table-container">
        <ErrorBoundary>
          <MemoDataTableVirtual 
            ref={tableRef}
            data={filteredData}
            visibleColumns={visibleColumns}
          />
        </ErrorBoundary>
      </div>
    </div>
  );
};

export default Dashboard;
