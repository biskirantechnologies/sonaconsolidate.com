// Enhanced Stars Effect with Performance Optimizations and Modern 3D Elements
class OptimizedStarsEffect {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.stars = null;
        this.mouse = { x: 0, y: 0 };
        this.targetMouse = { x: 0, y: 0 };
        this.clock = new THREE.Clock();
        this.isDestroyed = false;
        this.isTabVisible = true;
        this.animationId = null;
        
        // Performance settings
        this.settings = {
            starCount: this.getOptimalStarCount(),
            starSize: 2,
            mouseInfluence: 0.0001,
            animationSpeed: 0.5,
            renderQuality: this.getOptimalRenderQuality()
        };
        
        this.init();
        this.setupEventListeners();
    }
    
    getOptimalStarCount() {
        // Adjust star count based on device performance
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const isLowEnd = navigator.hardwareConcurrency <= 4;
        
        if (isMobile) return 800;
        if (isLowEnd) return 1200;
        return 2000;
    }
    
    getOptimalRenderQuality() {
        const pixelRatio = window.devicePixelRatio || 1;
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        if (isMobile) return Math.min(pixelRatio, 1.5);
        return Math.min(pixelRatio, 2);
    }
    
    init() {
        try {
            this.createScene();
            this.createCamera();
            this.createRenderer();
            this.createStars();
            this.addEventListeners();
            this.animate();
            
            console.log('Optimized Stars Effect initialized successfully');
        } catch (error) {
            console.error('Failed to initialize Optimized Stars Effect:', error);
        }
    }
    
    createScene() {
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x0a0a0a, 1, 1000);
    }
    
    createCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 500;
    }
    
    createRenderer() {
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: false, // Disabled for performance
            alpha: true,
            powerPreference: "high-performance"
        });
        
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(this.settings.renderQuality);
        this.renderer.setClearColor(0x0a0a0a, 0);
        
        // Performance optimizations
        this.renderer.shadowMap.enabled = false;
        this.renderer.precision = 'mediump';
        
        // Create canvas with proper ID
        this.renderer.domElement.id = 'three-canvas';
        this.renderer.domElement.style.position = 'fixed';
        this.renderer.domElement.style.top = '0';
        this.renderer.domElement.style.left = '0';
        this.renderer.domElement.style.width = '100%';
        this.renderer.domElement.style.height = '100%';
        this.renderer.domElement.style.zIndex = '-1';
        this.renderer.domElement.style.pointerEvents = 'none';
        
        document.body.appendChild(this.renderer.domElement);
    }
    
    createStars() {
        const geometry = new THREE.BufferGeometry();
        const vertices = new Float32Array(this.settings.starCount * 3);
        const colors = new Float32Array(this.settings.starCount * 3);
        const sizes = new Float32Array(this.settings.starCount);
        
        const colorPalette = [
            new THREE.Color(0x4facfe), // Blue
            new THREE.Color(0x00f2fe), // Cyan
            new THREE.Color(0x667eea), // Purple
            new THREE.Color(0xffffff), // White
            new THREE.Color(0x764ba2)  // Dark Purple
        ];
        
        for (let i = 0; i < this.settings.starCount; i++) {
            // Position
            vertices[i * 3] = (Math.random() - 0.5) * 2000;
            vertices[i * 3 + 1] = (Math.random() - 0.5) * 2000;
            vertices[i * 3 + 2] = (Math.random() - 0.5) * 2000;
            
            // Color
            const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
            
            // Size
            sizes[i] = Math.random() * this.settings.starSize + 0.5;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        // Enhanced vertex shader for better visual effects
        const vertexShader = `
            attribute float size;
            attribute vec3 color;
            varying vec3 vColor;
            
            void main() {
                vColor = color;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                gl_PointSize = size * (300.0 / -mvPosition.z);
                gl_Position = projectionMatrix * mvPosition;
            }
        `;
        
        // Enhanced fragment shader for glow effect
        const fragmentShader = `
            varying vec3 vColor;
            
            void main() {
                float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
                float alpha = 1.0 - smoothstep(0.0, 0.5, distanceToCenter);
                
                // Add glow effect
                alpha = alpha * alpha;
                
                gl_FragColor = vec4(vColor, alpha);
            }
        `;
        
        const material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            blending: THREE.AdditiveBlending,
            depthTest: false,
            transparent: true,
            vertexColors: true
        });
        
        this.stars = new THREE.Points(geometry, material);
        this.scene.add(this.stars);
    }
    
    setupEventListeners() {
        // Mouse movement
        document.addEventListener('mousemove', (event) => {
            this.targetMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            this.targetMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        }, { passive: true });
        
        // Touch events for mobile
        document.addEventListener('touchmove', (event) => {
            if (event.touches.length > 0) {
                this.targetMouse.x = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
                this.targetMouse.y = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
            }
        }, { passive: true });
        
        // Window resize
        window.addEventListener('resize', () => this.handleResize(), { passive: true });
        
        // Visibility change for performance
        document.addEventListener('visibilitychange', () => {
            this.isTabVisible = !document.hidden;
        });
        
        // Click effects
        document.addEventListener('click', (event) => {
            this.createClickEffect(event.clientX, event.clientY);
        });
    }
    
    addEventListeners() {
        // Legacy support
        this.setupEventListeners();
    }
    
    createClickEffect(x, y) {
        if (!this.stars) return;
        
        const mouseX = (x / window.innerWidth) * 2 - 1;
        const mouseY = -(y / window.innerHeight) * 2 + 1;
        
        // Create temporary burst effect
        const burstGeometry = new THREE.BufferGeometry();
        const burstVertices = new Float32Array(50 * 3);
        const burstColors = new Float32Array(50 * 3);
        
        for (let i = 0; i < 50; i++) {
            const angle = (i / 50) * Math.PI * 2;
            const radius = Math.random() * 100 + 50;
            
            burstVertices[i * 3] = Math.cos(angle) * radius + mouseX * 500;
            burstVertices[i * 3 + 1] = Math.sin(angle) * radius + mouseY * 500;
            burstVertices[i * 3 + 2] = (Math.random() - 0.5) * 200;
            
            burstColors[i * 3] = 0.31; // Blue component of #4facfe
            burstColors[i * 3 + 1] = 0.67; // Green component
            burstColors[i * 3 + 2] = 0.99; // Red component
        }
        
        burstGeometry.setAttribute('position', new THREE.BufferAttribute(burstVertices, 3));
        burstGeometry.setAttribute('color', new THREE.BufferAttribute(burstColors, 3));
        
        const burstMaterial = new THREE.PointsMaterial({
            size: 4,
            blending: THREE.AdditiveBlending,
            transparent: true,
            vertexColors: true
        });
        
        const burst = new THREE.Points(burstGeometry, burstMaterial);
        this.scene.add(burst);
        
        // Animate and remove burst
        let burstScale = 0;
        const animateBurst = () => {
            burstScale += 0.1;
            burst.scale.set(burstScale, burstScale, burstScale);
            burstMaterial.opacity = Math.max(0, 1 - burstScale);
            
            if (burstScale < 2) {
                requestAnimationFrame(animateBurst);
            } else {
                this.scene.remove(burst);
                burstGeometry.dispose();
                burstMaterial.dispose();
            }
        };
        animateBurst();
    }
    
    handleResize() {
        if (!this.camera || !this.renderer) return;
        
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    animate() {
        if (this.isDestroyed) return;
        
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // Skip rendering if tab is not visible
        if (!this.isTabVisible) return;
        
        const delta = this.clock.getDelta();
        
        // Smooth mouse following
        this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.05;
        this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.05;
        
        if (this.stars) {
            // Rotate stars based on time
            this.stars.rotation.x += delta * this.settings.animationSpeed * 0.1;
            this.stars.rotation.y += delta * this.settings.animationSpeed * 0.15;
            
            // Mouse interaction
            this.stars.rotation.x += this.mouse.y * this.settings.mouseInfluence;
            this.stars.rotation.y += this.mouse.x * this.settings.mouseInfluence;
            
            // Subtle breathing effect
            const breathe = Math.sin(this.clock.elapsedTime * 0.5) * 0.02 + 1;
            this.stars.scale.setScalar(breathe);
        }
        
        this.renderer.render(this.scene, this.camera);
    }
    
    destroy() {
        this.isDestroyed = true;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        if (this.renderer) {
            if (this.renderer.domElement.parentNode) {
                this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
            }
            this.renderer.dispose();
        }
        
        if (this.stars) {
            this.stars.geometry.dispose();
            this.stars.material.dispose();
        }
        
        console.log('Optimized Stars Effect destroyed');
    }
}

