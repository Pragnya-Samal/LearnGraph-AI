import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const DEFAULT_ADMIN = {
  id: 1,
  name: 'Pragnya Samal',
  username: 'pragnya.samal',
  email: 'admin@personalizedlearning.edu',
  password: 'Pragnya@Admin2026',
  role: 'admin',
  branch: 'Computer Science',
};

const DEFAULT_USERS = [
  DEFAULT_ADMIN,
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

function getStoredAdmin() {
  try {
    const raw = localStorage.getItem('lg_admin_auth');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.name && parsed.password) {
        return parsed;
      }
    }
    localStorage.setItem('lg_admin_auth', JSON.stringify(DEFAULT_ADMIN));
    return DEFAULT_ADMIN;
  } catch {
    return DEFAULT_ADMIN;
  }
}

function saveStoredAdmin(admin) {
  localStorage.setItem('lg_admin_auth', JSON.stringify(admin));
}

function sanitizeUser(u) {
  if (!u) return null;
  const isPragnyaAdmin =
    u.role === 'admin' ||
    u.email === 'admin@personalizedlearning.edu' ||
    (u.name && u.name.toLowerCase().includes('pragnya'));

  if (isPragnyaAdmin) {
    const copy = {
      ...u,
      name: 'Pragnya Samal',
      role: 'admin',
      isAdmin: true,
      branch: 'Computer Science',
    };
    delete copy.rollNumber;
    delete copy.roll_number;
    delete copy.password;
    return copy;
  }
  return { ...u, role: 'student', isAdmin: false };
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
    return users;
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

  /**
   * Universal Login Function
   * Supports:
   * 1. Admin login: { role: 'admin', name, username, password }
   * 2. Student login: { role: 'student', name, email, password }
   * 3. Backward compatible: login(email, password)
   */
  function login(credentials, legacyPassword) {
    // Handle legacy call: login(email, password)
    let role = 'student';
    let name = '';
    let username = '';
    let email = '';
    let password = '';

    if (typeof credentials === 'string') {
      email = credentials;
      password = legacyPassword || '';
      if (email.toLowerCase() === 'admin@personalizedlearning.edu') {
        role = 'admin';
        username = 'pragnya.samal';
        name = 'Pragnya Samal';
      }
    } else if (typeof credentials === 'object' && credentials !== null) {
      role = credentials.role || 'student';
      name = (credentials.name || '').trim();
      username = (credentials.username || '').trim();
      email = (credentials.email || '').trim();
      password = credentials.password || '';
    }

    if (role === 'admin') {
      const adminCreds = getStoredAdmin();
      const validName = name.toLowerCase() === adminCreds.name.toLowerCase();
      const validUsername =
        username.toLowerCase() === (adminCreds.username || 'pragnya.samal').toLowerCase() ||
        username.toLowerCase() === (adminCreds.email || 'admin@personalizedlearning.edu').toLowerCase();
      const validPassword = password === adminCreds.password;

      if (!validName || !validUsername || !validPassword) {
        return {
          success: false,
          message: 'Invalid Admin credentials. Only authorized Administrator Pragnya Samal can access the Admin Portal.',
        };
      }

      const adminUser = sanitizeUser({
        id: 1,
        name: 'Pragnya Samal',
        username: adminCreds.username || 'pragnya.samal',
        email: adminCreds.email || 'admin@personalizedlearning.edu',
        role: 'admin',
      });

      setUser(adminUser);
      localStorage.setItem('lg_user', JSON.stringify(adminUser));
      return { success: true, user: adminUser, role: 'admin' };
    }

    // Role is Student
    const users = getStoredUsers();
    const found = users.find((u) => {
      if (u.role === 'admin') return false;
      const matchEmail = u.email?.toLowerCase() === email.toLowerCase();
      const matchPass = u.password === password;
      return matchEmail && matchPass;
    });

    if (!found) {
      return { success: false, message: 'Invalid student email address or password.' };
    }

    if (name) {
      const storedName = (found.name || '').trim().toLowerCase();
      const inputName = name.trim().toLowerCase();
      if (!storedName.includes(inputName) && !inputName.includes(storedName)) {
        return { success: false, message: 'Entered name does not match this student account.' };
      }
    }

    const { password: _, ...safeUser } = found;
    const sanitized = sanitizeUser(safeUser);
    setUser(sanitized);
    localStorage.setItem('lg_user', JSON.stringify(sanitized));
    return { success: true, user: sanitized, role: 'student' };
  }

  /**
   * Universal Register Function
   * Supports:
   * 1. Student Registration (adds student account and sets session)
   * 2. Admin Setup (verifies Pragnya Samal and sets confidential admin password)
   */
  function register(data) {
    const role = data.role || 'student';

    if (role === 'admin') {
      const name = (data.name || '').trim();
      if (name.toLowerCase() !== 'pragnya samal') {
        return {
          success: false,
          message: 'Administrative registration is restricted. Only System Administrator Pragnya Samal can configure the Admin Portal.',
        };
      }

      const currentAdmin = getStoredAdmin();
      const updatedAdmin = {
        ...currentAdmin,
        name: 'Pragnya Samal',
        username: (data.username || currentAdmin.username || 'pragnya.samal').trim(),
        email: (data.email || currentAdmin.email || 'admin@personalizedlearning.edu').trim(),
        password: data.password || currentAdmin.password,
        role: 'admin',
        branch: 'Computer Science',
      };

      saveStoredAdmin(updatedAdmin);

      const adminUser = sanitizeUser(updatedAdmin);
      setUser(adminUser);
      localStorage.setItem('lg_user', JSON.stringify(adminUser));
      return { success: true, user: adminUser, role: 'admin' };
    }

    // Student Registration
    const users = getStoredUsers();
    const exists = users.find((u) => u.email?.toLowerCase() === data.email?.toLowerCase());
    if (exists && exists.role !== 'admin') {
      return { success: false, message: 'A student with this email is already registered.' };
    }

    const newUser = {
      id: data.id || Date.now(),
      role: 'student',
      joined_on: data.joined_on || new Date().toISOString().slice(0, 19).replace('T', ' '),
      ...data,
    };
    saveStoredUsers([...users.filter((u) => u.email?.toLowerCase() !== data.email?.toLowerCase()), newUser]);

    const { password: _, ...safeUser } = newUser;
    const sanitized = sanitizeUser(safeUser);
    setUser(sanitized);
    localStorage.setItem('lg_user', JSON.stringify(sanitized));
    return { success: true, user: sanitized, role: 'student' };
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
