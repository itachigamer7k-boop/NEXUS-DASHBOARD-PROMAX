// ============================================
// STATS.JS - HISTOGRAMA DE GAIN & LOSS
// ============================================

let histogramChart = null;
let currentStatsPeriod = 6;

function processMonthlyData(trades, months) {
    const monthlyData = {};
    const now = new Date();

    // Inicializar meses
    for (let i = 0; i < months; i++) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        monthlyData[key] = { gain: 0, loss: 0, month: date.getMonth(), year: date.getFullYear(), trades: 0 };
    }

    // Agregar trades por mês
    trades.forEach(trade => {
        const tradeDate = new Date(trade.date);
        const key = `${tradeDate.getFullYear()}-${String(tradeDate.getMonth() + 1).padStart(2, '0')}`;

        if (monthlyData[key]) {
            monthlyData[key].gain += trade.gain;
            monthlyData[key].loss += trade.loss;
            monthlyData[key].trades++;
        }
    });

    // Converter para array e ordenar
    const result = Object.entries(monthlyData)
        .map(([key, data]) => ({
            period: key,
            gain: data.gain,
            loss: data.loss,
            month: data.month,
            year: data.year,
            trades: data.trades,
            net: data.gain - data.loss
        }))
        .sort((a, b) => a.period.localeCompare(b.period));

    return result;
}

function updateHistogram() {
    console.log('📊 Atualizando histograma, período:', window.currentStatsPeriod);

    const trades = window.dashboardState?.trades || [];
    console.log('Trades disponíveis:', trades.length);

    const ctx = document.getElementById('histogramChart');
    if (!ctx) {
        console.error('Canvas histogramChart não encontrado');
        return;
    }

    if (trades.length === 0) {
        console.log('Sem trades para exibir');
        if (
            window.histogramChart &&
            typeof window.histogramChart.destroy === 'function'
        ) {
            window.histogramChart.destroy();
        }

        const canvas = ctx.getContext('2d');
        window.histogramChart = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: ['Sem dados'],
                datasets: [
                    { label: 'Gain', data: [0], backgroundColor: '#22c55e', borderRadius: 8 },
                    { label: 'Loss', data: [0], backgroundColor: '#ef4444', borderRadius: 8 }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: { legend: { labels: { color: '#cbd5e6' } } }
            }
        });

        // Reset resumo
        document.getElementById('statsTotalGain').innerHTML = '0.00';
        document.getElementById('statsTotalLoss').innerHTML = '0.00';
        document.getElementById('statsAvgGain').innerHTML = '0.00';
        document.getElementById('statsBestMonth').innerHTML = '—';
        document.getElementById('statsWorstMonth').innerHTML = '—';
        document.getElementById('statsProfitableMonths').innerHTML = '0';
        return;
    }

    // Processar dados mensais
    let monthsToShow = window.currentStatsPeriod === 'all' ? 24 : parseInt(window.currentStatsPeriod);
    const monthlyData = processMonthlyData(trades, monthsToShow);

    const labels = monthlyData.map(d => {
        const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
        return `${months[d.month]}/${d.year}`;
    });

    const gainData = monthlyData.map(d => d.gain);
    const lossData = monthlyData.map(d => d.loss);

    console.log('Labels:', labels);
    console.log('Gain Data:', gainData);
    console.log('Loss Data:', lossData);

    if (
        window.histogramChart &&
        typeof window.histogramChart.destroy === 'function'
    ) {
        window.histogramChart.destroy();
    }

    const canvas = ctx.getContext('2d');
    window.histogramChart = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                { label: 'Gain (Lucro)', data: gainData, backgroundColor: '#22c55e', borderRadius: 8 },
                { label: 'Loss (Prejuízo)', data: lossData, backgroundColor: '#ef4444', borderRadius: 8 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'top', labels: { color: '#cbd5e6', font: { size: 11 } } },
                tooltip: { callbacks: { label: (context) => `${context.dataset.label}: ${context.raw.toFixed(2)}` } }
            },
            scales: {
                x: { ticks: { color: '#9ca8c3', maxRotation: 45 }, grid: { color: '#1e2a44' } },
                y: { ticks: { color: '#a0b4da' }, grid: { color: '#1e2a44' } }
            }
        }
    });

    // Calcular resumo
    const totalGain = monthlyData.reduce((sum, d) => sum + d.gain, 0);
    const totalLoss = monthlyData.reduce((sum, d) => sum + d.loss, 0);
    const monthsWithGain = monthlyData.filter(d => d.gain > 0);
    const avgGain = monthsWithGain.length > 0 ? monthsWithGain.reduce((sum, d) => sum + d.gain, 0) / monthsWithGain.length : 0;

    const bestMonth = [...monthlyData].sort((a, b) => (b.gain - b.loss) - (a.gain - a.loss))[0];
    const worstMonth = [...monthlyData].sort((a, b) => (a.gain - a.loss) - (b.gain - b.loss))[0];
    const profitableMonths = monthlyData.filter(d => d.gain > d.loss).length;

    const statsTotalGain = document.getElementById('statsTotalGain');
    const statsTotalLoss = document.getElementById('statsTotalLoss');
    const statsAvgGain = document.getElementById('statsAvgGain');
    const statsBestMonth = document.getElementById('statsBestMonth');
    const statsWorstMonth = document.getElementById('statsWorstMonth');
    const statsProfitableMonths = document.getElementById('statsProfitableMonths');

    if (statsTotalGain) {
        statsTotalGain.innerHTML = window.formatMoney(totalGain);
    }

    if (statsTotalLoss) {
        statsTotalLoss.innerHTML = window.formatMoney(totalLoss);
    }

    if (statsAvgGain) {
        statsAvgGain.innerHTML = window.formatMoney(avgGain);
    }

    if (statsBestMonth) {
        statsBestMonth.innerHTML = bestMonth
            ? `${bestMonth.period} (${window.formatMoney(bestMonth.gain - bestMonth.loss)})`
            : '—';
    }

    if (statsWorstMonth) {
        statsWorstMonth.innerHTML = worstMonth
            ? `${worstMonth.period} (${window.formatMoney(worstMonth.gain - worstMonth.loss)})`
            : '—';
    }

    if (statsProfitableMonths) {
        statsProfitableMonths.innerHTML = profitableMonths;
    }
}

