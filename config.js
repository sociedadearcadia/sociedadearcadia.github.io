// Firebase do clube (dados públicos; quem protege as respostas são as regras do Firestore)
window.ARCADIA_FIREBASE = {
  apiKey: "AIzaSyB4h621QInPeBT9-GVzCi9KbHNXecxSLHM",
  authDomain: "sprint-arcadia.firebaseapp.com",
  projectId: "sprint-arcadia",
  storageBucket: "sprint-arcadia.firebasestorage.app",
  messagingSenderId: "193685247098",
  appId: "1:193685247098:web:ab9d5af4cc135146add7c3"
};

// WhatsApp da administração para dúvidas (só números, com 55 e DDD, ex.: 5567999999999).
// Vazio = os botões "Tirar dúvidas no WhatsApp" ficam escondidos.
window.ARC_WHATS = "5567981215910";

// Sprint aberto para visitantes (/sprint-aberto/): todo último sábado do mês, sem ranking.
// hora = horário de Brasília. sala = link opcional de uma chamada de vídeo (Meet, por exemplo) para a prosa; vazio = sem botão.
// pular = meses sem sprint aberto, no formato 'AAAA-MM' (ex.: ['2026-12']).
window.ARC_SPRINT_ABERTO = { hora: 20, minuto: 0, sala: "", pular: ["2026-12"] };
