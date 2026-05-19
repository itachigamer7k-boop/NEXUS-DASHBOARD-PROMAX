// ============================================
// SIDEBAR LOCKER - BLOQUEIO DE MENUS POR PLANO
// ============================================

// Definir quais menus cada plano pode acessar
const planPermissions = {
    free: {
        allowedMenus: ['dashboard', 'trades', 'analytics', 'stats', 'plans', 'profile', 'settings'],
        blockedMenus: ['risk', 'journal', 'alerts', 'performance', 'goals', 'tools']
    },
    pro: {
        allowedMenus: ['dashboard', 'trades', 'analytics', 'stats', 'risk', 'journal', 'alerts', 'performance', 'goals', 'plans', 'profile', 'settings'],
        blockedMenus: ['tools']
    },
    premium: {
        allowedMenus: ['dashboard', 'trades', 'analytics', 'stats', 'risk', 'journal', 'alerts', 'performance', 'goals', 'tools', 'plans', 'profile', 'settings'],
        blockedMenus: []
    },
    enterprise: {
        allowedMenus: 'all',
        blockedMenus: []
    }
};

// Obter plano do usuário
function getUserPlan() {
    const plan = localStorage.getItem('nexus_user_plan');
    if (plan && ['free', 'pro', 'premium', 'enterprise'].includes(plan)) {
        return plan;
    }
    return 'free'; // Plano padrão
}

// Verificar se um menu está bloqueado
function isMenuBlocked(menuId) {
    const plan = getUserPlan();
    const permissions = planPermissions[plan];
    
    if (!permissions) return true;
    if (permissions.allowedMenus === 'all') return false;
    
    return !permissions.allowedMenus.includes(menuId);
}

// Obter mensagem de bloqueio
function getBlockMessage(menuName) {
    const plan = getUserPlan();
    const messages = {
        free: `🔒 O recurso "${menuName}" está disponível apenas para planos Pro e Premium. Faça upgrade para acessar!`,
        pro: `🔒 O recurso "${menuName}" está disponível apenas para planos Premium. Faça upgrade para acessar!`,
        premium: `🔒 Recurso disponível apenas para planos Enterprise. Fale conosco!`,
        enterprise: `✅ Você tem acesso total!`
    };
    return messages[plan] || messages.free;
}

// Bloquear itens do sidebar
function lockSidebarItems() {
    const userPlan = getUserPlan();
    const permissions = planPermissions[userPlan];
    
    document.querySelectorAll('.menu-item').forEach(item => {
        const page = item.getAttribute('data-page');
        const isBlocked = isMenuBlocked(page);
        
        if (isBlocked && permissions.allowedMenus !== 'all') {
            // Adicionar classe de bloqueado
            item.classList.add('menu-locked');
            
            // Adicionar tooltip/título explicativo
            item.title = getBlockMessage(item.querySelector('span')?.textContent || page);
            
            // Bloquear clique
            item.style.cursor = 'not-allowed';
            item.style.opacity = '0.5';
            
            // Remover evento de clique existente
            const newItem = item.cloneNode(true);
            item.parentNode.replaceChild(newItem, item);
            
            // Adicionar evento de clique que mostra modal de upgrade
            newItem.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                showUpgradeModal(page);
            });
        }
    });
    
    console.log(`🔒 Sidebar bloqueado para plano: ${userPlan.toUpperCase()}`);
}

