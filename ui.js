// ==========================================
// GERENCIAMENTO DA INTERFACE DO USUÁRIO
// ==========================================

class UIManager {
    constructor() {
      this.init();
    }
  
    init() {
      this.checkAuthStatus();
      this.attachEventListeners();
    }
  
    // Verificar status de autenticação e redirecionar
    checkAuthStatus() {
      const path = window.location.pathname;
      const currentPage = path.split('/').pop() || 'index.html';
      const isAuthenticated = authManager.isAuthenticated();
      const isTempUser = sessionStorage.getItem('userId') !== null;
  
      // Se não estiver autenticado e não for um usuário temporário tentando fazer 2FA
      if (!isAuthenticated && !isTempUser && currentPage !== 'index.html' && currentPage !== '') {
        window.location.href = 'index.html';
      }
  
      // Se já estiver autenticado e tentar acessar login ou 2FA
      if (isAuthenticated && (currentPage === 'index.html' || currentPage === 'twofa.html')) {
        window.location.href = 'dashboard.html';
      }
    }
  
    // Anexar listeners de eventos
    attachEventListeners() {
      // Login
      const loginForm = document.getElementById('loginForm');
      if (loginForm) {
        loginForm.addEventListener('submit', (e) => this.handleLogin(e));
      }
  
      // Registro
      const registerForm = document.getElementById('registerForm');
      if (registerForm) {
        registerForm.addEventListener('submit', (e) => this.handleRegister(e));
      }
  
      // 2FA
      const twoFAForm = document.getElementById('twoFAForm');
      if (twoFAForm) {
        twoFAForm.addEventListener('submit', (e) => this.handleTwoFA(e));
      }
  
      // Logout
      const logoutBtn = document.getElementById('logoutBtn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => this.handleLogout());
      }
  
      // Carrinho
      const checkoutBtn = document.getElementById('checkoutBtn');
      if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => this.handleCheckout());
      }
  
      // Atualizar informações do usuário
      this.updateUserInfo();
      this.updateCartCount();
    }
  
    // Manipular login
    handleLogin(e) {
      e.preventDefault();
  
      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value.trim();
  
      if (!username || !password) {
        this.showAlert('Por favor, preencha todos os campos', 'error');
        return;
      }
  
      const result = authManager.login(username, password);
  
      if (result.success) {
        this.showAlert(result.message, 'success');
        
        // Armazenar ID do usuário para 2FA
        sessionStorage.setItem('userId', result.userId);
        
        // Mostrar código 2FA (em produção, seria enviado por email/SMS)
        console.log('Código 2FA:', result.twoFACode);
        alert('Seu código 2FA é: ' + result.twoFACode);
        
        setTimeout(() => {
          window.location.href = 'twofa.html';
        }, 500);
      } else {
        this.showAlert(result.message, 'error');
      }
    }
  
    // Manipular registro
    handleRegister(e) {
      e.preventDefault();
  
      const username = document.getElementById('regUsername').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const password = document.getElementById('regPassword').value.trim();
      const confirmPassword = document.getElementById('regConfirmPassword').value.trim();
  
      if (!username || !email || !password || !confirmPassword) {
        this.showAlert('Por favor, preencha todos os campos', 'error');
        return;
      }
  
      if (password !== confirmPassword) {
        this.showAlert('As senhas não coincidem', 'error');
        return;
      }
  
      const result = authManager.register(username, email, password);
  
      if (result.success) {
        this.showAlert(result.message, 'success');
        document.getElementById('registerForm').reset();
        
        setTimeout(() => {
          document.getElementById('registerTab').click();
        }, 1500);
      } else {
        this.showAlert(result.message, 'error');
      }
    }
  
    // Manipular 2FA
    handleTwoFA(e) {
      e.preventDefault();
  
      const code = document.getElementById('twoFACode').value.trim();
      const userId = parseInt(sessionStorage.getItem('userId'));
  
      if (!code || code.length !== 6) {
        this.showAlert('Por favor, insira um código de 6 dígitos', 'error');
        return;
      }
  
      const result = authManager.verify2FA(userId, code);
  
      if (result.success) {
        this.showAlert(result.message, 'success');
        
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 1500);
      } else {
        this.showAlert(result.message, 'error');
      }
    }
  
    // Manipular logout
    handleLogout() {
      if (confirm('Tem certeza que deseja sair?')) {
        authManager.logout();
        window.location.href = 'index.html';
      }
    }
  
    // Manipular checkout
    handleCheckout() {
      if (vehicleManager.getCart().length === 0) {
        this.showAlert('Carrinho vazio', 'warning');
        return;
      }
  
      const result = vehicleManager.checkout();
  
      if (result.success) {
        this.showAlert(result.message, 'success');
        
        // Mostrar detalhes do pedido
        this.showOrderModal(result.order);
        
        // Atualizar interface
        setTimeout(() => {
          this.renderCart();
          this.updateCartCount();
        }, 1000);
      } else {
        this.showAlert(result.message, 'error');
      }
    }
  
    // Mostrar modal de pedido
    showOrderModal(order) {
      const modal = document.getElementById('orderModal');
      if (!modal) return;
  
      const itemsList = order.items.map(item => 
        `<li>${item.name} - R$ ${item.price.toLocaleString('pt-BR')}</li>`
      ).join('');
  
      const content = `
        <div class="modal-header">
          <h2 class="modal-title">Pedido Confirmado</h2>
          <button class="modal-close" onclick="uiManager.closeModal('orderModal')">&times;</button>
        </div>
        <div class="modal-body">
          <p><strong>ID do Pedido:</strong> ${order.id}</p>
          <p><strong>Data:</strong> ${new Date(order.createdAt).toLocaleDateString('pt-BR')}</p>
          <p><strong>Status:</strong> ${order.status}</p>
          <p><strong>Entrega Estimada:</strong> ${new Date(order.estimatedDelivery).toLocaleDateString('pt-BR')}</p>
          <h3 style="color: var(--secondary-color); margin-top: 20px;">Itens:</h3>
          <ul style="color: #999; margin-left: 20px;">
            ${itemsList}
          </ul>
          <p style="margin-top: 20px; font-size: 20px;"><strong>Total: R$ ${order.total.toLocaleString('pt-BR')}</strong></p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" onclick="uiManager.closeModal('orderModal')">Fechar</button>
        </div>
      `;
  
      modal.querySelector('.modal-content').innerHTML = content;
      this.openModal('orderModal');
    }
  
    // Atualizar informações do usuário
    updateUserInfo() {
      const userInfo = document.getElementById('userInfo');
      const userAvatar = document.getElementById('userAvatar');
  
      if (userInfo && authManager.isAuthenticated()) {
        const user = authManager.getCurrentUser();
        userInfo.textContent = user.username;
        
        if (userAvatar) {
          userAvatar.textContent = user.username.charAt(0).toUpperCase();
        }
      }
    }
  
    // Atualizar contador do carrinho
    updateCartCount() {
      const cartCount = document.getElementById('cartCount');
      if (cartCount) {
        const count = vehicleManager.getCartCount();
        cartCount.textContent = count;
        cartCount.style.display = count > 0 ? 'inline-block' : 'none';
      }
    }
  
    // Renderizar catálogo de veículos
    renderVehicles() {
      const container = document.getElementById('vehiclesGrid');
      if (!container) return;
  
      const vehicles = vehicleManager.getAllVehicles();
      
      container.innerHTML = vehicles.map(vehicle => `
        <div class="vehicle-card">
          <div class="vehicle-image">
   <img src="${vehicle.image}" alt="${vehicle.name}">
</div>
          <div class="vehicle-info">
            <div class="vehicle-name">${vehicle.name}</div>
            <div class="vehicle-brand">${vehicle.brand} ${vehicle.year}</div>
            <div class="vehicle-specs">
              <div><strong>Potência:</strong> ${vehicle.power}</div>
              <div><strong>Aceleração:</strong> ${vehicle.acceleration}</div>
              <div><strong>Velocidade:</strong> ${vehicle.topSpeed}</div>
              <div><strong>Descrição:</strong> ${vehicle.description}</div>
            </div>
            <div class="vehicle-price">R$ ${vehicle.price.toLocaleString('pt-BR')}</div>
            <div class="vehicle-actions">
              <button class="btn-small btn-buy" onclick="uiManager.addToCart(${vehicle.id})">Comprar</button>
              <button class="btn-small btn-details" onclick="uiManager.showVehicleDetails(${vehicle.id})">Detalhes</button>
            </div>
          </div>
        </div>
      `).join('');
    }
  
    // Mostrar detalhes do veículo
    showVehicleDetails(vehicleId) {
      const vehicle = vehicleManager.getVehicleById(vehicleId);
      if (!vehicle) return;
  
      const modal = document.getElementById('vehicleModal');
      if (!modal) return;
  
      const content = `
        <div class="modal-header">
          <h2 class="modal-title">${vehicle.name}</h2>
          <button class="modal-close" onclick="uiManager.closeModal('vehicleModal')">&times;</button>
        </div>
        <div class="modal-body">
          <div style="text-align: center; font-size: 80px; margin-bottom: 20px;">${vehicle.image}</div>
          <p><strong>Marca:</strong> ${vehicle.brand}</p>
          <p><strong>Ano:</strong> ${vehicle.year}</p>
          <p><strong>Potência:</strong> ${vehicle.power}</p>
          <p><strong>Aceleração:</strong> ${vehicle.acceleration}</p>
          <p><strong>Velocidade Máxima:</strong> ${vehicle.topSpeed}</p>
          <p><strong>Descrição:</strong> ${vehicle.description}</p>
          <p style="font-size: 24px; color: var(--secondary-color); margin-top: 20px;"><strong>R$ ${vehicle.price.toLocaleString('pt-BR')}</strong></p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="uiManager.closeModal('vehicleModal')">Fechar</button>
          <button class="btn btn-primary" onclick="uiManager.addToCart(${vehicle.id})">Adicionar ao Carrinho</button>
        </div>
      `;
  
      modal.querySelector('.modal-content').innerHTML = content;
      this.openModal('vehicleModal');
    }
  
    // Adicionar ao carrinho
    addToCart(vehicleId) {
      const result = vehicleManager.addToCart(vehicleId);
      this.showAlert(result.message, result.success ? 'success' : 'error');
      
      if (result.success) {
        this.updateCartCount();
      }
    }
  
    // Renderizar carrinho
    renderCart() {
      const container = document.getElementById('cartItems');
      const cartEmpty = document.getElementById('cartEmpty');
      const cartSummary = document.getElementById('cartSummary');
      const cartTotal = document.getElementById('cartTotal');
      const checkoutBtn = document.getElementById('checkoutBtn');
  
      if (!container) return;
  
      const cart = vehicleManager.getCart();
  
      if (cart.length === 0) {
        container.innerHTML = '';
        if (cartEmpty) cartEmpty.style.display = 'block';
        if (cartSummary) cartSummary.style.display = 'none';
        if (checkoutBtn) checkoutBtn.disabled = true;
        return;
      }
  
      if (cartEmpty) cartEmpty.style.display = 'none';
      if (cartSummary) cartSummary.style.display = 'block';
      if (checkoutBtn) checkoutBtn.disabled = false;
  
      container.innerHTML = cart.map(item => `
        <div class="cart-item">
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">${item.brand}</div>
          </div>
          <div style="font-weight: bold; color: var(--secondary-color);">R$ ${item.price.toLocaleString('pt-BR')}</div>
          <button class="cart-item-remove" onclick="uiManager.removeFromCart(${item.id})">Remover</button>
        </div>
      `).join('');
  
      if (cartTotal) {
        cartTotal.textContent = `Total: R$ ${vehicleManager.getCartTotal().toLocaleString('pt-BR')}`;
      }
    }
  
    // Remover do carrinho
    removeFromCart(vehicleId) {
      vehicleManager.removeFromCart(vehicleId);
      this.showAlert('Veículo removido do carrinho', 'success');
      this.renderCart();
      this.updateCartCount();
    }
  
    // Renderizar pedidos do usuário
    renderOrders() {
      const container = document.getElementById('ordersContainer');
      if (!container) return;
  
      const orders = vehicleManager.getUserOrders();
  
      if (orders.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999; padding: 40px;">Nenhum pedido realizado ainda.</p>';
        return;
      }
  
      container.innerHTML = orders.map(order => `
        <div class="cart-container">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
            <div>
              <h3 style="color: var(--secondary-color); margin-bottom: 5px;">Pedido #${order.id}</h3>
              <p style="color: #999; font-size: 12px;">Data: ${new Date(order.createdAt).toLocaleDateString('pt-BR')}</p>
            </div>
            <div style="text-align: right;">
              <p style="color: var(--secondary-color); font-weight: bold; margin-bottom: 5px;">R$ ${order.total.toLocaleString('pt-BR')}</p>
              <p style="color: #52c41a; font-size: 12px;">${order.status}</p>
            </div>
          </div>
          <div style="border-top: 1px solid var(--border-color); padding-top: 15px;">
            ${order.items.map(item => `
              <div style="display: flex; justify-content: space-between; color: #999; font-size: 14px; margin-bottom: 8px;">
                <span>${item.name}</span>
                <span>R$ ${item.price.toLocaleString('pt-BR')}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('');
    }
  
    // Mostrar alerta
    showAlert(message, type = 'info') {
      const alertContainer = document.getElementById('alertContainer');
      if (!alertContainer) return;
  
      const alert = document.createElement('div');
      alert.className = `alert alert-${type} show`;
      alert.textContent = message;
  
      alertContainer.appendChild(alert);
  
      setTimeout(() => {
        alert.remove();
      }, 4000);
    }
  
    // Abrir modal
    openModal(modalId) {
      const modal = document.getElementById(modalId);
      if (modal) {
        modal.classList.add('show');
      }
    }
  
    // Fechar modal
    closeModal(modalId) {
      const modal = document.getElementById(modalId);
      if (modal) {
        modal.classList.remove('show');
      }
    }
  
    // Fechar modal ao clicar fora
    setupModalCloseOnOutside() {
      const modals = document.querySelectorAll('.modal');
      modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) {
            modal.classList.remove('show');
          }
        });
      });
    }
  }
  
  // Instância global do gerenciador de UI
  const uiManager = new UIManager();
  
  // Inicializar ao carregar a página
  document.addEventListener('DOMContentLoaded', () => {
    uiManager.setupModalCloseOnOutside();
    
    // Renderizar conteúdo específico da página
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    if (currentPage === 'dashboard.html') {
      uiManager.renderVehicles();
      uiManager.renderCart();
    }
    
    if (currentPage === 'orders.html') {
      uiManager.renderOrders();
    }
  });
  