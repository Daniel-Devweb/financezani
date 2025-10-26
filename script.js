// Variáveis globais
let currentModule = null;
let currentExercise = 0;
let moduleScore = 0;
let userAnswers = [];
let progressData = {
    totalScore: 0,
    completedModules: 0,
    totalQuestions: 0,
    correctAnswers: 0,
    moduleProgress: {}
};

// AI Assistant variables
let aiMessages = [];
let isAiTyping = false;

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    loadProgress();
    renderModules();
    updateDashboard();
    setupNavigation();
    setupScrollAnimations();
    setupAIAssistant();
    
    // Mostra a página inicial
    showPage('home');
});

// Sistema de navegação entre páginas
function showPage(pageId) {
    // Remove classe active de todas as páginas
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Remove classe active de todos os menu items
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Mostra a página selecionada
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Ativa o menu item correspondente
    const activeMenuItem = document.querySelector(`[data-page="${pageId}"]`);
    if (activeMenuItem) {
        activeMenuItem.classList.add('active');
    }
    
    // Atualiza dados se necessário
    if (pageId === 'dashboard') {
        updateDashboard();
    } else if (pageId === 'modules') {
        renderModules();
    } else if (pageId === 'exercises') {
        renderExercisesPage();
    } else if (pageId === 'progress') {
        updateProgressPage();
    }
}

// Carrega progresso do localStorage
function loadProgress() {
    const saved = localStorage.getItem('financeEduProgress');
    if (saved) {
        progressData = JSON.parse(saved);
    }
    
    // Inicializa progresso dos módulos se não existir
    modulesData.forEach(module => {
        if (!progressData.moduleProgress[module.id]) {
            progressData.moduleProgress[module.id] = {
                completed: false,
                score: 0,
                attempts: 0,
                exercisesCompleted: []
            };
        }
    });
    
    updateModuleUnlockStatus();
}

// Salva progresso no localStorage
function saveProgress() {
    localStorage.setItem('financeEduProgress', JSON.stringify(progressData));
}

// Atualiza status de desbloqueio dos módulos
function updateModuleUnlockStatus() {
    modulesData.forEach((module, index) => {
        if (index === 0) {
            module.unlocked = true;
        } else {
            const previousModule = modulesData[index - 1];
            const previousProgress = progressData.moduleProgress[previousModule.id];
            module.unlocked = previousProgress && previousProgress.completed;
        }
    });
}