// Mostrar modal de upgrade
function showUpgradeModal(feature) {
    const modal = document.createElement('div');
    modal.className = 'upgrade-modal';
    modal.innerHTML = `
        <div class="upgrade-modal-content">
            <div class="upgrade-modal-header">
                <i class="fas fa-crown"></i>
                <h2>Recurso Bloqueado</h2>
                <button class="upgrade-modal-close" onclick="this.closest('.upgrade-modal').remove()">&times;</button>
            </div>
            <div class="upgrade-modal-body">
                <p>${getBlockMessage(feature)}</p>
                <div class="upgrade-plans">
                    <div class="upgrade-plan" onclick="window.location.href='#plans'">
                        <h3>🚀 Pro</h3>
                        <div class="price">R$ 29,90<span>/mês</span></div>
                        <ul>
                            <li>✅ Ferramentas avançadas</li>
                            <li>✅ Suporte prioritário</li>
                        </ul>
                        <button class="upgrade-btn">Fazer Upgrade</button>
                    </div>
                    <div class="upgrade-plan featured" onclick="window.location.href='#plans'">
                        <h3>⭐ Premium</h3>
                        <div class="price">R$ 59,90<span>/mês</span></div>
                        <ul>
                            <li>✅ Todas as ferramentas</li>
                            <li>✅ IA e análises avançadas</li>
                            <li>✅ Suporte 24/7</li>
                        </ul>
                        <button class="upgrade-btn">Fazer Upgrade</button>
                    </div>
                </div>
            </div>
            <div class="upgrade-modal-footer">
                <button class="upgrade-later" onclick="this.closest('.upgrade-modal').remove()">Mais tarde</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.classList.add('show');
    
    // Fechar ao clicar fora
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
}

// CSS para o modal de upgrade (adicionar dinamicamente)
function addUpgradeModalStyles() {
    if (document.getElementById('upgrade-modal-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'upgrade-modal-styles';
    style.textContent = `
        .upgrade-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.85);
            backdrop-filter: blur(8px);
            z-index: 10001;
            display: none;
            align-items: center;
            justify-content: center;
        }
        .upgrade-modal.show {
            display: flex;
        }
        .upgrade-modal-content {
            background: linear-gradient(145deg, #1e293b, #0f172a);
            border-radius: 32px;
            max-width: 700px;
            width: 90%;
            max-height: 90vh;
            overflow-y: auto;
            padding: 2rem;
            border: 1px solid rgba(139,92,246,0.3);
        }
        .upgrade-modal-header {
            display: flex;
            align-items: center;
            gap: 1rem;
            margin-bottom: 1.5rem;
            padding-bottom: 1rem;
            border-bottom: 1px solid rgba(71,85,105,0.3);
        }
        .upgrade-modal-header i {
            font-size: 2rem;
            color: #f59e0b;
        }
        .upgrade-modal-header h2 {
            flex: 1;
            margin: 0;
        }
        .upgrade-modal-close {
            background: none;
            border: none;
            color: #94a3b8;
            font-size: 1.8rem;
            cursor: pointer;
        }
        .upgrade-modal-body p {
            color: #cbd5e6;
            margin-bottom: 1.5rem;
        }
        .upgrade-plans {
            display: flex;
            gap: 1.5rem;
            flex-wrap: wrap;
            justify-content: center;
            margin: 1.5rem 0;
        }
        .upgrade-plan {
            background: rgba(15,23,42,0.8);
            border-radius: 20px;
            padding: 1.5rem;
            width: 250px;
            text-align: center;
            cursor: pointer;
            transition: all 0.2s;
            border: 1px solid rgba(59,130,246,0.3);
        }
        .upgrade-plan:hover {
            transform: translateY(-5px);
            border-color: #3b82f6;
        }
        .upgrade-plan.featured {
            border: 2px solid #f59e0b;
        }
        .upgrade-plan h3 {
            margin-bottom: 0.5rem;
        }
        .upgrade-plan .price {
            font-size: 1.8rem;
            font-weight: 700;
            color: #3b82f6;
            margin: 0.5rem 0;
        }
        .upgrade-plan .price span {
            font-size: 0.8rem;
            color: #8ca3cf;
        }
        .upgrade-plan ul {
            list-style: none;
            padding: 0;
            margin: 1rem 0;
            text-align: left;
        }
        .upgrade-plan li {
            padding: 0.3rem 0;
            font-size: 0.8rem;
        }
        .upgrade-btn {
            background: linear-gradient(95deg, #3b82f6, #8b5cf6);
            border: none;
            padding: 0.6rem 1rem;
            border-radius: 40px;
            color: white;
            font-weight: 600;
            cursor: pointer;
            width: 100%;
            margin-top: 0.5rem;
        }
        .upgrade-later {
            background: rgba(100,116,139,0.3);
            border: none;
            padding: 0.6rem 1.5rem;
            border-radius: 40px;
            color: #94a3b8;
            cursor: pointer;
        }
        .menu-locked {
            opacity: 0.5 !important;
            cursor: not-allowed !important;
        }
        .menu-locked:hover {
            background: none !important;
        }
    `;
    document.head.appendChild(style);
}

// Inicializar bloqueio do sidebar
function initSidebarLocker() {
    addUpgradeModalStyles();
    lockSidebarItems();
}

// Exportar funções
window.initSidebarLocker = initSidebarLocker;
window.getUserPlan = getUserPlan;
window.isMenuBlocked = isMenuBlocked;