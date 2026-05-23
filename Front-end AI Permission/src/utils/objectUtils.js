/**
 * Safe utility functions for object operations
 */

 const isPlainObject = (val) => {
   return val != null && typeof val === 'object' && !Array.isArray(val);
 };

/**
 * Safely get values from an object, returns empty array if object is null/undefined
 * @param {Object} obj - The object to get values from
 * @returns {Array} - Array of values or empty array
 */
export const safeObjectValues = (obj) => {
  if (!isPlainObject(obj)) {
    return [];
  }
  return Object.values(obj || {});
};

/**
 * Safely get keys from an object, returns empty array if object is null/undefined
 * @param {Object} obj - The object to get keys from
 * @returns {Array} - Array of keys or empty array
 */
export const safeObjectKeys = (obj) => {
  if (!isPlainObject(obj)) {
    return [];
  }
  return Object.keys(obj || {});
};

/**
 * Safely get entries from an object, returns empty array if object is null/undefined
 * @param {Object} obj - The object to get entries from
 * @returns {Array} - Array of [key, value] pairs or empty array
 */
export const safeObjectEntries = (obj) => {
  if (!isPlainObject(obj)) {
    return [];
  }
  return Object.entries(obj || {});
};

/**
 * Check if a value is a valid object (not null/undefined and is object type)
 * @param {*} obj - The value to check
 * @returns {boolean} - True if valid object
 */
export const isValidObject = (obj) => {
  return isPlainObject(obj);
};
