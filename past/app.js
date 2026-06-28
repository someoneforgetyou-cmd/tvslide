// ========================================
// IMPORTS
// ========================================
import { db } from "../firebase-config.js";
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// ========================================
// CONFIGURATION
// ========================================
let menuItems = [];
let currentIndex = 0;
const SLIDE_DURATION = 7000; // 7 seconds
const PHOTO_TRANSITION_DURATION = 800;
const ANIMATION_DURATION = 2500; // Total animation time for all elements
let progressInterval;
let slideInterval;
let isTransitioning = false;

// 6 Different Animation Styles
const animationStyles = [
    "style-cinematic",
    "style-vertical",
    "style-burst",
    "style-glitch",
    "style-swirl",
    "style-slide-fade"
];
let currentStyleIndex = 0;

// Zoom variations for photos
const zoomStyles = [
    'slide-zoom',
    'slide-zoom-right',
    'slide-zoom-left',
    'slide-zoom-up',
    'slide-zoom-down'
];
let currentZoomIndex = 0;

// ========================================
// DOM REFERENCES
// ========================================
const slideDetails = document.getElementById("slideDetails");
const slideWrapper = document.getElementById("slideWrapper");
const slideName = document.getElementById("slideName");
const slideDescription = document.getElementById("slideDescription");
const slidePrice = document.getElementById("slidePrice");
const slideCategory = document.getElementById("slideCategory");
const progressBar = document.getElementById("progressBar");
const offlineIndicator = document.getElementById("offlineIndicator");
const confettiContainer = document.getElementById("confettiContainer");
const loadingScreen = document.getElementById("loadingScreen");
const slideNumber = document.getElementById("slideNumber");
const totalSlides = document.getElementById("totalSlides");
const carouselTrack = document.getElementById("carouselTrack");
const photoIndicators = document.getElementById("photoIndicators");

// ========================================
// PARTICLES SYSTEM
// ========================================
function initParticles() {
    const canvas = document.createElement('canvas');
    canvas.id = 'particlesCanvas';
    document.getElementById('particlesCanvas').appendChild(canvas);
    
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId;
    
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    window.addEventListener('resize', resize);
    resize();
    
    class Particle {
        constructor() {
            this.reset();
        }
        
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.color = ['#ffb703', '#06d6a0', '#00b4d8', '#ff006e'][Math.floor(Math.random() * 4)];
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.opacity;
            ctx.fill();
        }
    }
    
    for (let i = 0; i < 80; i++) {
        particles.push(new Particle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 150) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(255, 255, 255, ${0.05 * (1 - distance / 150)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
        
        animationId = requestAnimationFrame(animate);
    }
    
    animate();
    
    return () => {
        cancelAnimationFrame(animationId);
        window.removeEventListener('resize', resize);
    };
}

// ========================================
// PROMO BANNER - CLOSE
// ========================================
window.closePromo = function() {
    const banner = document.getElementById('promoBanner');
    if (banner) {
        banner.style.transition = 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
        banner.style.transform = 'translateX(-50%) translateY(100px) scale(0.8)';
        banner.style.opacity = '0';
        setTimeout(() => { banner.style.display = 'none'; }, 600);
    }
};

// ========================================
// QR CODE
// ========================================
function generateMenuQR() {
    const currentURL = window.location.href;
    const qrContainer = document.getElementById("qrcode");
    if (qrContainer) {
        qrContainer.innerHTML = "";
        new QRCode(qrContainer, {
            text: currentURL,
            width: 130,
            height: 130,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
    }
}

// ========================================
// ONLINE / OFFLINE
// ========================================
function checkOnline() {
    if (offlineIndicator) {
        offlineIndicator.style.display = navigator.onLine ? "none" : "block";
        if (!navigator.onLine) {
            offlineIndicator.style.animation = 'slideDown 0.5s ease';
        }
    }
}
window.addEventListener('online', checkOnline);
window.addEventListener('offline', checkOnline);

// ========================================
// CONFETTI
// ========================================
function showConfetti(duration = 5000) {
    if (!confettiContainer) return;
    
    confettiContainer.style.display = "block";
    confettiContainer.innerHTML = "";
    
    const colors = ['#ffb703', '#ff6b35', '#06d6a0', '#00b4d8', '#ff006e', '#ffd700', '#ff4500', '#7b2ffc'];
    
    for (let i = 0; i < 80; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = Math.random() * 100 + '%';
        piece.style.animationDuration = (2 + Math.random() * 4) + 's';
        piece.style.animationDelay = (Math.random() * 2) + 's';
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        piece.style.width = (6 + Math.random() * 12) + 'px';
        piece.style.height = (6 + Math.random() * 12) + 'px';
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        piece.style.transform = `rotate(${Math.random() * 360}deg)`;
        confettiContainer.appendChild(piece);
    }
    
    setTimeout(() => {
        confettiContainer.style.display = "none";
        confettiContainer.innerHTML = "";
    }, duration);
}

// ========================================
// BUILD PHOTO CAROUSEL
// ========================================
function buildCarousel() {
    carouselTrack.innerHTML = '';
    
    menuItems.forEach((item, index) => {
        const slide = document.createElement('div');
        slide.className = 'carousel-slide';
        slide.dataset.index = index;
        
        const img = document.createElement('img');
        img.src = item.imageUrl || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800";
        img.alt = item.name || "የምግብ ፎቶ";
        img.loading = 'lazy';
        
        const zoomClass = zoomStyles[index % zoomStyles.length];
        img.className = zoomClass;
        
        slide.appendChild(img);
        carouselTrack.appendChild(slide);
    });
    
    createPhotoIndicators();
}

// ========================================
// CREATE PHOTO INDICATORS
// ========================================
function createPhotoIndicators() {
    photoIndicators.innerHTML = '';
    menuItems.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.className = 'photo-dot' + (index === 0 ? ' active' : '');
        dot.dataset.index = index;
        dot.addEventListener('click', () => {
            if (index !== currentIndex && !isTransitioning) {
                currentIndex = index;
                displaySlide();
                clearInterval(slideInterval);
                startSliders();
            }
        });
        photoIndicators.appendChild(dot);
    });
}

// ========================================
// UPDATE PHOTO INDICATORS
// ========================================
function updatePhotoIndicators() {
    const dots = photoIndicators.querySelectorAll('.photo-dot');
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentIndex);
    });
}

