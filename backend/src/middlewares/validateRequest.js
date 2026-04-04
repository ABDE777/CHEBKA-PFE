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
        try {
          // For query and params, we try to update the properties
          Object.assign(req[key], result.data);
        } catch (e) {
          // If immutable, we just skip (data is already parsed in result.data)
          // We can also attach it to a new property
          req[`validated${key.charAt(0).toUpperCase() + key.slice(1)}`] = result.data;
        }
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
