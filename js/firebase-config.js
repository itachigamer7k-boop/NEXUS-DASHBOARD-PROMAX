/* ============================================
   FIREBASE CONFIGURATION
   ============================================ */

const firebaseConfig = {
    apiKey: "AIzaSyCd4uWz9TLHi7YAx86q_CDs2doXOlwRhVM",
    authDomain: "nexus-trader-dashboard.firebaseapp.com",
    databaseURL: "https://nexus-trader-dashboard-default-rtdb.firebaseio.com",
    projectId: "nexus-trader-dashboard",
    storageBucket: "nexus-trader-dashboard.firebasestorage.app",
    messagingSenderId: "194552010835",
    appId: "1:194552010835:web:174758b901e3c3a8d40ea6"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();
const auth = firebase.auth();  // ← LINHA IMPORTANTE

// Variável global para acesso em outros scripts
window.database = database;
window.auth = auth;

console.log("🔥 Firebase inicializado com sucesso!");
console.log("📁 Database URL:", firebaseConfig.databaseURL);