// ============================================
// chart.js - FUNÇÕES DO GRÁFICO
// ============================================

function filterTradesByPeriod(days) {
    const tradesList = window.trades ? window.trades() : [];
    if (tradesList.length === 0) return [];
    const now = new Date();
    const cutoffDate = new Date();
    cutoffDate.setDate(now.getDate() - days);
    return tradesList.filter(trade => new Date(trade.date) >= cutoffDate);
}

function updateChart() {
    console.log('📈 Atualizando gráfico de evolução profissional');
    const canvas = document.getElementById('equityChart');
    if (!canvas) { console.error('❌ Canvas não encontrado!'); return; }
    if (typeof Chart === 'undefined') { console.error('❌ Chart.js não carregado!'); return; }

    const days = window.currentPeriod || 90;
    let filteredTrades = filterTradesByPeriod(days);

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (parseInt(btn.getAttribute('data-period')) === days) {
            btn.classList.add('active');
        }
    });

    const ctx = canvas.getContext('2d');
    let labels = [], valores = [];

    if (filteredTrades.length === 0) {
        if (window.chart) window.chart.destroy();
        window.chart = new Chart(ctx, {
            type: 'line',
            data: { labels: ['Sem dados'], datasets: [{ label: 'Capital Final (R$)', data: [0], borderColor: '#3b82f6', backgroundColor: 'rgba(59, 130, 246, 0.1)', borderWidth: 2, tension: 0.4, fill: true, pointRadius: 0 }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: () => 'Sem dados neste período' } } }, scales: { x: { ticks: { color: '#9CA3AF' } }, y: { ticks: { color: '#9CA3AF' } } } }
        });
        return;
    }

    labels = filteredTrades.map(t => window.formatDate(t.date, true));
    valores = filteredTrades.map(t => t.finalCapital);

    if (window.chart) window.chart.destroy();

    try {
        window.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Capital (R$)',
                    data: valores,
                    borderWidth: 2,
                    tension: 0.4,
                    fill: { target: 'origin', above: 'rgba(34, 197, 94, 0.15)', below: 'rgba(239, 68, 68, 0.15)' },
                    segment: { borderColor: ctx => { if (!ctx.p0 || !ctx.p1 || ctx.p0.parsed === undefined || ctx.p1.parsed === undefined) return '#3b82f6'; const y0 = ctx.p0.parsed.y, y1 = ctx.p1.parsed.y; return (y1 - y0) >= 0 ? '#22c55e' : '#ef4444'; } },
                    pointRadius: (context) => context.dataIndex === valores.length - 1 ? 5 : 3,
                    pointHoverRadius: 7,
                    pointBackgroundColor: valores.map((v, i) => { if (i === 0) return '#3b82f6'; const variacao = valores[i] - valores[i - 1]; return variacao >= 0 ? '#22c55e' : '#ef4444'; }),
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(30, 30, 40, 0.95)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: '#3b82f6',
                        borderWidth: 1,
                        padding: 10,
                        callbacks: {
                            label: (context) => {
                                const value = context.raw;
                                const formattedValue = value.toFixed(2);
                                let variacaoTexto = '';
                                if (context.dataIndex > 0) {
                                    const valorAnterior = context.dataset.data[context.dataIndex - 1];
                                    const variacao = value - valorAnterior;
                                    const variacaoPercentual = (variacao / valorAnterior) * 100;
                                    const sinal = variacao >= 0 ? '+' : '';
                                    variacaoTexto = `\n Variação: ${sinal}${variacao.toFixed(2)} (${sinal}${variacaoPercentual.toFixed(2)}%)`;
                                }
                                return [` Saldo: ${formattedValue}${variacaoTexto}`];
                            },
                            labelTextColor: (context) => {
                                if (context.dataIndex === 0) return '#3b82f6';
                                const valorAnterior = context.dataset.data[context.dataIndex - 1];
                                return (context.raw - valorAnterior) >= 0 ? '#22c55e' : '#ef4444';
                            },
                            labelColor: (context) => {
                                if (context.dataIndex === 0) return { borderColor: '#3b82f6', backgroundColor: '#3b82f6' };
                                const valorAnterior = context.dataset.data[context.dataIndex - 1];
                                const color = (context.raw - valorAnterior) >= 0 ? '#22c55e' : '#ef4444';
                                return { borderColor: color, backgroundColor: color };
                            }
                        }
                    }
                },
                scales: {
                    x: { grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false }, ticks: { color: '#9CA3AF', maxTicksLimit: 6, font: { size: 10 } } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false }, ticks: { color: '#9CA3AF', callback: (value) => value.toFixed(2), font: { size: 10 } }, beginAtZero: false }
                },
                interaction: { intersect: false, mode: 'index' },
                animation: { duration: 750 },
                hover: { mode: 'index', intersect: false }
            }
        });
        console.log('✅ Gráfico profissional criado com sucesso!');
    } catch (error) {
        console.error('❌ Erro ao criar gráfico:', error);
    }
}

// ============================================
// BOTÕES DE FILTRO DO GRÁFICO
// ============================================

function setupChartFilters() {

    const buttons = document.querySelectorAll('.filter-btn');

    console.log('🎛️ Botões do gráfico encontrados:', buttons.length);

    buttons.forEach(button => {

        button.addEventListener('click', function () {

            const period = parseInt(this.getAttribute('data-period'));

            console.log('📅 Período selecionado:', period);

            // Atualiza período global
            window.currentPeriod = period;

            // Atualiza classes
            buttons.forEach(btn => {
                btn.classList.remove('active');
            });

            this.classList.add('active');

            // Atualiza gráfico
            updateChart();
        });

    });

}

// Inicialização
window.addEventListener('load', () => {

    setupChartFilters();

});

window.filterTradesByPeriod = filterTradesByPeriod;
window.updateChart = updateChart;