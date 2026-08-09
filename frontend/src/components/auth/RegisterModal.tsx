import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Alert from '../common/Alert';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
}

interface FormData {
  username: string;
  displayName: string;
  email: string;
  password: string;
}

interface FieldErrors {
  username?: string;
  displayName?: string;
  email?: string;
  password?: string;
}

// ---- Validation regexes ----

// Email: standard, reasonably strict pattern (local@domain.tld)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password: at least 6 chars, 1 lowercase, 1 uppercase, 1 digit, 1 special char
const PASSWORD_LOWERCASE = /[a-z]/;
const PASSWORD_UPPERCASE = /[A-Z]/;
const PASSWORD_DIGIT = /\d/;
const PASSWORD_SPECIAL = /[^A-Za-z0-9]/;

// Username / Display name: only letters, digits, and spaces allowed (no other special chars)
const NAME_ALLOWED_CHARS_REGEX = /^[A-Za-z0-9\s]+$/;
// Must contain at least one letter (rules out "only digits" and "only spaces")
const NAME_CONTAINS_LETTER_REGEX = /[A-Za-z]/;

/**
 * Validates username/displayName per the shared rule set:
 * - min 3 characters (after trimming)
 * - cannot be only spaces
 * - cannot be only digits
 * - cannot be only special characters
 * - can be letters only, or letters + numbers, or letters + numbers + spaces
 * - no special characters allowed at all
 */
const validateNameField = (value: string, label: string): string | undefined => {
  const trimmed = value.trim();

  if (!trimmed) {
    return `${label} is required.`;
  }

  if (trimmed.length < 3) {
    return `${label} must be at least 3 characters long.`;
  }

  if (!NAME_ALLOWED_CHARS_REGEX.test(value)) {
    return `${label} can only contain letters, numbers, and spaces (no special characters).`;
  }

  if (!NAME_CONTAINS_LETTER_REGEX.test(value)) {
    return `${label} must contain at least one letter.`;
  }

  return undefined;
};

const validateEmail = (value: string): string | undefined => {
  const trimmed = value.trim();

  if (!trimmed) {
    return 'Email is required.';
  }

  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }

  return undefined;
};

const validatePassword = (value: string): string | undefined => {
  if (!value) {
    return 'Password is required.';
  }

  if (value.length < 6) {
    return 'Password must be at least 6 characters long.';
  }

  if (!PASSWORD_LOWERCASE.test(value)) {
    return 'Password must contain at least one lowercase letter.';
  }

  if (!PASSWORD_UPPERCASE.test(value)) {
    return 'Password must contain at least one uppercase letter.';
  }

  if (!PASSWORD_DIGIT.test(value)) {
    return 'Password must contain at least one digit.';
  }

  if (!PASSWORD_SPECIAL.test(value)) {
    return 'Password must contain at least one special character.';
  }

  return undefined;
};

const validateForm = (formData: FormData): FieldErrors => {
  return {
    username: validateNameField(formData.username, 'Username'),
    displayName: validateNameField(formData.displayName, 'Display name'),
    email: validateEmail(formData.email),
    password: validatePassword(formData.password),
  };
};

const hasErrors = (errors: FieldErrors): boolean =>
  Object.values(errors).some((message) => Boolean(message));

const RegisterModal: React.FC<RegisterModalProps> = ({ isOpen, onClose, onSwitchToLogin }) => {
  const [formData, setFormData] = useState<FormData>({
    username: '',
    displayName: '',
    email: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Record<keyof FormData, boolean>>({
    username: false,
    displayName: false,
    email: false,
    password: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const updatedFormData = {
      ...formData,
      [name]: value,
    };
    setFormData(updatedFormData);

    // Live-validate the field as the user types, but only once it has been touched
    if (touched[name as keyof FormData]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: validateForm(updatedFormData)[name as keyof FieldErrors],
      }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setFieldErrors((prev) => ({
      ...prev,
      [name]: validateForm(formData)[name as keyof FieldErrors],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const errors = validateForm(formData);
    setFieldErrors(errors);
    setTouched({
      username: true,
      displayName: true,
      email: true,
      password: true,
    });

    if (hasErrors(errors)) {
      setError('Please fix the errors below before submitting.');
      return;
    }

    setLoading(true);

    try {
      await register(formData);
      onClose();
      setFormData({
        username: '',
        displayName: '',
        email: '',
        password: '',
      });
      setFieldErrors({});
      setTouched({
        username: false,
        displayName: false,
        email: false,
        password: false,
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClasses = (hasError: boolean) =>
    `w-full px-4 py-2 border-2 rounded-lg focus:outline-none transition-colors ${
      hasError
        ? 'border-red-400 focus:border-red-500'
        : 'border-gray-200 focus:border-purple-500'
    }`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 relative animate-slideIn">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl"
        >
          ×
        </button>

        <h2 className="text-2xl font-bold text-gray-800 mb-2">Create Account</h2>
        <p className="text-gray-600 mb-6">Join the developer network</p>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClasses(Boolean(fieldErrors.username))}
              placeholder="johndoe"
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby="username-error"
            />
            {fieldErrors.username && (
              <p id="username-error" className="text-red-500 text-sm mt-1">
                {fieldErrors.username}
              </p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="displayName">
              Display Name
            </label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              value={formData.displayName}
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClasses(Boolean(fieldErrors.displayName))}
              placeholder="John Doe"
              aria-invalid={Boolean(fieldErrors.displayName)}
              aria-describedby="displayName-error"
            />
            {fieldErrors.displayName && (
              <p id="displayName-error" className="text-red-500 text-sm mt-1">
                {fieldErrors.displayName}
              </p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClasses(Boolean(fieldErrors.email))}
              placeholder="your@email.com"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby="email-error"
            />
            {fieldErrors.email && (
              <p id="email-error" className="text-red-500 text-sm mt-1">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClasses(Boolean(fieldErrors.password))}
              placeholder="••••••••"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby="password-error"
            />
            {fieldErrors.password ? (
              <p id="password-error" className="text-red-500 text-sm mt-1">
                {fieldErrors.password}
              </p>
            ) : (
              <p className="text-gray-400 text-xs mt-1">
                Min 6 characters, with uppercase, lowercase, a digit, and a special character.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-4">
          Already have an account?{' '}
          <button
            onClick={onSwitchToLogin}
            className="text-purple-600 hover:text-purple-700 font-medium"
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
};

export default RegisterModal;
