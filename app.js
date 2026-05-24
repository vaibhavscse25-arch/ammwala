document.addEventListener('DOMContentLoaded', () => {
    // Header Scroll Effect
    const header = document.querySelector('header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Checkout & Modal Functionality
    const buyNowBtns = document.querySelectorAll('.buy-now-btn');
    const checkoutModal = document.getElementById('checkout-modal');
    const successModal = document.getElementById('success-modal');
    const closeBtns = document.querySelectorAll('.close-btn');
    
    // Form elements
    const orderForm = document.getElementById('order-form');
    const paymentRadios = document.getElementsByName('payment-method');
    const upiDetails = document.getElementById('upi-details');
    const modalProductTitle = document.getElementById('modal-product-title');
    const modalProductPrice = document.getElementById('modal-product-price');
    
    // Dynamic UPI Variables
    let currentNumericPrice = 0;
    const quantityInput = document.getElementById('order-quantity');
    const qrImage = document.querySelector('.qr-code');

    // Function to calculate total and update QR/Payment links
    const updateTotalAndQR = () => {
        if(currentNumericPrice === 0) return;
        const qty = parseInt(quantityInput.value) || 1;
        const total = currentNumericPrice * qty;
        
        // Dynamic UPI link with exact amount
        const upiString = `upi://pay?pa=7057857174-2@ybl&pn=Sapat%20Amm%20Wala&am=${total}&cu=INR`;
        
        // Generate QR on the fly
        qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiString)}`;
        
        // Add Tap to Pay button
        let tapBtn = document.getElementById('tap-to-pay-btn');
        if(!tapBtn) {
            tapBtn = document.createElement('a');
            tapBtn.id = 'tap-to-pay-btn';
            tapBtn.className = 'submit-order-btn';
            tapBtn.style.display = 'block';
            tapBtn.style.textAlign = 'center';
            tapBtn.style.textDecoration = 'none';
            tapBtn.style.marginTop = '1rem';
            tapBtn.textContent = '📱 Tap to Pay directly on Mobile';
            document.querySelector('.qr-container').appendChild(tapBtn);
        }
        tapBtn.href = upiString;
        
        // Display exact total
        let totalDisplay = document.getElementById('dynamic-total-display');
        if(!totalDisplay) {
            totalDisplay = document.createElement('p');
            totalDisplay.id = 'dynamic-total-display';
            totalDisplay.style.fontWeight = 'bold';
            totalDisplay.style.fontSize = '1.3rem';
            totalDisplay.style.color = 'var(--primary-dark)';
            totalDisplay.style.borderBottom = '1px solid #ddd';
            totalDisplay.style.paddingBottom = '0.5rem';
            totalDisplay.style.marginBottom = '0.5rem';
            document.querySelector('.payment-details').prepend(totalDisplay);
        }
        totalDisplay.textContent = `Exact Amount to Pay: ₹${total}`;
    };

    if(quantityInput) {
        quantityInput.addEventListener('input', updateTotalAndQR);
    }
    
    // Open Checkout Modal
    buyNowBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            const productCard = e.target.closest('.product-card');
            const title = productCard.querySelector('.product-title').textContent;
            const price = productCard.querySelector('.price').textContent;
            
            modalProductTitle.textContent = `Checkout: ${title}`;
            modalProductPrice.textContent = `Price: ${price} per box`;
            
            orderForm.dataset.productTitle = title;
            orderForm.dataset.productPrice = price;
            
            currentNumericPrice = parseInt(price.replace(/[^0-9]/g, ''));
            quantityInput.value = 1; 
            updateTotalAndQR();
            
            checkoutModal.classList.add('show');
        });
    });

    // Close Modals
    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            checkoutModal.classList.remove('show');
            successModal.classList.remove('show');
        });
    });

    // Close on outside click
    window.addEventListener('click', (event) => {
        if (event.target === checkoutModal) checkoutModal.classList.remove('show');
        if (event.target === successModal) successModal.classList.remove('show');
    });
    
    // Geolocation - Live Location
    const getLocationBtn = document.getElementById('get-location-btn');
    const addressField = document.getElementById('customer-address');

    getLocationBtn.addEventListener('click', () => {
        if (navigator.geolocation) {
            getLocationBtn.textContent = '📍 Locating (Please wait)...';
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    const mapsLink = `https://www.google.com/maps?q=${lat},${lng}`;
                    
                    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
                        .then(res => res.json())
                        .then(data => {
                            if(data && data.display_name) {
                                addressField.value = `${data.display_name}\n\nMaps Link: ${mapsLink}`;
                            } else {
                                addressField.value = `Live Location: ${mapsLink}`;
                            }
                            getLocationBtn.textContent = '✅ Location Added';
                        })
                        .catch(() => {
                            addressField.value = `Live Location: ${mapsLink}`;
                            getLocationBtn.textContent = '✅ Location Added';
                        });
                },
                (error) => {
                    alert('Could not get your exact location. Please type it manually.');
                    getLocationBtn.textContent = '📍 Use Live Location';
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        } else {
            alert('Geolocation is not supported by your browser.');
        }
    });

    // Toggle Payment Method view
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'UPI') {
                upiDetails.style.display = 'block';
            } else {
                upiDetails.style.display = 'none';
            }
        });
    });
    
    // Handle Form Submit
    orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const submitBtn = orderForm.querySelector('.submit-order-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.textContent = 'Processing Order...';
        submitBtn.disabled = true;

        const name = document.getElementById('customer-name').value;
        const phone = document.getElementById('customer-phone').value;
        const address = document.getElementById('customer-address').value;
        const quantity = document.getElementById('order-quantity').value;
        
        let paymentMethod = 'UPI';
        paymentRadios.forEach(radio => {
            if (radio.checked) paymentMethod = radio.value;
        });
        
        const productTitle = orderForm.dataset.productTitle;
        const productPrice = orderForm.dataset.productPrice;
        
        let orderMessage = `*New Mango Order!*\n\n`;
        orderMessage += `*Product:* ${productTitle}\n`;
        orderMessage += `*Price:* ${productPrice}\n`;
        orderMessage += `*Quantity:* ${quantity} Box(es)\n`;
        orderMessage += `*Payment Method:* ${paymentMethod}\n\n`;
        orderMessage += `*Customer Details:*\n`;
        orderMessage += `Name: ${name}\n`;
        orderMessage += `Phone: ${phone}\n`;
        orderMessage += `Address: ${address}\n\n`;
        
        if (paymentMethod === 'UPI') {
            orderMessage += `Note: I am attaching the payment slip/screenshot below.`;
        } else {
            orderMessage += `Note: I have selected Cash on Delivery.`;
        }

        const whatsappUrl = `https://wa.me/917057857174?text=${encodeURIComponent(orderMessage)}`;
        
        // Populate Invoice Data
        document.getElementById('inv-date').textContent = new Date().toLocaleDateString();
        document.getElementById('inv-payment').textContent = paymentMethod;
        document.getElementById('inv-name').textContent = name;
        document.getElementById('inv-phone').textContent = phone;
        document.getElementById('inv-address').textContent = address;
        
        document.getElementById('inv-item').textContent = productTitle;
        document.getElementById('inv-qty').textContent = quantity;
        document.getElementById('inv-rate').textContent = productPrice;
        
        const numericPrice = parseInt(productPrice.replace(/[^0-9]/g, ''));
        const totalAmount = numericPrice * parseInt(quantity);
        document.getElementById('inv-amount').textContent = `₹${totalAmount}`;
        document.getElementById('inv-total').textContent = `₹${totalAmount}`;

        // Show success modal
        checkoutModal.classList.remove('show');
        successModal.classList.add('show');
        
        orderForm.reset();
        upiDetails.style.display = 'block'; 
        getLocationBtn.textContent = '📍 Use Live Location';
        
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;

        window.open(whatsappUrl, '_blank');
    });

    // Handle Print Bill Button
    const printBillBtn = document.getElementById('print-bill-btn');
    if (printBillBtn) {
        printBillBtn.addEventListener('click', () => {
            window.print();
        });
    }
});
