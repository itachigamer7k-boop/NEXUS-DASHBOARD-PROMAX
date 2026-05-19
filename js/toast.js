// Toast Notification System
class ToastManager {
    constructor() {
        this.container = null;
        this.createContainer();
    }

    createContainer() {
        // Criar container se não existir
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'toast-container';
            this.container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 9999;
                display: flex;
                flex-direction: column;
                gap: 12px;
                pointer-events: none;
            `;
            document.body.appendChild(this.container);
        }
    }

    show(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast-notification toast-${type}`;
        
        // Ícones por tipo
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        
        const icon = icons[type] || icons.info;
        
        toast.innerHTML = `
            <div class="toast-content">
                <span class="toast-icon">${icon}</span>
                <span class="toast-message">${message}</span>
                <button class="toast-close">&times;</button>
            </div>
            <div class="toast-progress"></div>
        `;
        
        // Estilizar o toast
        toast.style.cssText = `
            background: ${this.getBackgroundColor(type)};
            backdrop-filter: blur(10px);
            border-radius: 12px;
            padding: 0;
            min-width: 280px;
            max-width: 400px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
            border: 1px solid ${this.getBorderColor(type)};
            pointer-events: auto;
            animation: slideInRight 0.3s ease;
            overflow: hidden;
        `;
        
        const contentStyle = `
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 14px 18px;
            color: white;
            font-family: 'Inter', sans-serif;
            font-size: 0.9rem;
            font-weight: 500;
        `;
        
        const iconStyle = `
            font-size: 1.2rem;
            filter: drop-shadow(0 1px 2px rgba(0,0,0,0.2));
        `;
        
        const messageStyle = `
            flex: 1;
            line-height: 1.4;
        `;
        
        const closeStyle = `
            background: none;
            border: none;
            color: white;
            font-size: 1.3rem;
            cursor: pointer;
            padding: 0 4px;
            opacity: 0.7;
            transition: opacity 0.2s;
            font-weight: 300;
        `;
        
        const progressStyle = `
            height: 3px;
            background: ${this.getProgressColor(type)};
            width: 100%;
            animation: shrink ${duration}ms linear forwards;
            transform-origin: left;
        `;
        
        // Aplicar estilos aos elementos
        const content = toast.querySelector('.toast-content');
        const iconSpan = toast.querySelector('.toast-icon');
        const messageSpan = toast.querySelector('.toast-message');
        const closeBtn = toast.querySelector('.toast-close');
        const progress = toast.querySelector('.toast-progress');
        
        content.style.cssText = contentStyle;
        iconSpan.style.cssText = iconStyle;
        messageSpan.style.cssText = messageStyle;
        closeBtn.style.cssText = closeStyle;
        progress.style.cssText = progressStyle;
        
        // Evento de fechar
        closeBtn.onclick = () => this.removeToast(toast);
        
        // Auto remover após duração
        const timeout = setTimeout(() => {
            this.removeToast(toast);
        }, duration);
        
        // Pausar animação no hover
        toast.onmouseenter = () => {
            clearTimeout(timeout);
            progress.style.animationPlayState = 'paused';
        };
        
        toast.onmouseleave = () => {
            const newTimeout = setTimeout(() => {
                this.removeToast(toast);
            }, duration);
            toast.dataset.timeout = newTimeout;
            progress.style.animationPlayState = 'running';
        };
        
        toast.dataset.timeout = timeout;
        this.container.appendChild(toast);
        
        return toast;
    }
    
    getBackgroundColor(type) {
        const colors = {
            success: 'rgba(34, 197, 94, 0.95)',
            error: 'rgba(239, 68, 68, 0.95)',
            warning: 'rgba(245, 158, 11, 0.95)',
            info: 'rgba(59, 130, 246, 0.95)'
        };
        return colors[type] || colors.info;
    }
    
    getBorderColor(type) {
        const colors = {
            success: 'rgba(74, 222, 128, 0.5)',
            error: 'rgba(248, 113, 113, 0.5)',
            warning: 'rgba(251, 191, 36, 0.5)',
            info: 'rgba(96, 165, 250, 0.5)'
        };
        return colors[type] || colors.info;
    }
    
    getProgressColor(type) {
        const colors = {
            success: '#4ade80',
            error: '#f87171',
            warning: '#fbbf24',
            info: '#60a5fa'
        };
        return colors[type] || colors.info;
    }
    
    removeToast(toast) {
        toast.style.animation = 'fadeOutRight 0.3s ease forwards';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 300);
    }
    
    success(message, duration = 3000) {
        return this.show(message, 'success', duration);
    }
    
    error(message, duration = 4000) {
        return this.show(message, 'error', duration);
    }
    
    warning(message, duration = 3500) {
        return this.show(message, 'warning', duration);
    }
    
    info(message, duration = 3000) {
        return this.show(message, 'info', duration);
    }
}

// Criar instância global
const toast = new ToastManager();

// Adicionar animações CSS dinamicamente
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes fadeOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
    
    @keyframes shrink {
        from {
            transform: scaleX(1);
        }
        to {
            transform: scaleX(0);
        }
    }
    
    .toast-notification {
        font-family: 'Inter', sans-serif;
        backdrop-filter: blur(10px);
    }
    
    .toast-close:hover {
        opacity: 1 !important;
        transform: scale(1.1);
    }
`;
document.head.appendChild(style);