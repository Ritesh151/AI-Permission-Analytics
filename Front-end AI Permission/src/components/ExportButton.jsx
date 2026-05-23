import React from 'react';

const ExportButton = ({ data }) => {
  const downloadCSV = () => {
    if (!data || data.length === 0) {
      alert('No data available to export');
      return;
    }

    // Get columns from first row
    const columns = Object.keys(data[0]);
    
    // Convert data to CSV format
    const csvContent = [
      columns.join(','),
      ...data.map(row =>
        columns.map(header => {
          const value = row[header];
          // Handle null/undefined values
          if (value === null || value === undefined) {
            return '';
          }
          // Convert to string and escape commas and quotes
          const stringValue = String(value);
          if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
          }
          return stringValue;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', 'data_export.csv');
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      onClick={downloadCSV}
      className="export-btn"
    >
      Export CSV
    </button>
  );
};

export default ExportButton;
