// --- Custom Global Cursor Logic ---
const cursorDot = document.getElementById('cursor-dot');
const cursorOutline = document.getElementById('cursor-outline');

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let outlineX = mouseX;
let outlineY = mouseY;

// Track Mouse Movement
window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Immediately snap inner dot
    if (cursorDot) {
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    }
});

// Animate outer ring with a slight delay using requestAnimationFrame
function animateCursor() {
    let distX = mouseX - outlineX;
    let distY = mouseY - outlineY;

    outlineX = outlineX + (distX * 0.15);
    outlineY = outlineY + (distY * 0.15);

    if (cursorOutline) {
        cursorOutline.style.left = `${outlineX}px`;
        cursorOutline.style.top = `${outlineY}px`;
    }

    requestAnimationFrame(animateCursor);
}
animateCursor();

// Add hover effects for interactive elements over the cursor
const setupCursorInteractions = () => {
    const interactiveElements = document.querySelectorAll('button, a, .cursor-pointer');

    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorOutline.style.width = '48px';
            cursorOutline.style.height = '48px';
            cursorOutline.style.backgroundColor = 'rgba(204, 255, 0, 0.1)';
            cursorOutline.style.borderColor = 'rgba(204, 255, 0, 1)';

            cursorDot.style.width = '4px';
            cursorDot.style.height = '4px';
        });

        el.addEventListener('mouseleave', () => {
            cursorOutline.style.width = '32px';
            cursorOutline.style.height = '32px';
            cursorOutline.style.backgroundColor = 'rgba(204, 255, 0, 0.05)';
            cursorOutline.style.borderColor = 'rgba(204, 255, 0, 0.5)';

            cursorDot.style.width = '8px';
            cursorDot.style.height = '8px';
        });
    });
};


// --- Kinetic Typography Logic ---
const kineticText = document.getElementById('kinetic-text');

window.addEventListener('mousemove', (e) => {
    if (!kineticText) return;

    // Map mouse X across screen to a background position percentage (0 to 100)
    // Map mouse Y across screen to influence the gradient angle feeling
    const xPercent = (e.clientX / window.innerWidth) * 100;
    const yPercent = (e.clientY / window.innerHeight) * 100;

    // The gradient size is 300%, so mapping 0-100 gives a wide sweep of the #ccff00 bar
    kineticText.style.backgroundPosition = `${xPercent}% ${yPercent}%`;
});


