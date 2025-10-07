import { z } from 'zod';

/**
 * Parse validation errors from Zod 
 */
export const parseValidationErrors = (error: z.ZodError): Record<string, string> => {
  const errors: Record<string, string> = {};
  error.errors.forEach((err) => {
    if (err.path[0]) {
      errors[err.path[0].toString()] = err.message;
    }
  });
  return errors;
};

/**
 * Clear a specific field error from error state
 */
export const clearFieldError = (
  field: string,
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>
) => {
  setErrors((prev) => {
    const newErrors = { ...prev };
    delete newErrors[field];
    return newErrors;
  });
};
