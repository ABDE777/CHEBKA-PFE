/**
 * Helper to calculate skip and take for Prisma queries based on page and limit.
 * @param {Object} query - The request query object (req.query)
 * @returns {Object} { skip, take, page, limit }
 */
export const getPagination = (query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;
  const skip = (page - 1) * limit;

  return {
    skip,
    take: limit,
    page,
    limit
  };
};

/**
 * Formats a paginated response with metadata
 */
export const formatPaginatedResponse = (data, total, page, limit) => {
  return {
    results: data,
    metadata: {
      total_items: total,
      total_pages: Math.ceil(total / limit),
      current_page: page,
      items_per_page: limit,
      has_next: page * limit < total,
      has_previous: page > 1
    }
  };
};
