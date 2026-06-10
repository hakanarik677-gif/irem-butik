document.addEventListener('DOMContentLoaded', function() {
    // Loading Screen
    setTimeout(() => {
        const loadingScreen = document.querySelector('.loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('fade-out');
        }
    }, 3000);

    const loadingText = document.querySelector('.loading-text');
    if (loadingText) {
        const text = "IREM BUTIK";
        loadingText.innerHTML = '';
        text.split('').forEach((char, index) => {
            const span = document.createElement('span');
            span.textContent = char === ' ' ? '\u00A0' : char;
            span.style.animationDelay = `${index * 0.1}s`;
            loadingText.appendChild(span);
        });
    }

    // Navbar Scroll
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile Menu
    const mobileMenu = document.querySelector('.mobile-menu');
    const navLinks = document.querySelector('.nav-links');
    if (mobileMenu) {
        mobileMenu.addEventListener('click', () => {
            if (navLinks.style.display === 'flex') {
                navLinks.style.display = 'none';
            } else {
                navLinks.style.display = 'flex';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '100%';
                navLinks.style.left = '0';
                navLinks.style.right = '0';
                navLinks.style.background = 'white';
                navLinks.style.flexDirection = 'column';
                navLinks.style.padding = '20px';
                navLinks.style.boxShadow = '0 5px 20px rgba(0,0,0,0.1)';
                navLinks.style.zIndex = '999';
            }
        });
    }

    // ===== SEPET SİSTEMİ =====
    let cart = JSON.parse(localStorage.getItem('irembutik_cart')) || [];
    updateCartCount();

    const cartSidebar = document.querySelector('.cart-sidebar');
    const cartOverlay = document.querySelector('.cart-overlay');
    const cartIcon = document.querySelector('.cart-icon');
    const closeCart = document.querySelector('.close-cart');

    // Sepet aç
    if (cartIcon) {
        cartIcon.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Sepet açıldı');
            if (cartSidebar && cartOverlay) {
                cartSidebar.classList.add('open');
                cartOverlay.classList.add('active');
                renderCart();
            }
        });
    }

