/**
 * EduQuest Main Application
 * Handles initialization, navigation, and core functionality
 */

(function() {
    'use strict';

    // Application state
    const AppState = {
        currentScreen: 'landing',
        userData: null,
        translations: null,
        initialized: false
    };

    /**
     * Initialize the application
     */
    async function init() {
        if (AppState.initialized) return;
        
        try {
            // Load utilities first
            if (!window.EduQuestUtils) {
                console.warn('Utils not loaded, some features may not work');
            }

            // Load user data
            AppState.userData = EduQuestUtils?.getStorage('eduquest_user', {
                username: 'Student',
                language: 'en',
                points: 0,
                badges: [],
                lessonsCompleted: 0,
                mathProgress: 0,
                scienceProgress: 0,
                memoryProgress: 0
            }) || {
                username: 'Student',
                language: 'en',
                points: 0,
                badges: [],
                lessonsCompleted: 0,
                mathProgress: 0,
                scienceProgress: 0,
                memoryProgress: 0
            };

            // Load translations
            try {
                const response = await fetch('i18n.json');
                AppState.translations = await response.json();
            } catch (e) {
                console.error('Failed to load translations:', e);
                AppState.translations = {};
            }

            // Set up event listeners
            setupEventListeners();

            // Apply language
            applyLanguage();

            // Check authentication
            checkAuth();

            // Initialize UI
            updateDashboard();

            AppState.initialized = true;
        } catch (error) {
            console.error('Initialization error:', error);
            EduQuestUtils?.showToast('Failed to initialize application', 'error');
        }
    }

    /**
     * Set up all event listeners
     */
    function setupEventListeners() {
        // Landing page buttons
        const enterStudentBtn = EduQuestUtils?.getById('enter-student');
        const enterTeacherBtn = EduQuestUtils?.getById('enter-teacher');
        const clearSessionBtn = EduQuestUtils?.getById('clear-session');

        if (enterStudentBtn) {
            enterStudentBtn.addEventListener('click', handleStudentEntry);
        }

        if (enterTeacherBtn) {
            enterTeacherBtn.addEventListener('click', handleTeacherEntry);
        }

        if (clearSessionBtn) {
            clearSessionBtn.addEventListener('click', handleClearSession);
        }

        // Language switchers
        const landingLang = EduQuestUtils?.getById('landing-lang');
        const headerLang = EduQuestUtils?.getById('header-lang');

        if (landingLang) {
            landingLang.addEventListener('change', (e) => {
                AppState.userData.language = e.target.value;
                saveUserData();
                applyLanguage();
            });
        }

        if (headerLang) {
            headerLang.addEventListener('change', (e) => {
                AppState.userData.language = e.target.value;
                saveUserData();
                applyLanguage();
            });
        }

        // Menu and navigation
        const menuBtn = EduQuestUtils?.getById('menu-btn');
        const navDrawer = EduQuestUtils?.getById('nav-drawer');

        if (menuBtn && navDrawer) {
            menuBtn.addEventListener('click', () => {
                navDrawer.classList.toggle('open');
                // Focus trap when drawer opens
                if (navDrawer.classList.contains('open')) {
                    EduQuestUtils?.trapFocus(navDrawer);
                }
            });
        }

        // Close drawer on outside click
        document.addEventListener('click', (e) => {
            if (navDrawer && navDrawer.classList.contains('open') && 
                !navDrawer.contains(e.target) && 
                e.target !== menuBtn) {
                navDrawer.classList.remove('open');
            }
        });

        // Keyboard navigation for drawer
        if (navDrawer) {
            navDrawer.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && navDrawer.classList.contains('open')) {
                    navDrawer.classList.remove('open');
                    menuBtn?.focus();
                }
            });
        }
    }

    /**
     * Handle student entry
     */
    function handleStudentEntry() {
        const saved = EduQuestUtils?.getStorage('eduquest_user');
        if (saved && saved.role === 'student') {
            showScreen('dashboard');
            return;
        }
        localStorage.setItem('eduquest_intent', 'student');
        window.location.href = 'login.html';
    }

    /**
     * Handle teacher entry
     */
    function handleTeacherEntry() {
        const saved = EduQuestUtils?.getStorage('eduquest_user');
        if (saved && saved.role === 'faculty') {
            window.location.href = 'dashboard (2).html';
            return;
        }
        localStorage.setItem('eduquest_intent', 'faculty');
        window.location.href = 'login.html';
    }

    /**
     * Handle clear session
     */
    function handleClearSession() {
        if (confirm('Are you sure you want to clear all session data? This cannot be undone.')) {
            localStorage.clear();
            window.location.reload();
        }
    }

    /**
     * Check authentication status
     */
    function checkAuth() {
        const savedData = EduQuestUtils?.getStorage('eduquest_user');
        if (savedData) {
            AppState.userData = savedData;
            if (savedData.role === 'student') {
                showScreen('dashboard');
            } else if (savedData.role === 'faculty') {
                window.location.href = 'dashboard (2).html';
            }
        } else {
            showScreen('landing');
        }
    }

    /**
     * Show specific screen
     */
    function showScreen(screenName) {
        const screens = ['landing', 'dashboard', 'game'];
        screens.forEach(screen => {
            const el = EduQuestUtils?.getById(`${screen}-screen`);
            if (el) {
                el.classList.toggle('active', screen === screenName);
            }
        });
        AppState.currentScreen = screenName;
    }

    /**
     * Apply language translations
     */
    function applyLanguage() {
        if (!AppState.translations) return;
        
        const lang = AppState.userData?.language || 'en';
        const t = AppState.translations[lang] || AppState.translations.en || {};

        // Update landing page
        const titleEl = EduQuestUtils?.$('#landing-screen .header h1');
        const subtitleEl = EduQuestUtils?.$('#landing-screen .subtitle');
        if (titleEl) EduQuestUtils?.setText(titleEl, t.appTitle || 'EduQuest');
        if (subtitleEl) EduQuestUtils?.setText(subtitleEl, t.subtitle || 'Gamified STEM Learning');

        // Update dashboard header
        const headerTitle = EduQuestUtils?.$('#dashboard-screen .header-content h1');
        if (headerTitle) EduQuestUtils?.setText(headerTitle, t.appTitle || 'EduQuest');

        // Update language selectors
        if (EduQuestUtils?.getById('landing-lang')) {
            EduQuestUtils.getById('landing-lang').value = lang;
        }
        if (EduQuestUtils?.getById('header-lang')) {
            EduQuestUtils.getById('header-lang').value = lang;
        }

        // Update welcome message (safe - using textContent)
        const welcomeH2 = EduQuestUtils?.$('.welcome-banner h2');
        if (welcomeH2 && AppState.userData) {
            const username = AppState.userData.username || 'Student';
            const welcomeText = t.welcome || 'Hello';
            // Use createElement for safe HTML insertion
            welcomeH2.textContent = '';
            const welcomeSpan = EduQuestUtils?.createElement('span', {}, welcomeText);
            const usernameSpan = EduQuestUtils?.createElement('span', {id: 'username'}, username);
            if (welcomeSpan && usernameSpan) {
                welcomeH2.appendChild(welcomeSpan);
                welcomeH2.appendChild(document.createTextNode(', '));
                welcomeH2.appendChild(usernameSpan);
                welcomeH2.appendChild(document.createTextNode('!'));
            }
        }
    }

    /**
     * Update dashboard UI
     */
    function updateDashboard() {
        if (!AppState.userData) return;

        // Update username
        const usernameEl = EduQuestUtils?.getById('username');
        const drawerUsernameEl = EduQuestUtils?.getById('drawer-username');
        if (usernameEl) EduQuestUtils?.setText(usernameEl, AppState.userData.username);
        if (drawerUsernameEl) EduQuestUtils?.setText(drawerUsernameEl, AppState.userData.username);

        // Update stats
        const totalPointsEl = EduQuestUtils?.getById('total-points');
        const badgesCountEl = EduQuestUtils?.getById('badges-count');
        const lessonsCompletedEl = EduQuestUtils?.getById('lessons-completed');
        
        if (totalPointsEl) EduQuestUtils?.setText(totalPointsEl, (AppState.userData.points || 0).toString());
        if (badgesCountEl) EduQuestUtils?.setText(badgesCountEl, (AppState.userData.badges || []).length.toString());
        if (lessonsCompletedEl) EduQuestUtils?.setText(lessonsCompletedEl, (AppState.userData.lessonsCompleted || 0).toString());

        // Update progress bars
        updateProgressBars();
    }

    /**
     * Update progress bars
     */
    function updateProgressBars() {
        const progressData = {
            math: AppState.userData?.mathProgress || 0,
            science: AppState.userData?.scienceProgress || 0,
            geometry: AppState.userData?.geometryProgress || 0,
            physics: AppState.userData?.physicsProgress || 0,
            memory: AppState.userData?.memoryProgress || 0
        };

        Object.entries(progressData).forEach(([subject, progress]) => {
            const progressEl = EduQuestUtils?.$(`[data-lesson="${subject}"] .progress-fill`);
            if (progressEl) {
                progressEl.style.width = `${progress}%`;
                progressEl.setAttribute('aria-valuenow', progress);
            }
        });
    }

    /**
     * Save user data
     */
    function saveUserData() {
        if (AppState.userData && AppState.userData.role !== 'guest') {
            EduQuestUtils?.setStorage('eduquest_user', AppState.userData);
        }
    }

    // Export public API
    window.EduQuestApp = {
        init,
        showScreen,
        updateDashboard,
        applyLanguage,
        getState: () => AppState,
        getUserData: () => AppState.userData,
        setUserData: (data) => {
            AppState.userData = { ...AppState.userData, ...data };
            saveUserData();
            updateDashboard();
        }
    };

    // Auto-initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

