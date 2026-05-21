// ==========================================
// GERENCIAMENTO DE VEÍCULOS E CARRINHO
// ==========================================

class VehicleManager {
  constructor() {
    this.vehicles = this.loadVehicles();
    this.cart = this.loadCart();
    this.initializeDefaultVehicles();
  }

  // Inicializar veículos padrão
  initializeDefaultVehicles() {
    if (this.vehicles.length === 0) {
      this.vehicles = [
        {
          id: 1,
          name: 'Ferrari 812 Superfast',
          brand: 'Ferrari',
          year: 2024,
          price: 450000,
          power: '800 CV',
          acceleration: '2.9s (0-100km/h)',
          topSpeed: '340 km/h',
          description: 'Superesportivo italiano com motor V12 naturalmente aspirado',
          image: 'img/Ferrari812Superfast.jpg'
        },
        {
          id: 2,
          name: 'Lamborghini Revuelto',
          brand: 'Lamborghini',
          year: 2024,
          price: 550000,
          power: '1001 CV',
          acceleration: '2.5s (0-100km/h)',
          topSpeed: '350 km/h',
          description: 'Hiperdesportivo híbrido com design futurista',
          image: 'img/LamborghiniRevuelto.jpg'
        },
        {
          id: 3,
          name: 'Porsche 911 Turbo S',
          brand: 'Porsche',
          year: 2024,
          price: 320000,
          power: '650 CV',
          acceleration: '2.7s (0-100km/h)',
          topSpeed: '330 km/h',
          description: 'Clássico alemão com tecnologia de ponta',
          image: 'img/porsche911.jpg'
        },
        {
          id: 4,
          name: 'Mercedes-AMG G63',
          brand: 'Mercedes-Benz',
          year: 2024,
          price: 280000,
          power: '585 CV',
          acceleration: '4.4s (0-100km/h)',
          topSpeed: '240 km/h',
          description: 'SUV de luxo com performance extrema',
          image: 'img/Mercedes-AMGG63.jpg'
        },
        {
          id: 5,
          name: 'BMW M760i xDrive',
          brand: 'BMW',
          year: 2024,
          price: 220000,
          power: '625 CV',
          acceleration: '3.8s (0-100km/h)',
          topSpeed: '250 km/h',
          description: 'Sedã de luxo com motor V12 híbrido',
          image: 'img/BMWM760ixDrive.jpg'
        },
        {
          id: 6,
          name: 'Aston Martin DB12',
          brand: 'Aston Martin',
          year: 2024,
          price: 380000,
          power: '680 CV',
          acceleration: '3.2s (0-100km/h)',
          topSpeed: '325 km/h',
          description: 'Grand tourer britânico de elegância incomparável',
          image: 'img/astonmartin.jpg'
        },
        {
          id: 7,
          name: 'Bugatti Chiron',
          brand: 'Bugatti',
          year: 2023,
          price: 2500000,
          power: '1500 CV',
          acceleration: '2.4s (0-100km/h)',
          topSpeed: '490 km/h',
          description: 'Hiperdesportivo mais rápido do mundo',
          image: 'img/bugatti.jpg'
        },
        {
          id: 8,
          name: 'Rolls-Royce Phantom',
          brand: 'Rolls-Royce',
          year: 2024,
          price: 420000,
          power: '563 CV',
          acceleration: '5.8s (0-100km/h)',
          topSpeed: '250 km/h',
          description: 'Sedã de ultra-luxo com conforto supremo',
          image: 'img/Rolls-Royce-Phantom.jpg'
        }
      ];
      this.saveVehicles();
    }
  }

  // Obter todos os veículos
  getAllVehicles() {
    return this.vehicles;
  }

  // Obter veículo por ID
  getVehicleById(id) {
    return this.vehicles.find(v => v.id === id);
  }

  // Adicionar ao carrinho
  addToCart(vehicleId) {
    const vehicle = this.getVehicleById(vehicleId);
    
    if (!vehicle) {
      return { success: false, message: 'Veículo não encontrado' };
    }

    // Verificar se já está no carrinho
    const existingItem = this.cart.find(item => item.id === vehicleId);
    
    if (existingItem) {
      return { success: false, message: 'Veículo já está no carrinho' };
    }

    this.cart.push({
      id: vehicle.id,
      name: vehicle.name,
      brand: vehicle.brand,
      price: vehicle.price,
      addedAt: new Date().toISOString()
    });

    this.saveCart();
    return { success: true, message: 'Veículo adicionado ao carrinho!' };
  }

  // Remover do carrinho
  removeFromCart(vehicleId) {
    this.cart = this.cart.filter(item => item.id !== vehicleId);
    this.saveCart();
    return { success: true, message: 'Veículo removido do carrinho' };
  }

  // Obter carrinho
  getCart() {
    return this.cart;
  }

  // Obter total do carrinho
  getCartTotal() {
    return this.cart.reduce((total, item) => total + item.price, 0);
  }

  // Obter quantidade de itens
  getCartCount() {
    return this.cart.length;
  }

  // Limpar carrinho
  clearCart() {
    this.cart = [];
    this.saveCart();
    return { success: true, message: 'Carrinho limpo' };
  }

  // Finalizar compra
  checkout() {
    if (this.cart.length === 0) {
      return { success: false, message: 'Carrinho vazio' };
    }

    const order = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      userId: authManager.getCurrentUser().userId,
      items: [...this.cart],
      total: this.getCartTotal(),
      status: 'Confirmado',
      createdAt: new Date().toISOString(),
      estimatedDelivery: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    };

    // Salvar pedido
    const orders = this.loadOrders();
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Limpar carrinho
    this.clearCart();

    return { 
      success: true, 
      message: 'Compra realizada com sucesso!',
      order: order
    };
  }

  // Obter pedidos do usuário
  getUserOrders() {
    const orders = this.loadOrders();
    const currentUser = authManager.getCurrentUser();
    return orders.filter(order => order.userId === currentUser.userId);
  }

  // Carregar pedidos do LocalStorage
  loadOrders() {
    const data = localStorage.getItem('orders');
    return data ? JSON.parse(data) : [];
  }

  // Salvar veículos no LocalStorage
  saveVehicles() {
    localStorage.setItem('vehicles', JSON.stringify(this.vehicles));
  }

  // Carregar veículos do LocalStorage
  loadVehicles() {
    const data = localStorage.getItem('vehicles');
    return data ? JSON.parse(data) : [];
  }

  // Salvar carrinho no LocalStorage
  saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.cart));
  }

  // Carregar carrinho do LocalStorage
  loadCart() {
    const data = localStorage.getItem('cart');
    return data ? JSON.parse(data) : [];
  }
}

// Instância global do gerenciador de veículos
const vehicleManager = new VehicleManager();
