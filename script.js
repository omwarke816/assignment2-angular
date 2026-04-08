/* ============================================
   E-Commerce Admin Dashboard - Glassmorphism UI
   script.js — Shared JavaScript across all pages
   ============================================ */

'use strict';

// ──────────────────────────────────────────────
// 1. Theme Toggle (Dark / Light)
// ──────────────────────────────────────────────

/**
 * Initialises the theme from localStorage and
 * wires up every `.theme-toggle` button on the page.
 */
const ThemeManager = (() => {
  const STORAGE_KEY = 'glass-theme';

  const init = () => {
    // Apply saved theme
    const saved = localStorage.getItem(STORAGE_KEY) || 'dark';
    document.documentElement.setAttribute('data-theme', saved);

    // Wire toggles
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.addEventListener('click', toggle);
    });
  };

  const toggle = () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(STORAGE_KEY, next);
  };

  return { init };
})();

// ──────────────────────────────────────────────
// 2. Sidebar (mobile open / close)
// ──────────────────────────────────────────────

const SidebarManager = (() => {
  let sidebar, overlay;

  const init = () => {
    sidebar  = document.getElementById('sidebar');
    overlay  = document.getElementById('sidebarOverlay');

    const menuBtn = document.getElementById('menuToggle');
    if (menuBtn) menuBtn.addEventListener('click', openSidebar);
    if (overlay) overlay.addEventListener('click', closeSidebar);
  };

  const openSidebar = () => {
    if (sidebar) sidebar.classList.add('open');
    if (overlay) overlay.classList.add('active');
  };

  const closeSidebar = () => {
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
  };

  return { init };
})();

// ──────────────────────────────────────────────
// 3. Toast Notifications
// ──────────────────────────────────────────────

const Toast = (() => {
  let container;

  /**
   * Ensure the toast container exists in the DOM.
   */
  const ensureContainer = () => {
    container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
  };

  /**
   * Show a toast notification.
   * @param {'success'|'error'|'info'} type
   * @param {string} message
   * @param {number} duration  ms to auto-dismiss (default 4000)
   */
  const show = (type = 'info', message = '', duration = 4000) => {
    ensureContainer();

    const icons = {
      success: 'fa-circle-check',
      error:   'fa-circle-xmark',
      info:    'fa-circle-info',
    };

    const toast = document.createElement('div');
    toast.className = `glass-toast ${type}`;
    toast.innerHTML = `
      <i class="fa-solid ${icons[type] || icons.info} toast-icon"></i>
      <span class="toast-message">${message}</span>
      <button class="toast-close" aria-label="Close">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;

    // Close button
    toast.querySelector('.toast-close').addEventListener('click', () => dismiss(toast));

    container.appendChild(toast);

    // Auto dismiss
    if (duration > 0) {
      setTimeout(() => dismiss(toast), duration);
    }
  };

  const dismiss = (toast) => {
    if (!toast || toast.classList.contains('removing')) return;
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => toast.remove());
  };

  return { show };
})();

// ──────────────────────────────────────────────
// 4. User Storage (localStorage helpers)
// ──────────────────────────────────────────────

const UserStorage = (() => {
  const KEY = 'glass_users';

  /** Get all stored users. */
  const getAll = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  };

  /** Add a user object and persist. */
  const add = (user) => {
    const users = getAll();
    user.id = Date.now();
    users.push(user);
    localStorage.setItem(KEY, JSON.stringify(users));
    return user;
  };

  /** Remove a user by id. */
  const remove = (id) => {
    const users = getAll().filter(u => u.id !== id);
    localStorage.setItem(KEY, JSON.stringify(users));
  };

  /** Count of stored users. */
  const count = () => getAll().length;

  return { getAll, add, remove, count };
})();

// ──────────────────────────────────────────────
// 5. Registration Form Handler
// ──────────────────────────────────────────────

const RegistrationForm = (() => {
  let form;

  const init = () => {
    form = document.getElementById('registerForm');
    if (!form) return; // Only on register.html

    form.addEventListener('submit', handleSubmit);

    // Real-time validation on blur
    form.querySelectorAll('input').forEach(input => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        // Clear error on typing
        const group = input.closest('.form-floating-glass');
        if (group) group.classList.remove('error');
      });
    });

    // Password visibility toggle
    const toggleBtn = document.getElementById('togglePassword');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const pw = document.getElementById('regPassword');
        const isHidden = pw.type === 'password';
        pw.type = isHidden ? 'text' : 'password';
        toggleBtn.innerHTML = `<i class="fa-solid ${isHidden ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
      });
    }
  };

  /**
   * Validate a single input field.
   * @returns {boolean}
   */
  const validateField = (input) => {
    const group = input.closest('.form-floating-glass');
    const msg   = group?.querySelector('.validation-msg');
    let valid   = true;
    let error   = '';

    const value = input.value.trim();

    if (input.required && !value) {
      valid = false;
      error = 'This field is required.';
    } else if (input.type === 'email' && value) {
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(value)) {
        valid = false;
        error = 'Please enter a valid email address.';
      }
    } else if (input.id === 'regPhone' && value) {
      const phoneRe = /^[\d\s\-+()]{7,15}$/;
      if (!phoneRe.test(value)) {
        valid = false;
        error = 'Please enter a valid phone number.';
      }
    } else if (input.id === 'regPassword' && value) {
      if (value.length < 6) {
        valid = false;
        error = 'Password must be at least 6 characters.';
      }
    }

    if (group) {
      group.classList.toggle('error', !valid);
      group.classList.toggle('success', valid && !!value);
    }
    if (msg) msg.textContent = error;

    return valid;
  };

  /**
   * Validate all fields.
   * @returns {boolean}
   */
  const validateAll = () => {
    let allValid = true;
    form.querySelectorAll('input').forEach(input => {
      if (!validateField(input)) allValid = false;
    });
    return allValid;
  };

  /**
   * Handle form submission.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateAll()) {
      Toast.show('error', 'Please fix the errors in the form.');
      return;
    }

    const submitBtn  = form.querySelector('button[type="submit"]');
    const btnText    = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> Submitting…';

    const userData = {
      name:  document.getElementById('regName').value.trim(),
      email: document.getElementById('regEmail').value.trim(),
      password: document.getElementById('regPassword').value,
      phone: document.getElementById('regPhone').value.trim(),
    };

    try {
      // Send data via AJAX (fetch) POST
      const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const result = await response.json();
      console.log('Server response:', result);

      // Save to localStorage
      UserStorage.add(userData);

      Toast.show('success', `Welcome, ${userData.name}! Registration successful.`);
      form.reset();

      // Clear success states
      form.querySelectorAll('.form-floating-glass').forEach(g => {
        g.classList.remove('success', 'error');
      });
    } catch (err) {
      console.error('Registration error:', err);
      Toast.show('error', 'Something went wrong. Please try again.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = btnText;
    }
  };

  return { init };
})();

// ──────────────────────────────────────────────
// 6. Users Table Renderer (users.html)
// ──────────────────────────────────────────────

const UsersTable = (() => {
  let tbody, countEl, emptyState;

  const init = () => {
    tbody      = document.getElementById('usersTableBody');
    countEl    = document.getElementById('userCount');
    emptyState = document.getElementById('emptyState');
    if (!tbody) return; // Only on users.html

    render();
  };

  const render = () => {
    const users = UserStorage.getAll();

    if (countEl) countEl.textContent = users.length;

    if (users.length === 0) {
      tbody.innerHTML = '';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';

    tbody.innerHTML = users.map((user, idx) => `
      <tr class="fade-in-up" style="animation-delay: ${idx * 0.05}s">
        <td>
          <div style="display:flex;align-items:center;gap:10px">
            <div class="avatar-sm" style="
              width:32px;height:32px;border-radius:8px;
              background:linear-gradient(135deg,var(--accent-primary),var(--accent-secondary));
              display:flex;align-items:center;justify-content:center;
              font-weight:700;font-size:0.75rem;flex-shrink:0;
            ">${user.name.charAt(0).toUpperCase()}</div>
            <span>${escapeHTML(user.name)}</span>
          </div>
        </td>
        <td>${escapeHTML(user.email)}</td>
        <td>${escapeHTML(user.phone)}</td>
        <td>
          <button class="btn-delete" data-id="${user.id}" title="Delete user">
            <i class="fa-solid fa-trash-can"></i> Remove
          </button>
        </td>
      </tr>
    `).join('');

    // Wire delete buttons
    tbody.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        UserStorage.remove(id);
        Toast.show('info', 'User removed.');
        render();
      });
    });
  };

  /** Simple HTML escaper to prevent XSS. */
  const escapeHTML = (str) => {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  };

  return { init };
})();

