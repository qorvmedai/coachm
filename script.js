/**
 * COACHM BRAND Premium Advertising Landing Page
 * Vanilla JavaScript Implementation
 */

(function() {
    'use strict';

    // -------------------------------------------------------------------------
    // STATE & CONFIG
    // -------------------------------------------------------------------------
    const state = {
        isMobile: window.innerWidth < 768,
        prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        scrollY: 0,
        lastScrollY: 0,
        viewportHeight: window.innerHeight,
        viewportWidth: window.innerWidth,
    };

    // -------------------------------------------------------------------------
    // UTILITY FUNCTIONS
    // -------------------------------------------------------------------------
    function debounce(fn, delay) {
        let timeoutId;
        return function(...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => fn.apply(this, args), delay);
        };
    }

    function throttle(fn, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                fn.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    function easeOutExpo(t) {
        return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    // -------------------------------------------------------------------------
    // 1. SCROLL PROGRESS BAR
    // -------------------------------------------------------------------------
    function initScrollProgress() {
        const progressBar = document.getElementById('scrollProgress');
        if (!progressBar) return;

        function updateProgress() {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            if (docHeight > 0) {
                const scrollPercent = (scrollTop / docHeight) * 100;
                progressBar.style.width = `${scrollPercent}%`;
            }
        }

        window.addEventListener('scroll', () => {
            requestAnimationFrame(updateProgress);
        }, { passive: true });
        
        updateProgress();
    }

    // -------------------------------------------------------------------------
    // 2. NAVIGATION & 3. HAMBURGER MENU
    // -------------------------------------------------------------------------
    function initNavigation() {
        const nav = document.getElementById('mainNav');
        const hamburgerBtn = document.getElementById('hamburgerBtn');
        const mobileMenu = document.getElementById('mobileMenu');
        const navLinks = document.querySelectorAll('a[href^="#"]');
        let isMenuOpen = false;

        // Nav scroll effect
        function handleNavScroll() {
            if (window.scrollY > 80) {
                nav?.classList.add('nav-scrolled');
            } else {
                nav?.classList.remove('nav-scrolled');
            }
        }

        window.addEventListener('scroll', throttle(handleNavScroll, 100), { passive: true });
        handleNavScroll(); // Init

        // Toggle mobile menu
        function toggleMenu(forceClose = false) {
            if (!hamburgerBtn || !mobileMenu) return;
            
            if (forceClose || isMenuOpen) {
                isMenuOpen = false;
                document.body.classList.remove('menu-open');
                hamburgerBtn.classList.remove('active');
                mobileMenu.classList.remove('open');
            } else {
                isMenuOpen = true;
                document.body.classList.add('menu-open');
                hamburgerBtn.classList.add('active');
                mobileMenu.classList.add('open');
            }
        }

        hamburgerBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMenu();
        });

        // Close on clicking outside
        document.addEventListener('click', (e) => {
            if (isMenuOpen && mobileMenu && !mobileMenu.contains(e.target) && !hamburgerBtn.contains(e.target)) {
                toggleMenu(true);
            }
        });

        // Close on Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isMenuOpen) {
                toggleMenu(true);
            }
        });

        // Smooth scroll for anchor links & close menu
        navLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const targetEl = document.querySelector(targetId);
                if (targetEl) {
                    e.preventDefault();
                    toggleMenu(true);
                    
                    const headerOffset = nav ? nav.offsetHeight : 0;
                    const elementPosition = targetEl.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.scrollY - headerOffset;
  
                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    // -------------------------------------------------------------------------
    // 4. ANIMATED COUNTERS
    // -------------------------------------------------------------------------
    function initCounters() {
        if (state.prefersReducedMotion) return;
        
        const counters = document.querySelectorAll('.counter-number');
        if (!counters.length) return;

        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };

        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        counters.forEach(counter => counterObserver.observe(counter));

        function animateCounter(el) {
            const targetText = el.getAttribute('data-target') || el.innerText;
            const match = targetText.match(/^([0-9.,]+)(.*)$/);
            
            if (!match) return;

            const targetNum = parseFloat(match[1].replace(/,/g, ''));
            const suffix = match[2] || '';
            const isFloat = match[1].includes('.');
            
            const duration = 2000;
            let startTime = null;

            function updateCounter(currentTime) {
                if (!startTime) startTime = currentTime;
                const progress = Math.min((currentTime - startTime) / duration, 1);
                const easedProgress = easeOutExpo(progress);
                
                const currentVal = easedProgress * targetNum;
                
                if (isFloat) {
                    el.innerText = currentVal.toFixed(1) + suffix;
                } else {
                    el.innerText = Math.floor(currentVal).toLocaleString() + suffix;
                }

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    el.innerText = targetText;
                }
            }

            requestAnimationFrame(updateCounter);
        }
    }

    // -------------------------------------------------------------------------
    // 5. SCROLL REVEAL
    // -------------------------------------------------------------------------
    function initScrollReveal() {
        if (state.prefersReducedMotion) {
            document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
            return;
        }

        const revealElements = document.querySelectorAll('.reveal');
        if (!revealElements.length) return;

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            root: null,
            rootMargin: '0px 0px -50px 0px',
            threshold: 0.12
        });

        revealElements.forEach(el => revealObserver.observe(el));
    }

    // -------------------------------------------------------------------------
    // 6. DISTRIBUTION VISUALIZATION (Hero)
    // -------------------------------------------------------------------------
    function initDistributionViz() {
        if (state.prefersReducedMotion) {
            document.querySelectorAll('.viz-center, .viz-line, .viz-node, .viz-audience').forEach(el => {
                if (el.classList.contains('viz-center') || el.classList.contains('viz-audience')) {
                    el.classList.add('viz-active');
                } else if (el.classList.contains('viz-line')) {
                    el.classList.add('viz-line-active');
                } else if (el.classList.contains('viz-node')) {
                    el.classList.add('viz-node-active');
                }
            });
            return;
        }

        const center = document.querySelector('.viz-center');
        const lines = document.querySelectorAll('.viz-line');
        const nodes = document.querySelectorAll('.viz-node');
        const audienceRing = document.querySelector('.viz-audience');

        if (!center && !nodes.length) return;

        setTimeout(() => {
            center?.classList.add('viz-active');
            
            let delay = 500;
            lines.forEach((line, index) => {
                setTimeout(() => {
                    line.classList.add('viz-line-active');
                    if (nodes[index]) {
                        setTimeout(() => {
                            nodes[index].classList.add('viz-node-active');
                            nodes[index].style.animation = `float ${3 + Math.random() * 2}s ease-in-out infinite alternate`;
                        }, 300);
                    }
                }, delay);
                delay += 300;
            });

            setTimeout(() => {
                audienceRing?.classList.add('viz-active');
            }, delay + 500);
            
        }, 300);
    }

    // -------------------------------------------------------------------------
    // 7. PLATFORM CARDS
    // -------------------------------------------------------------------------
    function initPlatformCards() {
        const cards = document.querySelectorAll('.platform-card');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.classList.add('hover-glow');
                card.style.transform = 'scale(1.02)';
            });
            card.addEventListener('mouseleave', () => {
                card.classList.remove('hover-glow');
                card.style.transform = '';
            });
            
            card.addEventListener('touchstart', () => {
                card.classList.add('active-tap');
            }, { passive: true });
            
            card.addEventListener('touchend', () => {
                setTimeout(() => card.classList.remove('active-tap'), 150);
            }, { passive: true });
        });
    }

    // -------------------------------------------------------------------------
    // 8. TESTIMONIAL CAROUSEL
    // -------------------------------------------------------------------------
    function initTestimonialCarousel() {
        const container = document.getElementById('testimonialCarousel');
        if (!container) return;
        
        const slidesWrapper = container.querySelector('.carousel-inner') || container;
        const slides = Array.from(slidesWrapper.querySelectorAll('.testimonial-slide'));
        const nextBtn = document.getElementById('nextTestimonial');
        const prevBtn = document.getElementById('prevTestimonial');
        const dotsContainer = document.getElementById('testimonialDots');
        
        if (slides.length <= 1) return;
        
        let currentIndex = 0;
        let autoAdvanceTimer;
        const autoAdvanceDelay = 5000;
        
        let dots = [];
        if (dotsContainer) {
            dotsContainer.innerHTML = '';
            slides.forEach((_, i) => {
                const dot = document.createElement('button');
                dot.className = `carousel-dot ${i === 0 ? 'active' : ''}`;
                dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
                dot.addEventListener('click', () => goToSlide(i));
                dotsContainer.appendChild(dot);
                dots.push(dot);
            });
        }
        
        function updateSlides() {
            slides.forEach((slide, i) => {
                slide.style.transform = `translateX(${100 * (i - currentIndex)}%)`;
                if (i === currentIndex) {
                    slide.classList.add('active');
                } else {
                    slide.classList.remove('active');
                }
            });
            
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentIndex);
            });
        }
        
        function nextSlide() {
            currentIndex = (currentIndex + 1) % slides.length;
            updateSlides();
        }
        
        function prevSlide() {
            currentIndex = (currentIndex - 1 + slides.length) % slides.length;
            updateSlides();
        }
        
        function goToSlide(index) {
            currentIndex = index;
            updateSlides();
            resetAutoAdvance();
        }
        
        function startAutoAdvance() {
            if (state.prefersReducedMotion) return;
            autoAdvanceTimer = setInterval(nextSlide, autoAdvanceDelay);
        }
        
        function stopAutoAdvance() {
            clearInterval(autoAdvanceTimer);
        }
        
        function resetAutoAdvance() {
            stopAutoAdvance();
            startAutoAdvance();
        }
        
        nextBtn?.addEventListener('click', () => { nextSlide(); resetAutoAdvance(); });
        prevBtn?.addEventListener('click', () => { prevSlide(); resetAutoAdvance(); });
        
        container.addEventListener('mouseenter', stopAutoAdvance);
        container.addEventListener('mouseleave', startAutoAdvance);
        
        let touchStartX = 0;
        let touchEndX = 0;
        
        container.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            stopAutoAdvance();
        }, { passive: true });
        
        container.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
            startAutoAdvance();
        }, { passive: true });
        
        function handleSwipe() {
            const swipeDistance = touchEndX - touchStartX;
            if (swipeDistance > 50) {
                prevSlide();
            } else if (swipeDistance < -50) {
                nextSlide();
            }
        }
        
        slides.forEach(slide => {
            slide.style.transition = 'transform 0.5s ease-in-out';
            if (!slide.classList.contains('testimonial-slide')) {
                 slide.classList.add('testimonial-slide');
            }
        });
        updateSlides();
        startAutoAdvance();
    }

    // -------------------------------------------------------------------------
    // 9. PACKAGE CARD INTERACTIONS
    // -------------------------------------------------------------------------
    function initPackageCards() {
        const packageCards = document.querySelectorAll('.package-card');
        
        packageCards.forEach(card => {
            card.addEventListener('mouseenter', () => card.classList.add('package-hover'));
            card.addEventListener('mouseleave', () => card.classList.remove('package-hover'));
            
            const btn = card.querySelector('.btn, button, a');
            if (btn) {
                btn.addEventListener('click', () => {
                    const packageName = card.getAttribute('data-package') || card.querySelector('h3, h4')?.innerText || 'Unknown';
                    console.log(`Package viewed/selected: ${packageName}`);
                });
            }
        });
    }

    // -------------------------------------------------------------------------
    // 10. FAQ ACCORDION
    // -------------------------------------------------------------------------
    function initFaqAccordion() {
        const faqItems = document.querySelectorAll('.faq-item');
        if (!faqItems.length) return;
        
        faqItems.forEach(item => {
            const header = item.querySelector('.faq-header, .faq-question');
            const content = item.querySelector('.faq-content, .faq-answer');
            
            if (!header || !content) return;
            
            header.addEventListener('click', () => {
                const isOpen = item.classList.contains('faq-open');
                
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('faq-open');
                        const otherContent = otherItem.querySelector('.faq-content, .faq-answer');
                        if (otherContent) otherContent.style.maxHeight = null;
                    }
                });
                
                if (isOpen) {
                    item.classList.remove('faq-open');
                    content.style.maxHeight = null;
                } else {
                    item.classList.add('faq-open');
                    content.style.maxHeight = content.scrollHeight + "px";
                }
            });
        });
    }

    // -------------------------------------------------------------------------
    // 11. COMPARISON TABLE
    // -------------------------------------------------------------------------
    function initComparisonTable() {
        const tableWrapper = document.querySelector('.comparison-table-wrapper');
        if (!tableWrapper || !state.isMobile) return;
        
        const scrollIndicator = document.createElement('div');
        scrollIndicator.className = 'table-scroll-indicator';
        scrollIndicator.innerText = 'Swipe to view more ➔';
        tableWrapper.parentNode.insertBefore(scrollIndicator, tableWrapper);
        
        tableWrapper.addEventListener('scroll', throttle(() => {
            if (tableWrapper.scrollLeft > 10) {
                scrollIndicator.style.opacity = '0';
            } else {
                scrollIndicator.style.opacity = '1';
            }
        }, 100), { passive: true });
        
        const proCells = tableWrapper.querySelectorAll('td:nth-child(3), th:nth-child(3)');
        proCells.forEach(cell => cell.classList.add('highlight-col'));
    }

    // -------------------------------------------------------------------------
    // 12. STICKY MOBILE CTA & 13. FLOATING WHATSAPP BUTTON
    // -------------------------------------------------------------------------
    function initFloatingButtons() {
        const mobileCta = document.getElementById('mobileCta');
        const whatsappBtn = document.getElementById('floatingWa');
        
        if (whatsappBtn) {
            setTimeout(() => {
                whatsappBtn.classList.add('visible');
            }, 2000);
            
            if (!state.prefersReducedMotion) {
                setInterval(() => {
                    whatsappBtn.classList.add('bounce');
                    setTimeout(() => whatsappBtn.classList.remove('bounce'), 1000);
                }, 10000);
            }
        }
        
        if (mobileCta && state.isMobile) {
            setTimeout(() => {
                mobileCta.classList.add('slide-up');
            }, 1000);
            
            if (whatsappBtn) {
                whatsappBtn.classList.add('has-mobile-cta');
            }
        }
    }

    // -------------------------------------------------------------------------
    // 14. PARALLAX / SUBTLE MOTION
    // -------------------------------------------------------------------------
    function initParallax() {
        if (state.isMobile || state.prefersReducedMotion) return;
        
        const heroBg = document.querySelector('.hero-bg');
        const heroGlow = document.querySelector('.hero-glow');
        if (!heroBg && !heroGlow) return;
        
        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        }, { passive: true });
        
        function animateParallax() {
            targetX += (mouseX - centerX - targetX) * 0.05;
            targetY += (mouseY - centerY - targetY) * 0.05;
            
            if (heroBg) {
                heroBg.style.transform = `translate(${targetX * 0.02}px, ${targetY * 0.02}px)`;
            }
            if (heroGlow) {
                heroGlow.style.transform = `translate(${targetX * 0.04}px, ${targetY * 0.04}px)`;
            }
            
            requestAnimationFrame(animateParallax);
        }
        
        requestAnimationFrame(animateParallax);
    }

    // -------------------------------------------------------------------------
    // 15. AUDIENCE TAGS ANIMATION
    // -------------------------------------------------------------------------
    function initAudienceTags() {
        if (state.prefersReducedMotion) {
            document.querySelectorAll('.audience-tag').forEach(tag => tag.classList.add('visible'));
            return;
        }
        
        const tags = document.querySelectorAll('.audience-tag');
        if (!tags.length) return;
        
        const tagObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    tags.forEach((tag, i) => {
                        setTimeout(() => {
                            tag.classList.add('visible');
                            const floatDuration = 3 + Math.random() * 2;
                            tag.style.animation = `tagFloat ${floatDuration}s ease-in-out infinite alternate`;
                        }, i * 150);
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        
        const container = tags[0].closest('.audience-tags-container') || tags[0].parentNode;
        if (container) {
            tagObserver.observe(container);
        }
    }

    // -------------------------------------------------------------------------
    // 16. LAZY LOADING
    // -------------------------------------------------------------------------
    function initLazyLoading() {
        const lazyImages = document.querySelectorAll('img[data-src]');
        
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        if (img.dataset.srcset) {
                            img.srcset = img.dataset.srcset;
                        }
                        img.onload = () => img.classList.add('loaded');
                        observer.unobserve(img);
                    }
                });
            }, { rootMargin: '50px 0px' });
            
            lazyImages.forEach(img => imageObserver.observe(img));
        } else {
            lazyImages.forEach(img => {
                img.src = img.dataset.src;
                if (img.dataset.srcset) {
                    img.srcset = img.dataset.srcset;
                }
            });
        }
    }

    // -------------------------------------------------------------------------
    // EVENT LISTENERS & RESIZE HANDLING
    // -------------------------------------------------------------------------
    window.addEventListener('resize', debounce(() => {
        state.isMobile = window.innerWidth < 768;
        state.viewportHeight = window.innerHeight;
        state.viewportWidth = window.innerWidth;
    }, 250), { passive: true });

    // -------------------------------------------------------------------------
    // INITIALIZATION
    // -------------------------------------------------------------------------
    function init() {
        initScrollProgress();
        initNavigation();
        initCounters();
        initScrollReveal();
        initDistributionViz();
        initPlatformCards();
        initTestimonialCarousel();
        initPackageCards();
        initFaqAccordion();
        initComparisonTable();
        initFloatingButtons();
        initParallax();
        initAudienceTags();
        initLazyLoading();
        
        console.log('COACHM Landing Page initialized');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