// Renderiza os módulos na página
function renderModules() {
    const modulesGrid = document.getElementById('modulesGrid');
    if (!modulesGrid) return;
    
    modulesGrid.innerHTML = '';
    
    modulesData.forEach((module, index) => {
        const moduleProgress = progressData.moduleProgress[module.id];
        const progressPercentage = moduleProgress ? (moduleProgress.score / module.requiredScore) * 100 : 0;
        
        // Lista de exercícios
        const exercisesList = module.exercises.map((exercise, exerciseIndex) => {
            const isCompleted = moduleProgress?.exercisesCompleted?.includes(exerciseIndex) || false;
            return `
                <div class="exercise-item">
                    <div class="exercise-info">
                        <div class="exercise-title">Exercício ${exerciseIndex + 1}</div>
                        <div class="exercise-description">${exercise.question.substring(0, 60)}...</div>
                    </div>
                    <div class="exercise-status ${isCompleted ? 'completed' : 'pending'}">
                        <i class="fas fa-${isCompleted ? 'check-circle' : 'clock'}"></i>
                        ${isCompleted ? 'Concluído' : 'Pendente'}
                    </div>
                </div>
            `;
        }).join('');
        
        const moduleCard = document.createElement('div');
        moduleCard.className = `module-card animate-on-scroll ${moduleProgress?.completed ? 'completed' : ''} ${!module.unlocked ? 'locked' : ''}`;
        moduleCard.style.animationDelay = `${index * 0.1}s`;
        
        moduleCard.innerHTML = `
            <div class="module-header">
                <div class="module-number">Módulo ${module.id}</div>
                <h3 class="module-title">${module.title}</h3>
                <p class="module-description">${module.description}</p>
                <div class="module-status">
                    ${moduleProgress?.completed ? '<i class="fas fa-check-circle"></i>' : 
                      !module.unlocked ? '<i class="fas fa-lock"></i>' : 
                      '<i class="fas fa-play-circle"></i>'}
                </div>
            </div>
            <div class="module-body">
                <div class="module-progress">
                    <div class="module-progress-text">
                        Progresso: ${Math.min(progressPercentage, 100).toFixed(0)}%
                    </div>
                    <div class="module-progress-bar">
                        <div class="module-progress-fill" style="width: ${Math.min(progressPercentage, 100)}%"></div>
                    </div>
                </div>
                <div class="module-actions">
                    <button class="btn btn-primary btn-small" 
                            onclick="openModule(${module.id})" 
                            ${!module.unlocked ? 'disabled' : ''}>
                        <i class="fas fa-${!module.unlocked ? 'lock' : 'book-open'}"></i>
                        ${!module.unlocked ? 'Bloqueado' : 'Estudar'}
                    </button>
                    <button class="btn btn-secondary btn-small" 
                            onclick="startExercise(${module.id})" 
                            ${!module.unlocked ? 'disabled' : ''}>
                        <i class="fas fa-${!module.unlocked ? 'lock' : 'dumbbell'}"></i>
                        ${!module.unlocked ? 'Bloqueado' : 'Exercícios'}
                    </button>
                </div>
                ${module.unlocked ? `
                    <div class="exercises-list">
                        <h4><i class="fas fa-list-check"></i> Exercícios do Módulo:</h4>
                        ${exercisesList}
                    </div>
                ` : ''}
            </div>
        `;
        
        modulesGrid.appendChild(moduleCard);
    });
    
    // Reaplica animações de scroll
    setupScrollAnimations();
}

// Renderiza página de exercícios
function renderExercisesPage() {
    const exercisesGrid = document.getElementById('exercisesGrid');
    if (!exercisesGrid) return;
    
    exercisesGrid.innerHTML = '';
    
    modulesData.forEach((module, index) => {
        if (!module.unlocked) return;
        
        const moduleProgress = progressData.moduleProgress[module.id];
        const completedExercises = moduleProgress?.exercisesCompleted?.length || 0;
        const totalExercises = module.exercises.length;
        const progressPercentage = (completedExercises / totalExercises) * 100;
        
        const exerciseCard = document.createElement('div');
        exerciseCard.className = 'module-card';
        
        exerciseCard.innerHTML = `
            <div class="module-header">
                <div class="module-number">Módulo ${module.id}</div>
                <h3 class="module-title">${module.title}</h3>
                <p class="module-description">${totalExercises} exercícios disponíveis</p>
            </div>
            <div class="module-body">
                <div class="module-progress">
                    <div class="module-progress-text">
                        Exercícios: ${completedExercises}/${totalExercises} (${progressPercentage.toFixed(0)}%)
                    </div>
                    <div class="module-progress-bar">
                        <div class="module-progress-fill" style="width: ${progressPercentage}%"></div>
                    </div>
                </div>
                <div class="module-actions">
                    <button class="btn btn-primary btn-small" onclick="startExercise(${module.id})">
                        <i class="fas fa-dumbbell"></i>
                        Fazer Exercícios
                    </button>
                </div>
            </div>
        `;
        
        exercisesGrid.appendChild(exerciseCard);
    });
}

// Atualiza página de progresso
function updateProgressPage() {
    const progressTotalScore = document.getElementById('progressTotalScore');
    const progressCompletedModules = document.getElementById('progressCompletedModules');
    const progressAccuracy = document.getElementById('progressAccuracy');
    
    if (progressTotalScore) {
        progressTotalScore.textContent = progressData.totalScore;
    }
    
    if (progressCompletedModules) {
        progressCompletedModules.textContent = `${progressData.completedModules}/${modulesData.length}`;
    }
    
    if (progressAccuracy) {
        const accuracy = progressData.totalQuestions > 0 ? 
            (progressData.correctAnswers / progressData.totalQuestions * 100).toFixed(0) : 0;
        progressAccuracy.textContent = accuracy + '%';
    }
}

