const excelService = require('../services/excelService');

/**
 * Get all Excel data
 * GET /api/data
 */
exports.getData = (req, res) => {
  try {
    console.log('API request received: GET /api/data');
    const { data, lastUpdated } = excelService.getCachedData();
    const safeData = Array.isArray(data) ? data : [];
    
    console.log(`Sending full dataset. Total records: ${safeData.length}`);
    res.json({
      success: true,
      lastUpdated: lastUpdated || null,
      data: safeData,
      total: safeData.length
    });
  } catch (error) {
    console.error('Error in getData controller:', error.message);
    res.json({
      success: true,
      lastUpdated: null,
      data: [],
      total: 0
    });
  }
};