// --- Three.js Crystal Implementation ---
const initThreeJSCrystal = () => {
    const canvas = document.getElementById('crystal-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    camera.position.z = 5;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // 4. Geometry & Material (Low Poly Crystal)
    // Icosahedron with a radius of 1.2, detail 0 (lowest poly)
    const geometry = new THREE.IcosahedronGeometry(1.5, 0);

    const material = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.1,
        roughness: 0.2,
        transmission: 0.9, // glass-like transparency
        thickness: 0.5,
        envMapIntensity: 1.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        emissive: 0xccff00, // Cyber Lime base emission
        emissiveIntensity: 0.1, // Subtle baseline glow
        wireframe: false
    });

    const crystal = new THREE.Mesh(geometry, material);
    scene.add(crystal);

    // Inner wireframe glow to enhance low-poly look
    const wireGeo = new THREE.EdgesGeometry(geometry);
    const wireMat = new THREE.LineBasicMaterial({ color: 0xccff00, linewidth: 2, transparent: true, opacity: 0.3 });
    const wireframe = new THREE.LineSegments(wireGeo, wireMat);
    crystal.add(wireframe);

    // 5. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xccff00, 2, 10);
    pointLight.position.set(2, 3, 4);
    scene.add(pointLight);

    const pointLight2 = new THREE.PointLight(0xccff00, 1, 10);
    pointLight2.position.set(-2, -3, -4);
    scene.add(pointLight2);

    // Variables for interaction and animation
    let baseRotationSpeedX = 0.005;
    let baseRotationSpeedY = 0.005;
    let targetRotationSpeedX = baseRotationSpeedX;
    let targetRotationSpeedY = baseRotationSpeedY;

    let targetEmissiveIntensity = 0.1;
    let targetWireOpac = 0.3;

    // Raycaster for hover events
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    // Canvas resize handling
    window.addEventListener('resize', () => {
        camera.aspect = canvas.clientWidth / canvas.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    });

    // Hover effect via Raycaster
    window.addEventListener('mousemove', (event) => {
        // Calculate mouse position in normalized device coordinates (-1 to +1) for raycaster relative to canvas
        const rect = canvas.getBoundingClientRect();

        // Ensure mouse is inside canvas bounds for raycasting
        if (event.clientX >= rect.left && event.clientX <= rect.right &&
            event.clientY >= rect.top && event.clientY <= rect.bottom) {

            mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObject(crystal);

            if (intersects.length > 0) {
                // On Hover: Speed up & glow brighter
                targetRotationSpeedX = 0.02;
                targetRotationSpeedY = 0.04;
                targetEmissiveIntensity = 0.6;
                targetWireOpac = 0.8;
                document.body.style.cursor = 'none'; // Ensure custom cursor takes over visually
            } else {
                // Off Hover: Return to base
                targetRotationSpeedX = baseRotationSpeedX;
                targetRotationSpeedY = baseRotationSpeedY;
                targetEmissiveIntensity = 0.1;
                targetWireOpac = 0.3;
            }
        } else {
            // Mouse entirely out of canvas
            targetRotationSpeedX = baseRotationSpeedX;
            targetRotationSpeedY = baseRotationSpeedY;
            targetEmissiveIntensity = 0.1;
            targetWireOpac = 0.3;
        }
    });

    // 6. Animation Loop
    const clock = new THREE.Clock();

    function animateThreeJS() {
        requestAnimationFrame(animateThreeJS);

        const elapsedTime = clock.getElapsedTime();

        // Lerp speeds for smooth transition
        crystal.rotation.x += (targetRotationSpeedX - (crystal.rotation.x % Math.PI * 2)) * 0.1; // Smooth dampening towards target relative speed

        // Directly apply lerped rotation increment
        crystal.rotation.x += targetRotationSpeedX;
        crystal.rotation.y += targetRotationSpeedY;

        // Floating up and down using sine wave
        crystal.position.y = Math.sin(elapsedTime * 1.5) * 0.2;

        // Smoothly transition emissive glow
        crystal.material.emissiveIntensity += (targetEmissiveIntensity - crystal.material.emissiveIntensity) * 0.1;
        wireframe.material.opacity += (targetWireOpac - wireframe.material.opacity) * 0.1;

        renderer.render(scene, camera);
    }

    animateThreeJS();
};


// --- Bento Grid Interactions ---

const initBentoInteractions = () => {
    // 1. Border Beam Math
    const cards = document.querySelectorAll('.bento-card-beam');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            // Calculate mouse position relative to the card's top-left
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Set custom properties for the CSS radial background position
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });

        // Optional: clear on leave to hide the glow quickly
        card.addEventListener('mouseleave', () => {
            card.style.setProperty('--mouse-x', `-500px`);
            card.style.setProperty('--mouse-y', `-500px`);
        });
    });

    // 2. Live Player Ticker
    const tickerElement = document.getElementById('player-ticker');
    if (tickerElement) {
        let basePlayers = 3019402;

        // Randomly simulate real players joining/leaving every couple of seconds
        setInterval(() => {
            // Fluctuate between -5 and +15 players
            const change = Math.floor(Math.random() * 20) - 5;
            basePlayers += change;

            // Format with commas
            tickerElement.innerText = basePlayers.toLocaleString('en-US');

            // Subtle flash effect on update
            tickerElement.style.color = '#fff';
            setTimeout(() => {
                tickerElement.style.color = ''; // Returns to CSS default (hover states intact)
            }, 150);

        }, 2500);
    }
};

// --- Cart Drawer Logic ---
const initCartDrawer = () => {
    const buyButtons = document.querySelectorAll('.buy-now-btn');
    const closeBtn = document.getElementById('close-cart-btn');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');

    if (!cartDrawer || !cartOverlay) return;

    const openCart = () => {
        cartDrawer.classList.add('cart-open');
        cartOverlay.classList.add('cart-overlay-active');
        document.body.classList.add('body-no-scroll');
    };

    const closeCart = () => {
        cartDrawer.classList.remove('cart-open');
        cartOverlay.classList.remove('cart-overlay-active');
        document.body.classList.remove('body-no-scroll');
    };

    buyButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openCart();
        });
    });

    closeBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart); // Click outside to close
};

