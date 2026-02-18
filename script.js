// STATE
let currentUser = null;
let cart = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    updateCartUI();
    currentUser = JSON.parse(localStorage.getItem('currentUser'));
    updateAuthUI();
});

// NAVIGATION
function showSection(id) {
    document.querySelectorAll('section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(id).classList.add('active');
    window.scrollTo(0, 0);
}

showSection('home');

// AUTHENTICATION
function toggleAuth() {
    const modal = document.getElementById('authModal');
    if (currentUser) {
        currentUser = null;
        localStorage.removeItem('currentUser');
        updateAuthUI();
        showSection('home');
    } else {
        modal.classList.add('show');
    }
}

function closeAuth() {
    document.getElementById('authModal').classList.remove('show');
}

function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tab + 'Tab').classList.add('active');
}

function loginUser() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        alert('Please fill in all fields!');
        return;
    }

    const user = { email, name: email.split('@')[0] };
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    updateAuthUI();
    closeAuth();
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
}

function registerUser() {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;

    if (!name || !email || !password) {
        alert('Please fill in all fields!');
        return;
    }

    const user = { email, name };
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    updateAuthUI();
    closeAuth();
    document.getElementById('regName').value = '';
    document.getElementById('regEmail').value = '';
    document.getElementById('regPassword').value = '';
}

function updateAuthUI() {
    const authText = document.getElementById('authText');
    authText.innerText = currentUser ? `${currentUser.name}` : 'Login';
}

// MENU
function filterMenu(category) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    const cards = document.querySelectorAll('.menu-card');
    cards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'block';
            setTimeout(() => {
                card.style.animation = 'fadeIn 0.3s ease';
            }, 0);
        } else {
            card.style.display = 'none';
        }
    });
}

// SHOPPING CART
function addToCart(itemName, price) {
    const item = {
        id: Date.now(),
        name: itemName,
        price: price,
        quantity: 1
    };

    const existingItem = cart.find(i => i.name === itemName);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push(item);
    }

    saveCart();
    updateCartUI();
    showNotification(`${itemName} added to cart!`);
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCart() {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
}

function updateCartUI() {
    updateCartBadge();
    renderCartItems();
    updateOrderSummary();
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.innerText = total;
}

function renderCartItems() {
    const cartList = document.getElementById('cartList');
    cartList.innerHTML = '';

    if (cart.length === 0) {
        cartList.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty</p>
                <button class="btn-secondary" style="margin-top: 20px;" onclick="showSection('menu')">Continue Shopping</button>
            </div>
        `;
        return;
    }

    cart.forEach(item => {
        cartList.innerHTML += `
            <div class="cart-item">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p class="item-price">₹${item.price}</p>
                </div>
                <div class="item-controls">
                    <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
                    <span style="min-width: 30px; text-align: center;">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
                </div>
            </div>
        `;
    });
}

function updateQty(id, change) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    updateCartUI();
}

function updateOrderSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const delivery = 50;
    const total = subtotal + delivery;

    document.getElementById('subtotal').innerText = '₹' + subtotal;
    document.getElementById('delivery').innerText = subtotal > 0 ? '₹' + delivery : 'Free';
    document.getElementById('total').innerText = '₹' + (subtotal > 0 ? total : 0);
}

function checkout() {
    const msg = document.getElementById('orderMsg');
    
    if (!currentUser) {
        alert('Please login first!');
        toggleAuth();
        return;
    }

    if (cart.length === 0) {
        msg.classList.add('error');
        msg.innerText = 'Your cart is empty!';
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + 50;

    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    const order = {
        id: Date.now(),
        user: currentUser.email,
        items: [...cart],
        total: total,
        date: new Date().toLocaleDateString()
    };

    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    msg.classList.remove('error');
    msg.innerText = `✓ Order placed successfully! Total: ₹${total}. Order ID: #${order.id}`;
    
    cart = [];
    saveCart();
    updateCartUI();
    
    setTimeout(() => {
        showSection('home');
    }, 2000);
}

// CONTACT FORM
function sendMessage(event) {
    event.preventDefault();
    const form = event.target;
    const name = form.querySelector('input[type="text"]').value;
    const email = form.querySelector('input[type="email"]').value;
    
    alert(`Thank you ${name}! We'll get back to you at ${email} soon.`);
    form.reset();
}

// UTILITIES
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    notification.innerText = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Close modal when clicking outside
document.getElementById('authModal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        closeAuth();
    }
});
