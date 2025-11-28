 // Product data array
const products = [
  { 
    id: 'jollof', 
    name: 'Jollof rice, cole slaw and chicken', 
    price: 4300, 
 
    image: 'image/RICE.png' 
  },

  { 
    id: 'White', 
    name: 'White rice and stew, plantain, and Titus:', 
    price: 4500, 
    image: 'image/WHITE.png' 
  },

  { 
    id: 'egusi', 
    name: 'Egusi soup, semo, and cow-tail', 
    price: 5000, 
   
    image: 'image/SEMO.png' 
  },

  { 
    id: 'EBA', 
    name: 'Ogbono soup, casava jam(eba), and beef', 
    price: 4300, 
   
    image: 'image/EBA.png' 
  }
];


// Cart and Settings
let cart = {}; // { ' strawberry': 2, 'berry': 1 }
const DELIVERY_FEE = 2000; //  
const WHATSAPP_NUMBER = '+2349124424137'; //  

// --- DOM ELEMENTS ---
const productGrid = document.getElementById('productGrid');
const cartItemsContainer = document.getElementById('cartItems');
const subtotalDisplay = document.getElementById('subtotal');
const deliveryFeeDisplay = document.getElementById('deliveryFee');
const finalTotalDisplay = document.getElementById('finalTotal');
const checkoutForm = document.getElementById('checkoutForm');
const previewBox = document.getElementById('previewBox');
const previewContent = document.getElementById('previewContent');
const modal = document.getElementById('modal');
const modalContent = document.getElementById('modalContent');

// --- RENDER FUNCTIONS ---

/**
 * Renders the product cards on the homepage.
 */
function renderProducts() {
  products.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.setAttribute('data-id', product.id);
    card.innerHTML = `
      <div style="text-align:center;">
              <img src="${product.image}" style="width:200px;height:300px;object-fit:contain;">
      </div>

      <div class="product-title">${product.name}</div>
      
      <div class="product-meta">
        <span style="font-weight:700;">${product.price} NGN</span>
        <span class="badge-qty">${cart[product.id] || 0} in cart</span>
      </div>
    `;
    card.addEventListener('click', () => addToCart(product.id));
    productGrid.appendChild(card);
  });
}

/**
 * Updates the cart UI and totals.
 */
function updateCartUI() {
  cartItemsContainer.innerHTML = ''; // Clear previous items
  let subtotal = 0;

  for (const id in cart) {
    const quantity = cart[id];
    if (quantity > 0) {
      const product = products.find(p => p.id === id);
      const itemTotal = product.price * quantity;
      subtotal += itemTotal;

      const itemRow = document.createElement('div');
      itemRow.className = 'cart-item';
      itemRow.innerHTML = `
        <div>
          <span style="font-weight:700">${quantity}x</span> ${product.name}
          <button class="btn-remove" data-id="${id}" style="margin-left:8px;padding:2px 6px;font-size:0.8rem;background:none;border:1px solid #FF66B2;border-radius:4px;cursor:pointer;">-1</button>
        </div>
        <span>${itemTotal.toLocaleString()} NGN</span>
      `;
      cartItemsContainer.appendChild(itemRow);
    }
  }

  // Handle empty cart message
  if (subtotal === 0) {
    cartItemsContainer.innerHTML = '<p class="muted" style="color:#777;padding:12px;">Your cart is empty. Add some foods!</p>';
    deliveryFeeDisplay.textContent = '0 NGN';
    finalTotalDisplay.textContent = '0 NGN';
  } else {
    // Update totals display
    const finalTotal = subtotal + DELIVERY_FEE;
    deliveryFeeDisplay.textContent = `${DELIVERY_FEE.toLocaleString()} NGN`;
    finalTotalDisplay.textContent = `${finalTotal.toLocaleString()} NGN`;
  }

  subtotalDisplay.textContent = `${subtotal.toLocaleString()} NGN`;
  
  // Update badges on product cards
  document.querySelectorAll('.product-card').forEach(card => {
    const id = card.getAttribute('data-id');
    const badge = card.querySelector('.badge-qty');
    badge.textContent = `${cart[id] || 0} in cart`;
  });
}

// --- CART LOGIC ---

/**
 * Adds a product to the cart.
 * @param {string} productId - The ID of the product.
 */
function addToCart(productId) {
  cart[productId] = (cart[productId] || 0) + 1;
  updateCartUI();
  // Optional: Scroll to cart when first item is added
  if (Object.keys(cart).length === 1 && cart[productId] === 1) {
      document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
  }
}

/**
 * Removes one unit of a product from the cart.
 * @param {string} productId - The ID of the product.
 */
function removeFromCart(productId) {
  if (cart[productId] > 0) {
    cart[productId]--;
    if (cart[productId] === 0) {
      delete cart[productId];
    }
    updateCartUI();
  }
}

/**
 * Generates the full WhatsApp order message.
 * @param {Object} details - Customer and order details.
 * @returns {string} - The URL-encoded message.
 */