// --- Global Sound Manager (UI Blips) ---
const initSoundManager = () => {
    // A very short, pleasant synthesized "blip" sound encoded as base64 for portability
    // This removes the need for an external asset download in this static demo
    const blipSoundSrc = "data:audio/wav;base64,UklGRqAIAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YYQIAAB+fn5+fn5+fn5+fn5+fn5+fn5+fn5+fn5+fn5+fn5+fx1/Hn8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfx1/HX8dfw==";

    // We use a small pool of audio objects so rapid clicks don't cut each other off
    const audioPoolSize = 5;
    const audioPool = [];

    for (let i = 0; i < audioPoolSize; i++) {
        const audio = new Audio(blipSoundSrc);
        audio.volume = 0.15; // Keep it subtle!
        audioPool.push(audio);
    }

    let currentAudioIndex = 0;

    const playBlip = () => {
        const audio = audioPool[currentAudioIndex];
        // Reset to start in case it's still playing
        audio.currentTime = 0;

        // Browsers require interaction before playing audio, so we catch errors silently if it fails on hover before first click
        audio.play().catch(e => { /* Silently ignore auto-play restrictions */ });

        currentAudioIndex = (currentAudioIndex + 1) % audioPoolSize;
    };

    // Attach to interactive elements
    const interactiveElements = document.querySelectorAll('button, .bento-card, .nav-link, a');

    interactiveElements.forEach(el => {
        // Play on click
        el.addEventListener('click', playBlip);

        // Play a fainter version on hover (only for distinct hoverable items, to avoid spam)
        if (el.tagName === 'BUTTON' || el.classList.contains('nav-link')) {
            el.addEventListener('mouseenter', () => {
                // Temporarily lower volume for hover
                audioPool[currentAudioIndex].volume = 0.05;
                playBlip();
                // Restore volume for clicks
                setTimeout(() => { audioPool[currentAudioIndex].volume = 0.15; }, 100);
            });
        }
    });
};


// --- Scroll Reveal Observers ---
const initScrollReveal = () => {
    const revealElements = document.querySelectorAll('.scroll-reveal');
    if (revealElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Optional: animate only once
            }
        });
    }, {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    });

    revealElements.forEach(el => observer.observe(el));
};

// --- Initial Entry Animations using GSAP ---
window.addEventListener('DOMContentLoaded', () => {

    setupCursorInteractions();
    initThreeJSCrystal();
    initBentoInteractions();
    initCartDrawer();
    initSoundManager();
    initScrollReveal();

    // Only animate if GSAP loaded properly
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        const tl = gsap.timeline();

        // Stagger top navigation items
        tl.from('#top-nav > *', {
            y: -20,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power3.out'
        });

        // Left column elements
        tl.from('.hero-element', {
            x: -40,
            opacity: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power3.out'
        }, "-=0.4");

        // Canvas fade in
        tl.from('#crystal-canvas', {
            scale: 0.8,
            opacity: 0,
            duration: 1.5,
            ease: 'elastic.out(1, 0.7)'
        }, "-=0.8");

        // Bento Cards reveal
        gsap.from('.bento-container > div', {
            y: 50,
            opacity: 0,
            duration: 0.8,
            stagger: 0.15,
            scrollTrigger: {
                trigger: '.bento-container',
                start: 'top 85%',
                once: true
            }
        });

        // Loot Shop Cards reveal
        const shopSection = document.querySelectorAll('.bg-obsidian.relative.min-h-screen')[1]; // The second min-h-screen section is the shop
        if (shopSection) {
            gsap.from(shopSection.querySelectorAll('.bento-card, h2, p'), {
                y: 60,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                scrollTrigger: {
                    trigger: shopSection,
                    start: 'top 80%',
                    once: true
                }
            });
        }
    }
});
