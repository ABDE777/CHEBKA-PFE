/**
 * A wrapper for asynchronous express routes and middlewares.
 * It catches any errors and passes them to the next() function (global error handler).
 * @param {Function} requestHandler 
 * @returns {Function}
 */
const asyncHandler = (requestHandler) => {
  return (req, res, next) => {
    Promise.resolve(requestHandler(req, res, next)).catch((err) => next(err));
  };
};

export { asyncHandler };