// Exportar funções globais
window.updateHistogram = updateHistogram;
window.setupStats = setupStats;
window.currentStatsPeriod = 6;

function setupStats() {
    console.log('📊 Configurando estatísticas...');

    const filterBtns = document.querySelectorAll('.stats-filter-btn');
    console.log('Botões encontrados:', filterBtns.length);

    filterBtns.forEach(btn => {
        // Remover listeners antigos (se houver)
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);

        newBtn.addEventListener('click', function (e) {
            e.preventDefault();
            console.log('📅 Botão clicado:', this.getAttribute('data-stats-period'));

            // Remover active de todos
            document.querySelectorAll('.stats-filter-btn').forEach(b => {
                b.classList.remove('active');
            });

            // Adicionar active no clicado
            this.classList.add('active');

            // Pegar o período
            const period = this.getAttribute('data-stats-period');
            window.currentStatsPeriod = period === 'all' ? 'all' : parseInt(period);

            // Atualizar histograma
            if (typeof window.updateHistogram === 'function') {
                window.updateHistogram();
            } else {
                console.error('updateHistogram não encontrado');
            }
        });
    });

    // Inicializar histograma
    if (typeof window.updateHistogram === 'function') {
        window.updateHistogram();
    }
}

// ============================================
// STATS.JS - FUNÇÕES GLOBAIS
// ============================================

// Função global para mudar período
window.changeStatsPeriod = function (period) {
    console.log('🔄 changeStatsPeriod chamado:', period);

    // Atualizar variável global
    window.currentStatsPeriod = period;

    // Atualizar classes active nos botões
    document.querySelectorAll('.stats-filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-stats-period') == period) {
            btn.classList.add('active');
        }
    });

    // Atualizar histograma
    if (typeof window.updateHistogram === 'function') {
        window.updateHistogram();
    } else {
        console.error('updateHistogram não encontrada');
        // Tentar recriar o gráfico
        if (typeof updateHistogram === 'function') {
            updateHistogram();
        }
    }
};

// ============================================
// EXPORTAÇÕES GLOBAIS
// ============================================

window.updateHistogram = updateHistogram;
window.setupStats = setupStats;
window.currentStatsPeriod = 6;

// ============================================
// INICIALIZAÇÃO
// ============================================

window.addEventListener('load', () => {

    console.log('📊 Stats carregado');

    setupStats();

    setTimeout(() => {

        if (typeof updateHistogram === 'function') {
            updateHistogram();
        }

    }, 200);

});