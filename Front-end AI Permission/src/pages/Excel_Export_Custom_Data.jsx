import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import './Excel_Export_Custom_Data.css';

const API_URL = 'http://localhost:5000/api/data';
const DEFAULT_FILE_NAME = 'Custom_Report.xlsx';
const CRSH_CODE_TYPES =['RD','PLW','CA','SF','PF','DR', 'NH', 'PLF','RI','RL', 'SIRSEZ','NRD','OFC','CP'];
const REPORT_COLUMNS = [
  'Sr No',
  'DistNam',
  'TalNam',
  'Reference',
  'Proj_code',
  'Total CA CrShCode', 
  'Total DR CrShCode',
  'Total NH CrShCode',
  'Total PF CrShCode',
  'Total PLW CrShCode',
  'Total RD CrShCode',
  'Total SF CrShCode',
  'Total Permissions',
  'Total Permission Obtained',
  'Total Permission Remaining'
];

const getUniqueValues = (rows, key) => {
  return Array.from(
    new Set(
      rows
        .map((row) => row?.[key])
        .filter((value) => value !== null && value !== undefined && value !== '')
    )
  ).sort((a, b) => String(a).localeCompare(String(b)));
};

const normalizeFileName = (value) => {
  const trimmed = String(value || '').trim();
  const safeName = trimmed || DEFAULT_FILE_NAME;
  return safeName.toLowerCase().endsWith('.xlsx') ? safeName : `${safeName}.xlsx`;
};

const toNumber = (value) => {
  if (value === null || value === undefined || value === '') return 0;

  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : 0;
};


const TableRow = React.memo(({ row, rowIndex, tableColumns }) => {
  return (
    <tr>
      {tableColumns.map((column) => (
        <td key={`${rowIndex}-${column}`}>
          {row[column] !== null && row[column] !== undefined ? String(row[column]) : ''}
        </td>
      ))}
    </tr>
  );
});
TableRow.displayName = 'TableRow';

