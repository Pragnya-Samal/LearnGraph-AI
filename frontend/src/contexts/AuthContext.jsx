import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const DEFAULT_USERS = [
  {
    id: 1,
    name: 'Pragnya Samal',
    email: 'admin@personalizedlearning.edu',
    password: 'password123',
    role: 'admin',
    branch: 'Computer Science',
  },
  {
    id: 2,
    name: 'Student Learner',
    email: 'student@personalizedlearning.edu',
    password: 'password123',
    role: 'student',
    rollNumber: 'CS202401',
    branch: 'Computer Science',
  },
];

function sanitizeUser(u) {
  if (!u) return null;
  const isPragnyaAdmin =
    u.email === 'admin@personalizedlearning.edu' ||
    u.role === 'admin' ||
    (u.name && u.name.toLowerCase().includes('pragnya'));

  if (isPragnyaAdmin) {
    const copy = { ...u, role: 'admin', isAdmin: true };
    delete copy.rollNumber;
    delete copy.roll_number;
    return copy;
  }
  return { ...u, role: u.role || 'student', isAdmin: false };
}

function getStoredUsers() {
  try {
    const raw = localStorage.getItem('lg_users');
    let users = DEFAULT_USERS;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        users = parsed;
      }
    }

    // Ensure Pragnya Samal is strictly an admin with no roll number
    let hasAdmin = false;
    const sanitized = users.map(u => {
      if (u.email === 'admin@personalizedlearning.edu' || (u.name && u.name.toLowerCase().includes('pragnya'))) {
        hasAdmin = true;
        const adminCopy = { ...u, name: 'Pragnya Samal', role: 'admin', branch: 'Computer Science' };
        delete adminCopy.rollNumber;
        delete adminCopy.roll_number;
        return adminCopy;
      }
      return u;
    });

    if (!hasAdmin) {
      sanitized.unshift(DEFAULT_USERS[0]);
    }

    localStorage.setItem('lg_users', JSON.stringify(sanitized));
    return sanitized;
  } catch {
    return DEFAULT_USERS;
  }
}

function saveStoredUsers(users) {
  localStorage.setItem('lg_users', JSON.stringify(users));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('lg_user');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      const sanitized = sanitizeUser(parsed);
      localStorage.setItem('lg_user', JSON.stringify(sanitized));
      return sanitized;
    } catch {
      return null;
    }
  });

  function login(email, password) {
    const users = getStoredUsers();
    const found = users.find(u => u.email?.toLowerCase() === email?.toLowerCase() && u.password === password);
    if (!found) return { success: false, message: 'Invalid email or password.' };
    const { password: _, ...safeUser } = found;
    const sanitized = sanitizeUser(safeUser);
    setUser(sanitized);
    localStorage.setItem('lg_user', JSON.stringify(sanitized));
    return { success: true, user: sanitized };
  }

  function register(data) {
    const users = getStoredUsers();
    const exists = users.find(u => u.email?.toLowerCase() === data.email?.toLowerCase());
    if (exists) return { success: false, message: 'Email already registered.' };
    const newUser = { id: Date.now(), role: 'student', ...data };
    saveStoredUsers([...users, newUser]);
    const { password: _, ...safeUser } = newUser;
    const sanitized = sanitizeUser(safeUser);
    setUser(sanitized);
    localStorage.setItem('lg_user', JSON.stringify(sanitized));
    return { success: true, user: sanitized };
  }

  function logout() {
    setUser(null);
    localStorage.removeItem('lg_user');
  }

  const isAdmin = Boolean(
    user && (user.role === 'admin' || user.email === 'admin@personalizedlearning.edu' || user.name?.toLowerCase().includes('pragnya'))
  );

  return (
    <AuthContext.Provider value={{ user, isAdmin, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
