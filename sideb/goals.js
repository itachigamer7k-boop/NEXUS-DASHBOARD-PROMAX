// ============================================
// SISTEMA DE METAS - NEXUS TRADER
// ============================================

// Carregar metas salvas
function loadGoals() {
    const saved = localStorage.getItem('nexus_goals');
    if (saved) {
        return JSON.parse(saved);
    }
    return {
        daily: 50,      // Meta diária em U$
        weekly: 300,    // Meta semanal em U$
        drawdown: 25     // Drawdown máximo em U$
    };
}

// Salvar metas
function saveGoals(goals) {
    localStorage.setItem('nexus_goals', JSON.stringify(goals));
}

// Calcular ganho total do dia
function getTodayGain(trades = []) {
    const today = new Date().toDateString();
    return trades
        .filter(t => new Date(t.date).toDateString() === today)
        .reduce((sum, t) => sum + t.gain - t.loss, 0);
}

// Calcular ganho total da semana
function getWeekGain(trades = []) {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());

    return trades
        .filter(t => new Date(t.date) >= startOfWeek)
        .reduce((sum, t) => sum + t.gain - t.loss, 0);
}

// Calcular drawdown atual
function getCurrentDrawdown(trades = [], initialCapital = 0) {
    if (trades.length === 0) return 0;

    let peak = initialCapital;
    let maxDrawdown = 0;

    trades.forEach(trade => {
        if (trade.finalCapital > peak) peak = trade.finalCapital;
        const drawdown = ((peak - trade.finalCapital) / peak) * 100;
        if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    });

    return maxDrawdown;
}

