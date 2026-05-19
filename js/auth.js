// ============================================
// FIREBASE AUTHENTICATION
// ============================================

// Registrar novo usuário
async function registerUser(email, password, name) {
    try {
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Salvar nome do usuário no Realtime Database
        await database.ref(`users/${user.uid}/profile`).set({
            email: email,
            name: name,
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

// Login de usuário existente
async function loginUser(email, password) {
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
            default:
                errorMessage = 'Email ou senha incorretos';
        }
        return { success: false, error: errorMessage };
    }
}

// Logout
async function logoutUser() {
    try {
        await auth.signOut();
        localStorage.removeItem('nexus_trader_logged_in');
        localStorage.removeItem('nexus_trader_user');
        window.location.href = 'login.html';
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Verificar se usuário está logado
function checkAuthState() {
    return new Promise((resolve) => {
        auth.onAuthStateChanged((user) => {
            if (user) {
                localStorage.setItem('nexus_trader_logged_in', 'true');
                localStorage.setItem('nexus_trader_user', user.email);
                localStorage.setItem('nexus_trader_uid', user.uid);
                resolve(true);
            } else {
                localStorage.removeItem('nexus_trader_logged_in');
                localStorage.removeItem('nexus_trader_user');
                localStorage.removeItem('nexus_trader_uid');
                resolve(false);
            }
        });
    });
}

// Obter dados do usuário logado
function getCurrentUser() {
    return auth.currentUser;
}

// Exportar funções
window.registerUser = registerUser;
window.loginUser = loginUser;
window.logoutUser = logoutUser;
window.checkAuthState = checkAuthState;
window.getCurrentUser = getCurrentUser;