// ========================================
// CHANGE PHOTO
// ========================================
function changePhoto(index, animate = true) {
    const totalSlides = menuItems.length;
    if (totalSlides === 0) return;
    
    const normalizedIndex = ((index % totalSlides) + totalSlides) % totalSlides;
    const translateX = -normalizedIndex * 100;
    
    if (animate) {
        carouselTrack.style.transition = `transform ${PHOTO_TRANSITION_DURATION}ms cubic-bezier(0.16, 1, 0.3, 1)`;
    } else {
        carouselTrack.style.transition = 'none';
    }
    
    carouselTrack.style.transform = `translateX(${translateX}%)`;
    updatePhotoIndicators();
}

// ========================================
// FETCH MENU
// ========================================
async function fetchMenu() {
    try {
        checkOnline();
        const q = query(collection(db, "menuItems"), where("isAvailable", "==", true));
        const querySnapshot = await getDocs(q);
        
        menuItems = [];
        querySnapshot.forEach((doc) => {
            menuItems.push({ id: doc.id, ...doc.data() });
        });

        if (menuItems.length > 0) {
            totalSlides.textContent = String(menuItems.length).padStart(2, '0');
            buildCarousel();
            displaySlide();
            startSliders();
            hideLoading();
        } else {
            slideName.innerText = "ምንም ምግብ የለም!";
            hideLoading();
        }
    } catch (error) {
        console.error("Error fetching documents: ", error);
        loadFallbackMenu();
    }
}

// ========================================
// FALLBACK MENU
// ========================================
function loadFallbackMenu() {
    menuItems = [
        {
            name: "የበሬ ጥብስ",
            description: "በልዩ ቅመም የተዘጋጀ ጥብስ ከሳላጣ ጋር",
            price: "350.00",
            category: "ዋና ምግብ",
            imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800",
            isSpecial: true
        },
        {
            name: "ዶሮ ወጥ",
            description: "መራራ ቅመም ያለው ልዩ ዶሮ ወጥ",
            price: "280.00",
            category: "ዋና ምግብ",
            imageUrl: "https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=800",
            isSpecial: false
        },
        {
            name: "ኢንጅራ ከወጥ",
            description: "ትኩስ ኢንጅራ ከተለያዩ ወጦች ጋር",
            price: "220.00",
            category: "ልዩ ምግብ",
            imageUrl: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800",
            isSpecial: true
        },
        {
            name: "ቡና ማኪያቶ",
            description: "አረቢካ ቡና ከወተት አረፋ ጋር",
            price: "120.00",
            category: "መጠጥ",
            imageUrl: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=800",
            isSpecial: false
        },
        {
            name: "ሳላጣ",
            description: "ትኩስ አትክልቶች ከልዩ ቅመም ጋር",
            price: "180.00",
            category: "ጤናማ ምግብ",
            imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800",
            isSpecial: false
        },
        {
            name: "ፓስታ",
            description: "ኢጣሊያዊ ፓስታ ከልዩ ስጋ ጋር",
            price: "250.00",
            category: "አለም አቀፍ",
            imageUrl: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800",
            isSpecial: false
        }
    ];
    totalSlides.textContent = String(menuItems.length).padStart(2, '0');
    buildCarousel();
    displaySlide();
    startSliders();
    hideLoading();
}

