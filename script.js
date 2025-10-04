// Gallery JavaScript functionality
class ImageGallery {
    constructor() {
        this.gallery = document.getElementById('gallery');
        this.searchInput = document.getElementById('searchInput');
        this.categoryFilter = document.getElementById('categoryFilter');
        this.gridViewBtn = document.getElementById('gridView');
        this.listViewBtn = document.getElementById('listView');
        this.lightbox = document.getElementById('lightbox');
        this.lightboxImage = document.getElementById('lightbox-image');
        this.lightboxTitle = document.getElementById('lightbox-title');
        this.lightboxDescription = document.getElementById('lightbox-description');
        this.closeLightbox = document.querySelector('.close-lightbox');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        
        this.currentImageIndex = 0;
        this.filteredImages = [];
        this.allImages = [];
        
        this.init();
    }
    
    init() {
        this.showLoadingSpinner();
        this.loadImages();
        this.bindEvents();
        this.setupIntersectionObserver();
    }
    
    showLoadingSpinner() {
        this.loadingSpinner.classList.remove('hidden');
    }
    
    hideLoadingSpinner() {
        setTimeout(() => {
            this.loadingSpinner.classList.add('hidden');
        }, 1000);
    }
    
    loadImages() {
        const galleryItems = document.querySelectorAll('.gallery-item');
        this.allImages = Array.from(galleryItems);
        this.filteredImages = [...this.allImages];
        
        // Simulate loading delay
        setTimeout(() => {
            this.hideLoadingSpinner();
        }, 1500);
    }
    
    bindEvents() {
        // Search functionality
        this.searchInput.addEventListener('input', (e) => {
            this.filterImages();
        });
        
        // Category filter
        this.categoryFilter.addEventListener('change', () => {
            this.filterImages();
        });
        
        // View toggle
        this.gridViewBtn.addEventListener('click', () => {
            this.toggleView('grid');
        });
        
        this.listViewBtn.addEventListener('click', () => {
            this.toggleView('list');
        });
        
        // Lightbox events
        this.allImages.forEach((item, index) => {
            item.addEventListener('click', () => {
                this.openLightbox(index);
            });
        });
        
        this.closeLightbox.addEventListener('click', () => {
            this.closeLightboxModal();
        });
        
        this.prevBtn.addEventListener('click', () => {
            this.showPreviousImage();
        });
        
        this.nextBtn.addEventListener('click', () => {
            this.showNextImage();
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (this.lightbox.style.display === 'block') {
                switch(e.key) {
                    case 'Escape':
                        this.closeLightboxModal();
                        break;
                    case 'ArrowLeft':
                        this.showPreviousImage();
                        break;
                    case 'ArrowRight':
                        this.showNextImage();
                        break;
                }
            }
        });
        
        // Click outside lightbox to close
        this.lightbox.addEventListener('click', (e) => {
            if (e.target === this.lightbox) {
                this.closeLightboxModal();
            }
        });
        
        // Touch events for mobile
        this.setupTouchEvents();
    }
    