// ===== ÖDEME BUTONU EKLENTİSİ =====
const checkoutBtn = document.querySelector('.checkout-btn');
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function() {
        if (cart.length === 0) {
            showNotification('Sepetiniz boş, ödeme yapamazsınız!');
            return;
        }
        showNotification('Ödeme sayfasına yönlendiriliyorsunuz...');
        // Dosya isminiz farklıysa burayı güncelleyin
        setTimeout(() => { window.location.href = 'odeme.html'; }, 1000); 
    });
}

    // Sepet kapat
    if (closeCart) {
        closeCart.addEventListener('click', () => {
            cartSidebar.classList.remove('open');
            cartOverlay.classList.remove('active');
        });
    }

    if (cartOverlay) {
        cartOverlay.addEventListener('click', () => {
            cartSidebar.classList.remove('open');
            cartOverlay.classList.remove('active');
        });
    }

    // Sepete Ekle - Event Delegation
    document.body.addEventListener('click', function(e) {
        const addToCartBtn = e.target.closest('.add-to-cart');
        if (addToCartBtn) {
            e.preventDefault();
            e.stopPropagation();
            
            const productCard = addToCartBtn.closest('.product-card');
            if (!productCard) return;

            const name = productCard.querySelector('.product-name').textContent.trim();
            const priceEl = productCard.querySelector('.current-price');
            const price = priceEl ? priceEl.textContent.trim() : '0₺';
            const img = productCard.querySelector('.product-image img');
            const image = img ? img.src : '';

            const product = {
                id: Date.now(),
                name: name,
                price: price,
                image: image
            };

            cart.push(product);
            localStorage.setItem('irembutik_cart', JSON.stringify(cart));
            updateCartCount();
            showNotification(`"${name}" sepete eklendi!`);
            
            // Buton animasyonu
            addToCartBtn.textContent = '✓ Eklendi';
            addToCartBtn.style.background = '#D4AF37';
            setTimeout(() => {
                addToCartBtn.innerHTML = '<i class="fas fa-shopping-bag"></i> Sepete Ekle';
                addToCartBtn.style.background = '';
            }, 1500);
        }
    });

    function updateCartCount() {
        const cartCountElements = document.querySelectorAll('.cart-count');
        cartCountElements.forEach(el => {
            el.textContent = cart.length;
        });
    }

    function renderCart() {
        const cartItems = document.querySelector('.cart-items');
        const cartTotal = document.querySelector('.cart-total-value');
        
        if (!cartItems) return;

        cartItems.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItems.innerHTML = '<p style="text-align:center; padding:40px; color:#666;">Sepetiniz boş</p>';
            if (cartTotal) cartTotal.textContent = '0₺';
            return;
        }

        cart.forEach((item, index) => {
            const priceNum = parseInt(item.price.replace(/[^0-9]/g, '')) || 0;
            total += priceNum;

            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">${item.price}</p>
                    <button class="remove-item" data-index="${index}">
                        <i class="fas fa-trash"></i> Kaldır
                    </button>
                </div>
            `;
            cartItems.appendChild(cartItem);
        });

        if (cartTotal) {
            cartTotal.textContent = `${total.toLocaleString('tr-TR')}₺`;
        }

        // Kaldır butonları
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const index = parseInt(btn.dataset.index);
                const removed = cart.splice(index, 1)[0];
                localStorage.setItem('irembutik_cart', JSON.stringify(cart));
                updateCartCount();
                renderCart();
                showNotification(`"${removed.name}" sepetten kaldırıldı`);
            });
        });
    }

    // Favoriler
    document.body.addEventListener('click', function(e) {
        const favBtn = e.target.closest('.product-favorite');
        if (favBtn) {
            e.preventDefault();
            e.stopPropagation();
            favBtn.classList.toggle('active');
            const icon = favBtn.querySelector('i');
            if (favBtn.classList.contains('active')) {
                icon.classList.remove('far');
                icon.classList.add('fas');
                icon.style.color = '#D4AF37';
                showNotification('Favorilere eklendi ❤️');
            } else {
                icon.classList.remove('fas');
                icon.classList.add('far');
                icon.style.color = '';
                showNotification('Favorilerden kaldırıldı');
            }
        }
    });

    // Countdown
    const countdownElements = document.querySelectorAll('.countdown-item');
    if (countdownElements.length > 0) {
        const countdownDate = new Date().getTime() + (3 * 24 * 60 * 60 * 1000);
        setInterval(() => {
            const now = new Date().getTime();
            const distance = countdownDate - now;
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            const values = [days, hours, minutes, seconds];
            countdownElements.forEach((item, index) => {
                const span = item.querySelector('span');
                if (span && values[index] !== undefined) {
                    span.textContent = String(values[index]).padStart(2, '0');
                }
            });
        }, 1000);
    }

    // Scroll Animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.product-card, .category-card').forEach(el => {
        observer.observe(el);
    });

    // Notification
    function showNotification(message) {
        const existing = document.querySelector('.notification.show');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `
            <i class="fas fa-check-circle notification-icon"></i>
            <span>${message}</span>
        `;
        document.body.appendChild(notification);

        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 400);
        }, 3000);
    }

    // Theme Toggle
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            const icon = themeToggle.querySelector('i');
            if (document.body.classList.contains('dark-theme')) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
                localStorage.setItem('irembutik_theme', 'dark');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
                localStorage.setItem('irembutik_theme', 'light');
            }
        });

        if (localStorage.getItem('irembutik_theme') === 'dark') {
            document.body.classList.add('dark-theme');
            const icon = themeToggle.querySelector('i');
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        }
    }

    // Newsletter
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showNotification('Bültenimize abone oldunuz! ');
            newsletterForm.reset();
        });
    }

    // Contact Form
    const contactForm = document.querySelector('.contact-form form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showNotification('Mesajınız gönderildi! ✉️');
            contactForm.reset();
        });
    }

    // Search
    const searchToggle = document.querySelector('.search-toggle');
    if (searchToggle) {
        searchToggle.addEventListener('click', () => {
            const searchTerm = prompt('🔍 Aramak istediğiniz ürün:');
            if (searchTerm) {
                const products = document.querySelectorAll('.product-card');
                let found = false;
                products.forEach(product => {
                    const productName = product.querySelector('.product-name').textContent.toLowerCase();
                    if (productName.includes(searchTerm.toLowerCase())) {
                        product.style.display = 'block';
                        found = true;
                    } else {
                        product.style.display = 'none';
                    }
                });
                if (!found) {
                    showNotification('Ürün bulunamadı 😔');
                    products.forEach(p => p.style.display = 'block');
                } else {
                    showNotification(`${searchTerm} için sonuçlar gösteriliyor`);
                    document.querySelector('.products-grid').scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    }

    // Stagger animation
    document.querySelectorAll('.product-card').forEach((card, index) => {
        card.style.transitionDelay = `${index * 0.05}s`;
    });

    // ===== DİNAMİK YORUM VE YILDIZ SEÇME SİSTEMİ =====
    const stars = document.querySelectorAll(".rating-select i");
    const commentForm = document.getElementById("commentForm");
    const testimonialsGrid = document.getElementById("testimonialsGrid");
    let selectedRating = 5; // Varsayılan puan

    if (stars.length > 0) {
        stars.forEach((star, index) => {
            star.style.color = "#D4AF37";

            star.addEventListener("click", () => {
                selectedRating = index + 1;
                stars.forEach((s, idx) => {
                    s.style.color = idx < selectedRating ? "#D4AF37" : "#ccc";
                });
            });

            star.addEventListener("mouseover", () => {
                stars.forEach((s, idx) => {
                    s.style.color = idx <= index ? "#D4AF37" : "#ccc";
                });
            });

            star.addEventListener("mouseout", () => {
                stars.forEach((s, idx) => {
                    s.style.color = idx < selectedRating ? "#D4AF37" : "#ccc";
                });
            });
        });
    }

    if (commentForm && testimonialsGrid) {
        commentForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const nameInput = document.getElementById("commentName").value.trim();
            const textInput = document.getElementById("commentText").value.trim();

            if (nameInput === "" || textInput === "") return;

            let starsHTML = "";
            for (let i = 1; i <= 5; i++) {
                if (i <= selectedRating) {
                    starsHTML += '<i class="fas fa-star"></i> ';
                } else {
                    starsHTML += '<i class="far fa-star"></i> ';
                }
            }

            const newCard = document.createElement("div");
            newCard.className = "testimonial-card";
            newCard.innerHTML = `
                <div class="avatar-wrapper">
                    <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80" alt="${nameInput}">
                </div>
                <div class="stars">
                    ${starsHTML}
                </div>
                <p class="comment">"${textInput}"</p>
                <h4 class="client-name">${nameInput}</h4>
            `;

            const secondCard = testimonialsGrid.children[1];
            if (secondCard) {
                testimonialsGrid.insertBefore(newCard, secondCard);
            } else {
                testimonialsGrid.appendChild(newCard);
            }

            commentForm.reset();
            selectedRating = 5;
            stars.forEach(s => s.style.color = "#D4AF37");

            showNotification("Yorumunuz başarıyla eklendi! ⭐");
        });
    }

    // ===== OKLARLA KAYDIRMA MEKANİZMASI =====
    const container = document.querySelector('.testimonials-container');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    if (container && prevBtn && nextBtn) {
        // Her tıklandığında ne kadar kayacağını belirler (320px = kart genişliği + gap payı)
        const scrollAmount = 320; 

        nextBtn.addEventListener('click', () => {
            container.scrollLeft += scrollAmount;
        });

        prevBtn.addEventListener('click', () => {
            container.scrollLeft -= scrollAmount;
        });
    }
});

// Page Transition
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('a[href]').forEach(link => {
        if (link.hostname === window.location.hostname && !link.hash && !link.classList.contains('cart-icon')) {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href && href !== window.location.pathname && !href.startsWith('#')) {
                    e.preventDefault();
                    document.body.style.opacity = '0';
                    document.body.style.transition = 'opacity 0.3s';
                    setTimeout(() => {
                        window.location.href = href;
                    }, 300);
                }
            });
        }
    });
});