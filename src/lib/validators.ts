/**
 * Input validation utilities for the Notare application.
 * Centralizes validation logic for reuse across forms and tests.
 */

/** Email validation regex (RFC 5322 simplified) */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Password must be ≥8 chars with uppercase, lowercase, and digit */
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

/** Rwanda notary license format: alphanumeric with optional dashes */
const LICENSE_REGEX = /^[A-Za-z0-9-]{3,30}$/;

/** Dangerous filename characters */
const UNSAFE_FILENAME_CHARS = /[<>:"/\\|?*\x00-\x1f]/g;

export interface ValidationResult {
    valid: boolean;
    error?: string;
}

export function validateEmail(email: string): ValidationResult {
    const trimmed = email.trim();
    if (!trimmed) return { valid: false, error: 'Email is required.' };
    if (!EMAIL_REGEX.test(trimmed)) return { valid: false, error: 'Please enter a valid email address.' };
    return { valid: true };
}

export function validatePassword(password: string): ValidationResult {
    if (!password) return { valid: false, error: 'Password is required.' };
    if (password.length < 8) return { valid: false, error: 'Password must be at least 8 characters.' };
    if (!PASSWORD_REGEX.test(password)) {
        return { valid: false, error: 'Password must include uppercase, lowercase, and a number.' };
    }
    return { valid: true };
}

export function validateLicenseNumber(license: string): ValidationResult {
    const trimmed = license.trim();
    if (!trimmed) return { valid: false, error: 'License number is required.' };
    if (!LICENSE_REGEX.test(trimmed)) {
        return { valid: false, error: 'License number must be 3-30 alphanumeric characters (dashes allowed).' };
    }
    return { valid: true };
}

export function validateRequired(value: string, fieldName: string): ValidationResult {
    if (!value.trim()) return { valid: false, error: `${fieldName} is required.` };
    return { valid: true };
}

/**
 * Sanitize a filename for safe storage.
 * Removes path traversal sequences and unsafe characters.
 */
export function sanitizeFilename(filename: string): string {
    // Remove path components (take only the basename)
    const basename = filename.split(/[/\\]/).pop() || 'unnamed';
    // Remove unsafe characters
    const safe = basename.replace(UNSAFE_FILENAME_CHARS, '_');
    // Remove leading dots (hidden files / directory traversal)
    return safe.replace(/^\.+/, '');
}

/** Max file size: 10 MB (matches Supabase bucket config) */
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

/** Allowed MIME types (matches Supabase bucket config) */
export const ALLOWED_MIME_TYPES = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export function validateFile(file: File): ValidationResult {
    if (file.size > MAX_FILE_SIZE) {
        return { valid: false, error: `File is too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)} MB.` };
    }
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return { valid: false, error: 'File type not allowed. Please upload PDF, JPEG, PNG, or DOCX files.' };
    }
    return { valid: true };
}