// Atualizar interface das metas
function updateGoals() {
    const goals = loadGoals();
    const trades = Array.isArray(window.trades)
        ? window.trades
        : [];
    const initialCapital = window.initialCapital || 0;

    const todayGain = getTodayGain(trades);
    const weekGain = getWeekGain(trades);
    const currentDrawdown = getCurrentDrawdown(trades, initialCapital);

    // Contagem de trades
    const today = new Date().toDateString();
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());

    const todayTrades = trades.filter(t => new Date(t.date).toDateString() === today).length;
    const weekTrades = trades.filter(t => new Date(t.date) >= startOfWeek).length;

    // Atualizar Meta Diária
    const dailyProgress = Math.min((todayGain / goals.daily) * 100, 100);
    const dailyRemaining = Math.max(goals.daily - todayGain, 0);

    document.getElementById('dailyGoalDisplay').innerHTML = `R$ ${formatMoney(todayGain)}`;
    document.getElementById('dailyGoalDisplay').parentElement.querySelector('.goal-target').innerHTML = `/ R$ ${formatMoney(goals.daily)}`;
    document.getElementById('dailyProgressBar').style.width = `${dailyProgress}%`;
    document.getElementById('dailyProgress').innerHTML = `${dailyProgress.toFixed(1)}%`;
    document.getElementById('dailyRemaining').innerHTML = `R$ ${formatMoney(dailyRemaining)}`;

    const dailyStatus = document.getElementById('dailyStatus');
    if (todayGain >= goals.daily) {
        dailyStatus.innerHTML = '<i class="fas fa-trophy"></i> Meta alcançada! 🎉';
        dailyStatus.className = 'goal-status achieved';
    } else {
        dailyStatus.innerHTML = '<i class="fas fa-hourglass-half"></i> Em andamento';
        dailyStatus.className = 'goal-status';
    }

    // Atualizar Meta Semanal
    const weeklyProgress = Math.min((weekGain / goals.weekly) * 100, 100);
    const weeklyRemaining = Math.max(goals.weekly - weekGain, 0);

    document.getElementById('weeklyGoalDisplay').innerHTML = `R$ ${formatMoney(weekGain)}`;
    document.getElementById('weeklyGoalDisplay').parentElement.querySelector('.goal-target').innerHTML = `/ R$ ${formatMoney(goals.weekly)}`;
    document.getElementById('weeklyProgressBar').style.width = `${weeklyProgress}%`;
    document.getElementById('weeklyProgress').innerHTML = `${weeklyProgress.toFixed(1)}%`;
    document.getElementById('weeklyRemaining').innerHTML = `R$ ${formatMoney(weeklyRemaining)}`;

    const weeklyStatus = document.getElementById('weeklyStatus');
    if (weekGain >= goals.weekly) {
        weeklyStatus.innerHTML = '<i class="fas fa-trophy"></i> Meta alcançada! 🎉';
        weeklyStatus.className = 'goal-status achieved';
    } else {
        weeklyStatus.innerHTML = '<i class="fas fa-hourglass-half"></i> Em andamento';
        weeklyStatus.className = 'goal-status';
    }

    // Atualizar Drawdown
    const drawdownProgress = Math.min((currentDrawdown / goals.drawdown) * 100, 100);

    document.getElementById('drawdownLimitDisplay').innerHTML = `${currentDrawdown.toFixed(1)}%`;
    document.getElementById('drawdownLimitDisplay').parentElement.querySelector('.goal-target').innerHTML = `/ Limite ${goals.drawdown}%`;
    document.getElementById('drawdownProgressBar').style.width = `${drawdownProgress}%`;
    document.getElementById('currentDrawdown').innerHTML = `${currentDrawdown.toFixed(1)}%`;
    document.getElementById('drawdownLimit').innerHTML = `${goals.drawdown}%`;

    const drawdownStatus = document.getElementById('drawdownStatus');
    if (currentDrawdown >= goals.drawdown) {
        drawdownStatus.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Limite de drawdown atingido! Pare de operar!';
        drawdownStatus.className = 'goal-status danger';
    } else if (currentDrawdown >= goals.drawdown * 0.8) {
        drawdownStatus.innerHTML = '<i class="fas fa-exclamation-circle"></i> Aproximando do limite de drawdown! Cuidado!';
        drawdownStatus.className = 'goal-status warning';
    } else {
        drawdownStatus.innerHTML = '<i class="fas fa-check-circle"></i> Dentro do limite';
        drawdownStatus.className = 'goal-status';
    }

    // Resumo
    document.getElementById('summaryDaily').innerHTML = `R$ ${formatMoney(goals.daily)}`;
    document.getElementById('summaryDailyProgress').innerHTML = `${dailyProgress.toFixed(1)}%`;
    document.getElementById('summaryDailyProgress').className = `summary-value ${dailyProgress >= 100 ? 'positive' : ''}`;
    document.getElementById('summaryWeekly').innerHTML = `R$ ${formatMoney(goals.weekly)}`;
    document.getElementById('summaryWeeklyProgress').innerHTML = `${weeklyProgress.toFixed(1)}%`;
    document.getElementById('todayTrades').innerHTML = todayTrades;
    document.getElementById('weekTrades').innerHTML = weekTrades;
}

// Editar meta
function editGoal(type) {
    const goals = loadGoals();
    let currentValue = goals[type];
    let unit = type === 'drawdown' ? '%' : 'R$';

    const modal = document.createElement('div');
    modal.className = 'goal-modal';
    modal.innerHTML = `
        <div class="goal-modal-content">
            <h3>Editar Meta ${type === 'daily' ? 'Diária' : type === 'weekly' ? 'Semanal' : 'de Drawdown'}</h3>
            <input type="number" id="goalValue" value="${currentValue}" step="${type === 'drawdown' ? 1 : 100}" min="0">
            <div class="goal-modal-buttons">
                <button class="goal-cancel-btn" onclick="this.closest('.goal-modal').remove()">Cancelar</button>
                <button class="goal-save-btn" onclick="saveGoalValue('${type}')">Salvar</button>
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

// Salvar valor da meta
function saveGoalValue(type) {
    const input = document.getElementById('goalValue');
    const value = parseFloat(input.value);

    if (isNaN(value) || value <= 0) {
        alert('Digite um valor válido!');
        return;
    }

    const goals = loadGoals();
    goals[type] = value;
    saveGoals(goals);

    document.querySelector('.goal-modal').remove();
    updateGoals();
}

// Inicializar sistema de metas
function setupGoals() {
    updateGoals();
}

// Exportar funções
window.editGoal = editGoal;
window.saveGoalValue = saveGoalValue;
window.updateGoals = updateGoals;
window.setupGoals = setupGoals;

document.addEventListener('DOMContentLoaded', () => {
    setupGoals();
});