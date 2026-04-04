export const validateRequest = ({ body, params, query } = {}) => {
  return (req, res, next) => {
    const validations = [
      ['body', body],
      ['params', params],
      ['query', query],
    ];

    const errors = {};

    for (const [key, schema] of validations) {
      if (!schema) continue;

      const result = schema.safeParse(req[key]);

      if (!result.success) {
        errors[key] = result.error.flatten();
        continue;
      }

      if (key === 'body') {
        req.body = result.data;
      } else {
        // For query and params, we use Object.assign to avoid overwriting readonly properties
        Object.keys(req[key]).forEach(k => delete req[key][k]);
        Object.assign(req[key], result.data);
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: 'Validation failed',
        errors,
      });
    }

    next();
  };
};

export default validateRequest;