// Enhanced Custom Cursor
class OptimizedCustomCursor {
    constructor() {
        this.cursor = null;
        this.mouse = { x: 0, y: 0 };
        this.pos = { x: 0, y: 0 };
        this.isVisible = false;
        this.animationId = null;
        
        this.init();
    }
    
    init() {
        // Check if device supports hover
        if (window.matchMedia('(hover: none)').matches) {
            return; // Skip cursor on touch devices
        }
        
        this.createCursor();
        this.addEventListeners();
        this.animate();
    }
    
    createCursor() {
        this.cursor = document.createElement('div');
        this.cursor.className = 'custom-cursor';
        this.cursor.style.cssText = `
            position: fixed;
            width: 20px;
            height: 20px;
            background: rgba(79, 172, 254, 0.8);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            transition: all 0.1s ease;
            backdrop-filter: blur(10px);
            border: 2px solid rgba(255, 255, 255, 0.3);
            opacity: 0;
            transform: translate(-50%, -50%);
        `;
        
        document.body.appendChild(this.cursor);
    }
    
    addEventListeners() {
        document.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
            
            if (!this.isVisible) {
                this.isVisible = true;
                this.cursor.style.opacity = '1';
            }
        }, { passive: true });
        
        document.addEventListener('mouseleave', () => {
            this.isVisible = false;
            this.cursor.style.opacity = '0';
        });
        
        // Hover effects
        const hoverElements = document.querySelectorAll('a, button, .floating-card, .form-input');
        hoverElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                this.cursor.classList.add('hover');
            }, { passive: true });
            
            el.addEventListener('mouseleave', () => {
                this.cursor.classList.remove('hover');
            }, { passive: true });
        });
    }
    
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // Smooth cursor following
        this.pos.x += (this.mouse.x - this.pos.x) * 0.15;
        this.pos.y += (this.mouse.y - this.pos.y) * 0.15;
        
        if (this.cursor) {
            this.cursor.style.left = this.pos.x + 'px';
            this.cursor.style.top = this.pos.y + 'px';
        }
    }
    
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        if (this.cursor && this.cursor.parentNode) {
            this.cursor.parentNode.removeChild(this.cursor);
        }
    }
}