function generateWhatsAppMessage(details) {
  const { name, phone, address, note, total } = details;
  
  let orderSummary = '';
  let itemsCount = 0;
  
  // 1. Build the list of items
  for (const id in cart) {
    const quantity = cart[id];
    if (quantity > 0) {
      const product = products.find(p => p.id === id);
      orderSummary += `*${quantity}x* ${product.name} (${(product.price * quantity).toLocaleString()} NGN)`;
      itemsCount++;
    }
  }

  if (itemsCount === 0) {
    return encodeURIComponent("Hello TASTY CRAFT KITCHEN & CO.! I tried to place an order but my cart was empty. Can you help?");
  }
  
  // 2. Combine all parts into the final message
  const message = `
---NEW TASTY CRAFT KITCHEN ORDER ---

Customer: ${name}
Phone: ${phone}
Address: ${address}

--- ORDER DETAILS (${itemsCount} Items) ---
${orderSummary}
Subtotal: ${(total - DELIVERY_FEE).toLocaleString()} NGN
Delivery Fee: ${DELIVERY_FEE.toLocaleString()} NGN
GRAND TOTAL: ${total.toLocaleString()} NGN

Note: ${note || 'None'}

Please confirm availability and delivery time. Thank you!
  `;
  
  return encodeURIComponent(message.trim());
}

// --- EVENT LISTENERS ---

// 1. Initialize
document.addEventListener('DOMContentLoaded', () => {
  renderProducts(); // Draw the product cards
  updateCartUI();   // Initialize the cart display
  document.getElementById('year').textContent = new Date().getFullYear();
  document.getElementById('whatsappNumber').href = `https://wa.me/${WHATSAPP_NUMBER}`;
  document.getElementById('floatingWA').href = `https://wa.me/${WHATSAPP_NUMBER}`;

});

// 2. Remove from Cart button delegation (for dynamically created buttons)
cartItemsContainer.addEventListener('click', (e) => {
  if (e.target.classList.contains('btn-remove')) {
    removeFromCart(e.target.getAttribute('data-id'));
  }
});

// 3. Add vanilla from Hero section
document.getElementById('hero-add-mango').addEventListener('click', () => {
  addToCart('mango');
});

// 4. Clear Cart button
document.getElementById('clearCartBtn').addEventListener('click', () => {
  cart = {}; // Reset cart object
  updateCartUI();
  previewBox.classList.add('hidden'); // Hide preview box
});

// 5. Preview Order button
document.getElementById('previewBtn').addEventListener('click', (e) => {
  e.preventDefault();
  if (Object.keys(cart).length === 0) {
    modalContent.innerHTML = '<h4>🛒 Cart Empty</h4><p>Please add products to your cart before checking out!</p>';
    modal.classList.remove('hidden');
    return;
  }
  
  // Get form data for preview
  const details = {
    name: document.getElementById('custName').value || 'N/A',
    phone: document.getElementById('custPhone').value || 'N/A',
    address: document.getElementById('custAddress').value || 'N/A',
    note: document.getElementById('custNote').value || 'None',
    total: parseInt(finalTotalDisplay.textContent.replace(/\sNGN/g, '').replace(/,/g, '') || '0')
  };

  // Build the preview content
  previewContent.innerHTML = `
    <p><strong>Customer:</strong> ${details.name}</p>
    <p><strong>Phone:</strong> ${details.phone}</p>
    <p><strong>Address:</strong> ${details.address.replace(/\n/g, '<br>')}</p>
    <p><strong>Note:</strong> ${details.note}</p>
    <p style="margin-top:10px;font-weight:bold;">Total: ${details.total.toLocaleString()} NGN</p>
  `;
  previewBox.classList.remove('hidden');
});

// 6. Checkout Form Submission
checkoutForm.addEventListener('submit', (e) => {
  e.preventDefault();

  if (Object.keys(cart).length === 0) {
    modalContent.innerHTML = '<h4>🛒 Cart Empty</h4><p>Please add products to your cart before checking out!</p>';
    modal.classList.remove('hidden');
    return;
  }

  // Collect form data
  const details = {
    name: document.getElementById('custName').value,
    phone: document.getElementById('custPhone').value,
    address: document.getElementById('custAddress').value,
    note: document.getElementById('custNote').value,
    total: parseInt(finalTotalDisplay.textContent.replace(/\sNGN/g, '').replace(/,/g, '') || '0')
  };

  // Validate critical fields
  if (!details.name || !details.phone || !details.address) {
    modalContent.innerHTML = '<h4>Missing Details</h4><p>Please fill in your Name, Phone Number, and Delivery Address to proceed.</p>';
    modal.classList.remove('hidden');
    return;
  }
  
  // Generate the WhatsApp message URL
  const message = generateWhatsAppMessage(details);
  // Ensure the phone number doesn't have a '+' sign for the wa.me link as per standard
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER.replace('+', '')}?text=${message}`;

  // Open WhatsApp in a new window/tab
  window.open(whatsappUrl, '_blank');

  // Optional: Reset the form and cart after successful submission intent
  setTimeout(() => {
    cart = {};
    updateCartUI();
    checkoutForm.reset();
    previewBox.classList.add('hidden');
    modalContent.innerHTML = '<h4>🎉 Order Initiated!</h4><p>Check your WhatsApp to send the final order message to us.</p>';
    modal.classList.remove('hidden');
  }, 500);
});

// --- MODAL & UTILITY FUNCTIONS ---

// Function to close the modal
document.querySelector('.close-button').addEventListener('click', () => {
    modal.classList.add('hidden');
});

// Close modal if user clicks outside of the content
window.onclick = function(event) {
    if (event.target == modal) {
        modal.classList.add('hidden');
    }
}
