import React, { useEffect, useState, useRef } from 'react';
import * as XLSX from 'xlsx';

// EditableTable
// Props:
// - initialData: array of arrays where index 0 is header row (e.g. [['SEQ','NAME',...], [row1col1, row1col2...]])
// - onChange: function(data) called after autosave debounce
// - autosaveDelay: milliseconds (default 1000)
// - maxCols: maximum number of columns allowed (default 50)
// - onExport: optional callback invoked when user clicks Export (.xlsx). If omitted, component will perform a download.
export default function EditableTable({
  initialData = [[]],
  onChange = () => {},
  autosaveDelay = 1000,
  maxCols = 50,
  onExport = null,
}) {
  // minimum number of header columns to show when no template/header is provided
  const DEFAULT_HEADER_COUNT = 10;
  // helper: normalize incoming AOA so we always have at least a header row and one data row
  const normalize = (src) => {
    let cloned = [];
    if (!Array.isArray(src) || src.length === 0) {
      // default to a header with DEFAULT_HEADER_COUNT columns and one empty row
      cloned = [new Array(DEFAULT_HEADER_COUNT).fill('').map((_, i) => `Column ${i + 1}`), new Array(DEFAULT_HEADER_COUNT).fill('')];
      return cloned;
    }

    cloned = src.map(r => (Array.isArray(r) ? [...r] : []));

    // ensure header exists
    if (cloned.length === 0) cloned.push([]);

    // determine detected header length
    const headerLen = cloned[0]?.length || 0;

    // compute the maximum columns found in any row
    let detectedCols = headerLen;
    for (let i = 1; i < cloned.length; i++) {
      if ((cloned[i]?.length || 0) > detectedCols) detectedCols = cloned[i].length;
    }

    // decide final column count: at least DEFAULT_HEADER_COUNT, at least detectedCols, but no more than the component maxCols prop
    const finalCols = Math.min(maxCols, Math.max(DEFAULT_HEADER_COUNT, detectedCols));

    // if header was short, pad it with default column names up to finalCols
    if ((cloned[0]?.length || 0) < finalCols) {
      for (let i = cloned[0].length; i < finalCols; i++) cloned[0].push(`Column ${i + 1}`);
    }

    // ensure at least one data row
    if (cloned.length === 1) cloned.push(new Array(finalCols).fill(''));

    // ensure all rows have same length (pad with empty strings)
    for (let i = 0; i < cloned.length; i++) {
      const row = cloned[i];
      if ((row?.length || 0) < finalCols) {
        for (let j = row.length; j < finalCols; j++) row.push('');
      }
      // if a row is longer than finalCols, truncate it
      if (row.length > finalCols) cloned[i] = row.slice(0, finalCols);
    }

    return cloned;
  };

  // internal data shape: array of rows; first row is headers
  const [data, setData] = useState(() => normalize(initialData));

  const saveTimer = useRef(null);
  const mountedRef = useRef(false);

  // Ensure at least one empty row below headers on mount or when initialData changes
  useEffect(() => {
    setData(normalize(initialData));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(initialData)]);

  // Autosave effect: call onChange after debounce whenever data changes (but skip on initial mount)
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        onChange(data);
      } catch (e) {
        console.error('onChange handler threw:', e);
      }
    }, autosaveDelay);
    return () => clearTimeout(saveTimer.current);
  }, [data, onChange, autosaveDelay]);

  const headers = data[0] || [];
  const bodyRows = data.slice(1);

  const updateCell = (rowIdx, colIdx, value) => {
    setData(prev => {
      const copy = prev.map(r => [...r]);
      // ensure sizes
      while (copy.length <= rowIdx) copy.push(new Array(copy[0]?.length || 0).fill(''));
      while (copy[rowIdx].length <= colIdx) copy[rowIdx].push('');
      copy[rowIdx][colIdx] = value;
      return copy;
    });
  };

  const addColumn = () => {
    setData(prev => {
      const cols = prev[0]?.length || 0;
      if (cols >= maxCols) return prev;
      const copy = prev.map(r => [...r]);
      const newColIndex = cols + 1;
      // header default name
      copy[0].push(`Column ${newColIndex}`);
      // push empty cells for each body row
      for (let i = 1; i < copy.length; i++) copy[i].push('');
      return copy;
    });
  };

  // Remove Add Row capability: provide a disabled button (or you can hide it by not rendering)
  const addRow = () => {
    // intentionally disabled by design per requirements
    return null;
  };

  const exportXlsx = () => {
    if (typeof onExport === 'function') {
      onExport(data);
      return;
    }

    try {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([wbout], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'export.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Export failed', e);
      alert('Export failed. See console for details.');
    }
  };

  const columnsCount = headers.length;
  const reachedMaxCols = columnsCount >= maxCols;

  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* Excel-like Toolbar */}
      <div className="flex items-center justify-between px-3 py-2 bg-gray-100 border-b border-gray-300">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addRow}
            disabled
            title="Rows are automatically provided — manual row addition is disabled"
            className="px-3 py-1.5 bg-gray-200 text-gray-500 rounded text-xs cursor-not-allowed border border-gray-300"
          >
            ➕ Row
          </button>

          <button
            type="button"
            onClick={addColumn}
            disabled={reachedMaxCols}
            title={reachedMaxCols ? `Maximum of ${maxCols} columns reached` : 'Add a new column'}
            className={`px-3 py-1.5 rounded text-xs border ${reachedMaxCols ? 'bg-gray-200 text-gray-500 cursor-not-allowed border-gray-300' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-300'}`}
          >
            ➕ Column
          </button>

          <div className="ml-4 text-xs text-gray-500">
            {columnsCount} column{columnsCount !== 1 ? 's' : ''} × {bodyRows.length} row{bodyRows.length !== 1 ? 's' : ''}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={exportXlsx} className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 border border-blue-700">
            📥 Export
          </button>
        </div>
      </div>

      {/* Excel-like Spreadsheet */}
      <div className="flex-1 overflow-auto bg-white" style={{ fontFamily: 'Arial, sans-serif' }}>
        <table className="border-collapse" style={{ tableLayout: 'fixed', width: 'auto' }}>
          <thead className="sticky top-0 z-10">
            <tr>
              {headers.map((h, cIdx) => (
                <th 
                  key={`h-${cIdx}`} 
                  className="border border-gray-400 bg-gray-100 text-left align-middle"
                  style={{ 
                    minWidth: '120px', 
                    width: '150px',
                    padding: 0
                  }}
                >
                  <input
                    value={h}
                    onChange={e => updateCell(0, cIdx, e.target.value)}
                    className="w-full h-full px-2 py-2 bg-transparent text-sm font-bold text-gray-800 border-0 focus:outline-none focus:bg-blue-50 focus:ring-2 focus:ring-blue-400"
                    style={{ fontFamily: 'Arial, sans-serif' }}
                    spellCheck={false}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bodyRows.length === 0 && (
              <tr>
                <td colSpan={headers.length} className="p-6 text-sm text-gray-400 bg-white text-center border border-gray-400">
                  No data rows
                </td>
              </tr>
            )}

            {bodyRows.map((row, rIdx) => (
              <tr key={`r-${rIdx}`} className="hover:bg-blue-50">
                {Array.from({ length: headers.length }).map((_, cIdx) => (
                  <td 
                    key={`c-${rIdx}-${cIdx}`} 
                    className="border border-gray-300 align-middle"
                    style={{ 
                      padding: 0,
                      backgroundColor: rIdx % 2 === 0 ? '#ffffff' : '#fafafa'
                    }}
                  >
                    <input
                      value={row[cIdx] ?? ''}
                      onChange={e => updateCell(rIdx + 1, cIdx, e.target.value)}
                      className="w-full h-full px-2 py-2 bg-transparent text-sm border-0 focus:outline-none focus:bg-blue-50 focus:ring-2 focus:ring-blue-400"
                      style={{ 
                        minWidth: '120px',
                        fontFamily: 'Arial, sans-serif'
                      }}
                      spellCheck={false}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-3 py-2 text-xs text-gray-500 bg-gray-50 border-t border-gray-300">
        💡 Tip: Click any cell to edit. Changes are auto-saved. Add Column is limited to {maxCols} columns.
      </div>
    </div>
  );
}