const Excel_Export_Custom_Data = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDist, setSelectedDist] = useState('');
  const [selectedTal, setSelectedTal] = useState('');
  const [selectedReference, setSelectedReference] = useState('');
  const [selectedProj, setSelectedProj] = useState('');
  const [fileName, setFileName] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(API_URL);
      const apiRows = Array.isArray(response?.data?.data) ? response.data.data : [];
      const cleanRows = apiRows.filter((row) => row && typeof row === 'object');
      setData(cleanRows);
    } catch (err) {
      setError('Failed to fetch data. Please check if the backend server is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredBase = useMemo(() => {
    return data.filter((row) => {
      return (
        (!selectedDist || String(row?.DistNam) === selectedDist) &&
        (!selectedTal || String(row?.TalNam) === selectedTal) &&
        (!selectedReference || String(row?.Reference) === selectedReference) &&
        (!selectedProj || String(row?.Proj_code) === selectedProj)
      );
    });
  }, [data, selectedDist, selectedTal, selectedReference, selectedProj]);

  const distOptions = useMemo(() => {
    const optionRows = data.filter((row) => {
      return (
        (!selectedTal || String(row?.TalNam) === selectedTal) &&
        (!selectedReference || String(row?.Reference) === selectedReference) &&
        (!selectedProj || String(row?.Proj_code) === selectedProj)
      );
    });

    return getUniqueValues(optionRows, 'DistNam');
  }, [data, selectedTal, selectedReference, selectedProj]);

  const talOptions = useMemo(() => {
    const optionRows = data.filter((row) => {
      return (
        (!selectedDist || String(row?.DistNam) === selectedDist) &&
        (!selectedReference || String(row?.Reference) === selectedReference) &&
        (!selectedProj || String(row?.Proj_code) === selectedProj)
      );
    });

    return getUniqueValues(optionRows, 'TalNam');
  }, [data, selectedDist, selectedReference, selectedProj]);

  const referenceOptions = useMemo(() => {
    const optionRows = data.filter((row) => {
      return (
        (!selectedDist || String(row?.DistNam) === selectedDist) &&
        (!selectedTal || String(row?.TalNam) === selectedTal) &&
        (!selectedProj || String(row?.Proj_code) === selectedProj)
      );
    });

    return getUniqueValues(optionRows, 'Reference');
  }, [data, selectedDist, selectedTal, selectedProj]);

  const projOptions = useMemo(() => {
    const optionRows = data.filter((row) => {
      return (
        (!selectedDist || String(row?.DistNam) === selectedDist) &&
        (!selectedTal || String(row?.TalNam) === selectedTal) &&
        (!selectedReference || String(row?.Reference) === selectedReference)
      );
    });

    return getUniqueValues(optionRows, 'Proj_code');
  }, [data, selectedDist, selectedTal, selectedReference]);

  const filteredData = filteredBase;

  const sourceData = filteredData;

  const groupedData = useMemo(() => {
    const map = new Map();

    sourceData.forEach((row) => {
      const distNam = row?.DistNam ? String(row.DistNam) : 'UNKNOWN';
      const talNam = row?.TalNam ? String(row.TalNam) : 'UNKNOWN';
      const reference = row?.Reference ? String(row.Reference) : 'UNKNOWN';
      const projCode =
        row?.Proj_code !== null && row?.Proj_code !== undefined && row?.Proj_code !== ''
          ? String(row.Proj_code)
          : 'UNKNOWN';
      const groupKey = `${distNam}|||${talNam}|||${reference}|||${projCode}`;

      if (!map.has(groupKey)) {
        const entry = {
          DistNam: distNam,
          TalNam: talNam,
          Reference: reference,
          Proj_code: projCode
        };

        CRSH_CODE_TYPES.forEach((code) => {
          entry[`Total ${code} CrShCode`] = 0;
        });

        map.set(groupKey, entry);
      }

      const entry = map.get(groupKey);
      const crShCode = row?.CrShCode ? String(row.CrShCode).trim().toUpperCase() : '';

      if (CRSH_CODE_TYPES.includes(crShCode)) {
        entry[`Total ${crShCode} CrShCode`] += 1;
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      `${a.DistNam}|${a.TalNam}|${a.Reference}|${a.Proj_code}`.localeCompare(
        `${b.DistNam}|${b.TalNam}|${b.Reference}|${b.Proj_code}`
      )
    );
  }, [sourceData]);

  const finalData = useMemo(() => {
    return groupedData.map((row, index) => {
      const reportRow = {
        'Sr No': index + 1,
        DistNam: row.DistNam,
        TalNam: row.TalNam,
        Reference: row.Reference,
        Proj_code: row.Proj_code
      };

      const totalPermission = CRSH_CODE_TYPES.reduce((sum, code) => {
        const columnName = `Total ${code} CrShCode`;
        const value = toNumber(row[columnName]);
        reportRow[columnName] = value;
        return sum + value;
      }, 0);

      reportRow['Total Permissions'] = totalPermission;
      reportRow['Total Permission Obtained'] = null;
      reportRow['Total Permission Remaining'] = null;

      return reportRow;
    });

  }, [groupedData]);

  const tableData = finalData;

  const tableColumns = REPORT_COLUMNS;

  const clearFilters = useCallback(() => {
    setSelectedDist('');
    setSelectedTal('');
    setSelectedReference('');
    setSelectedProj('');
  }, []);

  const handleExport = useCallback(() => {
    if (!Array.isArray(finalData) || finalData.length === 0) {
      window.alert('No data to export');
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(finalData, { header: tableColumns });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Custom Report');

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array'
    });

    const fileData = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    saveAs(fileData, normalizeFileName(fileName));
  }, [fileName, tableColumns, finalData]);

  return (
    <div className="excel-export-custom-data main-container">
      <div className="filters-section">
        <section className="excel-export-custom-data__header" aria-labelledby="custom-export-title">
          <div>
            <h2 id="custom-export-title">Excel Export Custom Data</h2>
            <p>
              Showing {filteredData.length} of {data.length} records
            </p>
          </div>

          <button
            type="button"
            className="excel-export-custom-data__button excel-export-custom-data__button--dark"
            onClick={fetchData}
            disabled={loading}
            aria-label="Load data from server"
          >
            {loading ? 'Loading...' : 'Load Data'}
          </button>
        </section>

        <section className="excel-export-custom-data__panel" aria-label="Filters">
          <div className="excel-export-custom-data__field">
            <label htmlFor="dist-filter">DistNam</label>
            <select
              id="dist-filter"
              value={selectedDist}
              onChange={(event) => setSelectedDist(event.target.value)}
              disabled={loading || data.length === 0}
            >
              <option value="">All DistNam</option>
              {distOptions.map((dist) => (
                <option key={String(dist)} value={String(dist)}>
                  {String(dist)}
                </option>
              ))}
            </select>
          </div>

          <div className="excel-export-custom-data__field">
            <label htmlFor="reference-filter">Reference</label>
            <select
              id="reference-filter"
              value={selectedReference}
              onChange={(event) => setSelectedReference(event.target.value)}
              disabled={loading || data.length === 0}
            >
              <option value="">All Reference</option>
              {referenceOptions.map((reference) => (
                <option key={String(reference)} value={String(reference)}>
                  {String(reference)}
                </option>
              ))}
            </select>
          </div>

          <div className="excel-export-custom-data__field">
            <label htmlFor="tal-filter">TalNam</label>
            <select
              id="tal-filter"
              value={selectedTal}
              onChange={(event) => setSelectedTal(event.target.value)}
              disabled={loading || data.length === 0}
            >
              <option value="">All TalNam</option>
              {talOptions.map((tal) => (
                <option key={String(tal)} value={String(tal)}>
                  {String(tal)}
                </option>
              ))}
            </select>
          </div>

          <div className="excel-export-custom-data__field">
            <label htmlFor="project-filter">Proj_code</label>
            <select
              id="project-filter"
              value={selectedProj}
              onChange={(event) => setSelectedProj(event.target.value)}
              disabled={loading || data.length === 0}
            >
              <option value="">All Proj_code</option>
              {projOptions.map((project) => (
                <option key={String(project)} value={String(project)}>
                  {String(project)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="excel-export-custom-data__button excel-export-custom-data__button--light"
            onClick={clearFilters}
            disabled={loading || (!selectedDist && !selectedTal && !selectedReference && !selectedProj)}
            aria-label="Clear all selected filters"
          >
            Clear Filters
          </button>
        </section>

        <section className="excel-export-custom-data__panel excel-export-custom-data__export" aria-label="Export options">
          <div className="excel-export-custom-data__field">
            <label htmlFor="file-name">File Name</label>
            <input
              id="file-name"
              type="text"
              value={fileName}
              onChange={(event) => setFileName(event.target.value)}
              placeholder="Custom_Report.xlsx"
              disabled={loading}
            />
          </div>

          <button
            type="button"
            className="excel-export-custom-data__button excel-export-custom-data__button--green"
            onClick={handleExport}
            disabled={loading || finalData.length === 0}
            aria-label="Export filtered data to Excel"
          >
            Export Excel
          </button>
        </section>
      </div>

      <section className="table-outer" aria-label="Filtered custom report table">
        {loading && (
          <div className="excel-export-custom-data__state" role="status" aria-live="polite">
            <span className="excel-export-custom-data__spinner" aria-hidden="true" />
            Loading data...
          </div>
        )}

        {!loading && error && (
          <div className="excel-export-custom-data__error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={fetchData}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && tableData.length === 0 && (
          <div className="excel-export-custom-data__empty">No Data Found</div>
        )}

        {!loading && !error && tableData.length > 0 && (
          <div className="table-inner">
            <table className="excel-export-custom-data__table table">
              <thead>
                <tr>
                  {tableColumns.map((column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableData.map((row, rowIndex) => (
                  <TableRow
                    key={`${row.DistNam || 'UNKNOWN'}-${row.TalNam || 'UNKNOWN'}-${row.Reference || 'UNKNOWN'}-${row.Proj_code || 'UNKNOWN'}-${rowIndex}`}
                    row={row}
                    rowIndex={rowIndex}
                    tableColumns={tableColumns}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Excel_Export_Custom_Data;
