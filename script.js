// Global variables
let products = [];
let cart = [];

// DOM elements
const productsGrid = document.getElementById('products-grid');
const cartCount = document.getElementById('cart-count');
const cartContent = document.getElementById('cart-content');
const cartEmpty = document.getElementById('cart-empty');
const cartItems = document.getElementById('cart-items');
const cartSummary = document.getElementById('cart-summary');
const totalAmount = document.getElementById('total-amount');
const confirmOrderBtn = document.getElementById('confirm-order-btn');
const modalOverlay = document.getElementById('modal-overlay');
const orderItems = document.getElementById('order-items');
const modalTotalAmount = document.getElementById('modal-total-amount');
const startNewOrderBtn = document.getElementById('start-new-order-btn');

// Load products from JSON
async function loadProducts() {
    try {
        const response = await fetch('./data.json');
        products = await response.json();
        renderProducts();
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Render products in the grid
function renderProducts() {
    productsGrid.innerHTML = '';
    
    products.forEach((product, index) => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.dataset.productId = index;
        
        productCard.innerHTML = `
            <div class="product-image-container">
                <picture>
                    <source media="(max-width: 480px)" srcset="${product.image.mobile}">
                    <source media="(max-width: 768px)" srcset="${product.image.tablet}">
                    <img src="${product.image.desktop}" alt="${product.name}" class="product-image">
                </picture>
                
                <button class="add-to-cart-btn" onclick="addToCart(${index})">
                    <img src="./assets/images/icon-add-to-cart.svg" alt="" class="cart-icon">
                    Add to Cart
                </button>
                
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="decrementQuantity(${index})">
                        <img src="./assets/images/icon-decrement-quantity.svg" alt="Decrease quantity" style="width: 10px; height: 2px;">
                    </button>
                    <span class="quantity-display" id="quantity-${index}">1</span>
                    <button class="quantity-btn" onclick="incrementQuantity(${index})">
                        <img src="./assets/images/icon-increment-quantity.svg" alt="Increase quantity" style="width: 10px; height: 10px;">
                    </button>
                </div>
            </div>
            
            <div class="product-info">
                <p class="product-category">${product.category}</p>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">$${product.price.toFixed(2)}</p>
            </div>
        `;
        
        productsGrid.appendChild(productCard);
    });
}

// Add item to cart
function addToCart(productId) {
    const product = products[productId];
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image.thumbnail
        });
    }
    
    updateProductCard(productId, cart.find(item => item.id === productId).quantity);
    updateCart();
}

// Remove item from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateProductCard(productId, 0);
    updateCart();
}

// Increment quantity
function incrementQuantity(productId) {
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        cartItem.quantity += 1;
        updateProductCard(productId, cartItem.quantity);
        updateCart();
    }
}

// Decrement quantity
function decrementQuantity(productId) {
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        if (cartItem.quantity > 1) {
            cartItem.quantity -= 1;
            updateProductCard(productId, cartItem.quantity);
            updateCart();
        } else {
            removeFromCart(productId);
        }
    }
}

// Update product card visual state
function updateProductCard(productId, quantity) {
    const productCard = document.querySelector(`[data-product-id="${productId}"]`);
    const quantityDisplay = document.getElementById(`quantity-${productId}`);
    
    if (quantity > 0) {
        productCard.classList.add('selected');
        quantityDisplay.textContent = quantity;
    } else {
        productCard.classList.remove('selected');
    }
}

// Update cart display
function updateCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Update cart count
    cartCount.textContent = totalItems;
    
    if (cart.length === 0) {
        // Show empty cart
        cartEmpty.style.display = 'block';
        cartItems.style.display = 'none';
        cartSummary.style.display = 'none';
    } else {
        // Show cart items
        cartEmpty.style.display = 'none';
        cartItems.style.display = 'block';
        cartSummary.style.display = 'block';
        
        // Render cart items
        cartItems.innerHTML = '';
        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-details">
                        <span class="cart-item-quantity">${item.quantity}x</span>
                        <span class="cart-item-price">@ $${item.price.toFixed(2)}</span>
                        <span class="cart-item-total">$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                </div>
                <button class="remove-item-btn" onclick="removeFromCart(${item.id})">
                    <img src="./assets/images/icon-remove-item.svg" alt="Remove item" style="width: 10px; height: 10px;">
                </button>
            `;
            cartItems.appendChild(cartItem);
        });
        
        // Update total
        totalAmount.textContent = `$${total.toFixed(2)}`;
    }
}

// Show order confirmation modal
function showOrderConfirmation() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Render order items
    orderItems.innerHTML = '';
    cart.forEach(item => {
        const orderItem = document.createElement('div');
        orderItem.className = 'order-item';
        orderItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="order-item-image">
            <div class="order-item-info">
                <div class="order-item-name">${item.name}</div>
                <div class="order-item-details">
                    <span class="order-item-quantity">${item.quantity}x</span>
                    <span class="order-item-price">@ $${item.price.toFixed(2)}</span>
                </div>
            </div>
            <div class="order-item-total">$${(item.price * item.quantity).toFixed(2)}</div>
        `;
        orderItems.appendChild(orderItem);
    });
    
    // Update modal total
    modalTotalAmount.textContent = `$${total.toFixed(2)}`;
    
    // Show modal
    modalOverlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// Start new order
function startNewOrder() {
    // Clear cart
    cart = [];
    
    // Reset all product cards
    document.querySelectorAll('.product-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Update cart display
    updateCart();
    
    // Hide modal
    modalOverlay.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Event listeners
confirmOrderBtn.addEventListener('click', showOrderConfirmation);
startNewOrderBtn.addEventListener('click', startNewOrder);

// Close modal when clicking outside
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
        modalOverlay.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.style.display === 'flex') {
        modalOverlay.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
});