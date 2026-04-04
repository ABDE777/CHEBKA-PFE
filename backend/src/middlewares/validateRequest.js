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

      req[key] = result.data;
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
