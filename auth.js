// ==========================================
// SISTEMA DE AUTENTICAÇÃO COM 2FA
// ==========================================

class AuthManager {
    constructor() {
      this.users = this.loadUsers();
      this.currentUser = this.loadCurrentUser();
      this.initializeDefaultUsers();
    }
  
    // Inicializar usuários padrão
    initializeDefaultUsers() {
      if (this.users.length === 0) {
        this.users = [
          {
            id: 1,
            username: 'admin',
            email: 'admin@luxurycars.com',
            password: this.hashPassword('admin123'),
            twoFACode: '123456',
            twoFAEnabled: true,
            createdAt: new Date().toISOString()
          },
          {
            id: 2,
            username: 'user',
            email: 'user@luxurycars.com',
            password: this.hashPassword('user123'),
            twoFACode: '654321',
            twoFAEnabled: true,
            createdAt: new Date().toISOString()
          }
        ];
        this.saveUsers();
      }
    }
  
    // Hash simples de senha (em produção, usar bcrypt ou similar)
    hashPassword(password) {
      let hash = 0;
      for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
      }
      return Math.abs(hash).toString(16);
    }
  
    // Validar login
    login(username, password) {
      const user = this.users.find(u => u.username === username);
      
      if (!user) {
        return { success: false, message: 'Usuário não encontrado' };
      }
  
      if (user.password !== this.hashPassword(password)) {
        return { success: false, message: 'Senha incorreta' };
      }
  
      // Gerar código 2FA aleatório
      const twoFACode = this.generateTwoFACode();
      user.twoFACode = twoFACode;
      this.saveUsers();
  
      // Armazenar usuário em sessão temporária
      sessionStorage.setItem('tempUser', JSON.stringify({
        id: user.id,
        username: user.username,
        email: user.email
      }));
  
      return { 
        success: true, 
        message: 'Login bem-sucedido. Verifique seu código 2FA.',
        userId: user.id,
        twoFACode: twoFACode // Em produção, enviar por email/SMS
      };
    }
  
    // Verificar código 2FA
    verify2FA(userId, code) {
      const user = this.users.find(u => u.id === userId);
      
      if (!user) {
        return { success: false, message: 'Usuário não encontrado' };
      }
  
      if (user.twoFACode !== code) {
        return { success: false, message: 'Código 2FA inválido' };
      }
  
      // Criar sessão autenticada
      const session = {
        userId: user.id,
        username: user.username,
        email: user.email,
        loginTime: new Date().toISOString(),
        sessionToken: this.generateSessionToken()
      };
  
      this.currentUser = session;
      this.saveCurrentUser();
      sessionStorage.removeItem('tempUser');
  
      return { 
        success: true, 
        message: 'Autenticação 2FA bem-sucedida!',
        user: session
      };
    }
  
    // Gerar código 2FA
    generateTwoFACode() {
      return Math.floor(100000 + Math.random() * 900000).toString();
    }
  
    // Gerar token de sessão
    generateSessionToken() {
      return Math.random().toString(36).substr(2) + Date.now().toString(36);
    }
  
    // Logout
    logout() {
      this.currentUser = null;
      this.saveCurrentUser();
      sessionStorage.removeItem('tempUser');
      return { success: true, message: 'Logout realizado com sucesso' };
    }
  
    // Registrar novo usuário
    register(username, email, password) {
      // Validar se usuário já existe
      if (this.users.find(u => u.username === username)) {
        return { success: false, message: 'Usuário já existe' };
      }
  
      if (this.users.find(u => u.email === email)) {
        return { success: false, message: 'Email já cadastrado' };
      }
  
      // Validar senha
      if (password.length < 6) {
        return { success: false, message: 'Senha deve ter no mínimo 6 caracteres' };
      }
  
      const newUser = {
        id: this.users.length + 1,
        username,
        email,
        password: this.hashPassword(password),
        twoFACode: this.generateTwoFACode(),
        twoFAEnabled: true,
        createdAt: new Date().toISOString()
      };
  
      this.users.push(newUser);
      this.saveUsers();
  
      return { 
        success: true, 
        message: 'Usuário registrado com sucesso!',
        user: {
          id: newUser.id,
          username: newUser.username,
          email: newUser.email
        }
      };
    }
  
    // Verificar se está autenticado
    isAuthenticated() {
      return this.currentUser !== null && this.currentUser.sessionToken;
    }
  
    // Obter usuário atual
    getCurrentUser() {
      return this.currentUser;
    }
  
    // Salvar usuários no LocalStorage
    saveUsers() {
      localStorage.setItem('users', JSON.stringify(this.users));
    }
  
    // Carregar usuários do LocalStorage
    loadUsers() {
      const data = localStorage.getItem('users');
      return data ? JSON.parse(data) : [];
    }
  
    // Salvar usuário atual no LocalStorage
    saveCurrentUser() {
      if (this.currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
      } else {
        localStorage.removeItem('currentUser');
      }
    }
  
    // Carregar usuário atual do LocalStorage
    loadCurrentUser() {
      const data = localStorage.getItem('currentUser');
      return data ? JSON.parse(data) : null;
    }
  }
  
  // Instância global do gerenciador de autenticação
  const authManager = new AuthManager();
  