// ========================================
// DISPLAY SLIDE (SYNCHRONIZED ANIMATIONS)
// ========================================
function displaySlide() {
    if (isTransitioning) return;
    isTransitioning = true;
    
    const item = menuItems[currentIndex];
    if (!item) {
        isTransitioning = false;
        return;
    }
    
    // 1. Change photo
    changePhoto(currentIndex, true);
    
    // 2. Remove all old animations
    slideDetails.className = "slide-details";
    slideName.style.animation = 'none';
    slideDescription.style.animation = 'none';
    slidePrice.parentElement.style.animation = 'none';
    const orderBtn = document.querySelector('.order-btn');
    if (orderBtn) orderBtn.style.animation = 'none';
    const badge = document.querySelector('.badge');
    if (badge) badge.style.animation = 'none';
    
    // 3. Reset all elements to hidden state
    slideName.style.width = '0';
    slideName.style.opacity = '0';
    slideDescription.style.opacity = '0';
    slidePrice.parentElement.style.opacity = '0';
    if (orderBtn) orderBtn.style.opacity = '0';
    if (badge) badge.style.opacity = '0';
    
    // 4. Force reflow
    slideDetails.offsetHeight;
    slideName.offsetHeight;
    slideDescription.offsetHeight;
    slidePrice.parentElement.offsetHeight;
    if (orderBtn) orderBtn.offsetHeight;
    if (badge) badge.offsetHeight;
    
    // 5. Select animation style
    const selectedAnimation = animationStyles[currentStyleIndex];
    currentStyleIndex = (currentStyleIndex + 1) % animationStyles.length;
    
    // 6. Update content
    slideCategory.textContent = item.category || "ምድብ";
    slideName.textContent = item.name || "የምግብ ስም";
    slideDescription.textContent = item.description || "በአል-ሰላም ምርጥ ጥራት የተዘጋጀ ምርጥ ምግብ";
    slidePrice.textContent = parseFloat(item.price || 0).toFixed(2);
    slideNumber.textContent = String(currentIndex + 1).padStart(2, '0');
    
    // ============================================================
    // 7. START ALL ANIMATIONS AT THE SAME TIME
    //    Each element has a different delay but they all finish
    //    at the SAME time (ANIMATION_DURATION)
    // ============================================================
    
    // Main container animation (starts immediately, finishes at 2500ms)
    slideDetails.className = "slide-details " + selectedAnimation;
    
    // Category badge - starts at 100ms, finishes at 2500ms
    setTimeout(() => {
        if (badge) {
            badge.style.opacity = '0';
            badge.style.animation = 'none';
            badge.offsetHeight;
            badge.style.opacity = '1';
            badge.style.animation = 'staggerIn 0.8s ease forwards';
        }
    }, 100);
    
    // Title - starts at 300ms, finishes at 2500ms
    setTimeout(() => {
        slideName.style.width = '0';
        slideName.style.animation = 'none';
        slideName.offsetHeight;
        slideName.style.width = '100%';
        slideName.style.opacity = '1';
        // For desktop, use typewriter effect
        if (window.innerWidth > 900) {
            slideName.style.animation = 'typewriter 2s steps(40) forwards, blinkCursor 0.8s step-end infinite';
        } else {
            slideName.style.animation = 'none';
            slideName.style.opacity = '1';
            slideName.style.width = '100%';
        }
    }, 300);
    
    // Description - starts at 500ms, finishes at 2500ms
    setTimeout(() => {
        slideDescription.style.opacity = '0';
        slideDescription.style.animation = 'none';
        slideDescription.offsetHeight;
        slideDescription.style.opacity = '1';
        slideDescription.style.animation = 'fadeUp 0.8s ease forwards';
    }, 500);
    
    // Price - starts at 700ms, finishes at 2500ms (WAITS FOR OTHERS)
    setTimeout(() => {
        const priceContainer = document.querySelector('.price-container');
        if (priceContainer) {
            priceContainer.style.opacity = '0';
            priceContainer.style.animation = 'none';
            priceContainer.offsetHeight;
            priceContainer.style.opacity = '1';
            priceContainer.style.animation = 'bounceIn 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards';
        }
    }, 700);
    
    // Order button - starts at 900ms, finishes at 2500ms
    setTimeout(() => {
        if (orderBtn) {
            orderBtn.style.opacity = '0';
            orderBtn.style.animation = 'none';
            orderBtn.offsetHeight;
            orderBtn.style.opacity = '1';
            orderBtn.style.animation = 'slideBtn 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards';
        }
    }, 900);
    
    // 8. Confetti for special items (triggers at 1200ms)
    if (item.isSpecial) {
        setTimeout(() => showConfetti(4000), 1200);
    }
    
    // 9. Reset progress bar at 1500ms (after animations are mostly done)
    setTimeout(() => resetProgressBar(), 1500);
    
    // 10. Unlock transition after ALL animations complete (2500ms)
    setTimeout(() => {
        isTransitioning = false;
    }, ANIMATION_DURATION + 200);
}