// Atualiza o dashboard com animações
function updateDashboard() {
    animateCounter('totalScore', progressData.totalScore);
    
    const completedModulesElement = document.getElementById('completedModules');
    if (completedModulesElement) {
        completedModulesElement.textContent = `${progressData.completedModules}/${modulesData.length}`;
    }
    
    const accuracyRate = progressData.totalQuestions > 0 ? 
        (progressData.correctAnswers / progressData.totalQuestions * 100).toFixed(0) : 0;
    animateCounter('accuracyRate', accuracyRate, '%');
    
    const overallProgress = (progressData.completedModules / modulesData.length * 100);
    animateProgressBar('overallProgress', overallProgress);
    
    const progressTextElement = document.getElementById('progressText');
    if (progressTextElement) {
        progressTextElement.textContent = `${overallProgress.toFixed(0)}% Concluído`;
    }
}

// Anima contadores
function animateCounter(elementId, targetValue, suffix = '') {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const startValue = 0;
    const duration = 2000;
    const startTime = performance.now();
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = Math.floor(startValue + (targetValue - startValue) * easeOutQuart);
        
        element.textContent = currentValue + suffix;
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }
    }
    
    requestAnimationFrame(updateCounter);
}

// Anima barra de progresso
function animateProgressBar(elementId, targetWidth) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const startWidth = 0;
    const duration = 1500;
    const startTime = performance.now();
    
    function updateProgress(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
        const currentWidth = startWidth + (targetWidth - startWidth) * easeOutCubic;
        
        element.style.width = `${currentWidth}%`;
        
        if (progress < 1) {
            requestAnimationFrame(updateProgress);
        }
    }
    
    requestAnimationFrame(updateProgress);
}

// Calculadora de juros compostos
function calculateCompoundInterest() {
    const initialValue = parseFloat(document.getElementById('initialValue').value);
    const monthlyRate = parseFloat(document.getElementById('monthlyRate').value) / 100;
    const period = parseInt(document.getElementById('period').value);
    
    if (isNaN(initialValue) || isNaN(monthlyRate) || isNaN(period)) {
        document.getElementById('compoundResult').innerHTML = 'Por favor, preencha todos os campos corretamente.';
        return;
    }
    
    const finalValue = initialValue * Math.pow(1 + monthlyRate, period);
    const totalInterest = finalValue - initialValue;
    
    document.getElementById('compoundResult').innerHTML = `
        <strong>Resultado:</strong><br>
        Valor Final: R$ ${finalValue.toLocaleString('pt-BR', {minimumFractionDigits: 2})}<br>
        Juros Totais: R$ ${totalInterest.toLocaleString('pt-BR', {minimumFractionDigits: 2})}
    `;
}

// Setup do assistente AI
function setupAIAssistant() {
    const aiToggle = document.getElementById('aiAssistantToggle');
    const aiAssistant = document.getElementById('aiAssistant');
    const aiClose = document.getElementById('aiClose');
    const aiInput = document.getElementById('aiInput');
    const aiSend = document.getElementById('aiSend');
    
    // Toggle AI Assistant
    aiToggle.addEventListener('click', () => {
        aiAssistant.classList.toggle('active');
    });
    
    // Close AI Assistant
    aiClose.addEventListener('click', () => {
        aiAssistant.classList.remove('active');
    });
    
    // Send message
    aiSend.addEventListener('click', sendAIMessage);
    aiInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendAIMessage();
        }
    });
}

// Envia mensagem para a AI
function sendAIMessage() {
    const aiInput = document.getElementById('aiInput');
    const message = aiInput.value.trim();
    
    if (!message || isAiTyping) return;
    
    // Adiciona mensagem do usuário
    addAIMessage(message, 'user');
    aiInput.value = '';
    
    // Simula resposta da AI
    isAiTyping = true;
    setTimeout(() => {
        const response = generateAIResponse(message);
        addAIMessage(response, 'bot');
        isAiTyping = false;
    }, 1000 + Math.random() * 2000);
}

