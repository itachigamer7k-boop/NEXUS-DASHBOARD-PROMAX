// ============================================
// NEXUS TRADER - LOGIN SYSTEM COM FIREBASE AUTH
// ============================================

// Elementos DOM
const loginForm = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const rememberCheckbox = document.getElementById('rememberMe');
const togglePasswordBtn = document.getElementById('togglePassword');

// Estado do modo (login ou registro)
let isLoginMode = true;

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

function toggleMode() {
    isLoginMode = !isLoginMode;
    const title = document.querySelector('.login-card h2');
    const submitBtn = document.getElementById('loginBtn');
    const toggleLink = document.getElementById('toggleModeLink');
    
    if (isLoginMode) {
        title.textContent = 'Login';
        submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i><span>Entrar no Dashboard</span>';
        toggleLink.innerHTML = 'Não tem uma conta? <a href="#" onclick="toggleMode()">Criar conta gratuita</a>';
    } else {
        title.textContent = 'Criar Conta';
        submitBtn.innerHTML = '<i class="fas fa-user-plus"></i><span>Criar Conta</span>';
        toggleLink.innerHTML = 'Já tem uma conta? <a href="#" onclick="toggleMode()">Fazer login</a>';
    }
}

function loadSavedCredentials() {
    const savedEmail = localStorage.getItem('nexus_trader_email');
    const remember = localStorage.getItem('nexus_trader_remember');
    
    if (remember === 'true' && savedEmail) {
        emailInput.value = savedEmail;
        rememberCheckbox.checked = true;
        // NUNCA salve senha no localStorage!
    }
}

function saveCredentials(email, remember) {
    if (remember) {
        localStorage.setItem('nexus_trader_email', email);
        localStorage.setItem('nexus_trader_remember', 'true');
    } else {
        localStorage.removeItem('nexus_trader_email');
        localStorage.setItem('nexus_trader_remember', 'false');
    }
}

function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.add('show');
    setTimeout(() => {
        errorMessage.classList.remove('show');
    }, 3000);
}

function setLoading(isLoading) {
    if (isLoading) {
        loginBtn.innerHTML = '<div class="loading"></div><span>Carregando...</span>';
        loginBtn.disabled = true;
    } else {
        if (isLoginMode) {
            loginBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i><span>Entrar no Dashboard</span>';
        } else {
            loginBtn.innerHTML = '<i class="fas fa-user-plus"></i><span>Criar Conta</span>';
        }
        loginBtn.disabled = false;
    }
}

function togglePassword() {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    const icon = togglePasswordBtn.querySelector('i');
    icon.classList.toggle('fa-eye');
    icon.classList.toggle('fa-eye-slash');
}

// ============================================
// FUNÇÕES DO FIREBASE AUTH
// ============================================

// Função para CRIAR CONTA (Registro)
async function registerWithFirebase(email, password) {
    try {
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // Salvar o UID no localStorage
        localStorage.setItem('nexus_trader_uid', user.uid);  // ← ADICIONE ESTA LINHA
        
        // Enviar email de verificação (opcional)
        await user.sendEmailVerification();
        
        // Salvar dados adicionais no Realtime Database
        await database.ref(`users/${user.uid}/profile`).set({
            email: email,
            createdAt: firebase.database.ServerValue.TIMESTAMP
        });
        
        return { success: true, user: user };
    } catch (error) {
        let errorMessage = '';
        switch (error.code) {
            case 'auth/email-already-in-use':
                errorMessage = 'Este email já está cadastrado!';
                break;
            case 'auth/invalid-email':
                errorMessage = 'Email inválido!';
                break;
            case 'auth/weak-password':
                errorMessage = 'Senha muito fraca! Use pelo menos 6 caracteres.';
                break;
            default:
                errorMessage = error.message;
        }
        return { success: false, error: errorMessage };
    }
}

// Função para LOGIN
async function loginWithFirebase(email, password) {
    try {
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        return { success: true, user: userCredential.user };
    } catch (error) {
        let errorMessage = '';
        switch (error.code) {
            case 'auth/user-not-found':
                errorMessage = 'Usuário não encontrado!';
                break;
            case 'auth/wrong-password':
                errorMessage = 'Senha incorreta!';
                break;
            case 'auth/invalid-email':
                errorMessage = 'Email inválido!';
                break;
            case 'auth/too-many-requests':
                errorMessage = 'Muitas tentativas. Tente novamente mais tarde.';
                break;
            default:
                errorMessage = 'Email ou senha incorretos';
        }
        return { success: false, error: errorMessage };
    }
}

// Login com Google
async function loginWithGoogle() {
    setLoading(true);
    try {
        const provider = new firebase.auth.GoogleAuthProvider();
        const result = await auth.signInWithPopup(provider);
        const user = result.user;
        
        localStorage.setItem('nexus_trader_logged_in', 'true');
        localStorage.setItem('nexus_trader_user', user.email);
        
        showSplashAndRedirect(user.email);
    } catch (error) {
        showError('Erro ao fazer login com Google: ' + error.message);
        setLoading(false);
    }
}

