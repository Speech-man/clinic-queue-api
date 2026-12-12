'use strict';

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

const badRequest = (message) => new ApiError(400, message);
const unauthorized = (message = 'Authentication required') => new ApiError(401, message);
const forbidden = (message = 'You do not have permission to do that') => new ApiError(403, message);
const notFound = (message = 'Not found') => new ApiError(404, message);
const conflict = (message) => new ApiError(409, message);

module.exports = { ApiError, badRequest, unauthorized, forbidden, notFound, conflict };