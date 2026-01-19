function validate(schema) {
  return (req, res, next) => {
    try {
      const result = schema.safeParse({
        body: req.body,
        params: req.params,
        query: req.query,
      });

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: result.error.issues.map((i) => ({
            path: i.path,
            message: i.message,
          })),
        });
      }

      // Optional: attach parsed data
      req.validated = result.data;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = { validate };