// ──────────────────────────────────────────────
// 7. Dashboard Counters (animated counting)
// ──────────────────────────────────────────────

const AnimatedCounters = (() => {
  const init = () => {
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      animateCount(el, target, prefix, suffix);
    });
  };

  const animateCount = (el, target, prefix, suffix, duration = 1200) => {
    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(ease * target);
      el.textContent = prefix + current.toLocaleString() + suffix;

      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  return { init };
})();

// ──────────────────────────────────────────────
// 8. Mini Bar Chart (dashboard)
// ──────────────────────────────────────────────

const MiniChart = (() => {
  const init = () => {
    const chartEl = document.getElementById('revenueChart');
    if (!chartEl) return;

    const data = [35, 55, 40, 70, 50, 80, 65, 90, 75, 60, 85, 95];
    const max  = Math.max(...data);
    const colors = [
      'rgba(124, 58, 237, 0.7)',
      'rgba(6, 182, 212, 0.7)',
    ];

    chartEl.innerHTML = data.map((val, i) => {
      const height = (val / max) * 100;
      const color  = colors[i % 2];
      return `<div class="bar" style="
        height: ${height}%;
        background: ${color};
      " title="Month ${i + 1}: $${(val * 100).toLocaleString()}"></div>`;
    }).join('');
  };

  return { init };
})();

// ──────────────────────────────────────────────
// 9. Intersection Observer for scroll animations
// ──────────────────────────────────────────────

const ScrollAnimations = (() => {
  const init = () => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('fade-in-up');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      observer.observe(el);
    });
  };

  return { init };
})();

// ──────────────────────────────────────────────
// Boot – run on every page
// ──────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  SidebarManager.init();
  RegistrationForm.init();
  UsersTable.init();
  AnimatedCounters.init();
  MiniChart.init();
  ScrollAnimations.init();
});
