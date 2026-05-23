const xlsx = require('xlsx');
const chokidar = require('chokidar');
const path = require('path');

let cachedData = [];
let lastUpdated = null;

const EXCEL_FILE_PATH = path.join(__dirname, '../data/Data.xlsx');

/**
 * Read Excel file and convert to JSON
 */
function readExcelFile() {
  try {
    console.log('Reading Excel file from:', EXCEL_FILE_PATH);
    const workbook = xlsx.readFile(EXCEL_FILE_PATH);

  
    let sheetName = null;
    if (workbook.SheetNames.includes('Sheet1')) {
      sheetName = 'Sheet1';
    } else {
    
      for (const name of workbook.SheetNames) {
        const ws = workbook.Sheets[name];
        const sample = xlsx.utils.sheet_to_json(ws, { defval: null });
        if (sample.length > 0) {
          const cols = Object.keys(sample[0]);
          const hasAggregation = cols.some(col => col.startsWith('Sum of') || col.startsWith('Total'));
          if (!hasAggregation) {
            sheetName = name;
            break;
          }
        }
      }
    
      if (!sheetName) {
        sheetName = workbook.SheetNames[0];
      }
    }

    const worksheet = workbook.Sheets[sheetName];
    const jsonData = xlsx.utils.sheet_to_json(worksheet, { defval: null });
    
    console.log(`Excel file parsed successfully. Sheet: ${sheetName}, Records: ${jsonData.length}`);
    return jsonData;
  } catch (error) {
    console.error('Error reading Excel file:', error.message);
    throw error;
  }
}

/**
 * Initialize Excel data cache
 */
function initializeCache() {
  try {
    cachedData = readExcelFile();
    lastUpdated = new Date().toISOString();
    console.log('Excel data cache initialized. Last updated:', lastUpdated);
  } catch (error) {
    console.error('Failed to initialize Excel cache:', error.message);
    cachedData = [];
    lastUpdated = null;
  }
}

/**
 * Get cached Excel data
 */
function getCachedData() {
  return {
    data: cachedData,
    lastUpdated: lastUpdated
  };
}

/**
 * Update cached data (called when file changes)
 */
function updateCache() {
  try {
    console.log('Excel file changed, updating cache...');
    cachedData = readExcelFile();
    lastUpdated = new Date().toISOString();
    console.log('Excel data updated successfully. Last updated:', lastUpdated);
  } catch (error) {
    console.error('Failed to update Excel cache:', error.message);
  }
}

/**
 * Setup file watcher for Excel file
 */
function setupFileWatcher() {
  const watcher = chokidar.watch(EXCEL_FILE_PATH, {
    persistent: true,
    ignoreInitial: true
  });

  watcher.on('change', (path) => {
    console.log(`File ${path} has been changed`);
    updateCache();
  });

  watcher.on('error', (error) => {
    console.error('File watcher error:', error);
  });

  console.log('File watcher initialized for:', EXCEL_FILE_PATH);
}

initializeCache();
setupFileWatcher();

module.exports = {
  getCachedData
};
