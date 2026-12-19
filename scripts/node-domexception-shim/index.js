'use strict';

if (typeof globalThis.DOMException !== 'function') {
  throw new Error('Node.js 18 or newer is required for the native DOMException API.');
}

module.exports = globalThis.DOMException;
