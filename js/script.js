// ==================== MOBILE NAVIGATION ==================== 
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');

// Toggle mobile menu
hamburger?.addEventListener('click', () => {
    navMenu?.classList.toggle('active');
    updateHamburgerIcon();
});

// Close menu when clicking a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu?.classList.remove('active');
        updateHamburgerIcon();
        updateActiveNav(link);
    });
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-container')) {
        navMenu?.classList.remove('active');
        updateHamburgerIcon();
    }
});

// Update hamburger icon appearance
function updateHamburgerIcon() {
    const spans = hamburger?.querySelectorAll('span');
    if (navMenu?.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translateY(10px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translateY(-10px)';
    } else {
        spans[0].style.transform = '';
        spans[1].style.opacity = '1';
        spans[2].style.transform = '';
    }
}

// Update active navigation link
function updateActiveNav(activeLink) {
    navLinks.forEach(link => link.classList.remove('active'));
    activeLink.classList.add('active');
}

// ==================== BLOG FILTERING ==================== 
const filterBtns = document.querySelectorAll('.filter-btn');
const blogCards = document.querySelectorAll('.blog-card');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Update active button
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        // Filter cards with animation
        blogCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            
            if (filterValue === 'all' || cardCategory === filterValue) {
                card.style.animation = 'fadeInUp 0.5s ease-out';
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
});

// ==================== CONTACT FORM SUBMISSION ==================== 
const contactForm = document.getElementById('contact-form');
const formMessage = document.querySelector('.form-message');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get form data
        const formData = new FormData(contactForm);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            subject: formData.get('subject'),
            message: formData.get('message')
        };

        // Validate form
        if (!validateForm(data)) {
            showMessage('Please fill in all fields correctly', 'error');
            return;
        }

        // Show loading state
        const submitBtn = contactForm.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;

        try {
            // Simulate sending (replace with actual API call)
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Show success message
            showMessage('Thank you! Your message has been sent successfully.', 'success');
            contactForm.reset();

            // Log data (in real app, send to server)
            console.log('Form data:', data);

        } catch (error) {
            showMessage('Error sending message. Please try again.', 'error');
            console.error('Error:', error);
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

// Validate form data
function validateForm(data) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9\s\-\+\(\)]+$/;

    return (
        data.name.trim().length > 0 &&
        emailRegex.test(data.email) &&
        phoneRegex.test(data.phone) &&
        data.subject.trim().length > 0 &&
        data.message.trim().length > 0
    );
}

// Show form message
function showMessage(message, type) {
    if (!formMessage) return;

    formMessage.textContent = message;
    formMessage.className = 'form-message ' + type;

    // Auto-hide after 5 seconds
    setTimeout(() => {
        formMessage.style.display = 'none';
    }, 5000);
}

// ==================== SMOOTH SCROLLING ==================== 
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;

        e.preventDefault();
        const target = document.querySelector(href);
        
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ==================== SCROLL ANIMATIONS ==================== 
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe service cards, blog cards, team members
document.querySelectorAll('.service-card, .blog-card, .team-member, .service-item').forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
});

// ==================== NUMBER COUNTER ANIMATION ==================== 
const counters = document.querySelectorAll('.stat-number');
const speed = 200;

const runCounters = () => {
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        const increment = target / speed;

        const updateCount = () => {
            const count = +counter.innerText;

            if (count < target) {
                counter.innerText = Math.ceil(count + increment);
                setTimeout(updateCount, 10);
            } else {
                counter.innerText = target;
            }
        };

        updateCount();
    });
};

// Run counter animation when stats section is visible
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            runCounters();
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

document.querySelector('.stats')?.forEach(stat => {
    statsObserver.observe(stat);
});

// ==================== BLOG READ MORE MODAL ==================== 
const blogModal = document.getElementById('blog-modal');
const closeModal = document.querySelector('.close-modal');