// Função para recuperar senha
async function resetPassword(email) {
    if (!email) {
        showError('Digite seu email para recuperar a senha');
        return;
    }
    
    setLoading(true);
    try {
        await auth.sendPasswordResetEmail(email);
        showError(`Email de recuperação enviado para ${email}. Verifique sua caixa de entrada.`);
    } catch (error) {
        showError('Erro ao enviar email de recuperação: ' + error.message);
    } finally {
        setLoading(false);
    }
}

// ============================================
// FUNÇÃO PARA MOSTRAR SPLASH LOADER
// ============================================

function showSplashAndRedirect(email) {
    if (typeof SplashLoader !== 'undefined') {
        const loader = new SplashLoader({
            duration: 3000,
            onComplete: () => {
                window.location.href = 'index.html';
            }
        });
        
        const userName = email.split('@')[0];
        loader.setUserName(userName);
        loader.show();
        return true;
    } else {
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 300);
        return false;
    }
}

// ============================================
// EVENTO PRINCIPAL (Login ou Registro)
// ============================================

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const remember = rememberCheckbox.checked;
    
    if (!email || !password) {
        showError('Preencha todos os campos');
        return;
    }
    
    setLoading(true);
    
    let result;
    
    if (isLoginMode) {
        // LOGIN
        result = await loginWithFirebase(email, password);
    } else {
        // REGISTRO
        result = await registerWithFirebase(email, password);
    }
    
    if (result.success) {
        localStorage.setItem('nexus_trader_logged_in', 'true');
        localStorage.setItem('nexus_trader_user', email);
        localStorage.setItem('nexus_trader_uid', result.user.uid);  // ← ADICIONE ESTA LINHA
        saveCredentials(email, remember);
        
        showSplashAndRedirect(email);
    } else {
        showError(result.error);
        setLoading(false);
        
        const card = document.querySelector('.login-card');
        if (card) {
            card.style.animation = 'shake 0.5s ease';
            setTimeout(() => {
                card.style.animation = '';
            }, 500);
        }
    }
});

// ============================================
// EVENTOS DOS BOTÕES
// ============================================

if (togglePasswordBtn) {
    togglePasswordBtn.addEventListener('click', togglePassword);
}

// Botão de login com Google
const googleBtn = document.querySelector('.btn-social[data-provider="google"]');
if (googleBtn) {
    googleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        loginWithGoogle();
    });
}

// Link de esqueci a senha
const forgotPasswordLink = document.getElementById('forgotPassword');
if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        const email = prompt('Digite seu email para recuperar a senha:');
        if (email) resetPassword(email);
    });
}

// Link de registrar (alterna entre login e registro)
const registerLink = document.getElementById('registerLink');
if (registerLink) {
    registerLink.addEventListener('click', (e) => {
        e.preventDefault();
        toggleMode();
    });
}

// ============================================
// EFEITOS VISUAIS
// ============================================

function addParticles() {
    const bgAnimation = document.querySelector('.bg-animation');
    if (!bgAnimation) return;
    
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: absolute;
            width: 2px;
            height: 2px;
            background: rgba(59, 130, 246, 0.3);
            border-radius: 50%;
            bottom: ${Math.random() * 100}%;
            left: ${Math.random() * 100}%;
            animation: float ${5 + Math.random() * 10}s infinite ease-in-out;
        `;
        bgAnimation.appendChild(particle);
    }
}

function addInputEffects() {
    const inputs = document.querySelectorAll('.input-group input');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.style.transform = 'scale(1.01)';
        });
        input.addEventListener('blur', () => {
            input.parentElement.style.transform = 'scale(1)';
        });
    });
}

// ============================================
// VERIFICAR SE JÁ ESTÁ LOGADO
// ============================================

async function checkAlreadyLoggedIn() {
    return new Promise((resolve) => {
        auth.onAuthStateChanged((user) => {
            if (user) {
                localStorage.setItem('nexus_trader_logged_in', 'true');
                localStorage.setItem('nexus_trader_user', user.email);
                // Só redireciona se NÃO estiver na página de login
                if (!window.location.pathname.includes('login.html')) {
                    window.location.href = 'index.html';
                }
                resolve(true);
            } else {
                resolve(false);
            }
        });
    });
}

// ============================================
// INICIALIZAÇÃO
// ============================================

// Aguardar Firebase carregar antes de usar
document.addEventListener('DOMContentLoaded', async () => {
    console.log('📱 Página de login carregada');
    
    // Aguardar Firebase ficar pronto
    if (typeof auth === 'undefined') {
        console.log('⏳ Aguardando Firebase...');
        await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    // Verificar se já está logado
    await checkAlreadyLoggedIn();
    
    loadSavedCredentials();
    addParticles();
    addInputEffects();
});

// ============================================
// ADICIONAR KEYFRAMES
// ============================================

if (!document.getElementById('login-keyframes')) {
    const styleElement = document.createElement('style');
    styleElement.id = 'login-keyframes';
    styleElement.textContent = `
        @keyframes fadeOutRight {
            from { opacity: 1; transform: translateX(-50%) translateX(0); }
            to { opacity: 0; transform: translateX(-50%) translateX(20px); }
        }
        @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(styleElement);
}

// Exportar funções globais
window.toggleMode = toggleMode;