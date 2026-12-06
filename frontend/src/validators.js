// Client-side rules mirror the API rules so users get instant feedback.
export const rules = {
  name: (v) => (v.trim().length < 20 || v.trim().length > 60 ? 'Name must be 20–60 characters' : ''),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address'),
  address: (v) => (!v.trim() ? 'Address is required' : v.length > 400 ? 'Address must be at most 400 characters' : ''),
  password: (v) =>
    v.length < 8 || v.length > 16
      ? 'Password must be 8–16 characters'
      : !/[A-Z]/.test(v)
      ? 'Password needs at least one uppercase letter'
      : !/[^A-Za-z0-9]/.test(v)
      ? 'Password needs at least one special character'
      : '',
  storeName: (v) => (!v.trim() ? 'Store name is required' : v.length > 100 ? 'Store name must be at most 100 characters' : ''),
};

export function validate(values, keys) {
  const errors = {};
  keys.forEach((k) => {
    const msg = rules[k === 'newPassword' ? 'password' : k]?.(values[k] ?? '');
    if (msg) errors[k] = msg;
  });
  return errors;
}