    setupTouchEvents() {
        let startX = 0;
        let startY = 0;
        
        this.lightbox.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });
        
        this.lightbox.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;
            
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            
            const diffX = startX - endX;
            const diffY = startY - endY;
            
            // Only trigger if horizontal swipe is more significant than vertical
            if (Math.abs(diffX) > Math.abs(diffY)) {
                if (Math.abs(diffX) > 50) { // Minimum swipe distance
                    if (diffX > 0) {
                        this.showNextImage();
                    } else {
                        this.showPreviousImage();
                    }
                }
            }
            
            startX = 0;
            startY = 0;
        });
    }
    
    filterImages() {
        const searchTerm = this.searchInput.value.toLowerCase().trim();
        const selectedCategory = this.categoryFilter.value;
        
        this.allImages.forEach(item => {
            const title = item.dataset.title.toLowerCase();
            const description = item.dataset.description.toLowerCase();
            const category = item.dataset.category;
            
            const matchesSearch = !searchTerm || 
                title.includes(searchTerm) || 
                description.includes(searchTerm);
            
            const matchesCategory = selectedCategory === 'all' || category === selectedCategory;
            
            if (matchesSearch && matchesCategory) {
                item.classList.remove('hidden');
                item.style.animation = 'fadeInUp 0.6s ease forwards';
            } else {
                item.classList.add('hidden');
            }
        });
        
        // Update filtered images array
        this.filteredImages = this.allImages.filter(item => !item.classList.contains('hidden'));
    }
    
    toggleView(viewType) {
        if (viewType === 'grid') {
            this.gallery.classList.remove('list-view');
            this.gridViewBtn.classList.add('active');
            this.listViewBtn.classList.remove('active');
        } else {
            this.gallery.classList.add('list-view');
            this.listViewBtn.classList.add('active');
            this.gridViewBtn.classList.remove('active');
        }
    }
    
    openLightbox(index) {
        const visibleImages = this.allImages.filter(item => !item.classList.contains('hidden'));
        const actualIndex = visibleImages.indexOf(this.allImages[index]);
        
        if (actualIndex === -1) return;
        
        this.currentImageIndex = actualIndex;
        this.showLightboxImage(visibleImages[actualIndex]);
        this.lightbox.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
        
        // Add entrance animation
        setTimeout(() => {
            this.lightbox.style.opacity = '1';
        }, 10);
    }
    
    showLightboxImage(imageElement) {
        const img = imageElement.querySelector('img');
        const title = imageElement.querySelector('h3').textContent;
        const description = imageElement.querySelector('p').textContent;
        
        this.lightboxImage.src = img.src;
        this.lightboxImage.alt = img.alt;
        this.lightboxTitle.textContent = title;
        this.lightboxDescription.textContent = description;
    }
    
    showPreviousImage() {
        const visibleImages = this.allImages.filter(item => !item.classList.contains('hidden'));
        this.currentImageIndex = (this.currentImageIndex - 1 + visibleImages.length) % visibleImages.length;
        this.showLightboxImage(visibleImages[this.currentImageIndex]);
    }
    
    showNextImage() {
        const visibleImages = this.allImages.filter(item => !item.classList.contains('hidden'));
        this.currentImageIndex = (this.currentImageIndex + 1) % visibleImages.length;
        this.showLightboxImage(visibleImages[this.currentImageIndex]);
    }
    
    closeLightboxModal() {
        this.lightbox.style.opacity = '0';
        setTimeout(() => {
            this.lightbox.style.display = 'none';
            document.body.style.overflow = 'auto'; // Restore scrolling
        }, 300);
    }
    
    setupIntersectionObserver() {
        // Lazy loading for images (if needed in the future)
        const observerOptions = {
            root: null,
            rootMargin: '50px',
            threshold: 0.1
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target.querySelector('img');
                    if (img && img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                        observer.unobserve(entry.target);
                    }
                }
            });
        }, observerOptions);
        
        // Observe all gallery items for future lazy loading
        this.allImages.forEach(item => {
            observer.observe(item);
        });
    }
    
    // Smooth scroll to top function
    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
    
    // Add scroll-to-top button functionality
    addScrollToTopButton() {
        const scrollBtn = document.createElement('button');
        scrollBtn.innerHTML = '↑';
        scrollBtn.className = 'scroll-to-top';
        scrollBtn.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 50px;
            height: 50px;
            border-radius: 50%;
            border: none;
            background: rgba(255,255,255,0.2);
            color: white;
            font-size: 20px;
            cursor: pointer;
            opacity: 0;
            transition: all 0.3s ease;
            z-index: 100;
            backdrop-filter: blur(10px);
        `;
        
        document.body.appendChild(scrollBtn);
        
        // Show/hide button based on scroll position
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                scrollBtn.style.opacity = '1';
                scrollBtn.style.transform = 'translateY(0)';
            } else {
                scrollBtn.style.opacity = '0';
                scrollBtn.style.transform = 'translateY(20px)';
            }
        });
        
        scrollBtn.addEventListener('click', () => {
            this.scrollToTop();
        });
    }
}

// Initialize gallery when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const gallery = new ImageGallery();
    
    // Add scroll-to-top button
    gallery.addScrollToTopButton();
    
    // Add some additional interactive features
    addImageHoverEffects();
    addKeyboardShortcuts();
});

// Additional hover effects
function addImageHoverEffects() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    galleryItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Keyboard shortcuts
function addKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + F to focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            document.getElementById('searchInput').focus();
        }
        
        // Ctrl/Cmd + G to toggle grid view
        if ((e.ctrlKey || e.metaKey) && e.key === 'g') {
            e.preventDefault();
            document.getElementById('gridView').click();
        }
        
        // Ctrl/Cmd + L to toggle list view
        if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
            e.preventDefault();
            document.getElementById('listView').click();
        }
    });
}

// Performance optimization: Debounce search input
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

// Apply debouncing to search input
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const gallery = new ImageGallery();
    
    // Debounce search to improve performance
    const debouncedFilter = debounce(() => {
        gallery.filterImages();
    }, 300);
    
    searchInput.addEventListener('input', debouncedFilter);
});
