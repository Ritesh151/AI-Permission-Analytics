import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import './ColumnControlPanel.css';

const ColumnControlPanel = ({
  allColumns,
  visibleColumns,
  onToggleColumn,
  onSelectAll,
  onDeselectAll,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchCol, setSearchCol] = useState('');
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  const filteredColumns = useMemo(() => {
    const q = searchCol.toLowerCase();
    return allColumns.filter((col) => col.toLowerCase().includes(q));
  }, [allColumns, searchCol]);

  const allVisible = useMemo(() => {
    return allColumns.length > 0 && visibleColumns.length === allColumns.length;
  }, [allColumns, visibleColumns]);

  const noneVisible = useMemo(() => {
    return visibleColumns.length === 0;
  }, [visibleColumns]);

  const partialVisible = useMemo(() => {
    return visibleColumns.length > 0 && visibleColumns.length < allColumns.length;
  }, [allColumns, visibleColumns]);

  useEffect(() => {
    if (!isOpen) return;

    const onMouseDown = (e) => {
      if (!dropdownRef.current) return;
      if (!dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setSearchCol('');
      }
    };

    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [isOpen]);

  const handleToggleOpen = useCallback(() => {
    setIsOpen((v) => !v);
    if (!isOpen) setSearchCol('');
  }, [isOpen]);

  const handleToggleColumn = useCallback((col) => {
    onToggleColumn(col);
  }, [onToggleColumn]);

  const handleSelectAll = useCallback(() => {
    onSelectAll();
  }, [onSelectAll]);

  const handleDeselectAll = useCallback(() => {
    onDeselectAll();
  }, [onDeselectAll]);

  const handleMasterToggle = useCallback(() => {
    if (allVisible || partialVisible) {
      onDeselectAll();
    } else {
      onSelectAll();
    }
  }, [allVisible, partialVisible, onSelectAll, onDeselectAll]);

  return (
    <div className="col-ctrl" ref={dropdownRef}>
      <button
        type="button"
        className={`col-ctrl-btn ${isOpen ? 'col-ctrl-btn--active' : ''}`}
        onClick={handleToggleOpen}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <svg className="col-ctrl-btn-icon" viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
          <path d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 01.75.75v1.5a.75.75 0 01-.75.75H2.75a.75.75 0 01-.75-.75v-1.5zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 01.75.75v1.5a.75.75 0 01-.75.75H2.75a.75.75 0 01-.75-.75V10zM2 15.25a.75.75 0 01.75-.75h14.5a.75.75 0 01.75.75v1.5a.75.75 0 01-.75.75H2.75a.75.75 0 01-.75-.75v-1.5z"/>
        </svg>
        <span>Columns</span>
        <span className="col-ctrl-badge">{visibleColumns.length}</span>
        <svg className={`col-ctrl-chevron ${isOpen ? 'col-ctrl-chevron--open' : ''}`} viewBox="0 0 20 20" fill="currentColor" width="12" height="12">
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd"/>
        </svg>
      </button>

      {isOpen && (
        <div className="col-ctrl-menu" role="menu">
          <div className="col-ctrl-search-wrap">
            <svg className="col-ctrl-search-icon" viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
              <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd"/>
            </svg>
            <input
              ref={searchRef}
              type="text"
              placeholder="Search columns..."
              value={searchCol}
              onChange={(e) => setSearchCol(e.target.value)}
              className="col-ctrl-search"
            />
            {searchCol && (
              <button
                type="button"
                className="col-ctrl-search-clear"
                onClick={() => setSearchCol('')}
                aria-label="Clear search"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" width="12" height="12">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"/>
                </svg>
              </button>
            )}
          </div>

          <div className="col-ctrl-actions">
            <button
              type="button"
              className={`col-ctrl-action-btn ${allVisible ? 'col-ctrl-action-btn--active' : ''}`}
              onClick={handleSelectAll}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" width="12" height="12">
                <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd"/>
              </svg>
              Select All
            </button>
            <button
              type="button"
              className={`col-ctrl-action-btn ${noneVisible ? 'col-ctrl-action-btn--active' : ''}`}
              onClick={handleDeselectAll}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" width="12" height="12">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"/>
              </svg>
              Clear
            </button>
          </div>

          <div className="col-ctrl-divider">
            <label className="col-ctrl-master-toggle">
              <input
                type="checkbox"
                ref={(el) => {
                  if (el) el.indeterminate = partialVisible;
                }}
                checked={allVisible}
                onChange={handleMasterToggle}
                className="col-ctrl-checkbox"
              />
              <span className="col-ctrl-master-label">
                {partialVisible
                  ? `${visibleColumns.length} of ${allColumns.length} selected`
                  : allVisible
                  ? 'All selected'
                  : 'None selected'}
              </span>
            </label>
          </div>

          <div className="col-ctrl-list">
            {filteredColumns.length === 0 ? (
              <div className="col-ctrl-empty">
                <svg viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
                  <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd"/>
                </svg>
                <span>No columns match "{searchCol}"</span>
              </div>
            ) : (
              filteredColumns.map((col) => {
                const isVisible = visibleColumns.includes(col);
                return (
                  <label key={col} className={`col-ctrl-item ${isVisible ? 'col-ctrl-item--active' : ''}`}>
                    <input
                      type="checkbox"
                      checked={isVisible}
                      onChange={() => handleToggleColumn(col)}
                      className="col-ctrl-checkbox"
                    />
                    <span className="col-ctrl-checkmark">
                      {isVisible && (
                        <svg viewBox="0 0 20 20" fill="currentColor" width="10" height="10">
                          <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd"/>
                        </svg>
                      )}
                    </span>
                    <span className="col-ctrl-item-text">{col}</span>
                  </label>
                );
              })
            )}
          </div>

          <div className="col-ctrl-footer">
            {visibleColumns.length} of {allColumns.length} columns visible
          </div>
        </div>
      )}
    </div>
  );
};

export default ColumnControlPanel;