// Enhanced Performance Monitor
class PerformanceMonitor {
    constructor() {
        this.fps = 60;
        this.lastTime = performance.now();
        this.frameCount = 0;
        this.isMonitoring = false;
    }
    
    start() {
        this.isMonitoring = true;
        this.monitor();
    }
    
    monitor() {
        if (!this.isMonitoring) return;
        
        const currentTime = performance.now();
        this.frameCount++;
        
        if (currentTime - this.lastTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastTime = currentTime;
            
            // Adjust quality based on performance
            if (this.fps < 30 && window.starsEffect) {
                this.optimizePerformance();
            }
        }
        
        requestAnimationFrame(() => this.monitor());
    }
    
    optimizePerformance() {
        console.log('Low FPS detected, optimizing performance...');
        
        if (window.starsEffect && window.starsEffect.settings) {
            window.starsEffect.settings.starCount *= 0.8;
            window.starsEffect.settings.renderQuality *= 0.8;
            
            // Recreate stars with lower count
            if (window.starsEffect.stars) {
                window.starsEffect.scene.remove(window.starsEffect.stars);
                window.starsEffect.createStars();
            }
            
            // Reduce render quality
            if (window.starsEffect.renderer) {
                window.starsEffect.renderer.setPixelRatio(
                    Math.max(1, window.starsEffect.settings.renderQuality)
                );
            }
        }
    }
    
