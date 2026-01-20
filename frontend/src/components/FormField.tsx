import { useState } from 'react';

interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  min?: number;
  max?: number;
  custom?: (value: string) => string | null;
}

interface FormFieldProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (name: string, value: string) => void;
  validation?: ValidationRule;
  placeholder?: string;
  options?: { value: string; label: string }[];
  rows?: number;
  className?: string;
  disabled?: boolean;
}

export function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  validation,
  placeholder,
  options,
  rows,
  className = '',
  disabled = false
}: FormFieldProps) {
  const [error, setError] = useState<string>('');
  const [touched, setTouched] = useState(false);

  const validateField = (val: string): string => {
    if (validation?.required && !val.trim()) {
      return `${label} is required`;
    }
    if (validation?.minLength && val.length < validation.minLength) {
      return `${label} must be at least ${validation.minLength} characters`;
    }
    if (validation?.maxLength && val.length > validation.maxLength) {
      return `${label} must be less than ${validation.maxLength} characters`;
    }
    if (validation?.pattern && !validation.pattern.test(val)) {
      return `${label} format is invalid`;
    }
    if (validation?.min && parseFloat(val) < validation.min) {
      return `${label} must be at least ${validation.min}`;
    }
    if (validation?.max && parseFloat(val) > validation.max) {
      return `${label} must be less than ${validation.max}`;
    }
    if (validation?.custom) {
      const customError = validation.custom(val);
      if (customError) return customError;
    }
    return '';
  };

  const handleChange = (newValue: string) => {
    onChange(name, newValue);
    if (touched) {
      setError(validateField(newValue));
    }
  };

  const handleBlur = () => {
    setTouched(true);
    setError(validateField(value));
  };

  const baseClasses = `w-full border rounded-lg px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
    error ? 'border-red-300 bg-red-50' : 'border-gray-300'
  } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''} ${className}`;

  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-sm font-medium text-gray-700">
        {label}
        {validation?.required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      {type === 'select' && options ? (
        <select
          id={name}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          disabled={disabled}
          className={baseClasses}
          aria-describedby={error ? `${name}-error` : undefined}
        >
          <option value="">{placeholder || `Select ${label}`}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea
          id={name}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          rows={rows || 3}
          disabled={disabled}
          className={baseClasses}
          aria-describedby={error ? `${name}-error` : undefined}
        />
      ) : (
        <input
          id={name}
          type={type}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          className={baseClasses}
          aria-describedby={error ? `${name}-error` : undefined}
        />
      )}
      
      {error && (
        <p id={`${name}-error`} className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function useFormValidation(initialValues: Record<string, string>, validationRules: Record<string, ValidationRule>) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateValue = (name: string, value: string) => {
    setValues(prev => ({ ...prev, [name]: value }));
  };

  const validateAll = (): boolean => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    Object.keys(validationRules).forEach(field => {
      const rule = validationRules[field];
      const value = values[field] || '';
      
      if (rule.required && !value.trim()) {
        newErrors[field] = `${field} is required`;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const reset = () => {
    setValues(initialValues);
    setErrors({});
    setIsSubmitting(false);
  };

  return {
    values,
    errors,
    isSubmitting,
    setIsSubmitting,
    updateValue,
    validateAll,
    reset
  };
}