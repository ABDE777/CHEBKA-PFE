/**
 * Standardized API Response class for consistent success responses.
 */
class ApiResponse {
  constructor(statusCode, data, message = "Success") {
    this.status = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
  }
}

export { ApiResponse };
