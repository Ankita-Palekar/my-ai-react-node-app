# 🏗 System Design Patterns
### React + Node/Express — Complete Reference Guide

---

## 📌 Table of Contents

1. [Express Backend Patterns](#-express-backend-patterns)
   - [Layered Architecture (MVC)](#1-layered-architecture-mvc)
   - [Repository Pattern](#2-repository-pattern)
   - [Service Layer Pattern](#3-service-layer-pattern)
   - [Middleware Chain Pattern](#4-middleware-chain-pattern)
   - [Router Module Pattern](#5-router-module-pattern)
   - [Factory Pattern](#6-factory-pattern)
   - [Singleton Pattern](#7-singleton-pattern)
   - [Dependency Injection](#8-dependency-injection)
   - [Event-Driven Pattern](#9-event-driven-pattern)
   - [Strategy Pattern](#10-strategy-pattern)

2. [React Frontend Patterns](#-react-frontend-patterns)
   - [Container / Presentational Pattern](#1-container--presentational-pattern)
   - [Custom Hook Pattern](#2-custom-hook-pattern)
   - [Context + Reducer toolkit Pattern](#3-context--reducer-toolkit-pattern)
   - [Compound Component Pattern](#4-compound-component-pattern)
   - [Render Props Pattern](#5-render-props-pattern)
   - [Higher-Order Component (HOC)](#6-higher-order-component-hoc)
   - [Provider Pattern](#7-provider-pattern)
   - [Observer Pattern](#8-observer-pattern)
   - [Lazy Loading Pattern](#9-lazy-loading-pattern)
   - [Controlled vs Uncontrolled Pattern](#10-controlled-vs-uncontrolled-pattern)

3. [Full-Stack Patterns](#-full-stack-patterns)
   - [API Gateway Pattern](#1-api-gateway-pattern)
   - [BFF — Backend for Frontend](#2-bff--backend-for-frontend)
   - [Proxy Pattern](#3-proxy-pattern)
   - [CQRS (Command Query Separation)](#4-cqrs-command-query-separation)
   - [Retry + Circuit Breaker](#5-retry--circuit-breaker)

4. [When to Use What](#-when-to-use-what)
5. [Pattern Combinations That Work Well](#-pattern-combinations-that-work-well)

---

## ⚙️ Express Backend Patterns

---

### 1. Layered Architecture (MVC)

The most widely used pattern. Splits the app into **Routes → Controllers → Services**.

```
server/
├── routes/         → Define URL endpoints, delegate to controllers
├── controllers/    → Handle request/response, call services
├── services/       → All business logic, external API calls
└── middleware/     → Cross-cutting concerns (auth, logging, errors)
```

**routes/user.routes.js**
```javascript
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');

router.get('/',     userController.getAll);
router.post('/',    userController.create);
router.get('/:id',  userController.getById);
router.put('/:id',  userController.update);
router.delete('/:id', userController.remove);

module.exports = router;
```

**controllers/user.controller.js**
```javascript
const userService = require('../services/user.service');

exports.getAll = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    res.json({ success: true, data: users });
  } catch (err) {
    next(err); // passes to error middleware
  }
};

exports.create = async (req, res, next) => {
  try {
    const user = await userService.createUser(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};
```

**services/user.service.js**
```javascript
const users = []; // replace with your actual data source

async function getAllUsers() {
  return users;
}

async function createUser(data) {
  const user = { id: Date.now(), ...data, createdAt: new Date() };
  users.push(user);
  return user;
}

module.exports = { getAllUsers, createUser };
```

✅ **Best for:** Every Express project. Use this as your base pattern.

---

### 2. Repository Pattern

Abstracts data access behind an interface so you can swap the underlying source (in-memory, file, external API) without touching business logic.

```javascript
// repositories/user.repository.js
class UserRepository {
  constructor() {
    this.store = []; // swap this for a file, cache, or external API later
  }

  async findAll() {
    return this.store;
  }

  async findById(id) {
    return this.store.find(u => u.id === id) || null;
  }

  async findByEmail(email) {
    return this.store.find(u => u.email === email) || null;
  }

  async save(user) {
    this.store.push(user);
    return user;
  }

  async deleteById(id) {
    this.store = this.store.filter(u => u.id !== id);
  }
}

module.exports = new UserRepository();
```

```javascript
// services/user.service.js
const userRepo = require('../repositories/user.repository');

class UserService {
  async getAllUsers() {
    return userRepo.findAll(); // ← data source is fully swappable here
  }

  async createUser(data) {
    const user = { id: Date.now(), ...data };
    return userRepo.save(user);
  }
}

module.exports = new UserService();
```

✅ **Best for:** When your data source might change — swap in-memory for a file or external API with zero changes to service logic.

---

### 3. Service Layer Pattern

All business logic lives in the service layer. Controllers stay thin — they only deal with HTTP in/out.

```
Rule: Controllers should never contain if/else business logic.
Rule: Services should never touch req or res objects.
```

```javascript
// ❌ BAD — business logic inside controller
exports.createUser = async (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Missing fields' });
  if (!email.includes('@')) return res.status(400).json({ error: 'Invalid email' });
  const existing = users.find(u => u.email === email);
  if (existing) return res.status(409).json({ error: 'Already exists' });
  // ... more logic tangled with HTTP
};

// ✅ GOOD — thin controller delegates to service
exports.createUser = async (req, res, next) => {
  try {
    const user = await userService.createUser(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// services/user.service.js — owns ALL business rules
async function createUser({ name, email }) {
  if (!name || !email) throw Object.assign(new Error('Missing fields'), { statusCode: 400 });
  if (!email.includes('@')) throw Object.assign(new Error('Invalid email'), { statusCode: 400 });
  const existing = await userRepo.findByEmail(email);
  if (existing) throw Object.assign(new Error('Email already in use'), { statusCode: 409 });
  return userRepo.save({ id: Date.now(), name, email });
}
```

✅ **Best for:** Apps that might add a CLI, WebSocket, or scheduled job later — services work outside HTTP context too.

---

### 4. Middleware Chain Pattern

Express middleware is a pipeline. Use it for cross-cutting concerns — never embed these inside controllers.

```javascript
// app.js — The middleware pipeline (ORDER MATTERS)
app.use(helmet());                               // Security headers
app.use(morgan('dev'));                          // HTTP request logging
app.use(express.json());                         // Parse JSON body
app.use(express.urlencoded({ extended: true })); // Parse form data
app.use(cors({ origin: process.env.CLIENT_URL })); // CORS
app.use(rateLimiter);                            // Rate limiting
app.use('/api/v1', routes);                      // Feature routes
app.use(notFoundHandler);                        // 404 catch-all
app.use(errorHandler);                           // Global error handler ← MUST be last
```

**Custom middleware examples:**
```javascript
// middleware/requestLogger.js
module.exports = (req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next(); // ← ALWAYS call next() or the request hangs forever
};

// middleware/validateBody.js — reusable input validation
module.exports = (requiredFields) => (req, res, next) => {
  const missing = requiredFields.filter(f => !req.body[f]);
  if (missing.length > 0) {
    return res.status(400).json({ error: `Missing fields: ${missing.join(', ')}` });
  }
  next();
};

// middleware/errorHandler.js — catches all errors passed with next(err)
module.exports = (err, req, res, next) => {
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

// Using validateBody in a route
router.post('/users', validateBody(['name', 'email']), userController.create);
```

✅ **Best for:** Auth validation, logging, rate limiting, input sanitization, error handling.

---

### 5. Router Module Pattern

Split routes into feature-based modules. One file per feature domain.

```javascript
// routes/index.js — Central route registry
const express = require('express');
const router = express.Router();

router.use('/users',  require('./user.routes'));
router.use('/posts',  require('./post.routes'));
router.use('/health', require('./health.routes'));
// Add new features here — app.js never needs to change

module.exports = router;

// app.js — single clean mount point
app.use('/api/v1', require('./routes'));
```

```javascript
// routes/health.routes.js
const router = require('express').Router();

router.get('/', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date() });
});

module.exports = router;
```

✅ **Best for:** Any app with more than 2–3 route groups.

---

### 6. Factory Pattern

Use a factory function to create multiple configured instances of the same type of client or service.

```javascript
// utils/httpClientFactory.js
const axios = require('axios');

function createHttpClient(config = {}) {
  const client = axios.create({
    baseURL: config.baseURL,
    timeout: config.timeout || 5000,
    headers: {
      'Content-Type': 'application/json',
      ...(config.apiKey && { Authorization: `Bearer ${config.apiKey}` }),
    },
  });

  // Attach shared interceptors
  client.interceptors.response.use(
    res => res.data,
    err => Promise.reject(new Error(err.response?.data?.message || err.message))
  );

  return client;
}

// Create distinct clients for different external services
const weatherClient = createHttpClient({
  baseURL: 'https://api.weather.com',
  apiKey: process.env.WEATHER_KEY,
});

const paymentClient = createHttpClient({
  baseURL: 'https://api.stripe.com',
  timeout: 10000,
  apiKey: process.env.STRIPE_KEY,
});

module.exports = { weatherClient, paymentClient };
```

✅ **Best for:** When you need multiple configured HTTP client instances pointing at different external services.

---

### 7. Singleton Pattern

Ensures only one instance of a resource exists throughout the entire app lifecycle.

```javascript
// services/appConfig.js
class AppConfig {
  constructor() {
    if (AppConfig.instance) return AppConfig.instance; // return existing

    this.port      = process.env.PORT       || 5000;
    this.env       = process.env.NODE_ENV   || 'development';
    this.clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    this.isProduction = this.env === 'production';

    AppConfig.instance = this;
  }
}

module.exports = new AppConfig(); // ← always the same object

// Usage anywhere in the codebase
const config = require('./services/appConfig');
console.log(config.port);      // 5000
console.log(config.clientUrl); // http://localhost:5173
```

✅ **Best for:** Config objects, shared HTTP clients, connection managers — anything that should exist exactly once.

---

### 8. Dependency Injection

Pass dependencies into classes/functions instead of hardcoding them. Makes unit testing dramatically easier.

```javascript
// ❌ BAD — tightly coupled, impossible to unit test in isolation
class UserService {
  constructor() {
    this.repo = require('../repositories/user.repository'); // hardcoded
  }
}

// ✅ GOOD — dependency injected from outside, fully swappable
class UserService {
  constructor(userRepository) {
    this.repo = userRepository;
  }

  async getAllUsers() {
    return this.repo.findAll();
  }

  async createUser(data) {
    return this.repo.save(data);
  }
}

// Production — wire up the real repository
const realRepo   = require('../repositories/user.repository');
const userService = new UserService(realRepo);

// Tests — inject a mock, no real I/O needed
const mockRepo = {
  findAll: jest.fn().mockResolvedValue([{ id: 1, name: 'Test User' }]),
  save:    jest.fn().mockResolvedValue({ id: 2, name: 'New User' }),
};
const userServiceUnderTest = new UserService(mockRepo);
```

✅ **Best for:** Any service you want to unit test without hitting real external dependencies.

---

### 9. Event-Driven Pattern

Use Node's built-in `EventEmitter` for decoupled, non-blocking communication between modules.

```javascript
// events/appEvents.js
const EventEmitter = require('events');
module.exports = new EventEmitter();

// events/eventNames.js — avoid magic strings scattered across the codebase
module.exports = {
  USER_CREATED: 'user:created',
  USER_DELETED: 'user:deleted',
  REQUEST_SLOW: 'request:slow',
};
```

```javascript
// In controller — emit after the action completes
const appEmitter    = require('../events/appEvents');
const { USER_CREATED } = require('../events/eventNames');

exports.create = async (req, res, next) => {
  try {
    const user = await userService.createUser(req.body);
    appEmitter.emit(USER_CREATED, user); // ← fire and forget, non-blocking
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// In a completely separate notification module — no coupling to the controller
const appEmitter    = require('../events/appEvents');
const { USER_CREATED } = require('../events/eventNames');

appEmitter.on(USER_CREATED, (user) => {
  console.log(`Sending welcome email to: ${user.email}`);
  // queue email, update analytics, write audit log, etc.
});
```

✅ **Best for:** Welcome emails, audit logs, analytics tracking, notifications — anything that shouldn't block the HTTP response.

---

### 10. Strategy Pattern

Define a family of interchangeable algorithms and swap them at runtime based on request context.

```javascript
// strategies/responseFormat.strategy.js
const strategies = {
  json: (data) => ({ format: 'json', payload: data }),

  csv: (data) => {
    const headers = Object.keys(data[0]).join(',');
    const rows    = data.map(row => Object.values(row).join(','));
    return [headers, ...rows].join('\n');
  },

  summary: (data) => ({
    format: 'summary',
    count: data.length,
    first: data[0],
    last:  data[data.length - 1],
  }),
};

function getStrategy(type) {
  const strategy = strategies[type];
  if (!strategy) throw Object.assign(new Error(`Unknown format: ${type}`), { statusCode: 400 });
  return strategy;
}

module.exports = { getStrategy };
```

```javascript
// Controller — strategy selected per request
const { getStrategy } = require('../strategies/responseFormat.strategy');

exports.exportUsers = async (req, res, next) => {
  try {
    const { format = 'json' } = req.query;
    const users    = await userService.getAllUsers();
    const strategy = getStrategy(format);
    const result   = strategy(users);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};
// GET /api/v1/users/export?format=json
// GET /api/v1/users/export?format=csv
// GET /api/v1/users/export?format=summary
```

✅ **Best for:** Switching response formats, sorting algorithms, auth providers, or processing modes per request.

---

## ⚛️ React Frontend Patterns

---

### 1. Container / Presentational Pattern

Split components into **smart** (data-fetching, state) and **dumb** (pure rendering only).

```
UserPage (Container)         → fetches data, manages state, calls API
  └── UserList (Presentational)  → receives props, only renders UI
        ├── UserCard
        └── EmptyState
```

```jsx
// pages/UserPage.jsx — smart container
import { useState, useEffect } from 'react';
import UserList from '../components/UserList';
import { getUsers } from '../services/api';

export default function UserPage() {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="animate-pulse p-8">Loading...</div>;
  if (error)   return <div className="text-red-500 p-8">{error}</div>;

  return <UserList users={users} />;
}

// components/UserList.jsx — dumb, pure rendering
export default function UserList({ users }) {
  if (!users.length) return <p className="text-gray-400 p-4">No users found.</p>;
  return (
    <ul className="space-y-2 p-4">
      {users.map(user => (
        <li key={user.id} className="p-4 bg-white rounded shadow">
          <p className="font-semibold">{user.name}</p>
          <p className="text-sm text-gray-500">{user.email}</p>
        </li>
      ))}
    </ul>
  );
}
```

✅ **Best for:** Every non-trivial component. Keeps UI components reusable and independently testable.

---

### 2. Custom Hook Pattern

Extract stateful logic into reusable hooks so any component can use it without duplication.

```javascript
// hooks/useFetch.js — generic data fetching hook
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

export function useFetch(url) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(url);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

// hooks/useForm.js — form state + change handler
export function useForm(initialValues = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues(prev => ({ ...prev, [name]: value }));
  };

  const reset = () => setValues(initialValues);

  return { values, errors, setErrors, handleChange, reset };
}

// Usage — clean component with zero boilerplate
function UserPage() {
  const { data: users, loading, error, refetch } = useFetch('/api/v1/users');
  if (loading) return <Spinner />;
  if (error)   return <ErrorMessage message={error} />;
  return <UserList users={users} onRefresh={refetch} />;
}
```

✅ **Best for:** API calls, form state, timers, WebSocket connections — any logic reused across multiple components.

---

### 3. Context + Reducer Pattern

Global state management without Redux, using `useContext` + `useReducer`.

```jsx
// context/AppContext.jsx
import { createContext, useContext, useReducer } from 'react';

const AppContext = createContext();

const initialState = {
  user:          null,
  theme:         'light',
  notifications: [],
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'LOGOUT':
      return { ...state, user: null };
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' };
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [...state.notifications, action.payload] };
    case 'CLEAR_NOTIFICATIONS':
      return { ...state, notifications: [] };
    default:
      throw new Error(`Unhandled action: ${action.type}`);
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
};

// Usage in any component — no prop drilling
function Navbar() {
  const { state, dispatch } = useApp();
  return (
    <nav className="flex justify-between p-4">
      <span>{state.user?.name || 'Guest'}</span>
      <button onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
        Switch to {state.theme === 'light' ? 'Dark' : 'Light'}
      </button>
      {state.user && (
        <button onClick={() => dispatch({ type: 'LOGOUT' })}>Logout</button>
      )}
    </nav>
  );
}
```

✅ **Best for:** Auth state, theme, notifications, cart — global state shared across many components.

---

### 4. Compound Component Pattern

Components that work together and share implicit internal state, giving consumers a clean composable API.

```jsx
// components/Tabs/index.jsx
import { createContext, useContext, useState } from 'react';

const TabsContext = createContext();

function Tabs({ children, defaultTab }) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div className="w-full">{children}</div>
    </TabsContext.Provider>
  );
}

Tabs.List = function TabList({ children }) {
  return <div className="flex border-b mb-4">{children}</div>;
};

Tabs.Tab = function Tab({ id, children }) {
  const { activeTab, setActiveTab } = useContext(TabsContext);
  const isActive = activeTab === id;
  return (
    <button
      onClick={() => setActiveTab(id)}
      className={`px-4 py-2 font-medium transition-colors ${
        isActive ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'
      }`}
    >
      {children}
    </button>
  );
};

Tabs.Panel = function TabPanel({ id, children }) {
  const { activeTab } = useContext(TabsContext);
  if (activeTab !== id) return null;
  return <div className="p-4">{children}</div>;
};

// Consumer usage — reads like plain English, zero internal state management
<Tabs defaultTab="profile">
  <Tabs.List>
    <Tabs.Tab id="profile">Profile</Tabs.Tab>
    <Tabs.Tab id="settings">Settings</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel id="profile"><ProfileForm /></Tabs.Panel>
  <Tabs.Panel id="settings"><SettingsForm /></Tabs.Panel>
</Tabs>
```

✅ **Best for:** UI component libraries — tabs, accordions, modals, dropdowns, step wizards.

---

### 5. Render Props Pattern

A component shares reusable logic by calling a function prop and passing its internal state to it.

```jsx
// components/Toggle.jsx
import { useState } from 'react';

function Toggle({ render }) {
  const [isOn, setIsOn] = useState(false);
  const toggle = () => setIsOn(prev => !prev);
  return render({ isOn, toggle }); // ← calls your function with internal state
}

// Usage — consumer controls the rendering entirely
<Toggle
  render={({ isOn, toggle }) => (
    <div className="flex items-center gap-3">
      <span className="text-sm">{isOn ? 'Enabled' : 'Disabled'}</span>
      <button
        onClick={toggle}
        className={`px-4 py-2 rounded transition-colors ${
          isOn ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'
        }`}
      >
        Toggle
      </button>
    </div>
  )}
/>
```

✅ **Best for:** Sharing stateful logic when you need full rendering control. In modern React, custom hooks are usually the cleaner approach.

---

### 6. Higher-Order Component (HOC)

A function that wraps a component and injects extra behaviour or props.

```jsx
// hoc/withAuth.jsx — redirect if not logged in
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

function withAuth(WrappedComponent) {
  return function WithAuth(props) {
    const { state }  = useApp();
    const navigate   = useNavigate();

    useEffect(() => {
      if (!state.user) navigate('/login');
    }, [state.user, navigate]);

    if (!state.user) return null;
    return <WrappedComponent {...props} user={state.user} />;
  };
}

// hoc/withLoading.jsx — show a spinner while data loads
function withLoading(WrappedComponent) {
  return function WithLoading({ isLoading, ...props }) {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 rounded-full border-t-transparent" />
        </div>
      );
    }
    return <WrappedComponent {...props} />;
  };
}

// Chain multiple HOCs
const ProtectedDashboard = withAuth(withLoading(Dashboard));
<ProtectedDashboard isLoading={loading} />
```

✅ **Best for:** Auth guards, loading wrappers, error boundaries, permission checks.

---

### 7. Provider Pattern

Wrap the app in multiple single-responsibility providers for clean separation of concerns.

```jsx
// providers/AppProviders.jsx
import { AppProvider }   from '../context/AppContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';

export function AppProviders({ children }) {
  return (
    <AppProvider>
      <ThemeProvider>
        <ToastProvider>
          {children}
        </ToastProvider>
      </ThemeProvider>
    </AppProvider>
  );
}

// main.jsx — clean entry point
import { AppProviders } from './providers/AppProviders';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </React.StrictMode>
);
```

✅ **Best for:** Organizing global state by domain — each provider owns exactly one concern and nothing else.

---

### 8. Observer Pattern

Components subscribe to a shared event bus that lives entirely outside React's component tree.

```javascript
// utils/eventBus.js
const listeners = {};

export const eventBus = {
  on(event, callback) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(callback);
  },
  off(event, callback) {
    listeners[event] = (listeners[event] || []).filter(cb => cb !== callback);
  },
  emit(event, data) {
    (listeners[event] || []).forEach(cb => cb(data));
  },
};
```

```jsx
// Component A — emits the event
import { eventBus } from '../utils/eventBus';

function CreateUserForm() {
  const handleSubmit = async (formData) => {
    const user = await createUser(formData);
    eventBus.emit('user:created', user); // ← notify anyone listening
  };
  // ...
}

// Component B — completely unrelated, subscribes independently
function NotificationBell() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const handler = () => setCount(prev => prev + 1);
    eventBus.on('user:created', handler);
    return () => eventBus.off('user:created', handler); // ← cleanup on unmount
  }, []);

  return <span className="badge bg-red-500 text-white rounded-full px-2">{count}</span>;
}
```

✅ **Best for:** Toast notifications, badge counters, cross-feature communication without prop drilling or shared context.

---

### 9. Lazy Loading Pattern

Split your JS bundle and load page components only when the user actually navigates to them.

```jsx
// App.jsx
import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

// NOT loaded until the user visits that route
const HomePage     = lazy(() => import('./pages/HomePage'));
const UserPage     = lazy(() => import('./pages/UserPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const AdminPage    = lazy(() => import('./pages/AdminPage'));

function PageLoader() {
  return (
    <div className="flex justify-center items-center h-screen">
      <div className="animate-spin w-10 h-10 border-4 border-blue-500 rounded-full border-t-transparent" />
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/"         element={<HomePage />} />
        <Route path="/users"    element={<UserPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/admin"    element={<AdminPage />} />
      </Routes>
    </Suspense>
  );
}
```

✅ **Best for:** Every page-level component. Users only download the JS for pages they actually visit.

---

### 10. Controlled vs Uncontrolled Pattern

**Controlled** — React state is the source of truth. **Uncontrolled** — the DOM owns the value via a ref.

```jsx
// ✅ Controlled — React owns the value
// Use for: live validation, dependent fields, submit-time processing
function ControlledForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setEmail(e.target.value);
    setError(e.target.value.includes('@') ? '' : 'Enter a valid email');
  };

  return (
    <div>
      <input
        type="email"
        value={email}
        onChange={handleChange}
        className="border rounded p-2 w-full"
        placeholder="you@example.com"
      />
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
}

// Uncontrolled — DOM owns the value
// Use for: file inputs, read-once-on-submit fields, non-React library integration
function UncontrolledForm() {
  const nameRef = useRef();
  const fileRef = useRef();

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Name:', nameRef.current.value);
    console.log('File:', fileRef.current.files[0]);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input ref={nameRef} defaultValue="" placeholder="Your name" className="border rounded p-2 w-full" />
      <input ref={fileRef} type="file" accept=".pdf,.docx" />
      <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded">Upload</button>
    </form>
  );
}
```

✅ **Controlled** = text inputs, selects, checkboxes with validation or interdependency.
✅ **Uncontrolled** = file uploads, perf-sensitive inputs, integrating with non-React libraries.

---

## 🔗 Full-Stack Patterns

---

### 1. API Gateway Pattern

Express acts as a single entry point — React never calls external services directly.

```
React  →  GET  /api/v1/users   →  Express  →  UserService
       →  POST /api/v1/posts   →  Express  →  PostService
       →  GET  /api/v1/weather →  Express  →  External Weather API
       →  POST /api/v1/pay     →  Express  →  Stripe API
```

All traffic passes through Express, giving you one place for auth, logging, and rate limiting regardless of what's behind it.

```javascript
// app.js — auth and rate limiting applied once, for everything
app.use('/api/v1', authMiddleware);
app.use('/api/v1', rateLimiter);
app.use('/api/v1', require('./routes'));
```

---

### 2. BFF — Backend for Frontend

Shape your API responses specifically for what the UI needs. Never expose raw third-party responses directly.

```javascript
// ❌ BAD — exposing raw external API response
const rawWeather = await axios.get('https://api.weather.com/...');
res.json(rawWeather.data); // UI receives 200+ fields it doesn't need

// ✅ GOOD — response shaped exactly for the UI
const rawWeather = await axios.get('https://api.weather.com/...');
res.json({
  city:        rawWeather.data.location.name,
  temperature: rawWeather.data.current.temp_c,
  condition:   rawWeather.data.current.condition.text,
  icon:        rawWeather.data.current.condition.icon,
  fetchedAt:   new Date().toISOString(),
});
```

---

### 3. Proxy Pattern

Vite proxies API requests in development so React never hardcodes `localhost:5000`.

```javascript
// client/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});

// services/api.js in React — clean paths, no port hardcoded
import axios from 'axios';

const api = axios.create({ baseURL: '/api/v1' });

export const getUsers    = ()       => api.get('/users').then(r => r.data);
export const createUser  = (data)   => api.post('/users', data).then(r => r.data);
export const deleteUser  = (id)     => api.delete(`/users/${id}`).then(r => r.data);
```

---

### 4. CQRS — Command Query Separation

Separate routes that **read** data (queries) from routes that **change** data (commands).

```javascript
// routes/user.routes.js

// ── QUERIES (reads — safe to cache, no side effects) ──────────────
router.get('/',       userController.getAll);    // list all users
router.get('/:id',    userController.getById);   // get one user
router.get('/search', userController.search);    // search users

// ── COMMANDS (writes — have side effects, never cache) ────────────
router.post('/',      userController.create);    // create user
router.put('/:id',    userController.update);    // full update
router.patch('/:id',  userController.patch);     // partial update
router.delete('/:id', userController.remove);    // delete user
```

✅ **Best for:** Keeping API design predictable. Queries can be cached; commands should invalidate cache.

---

### 5. Retry + Circuit Breaker

Gracefully handle external services being slow or temporarily unavailable.

```javascript
// utils/retry.js
async function withRetry(fn, options = {}) {
  const { retries = 3, delayMs = 1000, onRetry } = options;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === retries) throw err; // final attempt — rethrow

      const wait = delayMs * attempt;    // exponential backoff
      if (onRetry) onRetry(attempt, err, wait);
      console.warn(`Attempt ${attempt}/${retries} failed. Retrying in ${wait}ms...`);
      await new Promise(res => setTimeout(res, wait));
    }
  }
}

// utils/circuitBreaker.js
class CircuitBreaker {
  constructor(threshold = 5, cooldownMs = 30000) {
    this.failures   = 0;
    this.threshold  = threshold;
    this.cooldownMs = cooldownMs;
    this.state      = 'CLOSED'; // CLOSED = normal | OPEN = blocking calls
    this.openedAt   = null;
  }

  async call(fn) {
    if (this.state === 'OPEN') {
      if (Date.now() - this.openedAt > this.cooldownMs) {
        this.state = 'HALF_OPEN'; // allow one retry
      } else {
        throw new Error('Service temporarily unavailable (circuit open)');
      }
    }
    try {
      const result = await fn();
      this.failures = 0;
      this.state    = 'CLOSED';
      return result;
    } catch (err) {
      this.failures++;
      if (this.failures >= this.threshold) {
        this.state    = 'OPEN';
        this.openedAt = Date.now();
        console.error(`Circuit opened after ${this.failures} failures`);
      }
      throw err;
    }
  }
}

// Usage — wrap any external call with both
const breaker = new CircuitBreaker(5, 30000);

const data = await withRetry(
  () => breaker.call(() => externalApiClient.getData()),
  { retries: 3, delayMs: 500 }
);
```

✅ **Best for:** Any call to an external service — third-party APIs, file systems, microservices.

---

## 📊 When to Use What

| Situation | Pattern to Use |
|---|---|
| Structuring the Express app | Layered Architecture (MVC) |
| Making data source swappable | Repository Pattern |
| Keeping controllers thin | Service Layer |
| Auth, logging, rate limiting | Middleware Chain |
| Multiple route files | Router Module |
| Creating configured HTTP clients | Factory Pattern |
| Single shared config or client | Singleton |
| Unit testing services | Dependency Injection |
| Non-blocking side effects (emails, logs) | Event-Driven |
| Switching logic or format per request | Strategy Pattern |
| Separating data-fetching from rendering | Container / Presentational |
| Reusable stateful logic | Custom Hook |
| Global app state | Context + Reducer |
| Composable UI component APIs | Compound Component |
| Sharing logic with full render control | Render Props |
| Auth guards, loading wrappers | HOC |
| Feature-based global state domains | Provider Pattern |
| Cross-component messaging | Observer Pattern |
| Reducing initial bundle size | Lazy Loading |
| Forms with live validation | Controlled Pattern |
| File uploads | Uncontrolled Pattern |
| Single entry point for all APIs | API Gateway |
| Shaping third-party responses for UI | BFF |
| Dev API calls without CORS issues | Proxy (Vite) |
| Predictable read vs write routes | CQRS |
| External service reliability | Retry + Circuit Breaker |

---

## 🔀 Pattern Combinations That Work Well

### Combo 1 — Standard Full-Stack App (Recommended Starting Point)
```
Backend:  MVC + Service Layer + Middleware Chain + Router Module
Frontend: Container/Presentational + Custom Hook + Context+Reducer + Lazy Loading
```

### Combo 2 — Scalable Production App
```
Backend:  MVC + Repository + Service Layer + Event-Driven + Circuit Breaker
Frontend: Provider Pattern + Custom Hook + Compound Components + Observer
```

### Combo 3 — Lightweight / Quick Prototype
```
Backend:  Router Module + Middleware Chain + Service Layer
Frontend: Custom Hook + Context + Lazy Loading
```

---

> **Rule of thumb:** Start with MVC + Service Layer on the backend and Container/Presentational + Custom Hooks on the frontend. Add other patterns only when you feel a specific pain point — complexity without purpose is just noise.
