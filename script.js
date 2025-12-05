class TerminalConsole {
    constructor() {
        this.output = document.getElementById('outputContent');
        this.input = document.getElementById('commandInput');
        this.history = [];
        this.historyIndex = -1;
        this.isRunning = false;
        this.sessionStart = new Date();
        this.theme = localStorage.getItem('theme') || 'dark';
        
        this.init();
    }

    init() {
        this.setTheme(this.theme);
        this.setupEventListeners();
        this.updateClocks();
        this.updateStats();
        this.printWelcome();
    }

    setupEventListeners() {
        // Execute command
        document.getElementById('executeBtn').addEventListener('click', () => this.executeCommand());
        this.input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.executeCommand();
        });

        // Command history
        this.input.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                this.navigateHistory(-1);
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                this.navigateHistory(1);
            }
        });

        // Control buttons
        document.getElementById('startBtn').addEventListener('click', () => this.startBot());
        document.getElementById('stopBtn').addEventListener('click', () => this.stopBot());
        document.getElementById('restartBtn2').addEventListener('click', () => this.restartBot());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartConsole());
        
        // Quick commands
        document.querySelectorAll('.cmd-quick').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cmd = e.currentTarget.dataset.cmd;
                this.input.value = cmd;
                this.executeCommand();
            });
        });

        // UI buttons
        document.getElementById('clearBtn').addEventListener('click', () => this.clearConsole());
        document.getElementById('copyBtn').addEventListener('click', () => this.copyOutput());
        document.getElementById('saveBtn').addEventListener('click', () => this.saveLogs());
        document.getElementById('fullscreenBtn').addEventListener('click', () => this.toggleFullscreen());
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Tabs
        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Auto-focus input
        document.addEventListener('click', () => {
            this.input.focus();
        });
    }

    executeCommand() {
        const cmd = this.input.value.trim();
        if (!cmd) return;

        // Add to history
        this.history.push(cmd);
        this.historyIndex = this.history.length;

        // Display command
        this.printCommand(cmd);

        // Process command
        this.processCommand(cmd);

        // Clear input
        this.input.value = '';
        
        // Scroll to bottom
        this.scrollToBottom();
    }

    printCommand(cmd) {
        const html = `<div class="command">
            <div class="command-input">$ ${cmd}</div>
        </div>`;
        this.output.innerHTML += html;
    }

    printOutput(text, type = 'output') {
        const color = type === 'error' ? 'var(--danger)' : 
                     type === 'success' ? 'var(--success)' : 
                     type === 'warning' ? 'var(--warning)' : '#00ffff';
        
        const html = `<div class="command-output" style="color: ${color}">${text}</div>`;
        this.output.innerHTML += html;
    }

    processCommand(cmd) {
        // Simulate processing delay
        setTimeout(() => {
            const cmdLower = cmd.toLowerCase();
            
            switch(cmdLower) {
                case 'help':
                    this.printOutput(`
╔═══════════════════════════════════════════╗
║             Comandos Disponibles          ║
╠═══════════════════════════════════════════╣
║ help              - Muestra esta ayuda    ║
║ clear             - Limpia la consola     ║
║ status            - Estado del bot        ║
║ start             - Inicia el bot         ║
║ stop              - Detiene el bot        ║
║ restart           - Reinicia el bot       ║
║ update            - Actualiza desde git   ║
║ install           - Instala dependencias  ║
║ logs              - Muestra logs          ║
║ uptime            - Tiempo activo         ║
║ ping              - Test de conexión      ║
║ ls                - Listar archivos       ║
║ pwd               - Directorio actual     ║
║ whoami            - Información usuario   ║
╚═══════════════════════════════════════════╝
`, 'output');
                    break;

                case 'clear':
                    this.clearConsole();
                    break;

                case 'status':
                    this.showStatus();
                    break;

                case 'start':
                    this.startBot();
                    break;

                case 'stop':
                    this.stopBot();
                    break;

                case 'restart':
                    this.restartBot();
                    break;

                case 'update':
                    this.simulateProcess('git pull', '✓ Repositorio actualizado desde GitHub');
                    break;

                case 'install':
                    this.simulateProcess('npm install', '✓ Dependencias instaladas correctamente');
                    break;

                case 'logs':
                    this.printOutput(`
[2024-12-06 12:30:45] INFO: Bot iniciado
[2024-12-06 12:31:10] INFO: Conectado a WhatsApp
[2024-12-06 12:35:22] INFO: Mensaje recibido de +519...
[2024-12-06 12:40:15] INFO: Comando !ping ejecutado
[2024-12-06 12:45:33] INFO: 5 usuarios activos
`, 'output');
                    break;

                case 'uptime':
                    const uptime = this.getUptime();
                    this.printOutput(`⏱️  Tiempo activo: ${uptime}`, 'success');
                    break;

                case 'ping':
                    this.printOutput('🏓 pong! (Latencia: 42ms)', 'success');
                    break;

                case 'ls':
                case 'ls -la':
                    this.printOutput(`
total 256
drwxr-xr-x  8 craxker staff   256 Dec  6 12:00 .
drwxr-xr-x  3 craxker staff    96 Dec  5 11:45 ..
-rw-r--r--  1 craxker staff  2.3K Dec  6 11:50 index.js
-rw-r--r--  1 craxker staff  1.5K Dec  6 11:50 package.json
-rw-r--r--  1 craxker staff  8.5K Dec  6 11:50 README.md
drwxr-xr-x  5 craxker staff   160 Dec  6 11:50 handlers/
drwxr-xr-x  4 craxker staff   128 Dec  6 11:50 commands/
drwxr-xr-x  3 craxker staff    96 Dec  6 11:50 lib/
-rw-r--r--  1 craxker staff   150 Dec  6 11:50 .env.example
`, 'output');
                    break;

                case 'pwd':
                    this.printOutput('/home/craxker/mao-chan-bot', 'output');
                    break;

                case 'whoami':
                    this.printOutput(`
Usuario: craxker-hero
Proyecto: Mao-Chan WhatsApp Bot
Host: Vercel 24/7
Node.js: v18.17.0
Status: ${this.isRunning ? '🟢 En ejecución' : '🔴 Detenido'}
`, 'output');
                    break;

                case 'node .':
                case 'npm start':
                    this.startBot();
                    break;

                default:
                    if (cmd.startsWith('echo ')) {
                        this.printOutput(cmd.substring(5), 'output');
                    } else if (cmd.startsWith('cd ')) {
                        this.printOutput(`📁 Cambiando a: ${cmd.substring(3)}`, 'output');
                    } else {
                        this.printOutput(`❌ Comando no encontrado: ${cmd}\n💡 Escribe 'help' para ver comandos disponibles`, 'error');
                    }
            }
        }, 300);
    }

    simulateProcess(process, successMsg) {
        this.printOutput(`🔄 Ejecutando: ${process}...`, 'warning');
        
        let dots = 0;
        const interval = setInterval(() => {
            const loading = '.'.repeat(dots % 4);
            const lastOutput = this.output.lastElementChild;
            if (lastOutput) {
                lastOutput.textContent = `🔄 Ejecutando: ${process}${loading}`;
            }
            dots++;
        }, 500);

        setTimeout(() => {
            clearInterval(interval);
            this.printOutput(successMsg, 'success');
        }, 2000);
    }

    startBot() {
        if (this.isRunning) {
            this.printOutput('⚠️ El bot ya está en ejecución', 'warning');
            return;
        }

        this.printOutput('🚀 Iniciando Mao-Chan Bot...', 'warning');
        this.isRunning = true;
        
        setTimeout(() => {
            this.printOutput('✅ Bot iniciado correctamente!', 'success');
            this.updateStatus('En ejecución', 'success');
            this.updateStats();
        }, 1500);
    }

    stopBot() {
        if (!this.isRunning) {
            this.printOutput('⚠️ El bot no está en ejecución', 'warning');
            return;
        }

        this.printOutput('🛑 Deteniendo bot...', 'warning');
        this.isRunning = false;
        
        setTimeout(() => {
            this.printOutput('✅ Bot detenido correctamente', 'success');
            this.updateStatus('Detenido', 'danger');
            this.updateStats();
        }, 1000);
    }

    restartBot() {
        this.printOutput('🔄 Reiniciando bot...', 'warning');
        this.stopBot();
        setTimeout(() => {
            this.startBot();
        }, 2000);
    }

    restartConsole() {
        this.printOutput('🔄 Reiniciando consola...', 'warning');
        setTimeout(() => {
            this.clearConsole();
            this.printWelcome();
            this.printOutput('✅ Consola reiniciada', 'success');
        }, 1000);
    }

    showStatus() {
        const status = this.isRunning ? '🟢 EN EJECUCIÓN' : '🔴 DETENIDO';
        const uptime = this.getUptime();
        
        this.printOutput(`
┌─────────────────────────────────┐
│       ESTADO DEL BOT            │
├─────────────────────────────────┤
│ Estado:    ${status}           │
│ Uptime:    ${uptime}           │
│ RAM:       ${this.getRandomRam()}       │
│ CPU:       ${this.getRandomCpu()}%      │
│ Usuarios:  ${this.getRandomUsers()}     │
│ Host:      Vercel 24/7          │
└─────────────────────────────────┘
`, 'output');
    }

    clearConsole() {
        this.output.innerHTML = '';
    }

    navigateHistory(direction) {
        if (this.history.length === 0) return;
        
        this.historyIndex = Math.max(-1, Math.min(this.history.length - 1, this.historyIndex + direction));
        
        if (this.historyIndex >= 0) {
            this.input.value = this.history[this.historyIndex];
        } else {
            this.input.value = '';
        }
    }

    scrollToBottom() {
        const consoleOutput = document.getElementById('consoleOutput');
        consoleOutput.scrollTop = consoleOutput.scrollHeight;
    }

    printWelcome() {
        const welcome = document.querySelector('.welcome');
        if (welcome) {
            welcome.style.display = 'block';
        }
    }

    updateClocks() {
        const updateTime = () => {
            const now = new Date();
            const timeStr = now.toLocaleTimeString('es-ES', { hour12: false });
            document.getElementById('currentTime').textContent = timeStr;
            document.getElementById('welcomeTime').textContent = timeStr;
        };
        
        updateTime();
        setInterval(updateTime, 1000);
    }

    updateStats() {
        // Update uptime
        const uptime = this.getUptime();
        document.getElementById('uptimeStat').textContent = uptime;
        
        // Update RAM
        document.getElementById('ramStat').textContent = this.getRandomRam();
        
        // Update CPU
        document.getElementById('cpuStat').textContent = this.getRandomCpu() + '%';
        
        // Update online users
        document.getElementById('onlineStat').textContent = this.isRunning ? this.getRandomUsers() : '0';
        
        // Update status
        const status = this.isRunning ? '● En ejecución' : '● Detenido';
        const statusColor = this.isRunning ? 'var(--success)' : 'var(--danger)';
        document.getElementById('welcomeStatus').textContent = status;
        document.getElementById('welcomeStatus').style.color = statusColor;
        document.getElementById('botStatus').textContent = this.isRunning ? 'En ejecución' : 'Detenido';
    }

    getUptime() {
        const now = new Date();
        const diff = now - this.sessionStart;
        const hours = Math.floor(diff / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    getRandomRam() {
        const ram = this.isRunning ? (Math.random() * 150 + 50) : 0;
        return `${ram.toFixed(1)} MB`;
    }

    getRandomCpu() {
        const cpu = this.isRunning ? (Math.random() * 40 + 5) : 0;
        return cpu.toFixed(1);
    }

    getRandomUsers() {
        return this.isRunning ? Math.floor(Math.random() * 50 + 1).toString() : '0';
    }

    updateStatus(text, type) {
        const statusEl = document.getElementById('botStatus');
        statusEl.textContent = text;
        statusEl.style.color = type === 'success' ? 'var(--success)' : 'var(--danger)';
    }

    toggleTheme() {
        const newTheme = this.theme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    }

    setTheme(theme) {
        this.theme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        const icon = document.querySelector('#themeToggle i');
        icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }

    copyOutput() {
        const text = this.output.innerText;
        navigator.clipboard.writeText(text).then(() => {
            this.printOutput('✓ Salida copiada al portapapeles', 'success');
        });
    }

    saveLogs() {
        const logs = this.output.innerText;
        const blob = new Blob([logs], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bot-console-${new Date().toISOString().slice(0,10)}.log`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.printOutput('✓ Logs guardados como archivo', 'success');
    }

    switchTab(tabName) {
        // In a real implementation, this would switch between different views
        this.printOutput(`Cambiando a pestaña: ${tabName}`, 'output');
    }
}

// Initialize console when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.consoleApp = new TerminalConsole();
    
    // Start updating stats every 5 seconds
    setInterval(() => window.consoleApp.updateStats(), 5000);
});