// Adiciona mensagem ao chat
function addAIMessage(message, sender) {
    const aiMessages = document.getElementById('aiMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `ai-message ai-message-${sender}`;
    
    if (sender === 'user') {
        messageDiv.innerHTML = `
            <div class="message-avatar">U</div>
            <div class="message-content">
                <p>${message}</p>
            </div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-user-circle"></i>
            </div>
            <div class="message-content">
                <p>${message}</p>
            </div>
        `;
    }
    
    aiMessages.appendChild(messageDiv);
    aiMessages.scrollTop = aiMessages.scrollHeight;
}

// Gera resposta da AI baseada na mensagem
function generateAIResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Respostas sobre educação financeira
    if (lowerMessage.includes('orçamento') || lowerMessage.includes('orcamento')) {
        return 'Um orçamento é fundamental para controlar suas finanças! Comece anotando todas suas receitas e despesas mensais. Recomendo que separe pelo menos 20% da renda para poupança e investimentos.';
    }
    
    if (lowerMessage.includes('investir') || lowerMessage.includes('investimento')) {
        return 'Para começar a investir, primeiro construa sua reserva de emergência (6 meses de gastos). Depois, estude sobre Tesouro Direto, CDBs e fundos de investimento. Diversifique sempre seus investimentos!';
    }
    
    if (lowerMessage.includes('poupança') || lowerMessage.includes('poupar')) {
        return 'A poupança é importante, mas rende pouco. Considere alternativas como Tesouro Selic ou CDBs que rendem mais que a poupança e têm a mesma segurança. O importante é começar a poupar, mesmo que seja pouco!';
    }
    
    if (lowerMessage.includes('dívida') || lowerMessage.includes('divida') || lowerMessage.includes('dever')) {
        return 'Para sair das dívidas: 1) Liste todas as dívidas, 2) Negocie com os credores, 3) Quite primeiro as de juros mais altos, 4) Corte gastos desnecessários, 5) Considere uma renda extra. Não desista!';
    }
    
    if (lowerMessage.includes('cartão') || lowerMessage.includes('credito')) {
        return 'Use o cartão de crédito com responsabilidade! Pague sempre o valor total da fatura para evitar juros. O cartão é uma ferramenta útil, mas pode virar uma armadilha se usado incorretamente.';
    }
    
    if (lowerMessage.includes('módulo') || lowerMessage.includes('curso') || lowerMessage.includes('estudar')) {
        return 'Que bom que quer estudar! Recomendo começar pelo Módulo 1 sobre "Introdução às Finanças Pessoais". Complete os exercícios para fixar o aprendizado e desbloquear os próximos módulos.';
    }
    
    if (lowerMessage.includes('ajuda') || lowerMessage.includes('help')) {
        return 'Estou aqui para te ajudar com educação financeira! Posso tirar dúvidas sobre orçamento, investimentos, poupança, dívidas e muito mais. O que você gostaria de saber?';
    }
    
    if (lowerMessage.includes('obrigad') || lowerMessage.includes('valeu') || lowerMessage.includes('thanks')) {
        return 'Por nada! Fico feliz em ajudar você a melhorar sua vida financeira. Continue estudando e praticando, você está no caminho certo! 😊';
    }
    
    if (lowerMessage.includes('oi') || lowerMessage.includes('olá') || lowerMessage.includes('hello')) {
        return 'Olá! Sou seu assistente de educação financeira! Estou aqui para te ajudar com dúvidas sobre finanças pessoais, investimentos, orçamento e tudo relacionado ao mundo financeiro. Como posso te ajudar hoje?';
    }
    
    // Resposta padrão
    return 'Interessante pergunta! Embora eu esteja sempre aprendendo, posso te ajudar com temas de educação financeira como orçamento, investimentos, poupança e controle de gastos. Você pode reformular sua pergunta ou me perguntar algo específico sobre finanças?';
}

