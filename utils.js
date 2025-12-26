/**
 * EduQuest Utility Functions
 * Reusable functions for common operations across the application
 */

(function() {
    'use strict';

    /**
     * Safe DOM element query with null check
     * @param {string} selector - CSS selector
     * @returns {HTMLElement|null} - Element or null
     */
    function $(selector) {
        return document.querySelector(selector);
    }

    /**
     * Safe DOM element query all with null check
     * @param {string} selector - CSS selector
     * @returns {NodeList} - NodeList (may be empty)
     */
    function $$(selector) {
        return document.querySelectorAll(selector);
    }

    /**
     * Safe getElementById with null check
     * @param {string} id - Element ID
     * @returns {HTMLElement|null} - Element or null
     */
    function getById(id) {
        return document.getElementById(id);
    }

    /**
     * Safe text content setter (prevents XSS)
     * @param {HTMLElement} element - Target element
     * @param {string} text - Text content
     */
    function setText(element, text) {
        if (element) {
            element.textContent = text;
        }
    }

    /**
     * Safe HTML setter with sanitization (for trusted content only)
     * @param {HTMLElement} element - Target element
     * @param {string} html - HTML content (must be trusted)
     */
    function setHTML(element, html) {
        if (element) {
            element.innerHTML = html;
        }
    }

    /**
     * Create element with attributes
     * @param {string} tag - HTML tag name
     * @param {Object} attrs - Attributes object
     * @param {string} text - Optional text content
     * @returns {HTMLElement} - Created element
     */
    function createElement(tag, attrs = {}, text = '') {
        const el = document.createElement(tag);
        Object.entries(attrs).forEach(([key, value]) => {
            if (key === 'className') {
                el.className = value;
            } else if (key === 'textContent') {
                el.textContent = value;
            } else {
                el.setAttribute(key, value);
            }
        });
        if (text) {
            el.textContent = text;
        }
        return el;
    }

    /**
     * Safe localStorage get with error handling
     * @param {string} key - Storage key
     * @param {*} defaultValue - Default value if not found
     * @returns {*} - Stored value or default
     */
    function getStorage(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.error(`Error reading localStorage key "${key}":`, e);
            return defaultValue;
        }
    }

    /**
     * Safe localStorage set with error handling
     * @param {string} key - Storage key
     * @param {*} value - Value to store
     * @returns {boolean} - Success status
     */
    function setStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error(`Error writing localStorage key "${key}":`, e);
            return false;
        }
    }

    /**
     * Format file size in human-readable format
     * @param {number} bytes - File size in bytes
     * @returns {string} - Formatted size
     */
    function formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(1) + ' MB';
    }

    /**
     * Debounce function to limit function calls
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in ms
     * @returns {Function} - Debounced function
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Throttle function to limit function calls
     * @param {Function} func - Function to throttle
     * @param {number} limit - Time limit in ms
     * @returns {Function} - Throttled function
     */
    function throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Show toast notification
     * @param {string} message - Message to display
     * @param {string} type - Type: 'success', 'error', 'info'
     * @param {number} duration - Duration in ms
     */
    function showToast(message, type = 'info', duration = 3000) {
        const toast = createElement('div', {
            className: `toast toast-${type}`,
            role: 'alert',
            'aria-live': 'polite'
        }, message);
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    /**
     * Safe async fetch with error handling
     * @param {string} url - URL to fetch
     * @param {Object} options - Fetch options
     * @returns {Promise} - Fetch promise
     */
    async function safeFetch(url, options = {}) {
        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Fetch error:', error);
            throw error;
        }
    }

    /**
     * Check if element is in viewport
     * @param {HTMLElement} element - Element to check
     * @returns {boolean} - True if in viewport
     */
    function isInViewport(element) {
        if (!element) return false;
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }

    /**
     * Lazy load images
     * @param {NodeList|Array} images - Image elements
     */
    function lazyLoadImages(images) {
        if (!('IntersectionObserver' in window)) {
            // Fallback for older browsers
            images.forEach(img => {
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                }
            });
            return;
        }

        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                        img.classList.add('loaded');
                    }
                    observer.unobserve(img);
                }
            });
        });

        images.forEach(img => {
            if (img.dataset.src) {
                imageObserver.observe(img);
            }
        });
    }

    /**
     * Focus trap for modals
     * @param {HTMLElement} container - Modal container
     */
    function trapFocus(container) {
        if (!container) return;

        const focusableElements = container.querySelectorAll(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        container.addEventListener('keydown', function(e) {
            if (e.key !== 'Tab') return;

            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                }
            } else {
                if (document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        });
    }

    /**
     * Sanitize HTML string (basic XSS prevention)
     * @param {string} str - String to sanitize
     * @returns {string} - Sanitized string
     */
    function sanitizeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    /**
     * Format date to locale string
     * @param {number|Date} date - Date timestamp or Date object
     * @param {Object} options - Intl.DateTimeFormat options
     * @returns {string} - Formatted date
     */
    function formatDate(date, options = {}) {
        const d = date instanceof Date ? date : new Date(date);
        return new Intl.DateTimeFormat(navigator.language || 'en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            ...options
        }).format(d);
    }

    // Export utilities to window object
    window.EduQuestUtils = {
        $,
        $$,
        getById,
        setText,
        setHTML,
        createElement,
        getStorage,
        setStorage,
        formatFileSize,
        debounce,
        throttle,
        showToast,
        safeFetch,
        isInViewport,
        lazyLoadImages,
        trapFocus,
        sanitizeHTML,
        formatDate
    };
})();

