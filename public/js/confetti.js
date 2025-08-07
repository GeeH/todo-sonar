/**
 * Confetti animation for celebrating completed todos
 * Based on canvas-confetti library
 */

(function() {
    // Create canvas element
    const canvas = document.createElement('canvas');
    canvas.id = 'confetti-canvas';
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '9999';
    canvas.style.display = 'none';
    document.body.appendChild(canvas);
    
    // Initialize canvas context
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    // Resize canvas when window is resized
    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });
    
    // Confetti particle class
    class Particle {
        constructor() {
            this.reset();
        }
        
        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * -height;
            this.color = `hsl(${Math.random() * 360}, 90%, 65%)`;
            this.size = Math.random() * 10 + 5;
            this.speed = Math.random() * 3 + 2;
            this.angle = Math.random() * 2 * Math.PI;
            this.spin = Math.random() * 0.2 - 0.1;
            this.shape = Math.random() > 0.5 ? 'circle' : 'rect';
            this.life = 0;
            this.maxLife = 100 + Math.random() * 100;
        }
        
        update() {
            this.y += this.speed;
            this.x += Math.sin(this.angle) * 2;
            this.angle += this.spin;
            this.life++;
            
            if (this.y > height || this.life > this.maxLife) {
                this.reset();
            }
        }
        
        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            
            if (this.shape === 'circle') {
                ctx.arc(this.x, this.y, this.size / 2, 0, 2 * Math.PI);
            } else {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.angle);
                ctx.rect(-this.size / 2, -this.size / 2, this.size, this.size);
                ctx.restore();
            }
            
            ctx.fill();
        }
    }
    
    // Create particles
    const particles = [];
    const particleCount = 100;
    
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    // Animation variables
    let animationId = null;
    let animationDuration = 0;
    
    // Animation loop
    function animate() {
        ctx.clearRect(0, 0, width, height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        animationDuration++;
        
        if (animationDuration < 150) {
            animationId = requestAnimationFrame(animate);
        } else {
            stopConfetti();
        }
    }
    
    // Start confetti animation
    function startConfetti() {
        if (animationId) return;
        
        canvas.style.display = 'block';
        animationDuration = 0;
        
        // Reset particles
        particles.forEach(particle => particle.reset());
        
        // Start animation
        animationId = requestAnimationFrame(animate);
    }
    
    // Stop confetti animation
    function stopConfetti() {
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        
        canvas.style.display = 'none';
    }
    
    // Expose functions to global scope
    window.confetti = {
        start: startConfetti,
        stop: stopConfetti
    };
})();