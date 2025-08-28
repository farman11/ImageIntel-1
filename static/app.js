// Global application state
let currentAnalysisResult = null;
let currentImageUrl = null;

// Theme management
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme');
    const systemPreference = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const theme = savedTheme || systemPreference;
    
    if (theme === 'dark') {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
}

function toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark');
    if (isDark) {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
}

// Mobile menu management
function initializeMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuToggle && mobileMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!mobileMenuToggle.contains(e.target) && !mobileMenu.contains(e.target)) {
                mobileMenu.classList.add('hidden');
            }
        });
    }
}

// Toast notification system
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-2 min-w-80 max-w-sm`;
    
    const typeColors = {
        success: 'border-green-500 bg-green-50 dark:bg-green-900/20',
        error: 'border-red-500 bg-red-50 dark:bg-red-900/20',
        warning: 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20',
        info: 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
    };
    
    const typeIcons = {
        success: 'check-circle',
        error: 'x-circle',
        warning: 'alert-triangle',
        info: 'info'
    };
    
    toast.className += ` ${typeColors[type] || typeColors.info}`;
    
    // Create elements safely to prevent XSS
    const container = document.createElement('div');
    container.className = 'flex items-center space-x-3';
    
    const icon = document.createElement('i');
    icon.setAttribute('data-lucide', typeIcons[type] || typeIcons.info);
    icon.className = 'w-5 h-5 flex-shrink-0';
    
    const messageSpan = document.createElement('span');
    messageSpan.className = 'text-sm font-medium text-gray-900 dark:text-gray-100';
    messageSpan.textContent = message; // Safe: only sets text content, no HTML parsing
    
    container.appendChild(icon);
    container.appendChild(messageSpan);
    toast.appendChild(container);
    
    // Initialize Lucide icons for the toast
    setTimeout(() => {
        lucide.createIcons();
    }, 0);
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.classList.add('toast-exit');
        setTimeout(() => {
            if (toastContainer.contains(toast)) {
                toastContainer.removeChild(toast);
            }
        }, 300);
    }, 5000);
}

// Utility functions
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getIndicatorIcon(strength) {
    switch (strength.toLowerCase()) {
        case 'strong': return 'alert-triangle';
        case 'moderate': return 'alert-circle';
        case 'weak': return 'info';
        default: return 'help-circle';
    }
}

function getIndicatorColor(strength) {
    switch (strength.toLowerCase()) {
        case 'strong': return 'text-red-600 bg-red-50 dark:bg-red-900/20';
        case 'moderate': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
        case 'weak': return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20';
        default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
}

// Save analysis to local storage
function saveAnalysisToLocalStorage(analysis, imageData) {
    try {
        const analysisHistory = JSON.parse(localStorage.getItem('analysisHistory') || '[]');
        const newAnalysis = {
            ...analysis,
            timestamp: new Date().toISOString(),
            imageData: imageData // Base64 image data
        };
        
        analysisHistory.unshift(newAnalysis);
        
        // Keep only last 10 analyses
        if (analysisHistory.length > 10) {
            analysisHistory.splice(10);
        }
        
        localStorage.setItem('analysisHistory', JSON.stringify(analysisHistory));
    } catch (error) {
        console.error('Error saving to local storage:', error);
    }
}

// Load analysis history from local storage
function loadAnalysisHistory() {
    try {
        return JSON.parse(localStorage.getItem('analysisHistory') || '[]');
    } catch (error) {
        console.error('Error loading from local storage:', error);
        return [];
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    initializeMobileMenu();
    
    // Theme toggle handler
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Re-initialize Lucide icons
    lucide.createIcons();
});