// ========================================
// PROGRESS BAR
// ========================================
function resetProgressBar() {
    clearInterval(progressInterval);
    progressBar.style.width = "0%";
    let start = Date.now();
    
    progressInterval = setInterval(() => {
        let timePassed = Date.now() - start;
        let percentage = Math.min((timePassed / SLIDE_DURATION) * 100, 100);
        progressBar.style.width = percentage + "%";
        
        if (percentage >= 100) {
            clearInterval(progressInterval);
        }
    }, 30);
}

// ========================================
// SLIDE TIMER
// ========================================
function startSliders() {
    clearInterval(slideInterval);
    slideInterval = setInterval(() => {
        if (menuItems.length > 1 && !isTransitioning) {
            currentIndex = (currentIndex + 1) % menuItems.length;
            displaySlide();
        }
    }, SLIDE_DURATION);
}

// ========================================
// HIDE LOADING SCREEN
// ========================================
function hideLoading() {
    if (loadingScreen) {
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 800);
        }, 1000);
    }
}

// ========================================
// KEYBOARD NAVIGATION
// ========================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (menuItems.length > 0 && !isTransitioning) {
            currentIndex = (currentIndex + 1) % menuItems.length;
            displaySlide();
            clearInterval(slideInterval);
            startSliders();
        }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (menuItems.length > 0 && !isTransitioning) {
            currentIndex = (currentIndex - 1 + menuItems.length) % menuItems.length;
            displaySlide();
            clearInterval(slideInterval);
            startSliders();
        }
    }
});

// ========================================
// TOUCH SUPPORT
// ========================================
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
});

document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
});

function handleSwipe() {
    if (isTransitioning) return;
    
    const diffX = touchStartX - touchEndX;
    const diffY = touchStartY - touchEndY;
    const threshold = 50;
    
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > threshold) {
        if (diffX > 0) {
            currentIndex = (currentIndex + 1) % menuItems.length;
        } else {
            currentIndex = (currentIndex - 1 + menuItems.length) % menuItems.length;
        }
        displaySlide();
        clearInterval(slideInterval);
        startSliders();
    }
}

// ========================================
// AUTO-PLAY PAUSE ON HOVER
// ========================================
const dashboard = document.querySelector('.menu-dashboard');
if (dashboard) {
    dashboard.addEventListener('mouseenter', () => {
        clearInterval(slideInterval);
    });
    dashboard.addEventListener('mouseleave', () => {
        startSliders();
    });
}

// ========================================
// WINDOW RESIZE
// ========================================
window.addEventListener('resize', () => {
    if (carouselTrack) {
        const translateX = -currentIndex * 100;
        carouselTrack.style.transition = 'none';
        carouselTrack.style.transform = `translateX(${translateX}%)`;
        carouselTrack.offsetHeight;
        carouselTrack.style.transition = `transform ${PHOTO_TRANSITION_DURATION}ms cubic-bezier(0.16, 1, 0.3, 1)`;
    }
});

// ========================================
// INITIALIZE
// ========================================
initParticles();
fetchMenu();
generateMenuQR();
checkOnline();

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
        .then(() => console.log('✅ Service Worker registered'))
        .catch(err => console.log('❌ Service Worker registration failed:', err));
}

console.log('🎬 ፉላ ፉላ ካፌ - ሲኒማቲክ ዲጂታል ሜኑ ተጀምሯል!');
console.log(`📋 ${menuItems.length} ምግቦች ተጭነዋል`);
console.log('🔄 ሁሉም አኒሜሽኖች በአንድ ላይ ይጨርሳሉ!');