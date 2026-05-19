// ============================================
// PLANOS - NEXUS TRADER
// ============================================

function selectPlan(planId) {
    const plans = {
        free: { id: 'free', name: 'Gratuito', price: 0 },
        pro: { id: 'pro', name: 'Pro', price: 29.90 },
        premium: { id: 'premium', name: 'Premium', price: 59.90 },
        enterprise: { id: 'enterprise', name: 'Enterprise', price: 199.90 }
    };
    
    const plan = plans[planId];
    
    if (!plan) {
        toast.error('Plano não encontrado');
        return;
    }
    
    if (planId === 'free') {
        localStorage.setItem('nexus_user_plan', 'free');
        localStorage.setItem('nexus_user_plan_name', 'Gratuito');
        toast.success('Plano Free ativado!');
        if (typeof updateSidebarUser === 'function') updateSidebarUser();
        if (typeof initSidebarLocker === 'function') initSidebarLocker();
    } else {
        // Usar pagamento com crypto
        if (typeof showCryptoPaymentModal === 'function') {
            showCryptoPaymentModal(plan);  // ← passa o objeto com id, name, price
        } else {
            toast.error('Sistema de pagamento não disponível');
        }
    }
}

function setupPlans() {
    const cards = document.querySelectorAll('.plan-card');
    cards.forEach(card => {
        const planId = card.getAttribute('data-plan');
        const btn = card.querySelector('.btn-plan');
        
        if (btn && planId !== 'free') {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                selectPlan(planId);
            });
        }
        
        card.addEventListener('click', () => {
            if (planId !== 'free') selectPlan(planId);
        });
    });
}

// Inicializar quando o DOM carregar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupPlans);
} else {
    setupPlans();
}

window.selectPlan = selectPlan;