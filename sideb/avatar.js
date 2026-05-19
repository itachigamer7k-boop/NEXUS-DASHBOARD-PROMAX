// ============================================
// avatar.js - FUNÇÕES DE AVATAR E USUÁRIO
// ============================================

function getCurrentUserEmail() {
    return localStorage.getItem('nexus_trader_user');
}

function displayUserInfo() {
    const userEmail = getCurrentUserEmail();
    const userEmailSpan = document.getElementById('loggedUserEmail');
    const avatarLetter = document.getElementById('avatarLetter');
    const avatarImage = document.getElementById('avatarImage');
    
    if (userEmailSpan && userEmail) {
        const userName = userEmail.split('@')[0];
        userEmailSpan.textContent = userName;
        setupUserAvatar(userEmail, userName);
    }
}

function setupUserAvatar(email, name) {
    const avatarLetter = document.getElementById('avatarLetter');
    const avatarImage = document.getElementById('avatarImage');
    const userAvatarDiv = document.querySelector('.user-avatar');
    const firstLetter = name.charAt(0).toUpperCase();
    const savedAvatar = localStorage.getItem(`avatar_${email}`);
    
    if (savedAvatar && savedAvatar.startsWith('data:image')) {
        avatarImage.src = savedAvatar;
        avatarImage.style.display = 'block';
        avatarLetter.style.display = 'none';
        userAvatarDiv.style.background = 'transparent';
    } else {
        avatarLetter.textContent = firstLetter;
        avatarLetter.style.display = 'flex';
        avatarImage.style.display = 'none';
        const colors = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6', '#ec489a', '#06b6d4', '#84cc16'];
        const colorIndex = email.length % colors.length;
        userAvatarDiv.style.background = colors[colorIndex];
    }
}

function changeUserAvatar() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const avatarImage = document.getElementById('avatarImage');
                const avatarLetter = document.getElementById('avatarLetter');
                const userAvatarDiv = document.querySelector('.user-avatar');
                const userEmail = getCurrentUserEmail();
                localStorage.setItem(`avatar_${userEmail}`, event.target.result);
                avatarImage.src = event.target.result;
                avatarImage.style.display = 'block';
                avatarLetter.style.display = 'none';
                userAvatarDiv.style.background = 'transparent';
                toast.success('Avatar atualizado com sucesso!');
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
}

function removeUserAvatar() {
    const userEmail = getCurrentUserEmail();
    const avatarImage = document.getElementById('avatarImage');
    const avatarLetter = document.getElementById('avatarLetter');
    const userAvatarDiv = document.querySelector('.user-avatar');
    const userName = userEmail.split('@')[0];
    const firstLetter = userName.charAt(0).toUpperCase();
    localStorage.removeItem(`avatar_${userEmail}`);
    avatarLetter.textContent = firstLetter;
    avatarLetter.style.display = 'flex';
    avatarImage.style.display = 'none';
    const colors = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6', '#ec489a', '#06b6d4', '#84cc16'];
    const colorIndex = userEmail.length % colors.length;
    userAvatarDiv.style.background = colors[colorIndex];
    toast.info('Avatar removido!');
}

function setupAvatarMenu() {
    const userInfo = document.getElementById('userInfo');
    if (!userInfo) return;
    const existingMenu = document.querySelector('.avatar-dropdown');
    if (existingMenu) existingMenu.remove();
    const menu = document.createElement('div');
    menu.className = 'avatar-dropdown';
    menu.innerHTML = `
        <div class="avatar-dropdown-item" id="changeAvatarBtn"><i class="fas fa-camera"></i> Alterar Avatar</div>
        <div class="avatar-dropdown-item" id="removeAvatarBtn"><i class="fas fa-trash-alt"></i> Remover Avatar</div>
        <div class="avatar-dropdown-divider"></div>
        <div class="avatar-dropdown-item" id="logoutDropdownBtn"><i class="fas fa-sign-out-alt"></i> Sair</div>
    `;
    document.body.appendChild(menu);
    userInfo.addEventListener('click', (e) => { e.stopPropagation(); menu.classList.toggle('show'); });
    document.addEventListener('click', () => { menu.classList.remove('show'); });
    document.getElementById('changeAvatarBtn')?.addEventListener('click', (e) => { e.stopPropagation(); changeUserAvatar(); menu.classList.remove('show'); });
    document.getElementById('removeAvatarBtn')?.addEventListener('click', (e) => { e.stopPropagation(); removeUserAvatar(); menu.classList.remove('show'); });
    document.getElementById('logoutDropdownBtn')?.addEventListener('click', (e) => { e.stopPropagation(); localStorage.removeItem('nexus_trader_logged_in'); localStorage.removeItem('nexus_trader_user'); window.location.href = 'login.html'; });
}

window.getCurrentUserEmail = getCurrentUserEmail;
window.displayUserInfo = displayUserInfo;
window.setupUserAvatar = setupUserAvatar;
window.changeUserAvatar = changeUserAvatar;
window.removeUserAvatar = removeUserAvatar;
window.setupAvatarMenu = setupAvatarMenu;