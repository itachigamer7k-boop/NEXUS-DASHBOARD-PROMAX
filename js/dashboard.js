// ============================================
// NEXUS TRADER DASHBOARD
// FUNÇÕES PRINCIPAIS
// Versão 2.0 
// ============================================

// Estado da aplicação
let trades = [];
let initialCapital = 0;
let currentCapital = 0;
let chart = null;
let currentPeriod = 90;

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

function formatMoney(value) {
    if (value === undefined || value === null || isNaN(value)) return "0.00";
    return value.toFixed(2);
}

function parseMoney(str) {
    if (!str || str === '') return 0;
    let cleaned = str.toString().trim();
    if (cleaned.includes('.') && !cleaned.includes(',')) {
        return parseFloat(cleaned);
    }
    if (cleaned.includes(',')) {
        cleaned = cleaned.replace(/\./g, '');
        cleaned = cleaned.replace(',', '.');
    } else {
        cleaned = cleaned.replace(/\./g, '');
    }
    let num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
}

function formatDate(dateStr, short = false) {
    if (!dateStr) return "";
    let parts = dateStr.split("-");
    if (short) return `${parts[2]}/${parts[1]}`;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function calculateLP(initial, final) {
    if (initial === 0) return 0;
    return ((final - initial) / initial) * 100;
}

// ============================================
// FUNÇÃO UNIFICADA PARA OBTER ID DO USUÁRIO
// ============================================
function getCurrentUserId() {
    // Prioridade: Firebase Auth UID
    if (typeof auth !== 'undefined' && auth.currentUser) {
        return auth.currentUser.uid;
    }

    // Fallback: email do localStorage
    const email = localStorage.getItem('nexus_trader_user');
    if (email) {
        return email.replace(/[^a-zA-Z0-9]/g, '_');
    }

    // Último recurso: ID aleatório
    return localStorage.getItem('nexus_user_id') || 'anonymous';
}

// ============================================
// PERSISTÊNCIA
// ============================================

function saveToLocalStorage() {
    const userId = getCurrentUserId();
    if (!userId) return;

    const data = {
        initialCapital: initialCapital,
        currentCapital: currentCapital,
        trades: trades
    };
    localStorage.setItem(`nexus_trader_data_${userId}`, JSON.stringify(data));
    console.log('✅ Dados salvos para usuário:', userId);
}

// NOVA FUNÇÃO
export function loadDashboardData() {

    const userId = getCurrentUserId();

    if (!userId) return false;

    const saved =
        localStorage.getItem(
            `nexus_trader_data_${userId}`
        );

    console.log(
        '📦 Carregando dados:',
        saved ? 'encontrado' : 'não encontrado'
    );

    if (!saved) {
        return false;
    }

    try {

        const data = JSON.parse(saved);

        trades = data.trades || [];

        initialCapital =
            data.initialCapital || 0;

        currentCapital =
            data.currentCapital || initialCapital;

        console.log('✅ Dados restaurados');

        return true;

    } catch (err) {

        console.error(
            '❌ Erro ao carregar dados:',
            err
        );

        return false;
    }
}

function loadFromLocalStorage() {
    const userId = getCurrentUserId();
    if (!userId) return false;

    const saved = localStorage.getItem(`nexus_trader_data_${userId}`);
    console.log('📦 Carregando dados do usuário:', userId, saved ? 'encontrado' : 'não encontrado');

    if (saved) {
        try {
            const data = JSON.parse(saved);
            initialCapital = data.initialCapital || 0;
            currentCapital = data.currentCapital || initialCapital;
            trades = data.trades || [];
            return true;
        } catch (e) {
            console.error('Erro ao carregar:', e);
            return false;
        }
    }
    return false;
}

// ============================================
// ATUALIZAÇÃO DA INTERFACE
// ============================================

function updateDashboard() {



    const totalGain = trades.reduce((sum, t) => sum + t.gain, 0);
    const totalLoss = trades.reduce((sum, t) => sum + t.loss, 0);
    const finalCapital = trades.length > 0 ? trades[trades.length - 1].finalCapital : initialCapital;
    const overallLP = calculateLP(initialCapital, finalCapital);

    document.getElementById('totalCapitalInicial').innerHTML = formatMoney(initialCapital);
    document.getElementById('totalGain').innerHTML = formatMoney(totalGain);
    document.getElementById('totalLoss').innerHTML = formatMoney(totalLoss);
    document.getElementById('totalCapitalFinal').innerHTML = formatMoney(finalCapital);
    document.getElementById('totalLP').innerHTML = `${overallLP >= 0 ? '+' : ''}${overallLP.toFixed(2)}%`;

    const lpElement = document.getElementById('totalLP');
    if (overallLP >= 0) {
        lpElement.classList.add('positive');
        lpElement.classList.remove('negative');
    } else {
        lpElement.classList.add('negative');
        lpElement.classList.remove('positive');
    }

    const currentDisplay = document.getElementById('currentCapitalDisplay');
    if (currentDisplay) currentDisplay.innerHTML = formatMoney(currentCapital);

    updateTable();
    updateStats();
    updateChart();
    updateTradesSummary();



    const tradesBadge = document.getElementById('tradesBadge');

    if (tradesBadge) {

        const totalTrades = trades.length;

        tradesBadge.innerHTML = totalTrades;

        tradesBadge.style.display =
            totalTrades > 0
                ? 'flex'
                : 'none';

        tradesBadge.classList.add('positive');
    }


}

function updateTable() {

    const tableBodies = [
        document.getElementById('tableBody'),
        document.getElementById('fullTradesTableBody')
    ];

    tableBodies.forEach(tbody => {

        if (!tbody) return;

        // Sem trades
        if (trades.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-message">
                        <i class="fas fa-chart-line"></i>
                        Nenhum trade registrado
                    </td>
                </tr>
            `;

            return;
        }

        // Com trades
        tbody.innerHTML = trades.map((trade, index) => {

            const lpClass = trade.lp >= 0
                ? 'lp-positive'
                : 'lp-negative';

            const gainClass = trade.gain > 0
                ? 'gain-cell'
                : '';

            const lossClass = trade.loss > 0
                ? 'loss-cell'
                : '';

            return `
                <tr>
                    <td>${formatDate(trade.date)}</td>

                    <td>
                        ${formatMoney(trade.initialCapital)}
                    </td>

                    <td class="${gainClass}">
                        ${formatMoney(trade.gain)}
                    </td>

                    <td class="${lossClass}">
                        ${formatMoney(trade.loss)}
                    </td>

                    <td>
                        ${formatMoney(trade.finalCapital)}
                    </td>

                    <td>
                        <span class="lp-badge ${lpClass}">
                            ${trade.lp >= 0 ? '+' : ''}
                            ${trade.lp.toFixed(2)}%
                        </span>
                    </td>

                    <td>
                        <button 
                            class="action-btn"
                            onclick="deleteTrade(${index})"
                        >
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

    });

    console.log('✅ Tabelas atualizadas');
}

function updateStats() {
    const totalTrades = trades.length;
    const gains = trades.filter(t => t.gain > 0).map(t => t.gain);
    const losses = trades.filter(t => t.loss > 0).map(t => t.loss);
    const avgGain = gains.length ? gains.reduce((a, b) => a + b, 0) / gains.length : 0;
    const avgLoss = losses.length ? losses.reduce((a, b) => a + b, 0) / losses.length : 0;
    const totalGain = gains.reduce((a, b) => a + b, 0);
    const totalLoss = losses.reduce((a, b) => a + b, 0);
    const profitFactor = totalLoss === 0 ? (totalGain > 0 ? totalGain.toFixed(2) : '∞') : (totalGain / totalLoss).toFixed(2);
    const bestTrade = [...trades].sort((a, b) => b.lp - a.lp)[0];
    const bestDay = bestTrade ? `${formatDate(bestTrade.date)} (${bestTrade.lp >= 0 ? '+' : ''}${bestTrade.lp.toFixed(2)}%)` : '—';

    document.getElementById('totalTrades').innerText = totalTrades;
    document.getElementById('avgGain').innerHTML = formatMoney(avgGain);
    document.getElementById('avgLoss').innerHTML = formatMoney(avgLoss);
    document.getElementById('profitFactor').innerHTML = profitFactor === '∞' ? '∞' : profitFactor;
    document.getElementById('bestDay').innerHTML = bestDay;
}

// ============================================
// AÇÕES PRINCIPAIS
// ============================================

function setInitialCapital() {
    const input = document.getElementById('globalInitialCapital');
    const value = parseMoney(input.value);

    if (value <= 0) {
        toast.error('Por favor, informe um valor válido para o Capital Inicial');
        return;
    }

    initialCapital = value;
    currentCapital = value;
    trades = [];

    saveToLocalStorage();
    updateDashboard();

    // ESCONDE CONFIGURAÇÃO INICIAL
    document.getElementById('initialCapitalSection').style.display = 'none';

    // MOSTRA REGISTRO DE TRADE
    document.getElementById('registerTradeSection').style.display = 'block';

    toast.success(`Capital Inicial definido como R$ ${formatMoney(value)}`);
}

document.getElementById('setCapitalBtn').addEventListener('click', setInitialCapital);

function addTrade() {
    if (initialCapital <= 0) {
        toast.warning('Configure o Capital Inicial primeiro!');
        return;
    }

    const date = document.getElementById('tradeDate').value;
    const gain = parseMoney(document.getElementById('gainAmount').value);
    const loss = parseMoney(document.getElementById('lossAmount').value);

    if (!date) {
        toast.warning('Por favor, informe a data da operação');
        return;
    }

    if (gain === 0 && loss === 0) {
        toast.warning('Informe pelo menos um valor de Gain ou Loss');
        return;
    }

    const previousCapital = trades.length > 0 ? trades[trades.length - 1].finalCapital : initialCapital;
    const finalCapitalValue = previousCapital + gain - loss;
    const lp = calculateLP(previousCapital, finalCapitalValue);

    trades.push({
        date: date,
        initialCapital: previousCapital,
        gain: gain,
        loss: loss,
        finalCapital: finalCapitalValue,
        lp: lp
    });

    currentCapital = finalCapitalValue;

    saveToLocalStorage();  // ← Verifique se está usando saveToLocalStorage
    updateDashboard();     // ← Verifique se está usando updateDashboard

    document.getElementById('gainAmount').value = '0.00';
    document.getElementById('lossAmount').value = '0.00';
    document.getElementById('gainAmount').focus();

    toast.success(`Trade registrado! Novo capital: R$ ${formatMoney(currentCapital)}`);
}

function deleteTrade(index) {
    if (!trades[index]) return;

    const tradeToDelete = trades[index];
    const dateFormatted = formatDate(tradeToDelete.date);

    toast.question(
        `Remover trade do dia ${dateFormatted}?`,
        () => {
            trades.splice(index, 1);

            // Atualizar o capital atual
            if (trades.length > 0) {
                currentCapital = trades[trades.length - 1].finalCapital;
            } else {
                currentCapital = initialCapital;
            }

            // Salvar e atualizar
            saveToLocalStorage();
            updateDashboard();

            // Atualizar display do capital
            const currentDisplay = document.getElementById('currentCapitalDisplay');
            if (currentDisplay) {
                currentDisplay.innerHTML = formatMoney(currentCapital);
            }

            toast.success('Trade removido com sucesso!');
        }
    );
}

function resetAllData() {
    toast.question(
        "⚠️ ATENÇÃO! Isso irá apagar TODOS os dados. Deseja continuar?",
        () => {
            trades = [];
            initialCapital = 0;
            currentCapital = 0;
            localStorage.removeItem('nexus_trader_data');
            updateDashboard();

            const initialSection = document.getElementById('initialCapitalSection');
            const tradesSection = document.getElementById('tradesSection');
            if (initialSection) initialSection.style.display = 'block';
            if (tradesSection) tradesSection.style.display = 'none';

            const capitalInput = document.getElementById('globalInitialCapital');
            const gainInput = document.getElementById('gainAmount');
            const lossInput = document.getElementById('lossAmount');

            if (capitalInput) capitalInput.value = '';
            if (gainInput) gainInput.value = '0.00';
            if (lossInput) lossInput.value = '0.00';

            toast.success('✨ Dashboard zerado com sucesso!');
        }
    );
}

// ============================================
// CONFIGURAÇÃO INICIAL
// ============================================

function setCurrentDate() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    document.getElementById('currentDate').innerText = `${dd}/${mm}/${yyyy}`;
    const dateInput = document.getElementById('tradeDate');
    if (dateInput && !dateInput.value) {
        dateInput.value = `${yyyy}-${mm}-${dd}`;
    }
}

function setupInputs() {
    const moneyInputs = ['globalInitialCapital', 'gainAmount', 'lossAmount'];
    moneyInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', function (e) {
                let value = this.value.replace(/[^\d,.]/g, '');
                const dots = (value.match(/\./g) || []).length;
                const commas = (value.match(/,/g) || []).length;
                if (dots > 1) {
                    const firstDot = value.indexOf('.');
                    value = value.substring(0, firstDot + 1) + value.substring(firstDot + 1).replace(/\./g, '');
                }
                if (commas > 1) {
                    const firstComma = value.indexOf(',');
                    value = value.substring(0, firstComma + 1) + value.substring(firstComma + 1).replace(/,/g, '');
                }
                this.value = value;
            });
            input.addEventListener('blur', function () {
                let value = parseMoney(this.value);
                if (value > 0) {
                    this.value = formatMoney(value);
                } else if (this.value === '') {
                    this.value = '';
                } else {
                    this.value = '0.00';
                }
            });
        }
    });
    document.getElementById('gainAmount').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); document.getElementById('lossAmount').focus(); }
    });
    document.getElementById('lossAmount').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); addTrade(); }
    });
    document.getElementById('globalInitialCapital').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); setInitialCapital(); }
    });
}

// Exportar funções para uso global
window.formatMoney = formatMoney;
window.parseMoney = parseMoney;
window.formatDate = formatDate;
window.calculateLP = calculateLP;
window.saveToLocalStorage = saveToLocalStorage;
window.loadFromLocalStorage = loadFromLocalStorage;
window.updateDashboard = updateDashboard;
window.updateTable = updateTable;
window.updateStats = updateStats;
window.setInitialCapital = setInitialCapital;
window.addTrade = addTrade;
window.resetAllData = resetAllData;
window.setCurrentDate = setCurrentDate;
window.setupInputs = setupInputs;
window.currentPeriod = currentPeriod;
window.trades = () => trades;
window.initialCapital = () => initialCapital;
window.currentCapital = () => currentCapital;

// ============================================
// ESTADO GLOBAL DO DASHBOARD
// ============================================

window.dashboardState = {

    get trades() {
        return trades;
    },

    get initialCapital() {
        return initialCapital;
    },

    get currentCapital() {
        return currentCapital;
    }
};

