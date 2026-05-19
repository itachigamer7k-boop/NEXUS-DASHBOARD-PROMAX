// ============================================
// MODAL.JS - SPLASH LOADER
// ============================================

class SplashLoader {
    constructor(options = {}) {
        this.duration = options.duration || 3000;
        this.onComplete = options.onComplete || null;
        this.currentProgress = 0;
        this.interval = null;
        this.element = null;
    }

    show() {
        this.hide();
        
        this.element = document.createElement('div');
        this.element.className = 'loader-overlay';
        this.element.id = 'splashLoader';
        this.element.innerHTML = `
            <div class="loader-card">
                <div class="loader-logo">
                    <div class="loader-logo-icon">
                        <i class="fas fa-chart-line"></i>
                    </div>
                    <h2>Kaiba Trader</h2>
                    <p>Dashboard Profissional para Day Trade</p>
                </div>
                <div class="loader-welcome">
                    <i class="fas fa-user-check"></i>
                    <span id="loaderUserName">Carregando...</span>
                </div>
                <div class="loader-progress-container">
                    <div class="loader-progress-bar" id="loaderProgressBar"></div>
                </div>
                <div class="loader-percentage" id="loaderPercentage">0%</div>
                <div class="loader-status" id="loaderStatus">
                    <i class="fas fa-spinner"></i>
                    <span>Inicializando dashboard...</span>
                </div>
            </div>
        `;
        
        document.body.appendChild(this.element);
        this.startProgress();
        return this;
    }
    
    startProgress() {
        const stepTime = this.duration / 100;
        this.interval = setInterval(() => {
            if (this.currentProgress < 100) {
                this.currentProgress += 1;
                this.updateProgress(this.currentProgress);
            } else {
                this.complete();
            }
        }, stepTime);
    }
    
    updateProgress(progress) {
        const progressBar = document.getElementById('loaderProgressBar');
        const percentageEl = document.getElementById('loaderPercentage');
        
        if (progressBar) progressBar.style.width = `${progress}%`;
        if (percentageEl) percentageEl.textContent = `${Math.floor(progress)}%`;
        this.updateStatusText(progress);
    }
    
    updateStatusText(progress) {
        const statusEl = document.getElementById('loaderStatus');
        if (!statusEl) return;
        const statusSpan = statusEl.querySelector('span');
        if (!statusSpan) return;
        
        if (progress < 20) statusSpan.textContent = 'Conectando ao servidor...';
        else if (progress < 40) statusSpan.textContent = 'Carregando seus dados...';
        else if (progress < 60) statusSpan.textContent = 'Sincronizando com a nuvem...';
        else if (progress < 80) statusSpan.textContent = 'Preparando dashboard...';
        else if (progress < 100) statusSpan.textContent = 'Quase lá!';
        else statusSpan.textContent = 'Redirecionando...';
    }
    
    setUserName(name) {
        const userNameEl = document.getElementById('loaderUserName');
        if (userNameEl) userNameEl.textContent = name;
    }
    
    complete() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        
        setTimeout(() => {
            this.hide();
            if (this.onComplete && typeof this.onComplete === 'function') {
                this.onComplete();
            }
        }, 300);
    }
    
    hide() {
        if (this.element) {
            this.element.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => {
                if (this.element && this.element.parentNode) {
                    this.element.remove();
                }
                this.element = null;
            }, 300);
        }
        
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        this.currentProgress = 0;
    }
}

window.SplashLoader = SplashLoader;