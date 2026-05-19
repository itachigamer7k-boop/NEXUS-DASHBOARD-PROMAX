// ============================================
// PLANOS - NEXUS TRADER
// ============================================

function selectPlan(planId) {
    const plans = {
        free: { name: 'Gratuito', price: 0 },
        pro: { name: 'Pro', price: 29.90 },
        premium: { name: 'Premium', price: 59.90 }
    };
    
    const plan = plans[planId];
    
    if (planId === 'free') {
        localStorage.setItem('nexus_user_plan', 'free');
        toast.success('Plano Free ativado!');
        if (typeof updateSidebarUser === 'function') updateSidebarUser();
    } else {
        toast.info(`Redirecionando para pagamento do plano ${plan.name} - R$ ${plan.price}`);
        if (typeof showPaymentModal === 'function') {
            showPaymentModal(plan.name, plan.price);
        } else {
            console.log('Modal de pagamento não disponível');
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