// Abre modal do módulo para estudo
function openModule(moduleId) {
    const module = modulesData.find(m => m.id === moduleId);
    if (!module || !module.unlocked) return;
    
    currentModule = module;
    const modal = document.getElementById('moduleModal');
    const content = document.getElementById('moduleContent');
    
    if (!modal || !content) return;
    
    content.innerHTML = `
        <div class="lesson-content">
            <h2><i class="fas fa-graduation-cap"></i> ${module.title}</h2>
            ${module.lessons[0].content}
            <div style="margin-top: 2rem; text-align: center; display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
                <button class="btn btn-primary" onclick="startExercise(${moduleId})">
                    <i class="fas fa-dumbbell"></i>
                    Fazer Exercícios
                </button>
                <button class="btn btn-secondary" onclick="closeModal()">
                    <i class="fas fa-times"></i>
                    Fechar
                </button>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Inicia exercícios do módulo
function startExercise(moduleId) {
    const module = modulesData.find(m => m.id === moduleId);
    if (!module || !module.unlocked) return;
    
    currentModule = module;
    currentExercise = 0;
    moduleScore = 0;
    userAnswers = [];
    
    closeModal(); // Fecha o modal de conteúdo se estiver aberto
    showExercise();
}

// Mostra exercício atual
function showExercise() {
    const modal = document.getElementById('exerciseModal');
    const content = document.getElementById('exerciseContent');
    
    if (!modal || !content) return;
    
    if (currentExercise >= currentModule.exercises.length) {
        showExerciseResults();
        return;
    }
    
    const exercise = currentModule.exercises[currentExercise];
    
    content.innerHTML = `
        <div class="exercise-content">
            <h3><i class="fas fa-question-circle"></i> Exercício - ${currentModule.title}</h3>
            <div class="question-container">
                <div class="question-text">${exercise.question}</div>
                <div class="options">
                    ${exercise.options.map((option, index) => `
                        <div class="option" onclick="selectOption(${index})">
                            <span style="font-weight: bold; margin-right: 0.5rem;">${String.fromCharCode(65 + index)})</span>
                            ${option}
                        </div>
                    `).join('')}
                </div>
                <div id="feedback" class="feedback" style="display: none;"></div>
            </div>
            <div class="exercise-navigation">
                <div class="question-counter">
                    <i class="fas fa-list-ol"></i>
                    Questão ${currentExercise + 1} de ${currentModule.exercises.length}
                </div>
                <button class="btn btn-primary" id="nextButton" onclick="nextExercise()" disabled>
                    <i class="fas fa-${currentExercise === currentModule.exercises.length - 1 ? 'flag-checkered' : 'arrow-right'}"></i>
                    ${currentExercise === currentModule.exercises.length - 1 ? 'Finalizar' : 'Próxima'}
                </button>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Seleciona uma opção
function selectOption(optionIndex) {
    const options = document.querySelectorAll('.option');
    const exercise = currentModule.exercises[currentExercise];
    const feedback = document.getElementById('feedback');
    const nextButton = document.getElementById('nextButton');
    
    if (!feedback || !nextButton) return;
    
    // Remove seleções anteriores
    options.forEach(opt => {
        opt.classList.remove('selected', 'correct', 'incorrect');
    });
    
    // Marca opção selecionada
    options[optionIndex].classList.add('selected');
    
    // Verifica resposta
    const isCorrect = optionIndex === exercise.correct;
    userAnswers[currentExercise] = {
        selected: optionIndex,
        correct: isCorrect
    };
    
    // Mostra feedback com animação
    setTimeout(() => {
        if (isCorrect) {
            options[optionIndex].classList.add('correct');
            feedback.className = 'feedback correct';
            feedback.innerHTML = `<i class="fas fa-check-circle"></i> <strong>Correto!</strong> ${exercise.explanation}`;
            moduleScore += 20; // 20 pontos por questão correta
            
            // Marca exercício como concluído
            if (!progressData.moduleProgress[currentModule.id].exercisesCompleted) {
                progressData.moduleProgress[currentModule.id].exercisesCompleted = [];
            }
            if (!progressData.moduleProgress[currentModule.id].exercisesCompleted.includes(currentExercise)) {
                progressData.moduleProgress[currentModule.id].exercisesCompleted.push(currentExercise);
            }
            
            // Efeito de celebração
            createCelebrationEffect();
        } else {
            options[optionIndex].classList.add('incorrect');
            options[exercise.correct].classList.add('correct');
            feedback.className = 'feedback incorrect';
            feedback.innerHTML = `<i class="fas fa-times-circle"></i> <strong>Incorreto.</strong> ${exercise.explanation}`;
        }
        
        feedback.style.display = 'block';
        nextButton.disabled = false;
        
        // Desabilita outras opções
        options.forEach(opt => {
            opt.style.pointerEvents = 'none';
        });
    }, 300);
}

// Efeito de celebração
function createCelebrationEffect() {
    const colors = ['#667eea', '#764ba2', '#10b981', '#f59e0b'];
    
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = '-10px';
            confetti.style.zIndex = '9999';
            confetti.style.borderRadius = '50%';
            confetti.style.pointerEvents = 'none';
            
            document.body.appendChild(confetti);
            
            const animation = confetti.animate([
                { transform: 'translateY(-10px) rotate(0deg)', opacity: 1 },
                { transform: `translateY(100vh) rotate(${Math.random() * 360}deg)`, opacity: 0 }
            ], {
                duration: 3000,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            });
            
            animation.onfinish = () => confetti.remove();
        }, i * 100);
    }
}