document.querySelectorAll('.blog-card').forEach(card => {
    card.addEventListener('click', () => {
        const title = card.querySelector('h3').textContent;
        const excerpt = card.querySelector('.blog-excerpt').textContent;
        const category = card.querySelector('.blog-category').textContent;

        const modalContent = `
            <div class="modal-header">
                <h2>${title}</h2>
                <span class="blog-category">${category}</span>
            </div>
            <div class="modal-body">
                <p>${excerpt}</p>
                <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
                <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
            </div>
        `;

        if (blogModal) {
            blogModal.innerHTML = modalContent;
            blogModal.style.display = 'block';
        }
    });
});

closeModal?.addEventListener('click', () => {
    if (blogModal) {
        blogModal.style.display = 'none';
    }
});

window.addEventListener('click', (e) => {
    if (e.target === blogModal) {
        blogModal.style.display = 'none';
    }
});

// ==================== LAZY LOADING IMAGES ==================== 
const images = document.querySelectorAll('img[data-src]');

const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.getAttribute('data-src');
            img.removeAttribute('data-src');
            observer.unobserve(img);
        }
    });
});

images.forEach(img => imageObserver.observe(img));

// ==================== SERVICE CARD DETAIL VIEW ==================== 
const serviceItems = document.querySelectorAll('.service-item');

serviceItems.forEach(item => {
    item.addEventListener('click', () => {
        const title = item.querySelector('h3').textContent;
        const price = item.querySelector('.service-price').textContent;
        const duration = item.querySelector('.service-duration').textContent;

        console.log(`Selected: ${title} - ${price} - ${duration}`);
        // Could open a modal or navigate to booking page
    });
});

// ==================== TEAM MEMBER HOVER EFFECT ==================== 
const teamMembers = document.querySelectorAll('.team-member');

teamMembers.forEach(member => {
    member.addEventListener('mouseenter', () => {
        const info = member.querySelector('.team-info');
        if (info) {
            info.style.animation = 'slideUp 0.3s ease-out';
        }
    });
});

// ==================== ACCESSIBILITY IMPROVEMENTS ==================== 
// Add keyboard navigation support
document.addEventListener('keydown', (e) => {
    // Escape key closes mobile menu
    if (e.key === 'Escape') {
        navMenu?.classList.remove('active');
        updateHamburgerIcon();
        if (blogModal) blogModal.style.display = 'none';
    }
});

// ==================== INITIALIZE ON PAGE LOAD ==================== 
document.addEventListener('DOMContentLoaded', () => {
    console.log('Luxe Salon website loaded successfully');

    // Initialize first button as active
    const firstFilterBtn = document.querySelector('.filter-btn');
    if (firstFilterBtn) {
        firstFilterBtn.classList.add('active');
    }

    // Set counter data attributes if not already set
    document.querySelectorAll('.stat-number').forEach(stat => {
        if (!stat.getAttribute('data-target')) {
            stat.setAttribute('data-target', stat.textContent);
        }
    });
});

// ==================== PERFORMANCE: Debounce Function ==================== 
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ==================== PERFORMANCE: Throttle Function ==================== 
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Use throttle for scroll events
window.addEventListener('scroll', throttle(() => {
    // Add any scroll-based animations here
}, 100));

// ==================== FORM FIELD VALIDATION IN REAL-TIME ==================== 
const emailInput = document.querySelector('input[name="email"]');
const phoneInput = document.querySelector('input[name="phone"]');

emailInput?.addEventListener('blur', function() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (this.value && !emailRegex.test(this.value)) {
        this.style.borderColor = '#f8d7da';
    } else {
        this.style.borderColor = '#ddd';
    }
});

phoneInput?.addEventListener('blur', function() {
    const phoneRegex = /^[0-9\s\-\+\(\)]{10,}$/;
    if (this.value && !phoneRegex.test(this.value)) {
        this.style.borderColor = '#f8d7da';
    } else {
        this.style.borderColor = '#ddd';
    }
});

// ==================== SERVICE BOOKING (Placeholder) ==================== 
function bookService(serviceName, price) {
    console.log(`Booking ${serviceName} for ${price}`);
    // This would typically navigate to a booking page or open a booking form
    alert(`Booking ${serviceName}. Price: ${price}`);
}

// Export for use in HTML onclick handlers
window.bookService = bookService;