    stop() {
        this.isMonitoring = false;
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check if Three.js is loaded
    if (typeof THREE === 'undefined') {
        console.error('Three.js is not loaded');
        return;
    }
    
    // Initialize components
    window.starsEffect = new OptimizedStarsEffect();
    window.customCursor = new OptimizedCustomCursor();
    window.performanceMonitor = new PerformanceMonitor();
    
    // Start performance monitoring
    window.performanceMonitor.start();
    
    // Clean up when page unloads
    window.addEventListener('beforeunload', function() {
        if (window.starsEffect) window.starsEffect.destroy();
        if (window.customCursor) window.customCursor.destroy();
        if (window.performanceMonitor) window.performanceMonitor.stop();
    });
});

// Enhanced Form Validation
class FormValidator {
    constructor(formId) {
        this.form = document.getElementById(formId);
        this.errors = {};
        
        if (this.form) {
            this.init();
        }
    }
    
    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Real-time validation
        const inputs = this.form.querySelectorAll('.form-input');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }
    
    validateField(field) {
        const value = field.value.trim();
        const name = field.name;
        
        // Clear previous error
        this.clearFieldError(field);
        
        // Validation rules
        if (field.required && !value) {
            this.showFieldError(field, 'This field is required');
            return false;
        }
        
        if (name === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                this.showFieldError(field, 'Please enter a valid email address');
                return false;
            }
        }
        
        if (name === 'phone' && value) {
            const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
            if (!phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''))) {
                this.showFieldError(field, 'Please enter a valid phone number');
                return false;
            }
        }
        
        return true;
    }
    
    showFieldError(field, message) {
        field.style.borderColor = '#ff4757';
        
        let errorElement = field.parentNode.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'field-error';
            errorElement.style.cssText = `
                color: #ff4757;
                font-size: 12px;
                margin-top: 5px;
                opacity: 0;
                transition: opacity 0.3s ease;
            `;
            field.parentNode.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
        errorElement.style.opacity = '1';
        this.errors[field.name] = message;
    }
    
    clearFieldError(field) {
        field.style.borderColor = 'rgba(255, 255, 255, 0.15)';
        
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.style.opacity = '0';
            setTimeout(() => {
                if (errorElement.parentNode) {
                    errorElement.parentNode.removeChild(errorElement);
                }
            }, 300);
        }
        
        delete this.errors[field.name];
    }
    
    validateForm() {
        const inputs = this.form.querySelectorAll('.form-input');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        return isValid;
    }
    
    handleSubmit(e) {
        e.preventDefault();
        
        if (this.validateForm()) {
            this.submitForm();
        }
    }
    
    async submitForm() {
        const submitBtn = this.form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        // Show loading state
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Sending...</span>';
        submitBtn.disabled = true;
        
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Success state
            submitBtn.innerHTML = '<i class="fas fa-check"></i> <span>Message Sent!</span>';
            
            // Show success message
            this.showSuccessMessage();
            
            // Reset form after delay
            setTimeout(() => {
                this.form.reset();
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }, 3000);
            
        } catch (error) {
            // Error state
            submitBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> <span>Error! Try Again</span>';
            
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }, 3000);
        }
    }
    
    showSuccessMessage() {
        const message = document.createElement('div');
        message.className = 'success-message';
        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(45deg, #25d366, #128c7e);
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            z-index: 10000;
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
            box-shadow: 0 10px 30px rgba(37, 211, 102, 0.3);
        `;
        message.innerHTML = '<i class="fas fa-check-circle"></i> Message sent successfully!';
        
        document.body.appendChild(message);
        
        // Animate in
        setTimeout(() => {
            message.style.opacity = '1';
            message.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after delay
        setTimeout(() => {
            message.style.opacity = '0';
            message.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (message.parentNode) {
                    message.parentNode.removeChild(message);
                }
            }, 300);
        }, 4000);
    }
}

// Initialize form validator
document.addEventListener('DOMContentLoaded', function() {
    new FormValidator('contactForm');
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        OptimizedStarsEffect,
        OptimizedCustomCursor,
        PerformanceMonitor,
        FormValidator
    };
}