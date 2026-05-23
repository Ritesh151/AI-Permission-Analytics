import React, { useMemo, useRef, useImperativeHandle, forwardRef } from 'react';
import { FixedSizeList as List } from 'react-window';
import './DataTableVirtual.css';

const rowHeight = 36;
const tableHeight = window.innerHeight - 220;

const isPlainObject = (val) => {
  return val != null && typeof val === 'object' && !Array.isArray(val);
};

const DataTableVirtual = forwardRef(({ data, visibleColumns }, ref) => {
  const tableRef = useRef(null);

  useImperativeHandle(ref, () => ({
    scrollLeft: () => {
      if (tableRef.current) tableRef.current.scrollLeft -= 300;
    },
    scrollRight: () => {
      if (tableRef.current) tableRef.current.scrollLeft += 300;
    }
  }));

  // DATA SAFETY BEFORE SET - CRITICAL
  const cleanData = useMemo(() => {
    return Array.isArray(data)
      ? data.filter((row) => isPlainObject(row))
      : [];
  }, [data]);

  // COLUMN CONSISTENCY - VERY IMPORTANT: Derive columns ONCE
  const columns = useMemo(() => {
    return cleanData.length > 0 && cleanData[0]
      ? Object.keys(cleanData[0])
      : [];
  }, [cleanData]);

  const activeColumns = useMemo(() => {
    const requested = Array.isArray(visibleColumns) ? visibleColumns : [];
    if (requested.length === 0) return columns;
    return requested.filter((c) => columns.includes(c));
  }, [visibleColumns, columns]);

  const Row = ({ index, style }) => {
    const row = cleanData[index];
    return (
      <div className="row" style={style}>
        {activeColumns.map((column) => (
          <div key={column} className="cell">
            {row[column] !== null && row[column] !== undefined
              ? String(row[column])
              : "-"}
          </div>
        ))}
      </div>
    );
  };

  // CRITICAL: Only render if we have valid data and columns
  if (!cleanData || cleanData.length === 0 || !activeColumns || activeColumns.length === 0) {
    return (
      <div className="data-table">
        <div className="no-data">
          {cleanData && cleanData.length === 0 ? "No data available" : "Loading data..."}
        </div>
      </div>
    );
  }

  return (
    <div className="data-table">
      <div className="table-scroll" ref={tableRef}>
        <div className="table-inner">
          <div className="table-header">
            {activeColumns.map((column) => (
              <div key={column} className="cell header-cell">
                {column}
              </div>
            ))}
          </div>

          <List
            height={tableHeight}
            itemCount={cleanData.length}
            itemSize={rowHeight}
            width="100%"
          >
            {Row}
          </List>
        </div>
      </div>
    </div>
  );
});

export default DataTableVirtual;