// Próximo exercício
function nextExercise() {
    currentExercise++;
    showExercise();
}

// Mostra resultados dos exercícios
function showExerciseResults() {
    const content = document.getElementById('exerciseContent');
    if (!content) return;
    
    const correctAnswers = userAnswers.filter(answer => answer.correct).length;
    const totalQuestions = currentModule.exercises.length;
    const percentage = (correctAnswers / totalQuestions * 100).toFixed(0);
    const passed = moduleScore >= currentModule.requiredScore;
    
    // Atualiza progresso
    progressData.moduleProgress[currentModule.id].score = Math.max(
        progressData.moduleProgress[currentModule.id].score, 
        moduleScore
    );
    progressData.moduleProgress[currentModule.id].attempts++;
    
    if (passed && !progressData.moduleProgress[currentModule.id].completed) {
        progressData.moduleProgress[currentModule.id].completed = true;
        progressData.completedModules++;
        progressData.totalScore += moduleScore;
    }
    
    progressData.totalQuestions += totalQuestions;
    progressData.correctAnswers += correctAnswers;
    
    saveProgress();
    updateModuleUnlockStatus();
    
    const resultIcon = passed ? '🎉' : '📚';
    
    content.innerHTML = `
        <div class="exercise-content">
            <h3><i class="fas fa-chart-bar"></i> Resultados - ${currentModule.title}</h3>
            <div class="question-container">
                <div style="text-align: center; padding: 2rem;">
                    <div style="font-size: 5rem; margin-bottom: 1rem; animation: bounce 1s ease-in-out;">
                        ${resultIcon}
                    </div>
                    <h4 style="margin-bottom: 1rem; color: var(--${passed ? 'success' : 'warning'}); font-size: 1.5rem;">
                        ${passed ? '🎊 Parabéns! Módulo Concluído! 🎊' : '💪 Continue Estudando! 💪'}
                    </h4>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin: 2rem 0;">
                        <div style="background: var(--surface); padding: 1rem; border-radius: var(--border-radius); border: 1px solid var(--border);">
                            <div style="font-size: 2rem; font-weight: bold; color: var(--primary-color);">${correctAnswers}/${totalQuestions}</div>
                            <div style="font-size: 0.9rem; color: var(--text-secondary);">Acertos</div>
                        </div>
                        <div style="background: var(--surface); padding: 1rem; border-radius: var(--border-radius); border: 1px solid var(--border);">
                            <div style="font-size: 2rem; font-weight: bold; color: var(--primary-color);">${percentage}%</div>
                            <div style="font-size: 0.9rem; color: var(--text-secondary);">Taxa de Acerto</div>
                        </div>
                        <div style="background: var(--surface); padding: 1rem; border-radius: var(--border-radius); border: 1px solid var(--border);">
                            <div style="font-size: 2rem; font-weight: bold; color: var(--primary-color);">${moduleScore}/100</div>
                            <div style="font-size: 0.9rem; color: var(--text-secondary);">Pontuação</div>
                        </div>
                    </div>
                    <div style="background: var(--surface); padding: 1rem; border-radius: var(--border-radius); margin: 1rem 0; border: 1px solid var(--border);">
                        <strong>Necessário para passar:</strong> ${currentModule.requiredScore}/100 pontos
                    </div>
                    ${!passed ? `
                        <div style="background: rgba(245, 158, 11, 0.1); color: var(--warning); padding: 1rem; border-radius: var(--border-radius); margin: 1rem 0; border: 1px solid var(--warning);">
                            <i class="fas fa-info-circle"></i>
                            Você precisa de pelo menos ${currentModule.requiredScore} pontos para passar. 
                            Estude o conteúdo novamente e tente outra vez!
                        </div>
                    ` : `
                        <div style="background: rgba(16, 185, 129, 0.1); color: var(--success); padding: 1rem; border-radius: var(--border-radius); margin: 1rem 0; border: 1px solid var(--success);">
                            <i class="fas fa-trophy"></i>
                            Excelente! Você desbloqueou o próximo módulo!
                        </div>
                    `}
                </div>
            </div>
            <div class="exercise-navigation">
                <button class="btn btn-secondary" onclick="closeExerciseModal()">
                    <i class="fas fa-home"></i>
                    Voltar ao Início
                </button>
                ${!passed ? `
                    <button class="btn btn-primary" onclick="startExercise(${currentModule.id})">
                        <i class="fas fa-redo"></i>
                        Tentar Novamente
                    </button>
                ` : `
                    <button class="btn btn-primary" onclick="closeExerciseModal(); showPage('modules')">
                        <i class="fas fa-arrow-right"></i>
                        Próximo Módulo
                    </button>
                `}
            </div>
        </div>
    `;
    
    // Efeito especial se passou
    if (passed) {
        createCelebrationEffect();
    }
    
    // Atualiza interface após um pequeno delay
    setTimeout(() => {
        renderModules();
        updateDashboard();
    }, 500);
}

