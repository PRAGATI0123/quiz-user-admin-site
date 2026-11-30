// Shared validation rules used by the server actions

export function validateUsername(username: string): string | null {
  if (!username) return "Username is required";
  if (username.length < 3) return "Username must be at least 3 characters";
  if (username.length > 20) return "Username must be at most 20 characters";
  if (!/^[a-zA-Z0-9_]+$/.test(username)) return "Username can only contain letters, numbers and _";
  return null;
}

export function validateEmail(email: string): string | null {
  if (!email) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email";
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return "Password is required";
  if (password.length < 6) return "Password must be at least 6 characters";
  return null;
}

export function validateCategory(name: string, description: string): string | null {
  if (!name) return "Category name is required";
  if (name.length < 2) return "Category name must be at least 2 characters";
  if (name.length > 40) return "Category name must be at most 40 characters";
  if (description.length > 200) return "Description must be at most 200 characters";
  return null;
}
