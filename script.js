document.addEventListener('DOMContentLoaded', function() {
    
    // Mobile menu toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            this.classList.toggle('active');
        });
    }
    
    // Close mobile menu when clicking a link
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            menuToggle.classList.remove('active');
        });
    });
    
    // Certificate modal functionality for internships and certifications
    const modalOverlay = document.getElementById('certificate-modal');
    const modalClose = document.querySelector('.modal-close');
    const internshipCards = document.querySelectorAll('.internship-card, .certification-card');
    const modalTitle = document.getElementById('modal-cert-title');
    const certificatePreview = document.getElementById('certificate-preview');
    
    // Open modal when clicking on internship or certification cards
    internshipCards.forEach(card => {
        card.addEventListener('click', function() {
            const title = this.querySelector('.internship-title, .certification-title').textContent;
            const certificateImage = this.dataset.image || `./assets/images/certificates/${this.dataset.certificate}.jpg`;
            
            modalTitle.textContent = `${title} - Certificate`;
            
            // Create image element with error handling
            const img = document.createElement('img');
            img.src = certificateImage;
            img.alt = `${title} Certificate`;
            img.className = 'certificate-image';
            img.onerror = function() {
                certificatePreview.innerHTML = `
                    <div class="certificate-placeholder">
                        <i class="fas fa-file-certificate"></i>
                        <p>Certificate image not found</p>
                        <p class="certificate-note">Please ensure the file exists at:<br>${certificateImage}</p>
                        <p class="certificate-note">File name should match exactly</p>
                    </div>
                `;
            };
            
            // Clear previous content and add new image
            certificatePreview.innerHTML = '';
            certificatePreview.appendChild(img);
            
            modalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });
    
    // Achievement Certificate Viewer - Automatic Image Detection
    const achievementFolders = {
        'tcs-codevita': './assets/images/certificates/achievements/tcs-codevita',
        'uwa-hack-impact': './assets/images/certificates/achievements/uwa-hack-impact',
        'hcl-guvi-star': './assets/images/certificates/achievements/hcl-guvi-star',
        'hackerrank-code-autopsy': './assets/images/certificates/achievements/hackerrank-code-autopsy',
        'ai-autonomous-hackathon': './assets/images/certificates/achievements/ai-autonomous-hackathon'
    };
    
    const achievementModal = document.getElementById('achievement-modal');
    const achievementModalClose = document.getElementById('achievement-modal-close');
    const achievementImage = document.getElementById('achievement-image');
    const achievementTitle = document.getElementById('achievement-title');
    const achievementCounter = document.getElementById('achievement-counter');
    const achievementPrevBtn = document.getElementById('achievement-prev');
    const achievementNextBtn = document.getElementById('achievement-next');
    
    let currentAchievementId = null;
    let currentImageIndex = 0;
    let currentImages = [];
    
    // Function to detect available images using Image() object
    function detectAchievementImages(achievementId, callback) {
        const folderPath = achievementFolders[achievementId];
        if (!folderPath) {
            callback([]);
            return;
        }
        
        const images = [];
        let imageNumber = 1;
        let checksPending = 0;
        let foundGap = false;
        
        function checkNextImage() {
            if (foundGap) {
                // All images checked, return the array
                callback(images);
                return;
            }
            
            const imagePath = `${folderPath}/proof-${imageNumber}.jpg`;
            const img = new Image();
            checksPending++;
            
            img.onload = function() {
                checksPending--;
                images.push(imagePath);
                imageNumber++;
                
                // Continue checking next image
                if (checksPending === 0) {
                    checkNextImage();
                }
            };
            
            img.onerror = function() {
                checksPending--;
                foundGap = true;
                
                if (checksPending === 0) {
                    callback(images);
                }
            };
            
            // Start loading - this triggers onload or onerror
            img.src = imagePath;
        }
        
        checkNextImage();
    }
    
    // Open achievement certificate viewer when clicking achievement card
    document.querySelectorAll('.achievement-card').forEach(card => {
        card.addEventListener('click', function() {
            const achievementId = this.dataset.gallery;
            if (achievementFolders[achievementId]) {
                currentAchievementId = achievementId;
                
                // Detect available images for this achievement
                detectAchievementImages(achievementId, function(images) {
                    if (images.length === 0) {
                        console.warn(`No images found for achievement: ${achievementId}`);
                        return;
                    }
                    
                    currentImages = images;
                    currentImageIndex = 0;
                    
                    const title = card.querySelector('.timeline-title').textContent;
                    achievementTitle.textContent = `${title} - Certificate`;
                    
                    displayAchievementImage();
                    achievementModal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                });
            }
        });
    });
    
    function displayAchievementImage() {
        if (currentImages.length === 0) return;
        
        achievementImage.src = currentImages[currentImageIndex];
        achievementCounter.textContent = `${currentImageIndex + 1} / ${currentImages.length}`;
        
        // For single image: hide buttons completely
        if (currentImages.length === 1) {
            achievementPrevBtn.style.display = 'none';
            achievementNextBtn.style.display = 'none';
        } else {
            // Show buttons for multiple images
            achievementPrevBtn.style.display = 'flex';
            achievementNextBtn.style.display = 'flex';
            
            // Disable prev on first image
            achievementPrevBtn.style.opacity = currentImageIndex === 0 ? '0.4' : '1';
            achievementPrevBtn.style.pointerEvents = currentImageIndex === 0 ? 'none' : 'auto';
            
            // Disable next on last image
            achievementNextBtn.style.opacity = currentImageIndex === currentImages.length - 1 ? '0.4' : '1';
            achievementNextBtn.style.pointerEvents = currentImageIndex === currentImages.length - 1 ? 'none' : 'auto';
        }
    }
    
    achievementPrevBtn.addEventListener('click', function() {
        if (currentImageIndex > 0) {
            currentImageIndex--;
            displayAchievementImage();
        }
    });
    
    achievementNextBtn.addEventListener('click', function() {
        if (currentImageIndex < currentImages.length - 1) {
            currentImageIndex++;
            displayAchievementImage();
        }
    });
    
    // Close achievement modal
    achievementModalClose.addEventListener('click', function() {
        achievementModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    });
    
    achievementModal.addEventListener('click', function(e) {
        if (e.target === achievementModal) {
            achievementModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && achievementModal.classList.contains('active')) {
            achievementModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
    
    // Close certificate modal
    modalClose.addEventListener('click', function() {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    });
    
    // Close modal when clicking outside the modal content
    modalOverlay.addEventListener('click', function(e) {
        if (e.target === modalOverlay) {
            modalOverlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
            modalOverlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
    
    // Navbar scroll effect
    let lastScrollTop = 0;
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            // Scrolling down
            navbar.style.transform = 'translateY(-100%)';
            navbar.style.boxShadow = 'none';
        } else {
            // Scrolling up
            navbar.style.transform = 'translateY(0)';
        }
        
        // Add shadow when scrolled
        if (scrollTop > 50) {
            navbar.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.2)';
        }
        
        lastScrollTop = scrollTop;
        
        // Update active nav link
        updateActiveNavLink();
        
        // Trigger scroll animations
        triggerScrollAnimations();
    });
    
    // Update active navigation link
    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.nav-menu a');
        
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').substring(1) === current) {
                link.classList.add('active');
            }
        });
    }
    
    // Scroll animations
    function triggerScrollAnimations() {
        const sections = document.querySelectorAll('.section');
        
        sections.forEach(section => {
            const sectionTop = section.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            
            if (sectionTop < windowHeight * 0.85) {
                section.classList.add('visible');
                
                // Stagger animation for grid items
                const gridItems = section.querySelectorAll('.internship-card, .certification-card, .project-card, .skill-category, .education-card');
                gridItems.forEach((item, index) => {
                    item.style.transitionDelay = `${index * 0.1}s`;
                });
            }
        });
    }
    
    // Initialize animations on page load
    setTimeout(() => {
        triggerScrollAnimations();
    }, 250);
    
    // Add CSS for active nav link
    const style = document.createElement('style');
    style.textContent = `
        .nav-menu a.active {
            color: var(--accent-primary) !important;
        }
        
        .nav-menu a.active::after {
            width: 100% !important;
        }
        
        .internship-card,
        .certification-card,
        .project-card,
        .skill-category,
        .education-card {
            transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) !important;
        }
        
        .contact-item {
            transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        
        .profile-image {
            transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
    `;
    document.head.appendChild(style);
    
    // Initialize active state for home link
    const homeLink = document.querySelector('.nav-menu a[href="#home"]');
    if (homeLink) {
        homeLink.classList.add('active');
    }
    
    // Profile image error handling enhancement
    const profileImage = document.querySelector('.profile-image');
    if (profileImage) {
        profileImage.addEventListener('error', function() {
            // If both images fail, show icon
            if (this.src.includes('profile-backup.jpg')) {
                this.style.display = 'none';
                const placeholder = document.createElement('div');
                placeholder.className = 'profile-placeholder';
                placeholder.innerHTML = '<i class="fas fa-user-circle"></i>';
                this.parentElement.appendChild(placeholder);
            }
        });
    }
    
    // Print current year in footer
    const currentYear = new Date().getFullYear();
    const footerText = document.querySelector('.footer-text');
    if (footerText) {
        footerText.textContent = `© ${currentYear} Aravind Adityaa. All rights reserved.`;
    }
});