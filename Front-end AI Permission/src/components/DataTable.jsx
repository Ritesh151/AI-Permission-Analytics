import React from 'react';
import './DataTable.css';

const DataTable = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="no-data">No data available</div>;
  }

  const firstRow = data.find(row => row != null && typeof row === 'object');
  const columns = firstRow ? Object.keys(firstRow) : [];
  
  if (firstRow) {
    console.log('DataTable: First row found:', firstRow);
  }

  const getRowKey = (row, index) => {
    const firstCol = columns[0];
    const firstVal = row[firstCol];
    return firstVal !== null && firstVal !== undefined ? `${firstVal}-${index}` : `row-${index}`;
  };

  return (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={getRowKey(row, index)}>
              {columns.map((column) => (
                <td key={`${getRowKey(row, index)}-${column}`}>
                  {row[column] !== null && row[column] !== undefined 
                    ? String(row[column]) 
                    : ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