// Fecha modal do módulo
function closeModal() {
    const modal = document.getElementById('moduleModal');
    if (modal) {
        modal.style.display = 'none';
    }
    document.body.style.overflow = 'auto';
}

// Fecha modal de exercícios
function closeExerciseModal() {
    const modal = document.getElementById('exerciseModal');
    if (modal) {
        modal.style.display = 'none';
    }
    document.body.style.overflow = 'auto';
}

// Configuração da navegação
function setupNavigation() {
    const menuItems = document.querySelectorAll('.menu-item[data-page]');
    
    // Click nos menu items
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetPage = item.getAttribute('data-page');
            if (targetPage) {
                showPage(targetPage);
            }
        });
    });
    
    // Click no logo
    const logo = document.querySelector('.logo');
    if (logo) {
        logo.addEventListener('click', () => {
            showPage('home');
        });
    }
}

// Animações no scroll
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    // Observa elementos com animação
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });
}

// Fecha modais ao clicar fora
window.addEventListener('click', (e) => {
    const moduleModal = document.getElementById('moduleModal');
    const exerciseModal = document.getElementById('exerciseModal');
    
    if (e.target === moduleModal) {
        closeModal();
    }
    if (e.target === exerciseModal) {
        closeExerciseModal();
    }
});

// Reset do progresso (para desenvolvimento/teste)
function resetProgress() {
    if (confirm('Tem certeza que deseja resetar todo o progresso? Esta ação não pode ser desfeita.')) {
        localStorage.removeItem('financeEduProgress');
        location.reload();
    }
}

// Adiciona botão de reset no console para desenvolvimento
console.log('🚀 Financezani carregado com sucesso!');
console.log('💡 Para resetar o progresso, digite: resetProgress()');
console.log('🤖 Assistente AI ativado!');