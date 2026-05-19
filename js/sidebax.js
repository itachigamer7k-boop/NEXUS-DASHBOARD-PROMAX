// ============================================
// SIDEBAR - VERSÃO CORRIGIDA (OVERLAY)
// ============================================

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    
    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');
}

function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
}

function navigateTo(page) {
    console.log('📱 Navegando para:', page);
    
    // Atualizar menu ativo
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    const activeMenuItem = document.querySelector(`.menu-item[data-page="${page}"]`);
    if (activeMenuItem) activeMenuItem.classList.add('active');
    
    // ============================================
    // TODAS AS SEÇÕES DISPONÍVEIS
    // ============================================
    const sections = [
        'dashboardSection', 
        
        'tradesSection', 
        'analyticsSection', 
        'statsSection', 
        'riskSection',           // Calculadora de Risco
        'journalSection',        // Trade Journal
        'alertsSection',         // Alertas
        'performanceSection',    // Performance por Ativo
        'goalsSection',          // Metas
        'plansPageSection', 
        'profileSection', 
        'settingsSection'
    ];
    
    sections.forEach(section => {
        const el = document.getElementById(section);
        if (el) el.style.display = 'none';
    });
    
    // Mostrar a seção selecionada
    let activeSection = null;
    if (page === 'plans') {
        activeSection = document.getElementById('plansPageSection');
    } else if (page === 'trades') {
        activeSection = document.getElementById('tradesSection');
    } else if (page === 'stats') {
        activeSection = document.getElementById('statsSection');
    } else if (page === 'risk') {
        activeSection = document.getElementById('riskSection');
    } else if (page === 'journal') {
        activeSection = document.getElementById('journalSection');
    } else if (page === 'alerts') {
        activeSection = document.getElementById('alertsSection');
    } else if (page === 'performance') {
        activeSection = document.getElementById('performanceSection');
    } else if (page === 'goals') {
        activeSection = document.getElementById('goalsSection');
    } else {
        activeSection = document.getElementById(`${page}Section`);
    }
    
    if (activeSection) {
        activeSection.style.display = 'block';
        console.log('✅ Seção mostrada:', activeSection.id);
    } else {
        console.warn('⚠️ Seção não encontrada:', `${page}Section`);
    }
    
    // Fechar sidebar no mobile
    if (window.innerWidth <= 768) {
        closeSidebar();
    }
    
    // Salvar página atual
    localStorage.setItem('current_page', page);
    
    // ============================================
    // ATUALIZAR DADOS ESPECÍFICOS DE CADA SEÇÃO
    // ============================================
    if (page === 'stats' && typeof updateHistogram === 'function') {
        setTimeout(updateHistogram, 100);
    }
    if (page === 'trades' && typeof updateFullTradesTable === 'function') {
        updateFullTradesTable();
    }
    if (page === 'analytics' && typeof updateAnalytics === 'function') {
        updateAnalytics();
    }
    if (page === 'performance' && typeof updatePerformance === 'function') {
        setTimeout(updatePerformance, 100);
    }
    if (page === 'goals' && typeof updateGoals === 'function') {
        setTimeout(updateGoals, 100);
    }
}

function setupSidebar() {
    console.log('🔧 Configurando sidebar...');
    
    // Botão do menu (fora da sidebar)
    const menuBtn = document.querySelector('.menu-btn');
    if (menuBtn) {
        menuBtn.onclick = toggleSidebar;
    }
    
    // Botão fechar dentro da sidebar
    const closeBtn = document.querySelector('.close-btn');
    if (closeBtn) {
        closeBtn.onclick = toggleSidebar;
    }
    
    // Overlay
    const overlay = document.getElementById('overlay');
    if (overlay) {
        overlay.onclick = closeSidebar;
    }
    
    // Configurar menu items
    document.querySelectorAll('.menu-item').forEach(item => {
        item.onclick = (e) => {
            e.preventDefault();
            const page = item.getAttribute('data-page');
            if (page) navigateTo(page);
        };
    });
    
    // Logout
    const logoutBtn = document.getElementById('logoutSidebarBtn');
    if (logoutBtn) {
        logoutBtn.onclick = () => {
            localStorage.removeItem('nexus_trader_logged_in');
            localStorage.removeItem('nexus_trader_user');
            window.location.href = 'login.html';
        };
    }
    
    // Restaurar página atual
    const currentPage = localStorage.getItem('current_page') || 'dashboard';
    navigateTo(currentPage);
    
    console.log('✅ Sidebar configurada com sucesso!');
}

// Iniciar quando a página carregar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupSidebar);
} else {
    setupSidebar();
}

// Bloquear menus por plano (se disponível)
if (typeof initSidebarLocker === 'function') {
    initSidebarLocker();
}

// Exportar funções
window.toggleSidebar = toggleSidebar;
window.closeSidebar = closeSidebar;
window.navigateTo = navigateTo;