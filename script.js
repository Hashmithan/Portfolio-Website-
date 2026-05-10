/* =============================================
   HASHMITHAN PORTFOLIO — script.js
   ============================================= */

// ---- NAVBAR SCROLL EFFECT ----
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.style.padding = '12px 40px';
  } else {
    navbar.style.padding = '18px 40px';
  }
});

// ---- HAMBURGER MENU ----
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileLinks = document.querySelectorAll('.mobile-link');

hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

mobileLinks.forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
  });
});

// ---- SCROLL FADE-IN ANIMATIONS ----
const fadeEls = document.querySelectorAll(
  '.stat-card, .skill-group, .project-card, .timeline-item, .ach-card, .about-text, .about-stats, .contact-info, .contact-form'
);

fadeEls.forEach(el => el.classList.add('fade-up'));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.1 });

fadeEls.forEach(el => observer.observe(el));

// ---- ACTIVE NAV LINK ON SCROLL ----
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 120;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.style.color = '';
    if (link.getAttribute('href') === `#${current}`) {
      link.style.color = 'var(--white)';
    }
  });
});

// ---- CONTACT FORM ----
const contactForm = document.getElementById('contactForm');
const btnText    = document.getElementById('btnText');
const btnLoader  = document.getElementById('btnLoader');
const formSuccess = document.getElementById('formSuccess');

contactForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const name    = document.getElementById('name').value.trim();
  const email   = document.getElementById('email').value.trim();
  const subject = document.getElementById('subject').value.trim();
  const message = document.getElementById('message').value.trim();

  if (!name || !email || !message) {
    alert('Please fill in Name, Email, and Message.');
    return;
  }

  // Show loading state
  btnText.style.display = 'none';
  btnLoader.style.display = 'inline';

  // Simulate sending (replace with real EmailJS / Formspree logic below)
  setTimeout(() => {
    btnText.style.display = 'inline';
    btnLoader.style.display = 'none';
    formSuccess.style.display = 'block';
    contactForm.reset();

    setTimeout(() => {
      formSuccess.style.display = 'none';
    }, 5000);
  }, 1500);

  /*
  ============================================================
  HOW TO CONNECT A REAL FORM BACKEND (choose one):

  OPTION 1 — Formspree (easiest, free):
    1. Go to https://formspree.io and sign up
    2. Create a new form and get your endpoint URL
    3. Replace the fetch below:

    fetch('https://formspree.io/f/YOUR_FORM_ID', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, subject, message })
    })
    .then(res => res.json())
    .then(() => { showSuccess(); })
    .catch(() => { alert('Something went wrong. Please try again.'); });

  OPTION 2 — EmailJS (sends directly to your Gmail):
    1. Go to https://emailjs.com and sign up
    2. Add your service, template, and public key
    3. Add this to index.html: <script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js"></script>
    4. Use:

    emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', {
      from_name: name,
      from_email: email,
      subject: subject,
      message: message,
    }, 'YOUR_PUBLIC_KEY')
    .then(() => { showSuccess(); })
    .catch(() => { alert('Failed to send. Check EmailJS setup.'); });
  ============================================================
  */
});

// ---- SMOOTH SCROLL OFFSET (for fixed nav) ----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ---- THREE.JS PHOTO EFFECT ----
const photoContainer = document.getElementById('photo-canvas-container');
const fallbackImg = document.getElementById('fallback-img');

if (photoContainer && window.THREE) {
  if (fallbackImg) fallbackImg.style.opacity = '0';

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(photoContainer.clientWidth, photoContainer.clientHeight);
  photoContainer.appendChild(renderer.domElement);

  const geometry = new THREE.PlaneGeometry(2, 2);
  
  const loader = new THREE.TextureLoader();
  loader.load('images/MyPhoto.jpeg', function(texture) {
    const material = new THREE.ShaderMaterial({
      uniforms: {
        u_time: { value: 0.0 },
        u_texture: { value: texture },
        u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
        u_hover: { value: 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform sampler2D u_texture;
        uniform vec2 u_mouse;
        uniform float u_hover;
        varying vec2 vUv;
        
        void main() {
          vec2 uv = vUv;
          
          float wave = sin(uv.y * 10.0 + u_time * 2.0) * 0.015 * u_hover;
          uv.x += wave;
          
          float dist = distance(uv, u_mouse);
          float bulge = exp(-dist * 10.0) * 0.03 * u_hover;
          uv -= (uv - u_mouse) * bulge;
          
          vec4 color = texture2D(u_texture, uv);
          gl_FragColor = color;
        }
      `
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let targetHover = 0;
    photoContainer.addEventListener('mousemove', (e) => {
      const rect = photoContainer.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1.0 - ((e.clientY - rect.top) / rect.height);
      material.uniforms.u_mouse.value.set(x, y);
    });
    photoContainer.addEventListener('mouseenter', () => targetHover = 1);
    photoContainer.addEventListener('mouseleave', () => targetHover = 0);

    function animate(time) {
      requestAnimationFrame(animate);
      material.uniforms.u_time.value = time * 0.001;
      material.uniforms.u_hover.value += (targetHover - material.uniforms.u_hover.value) * 0.1;
      renderer.render(scene, camera);
    }
    requestAnimationFrame(animate);
    
    window.addEventListener('resize', () => {
      renderer.setSize(photoContainer.clientWidth, photoContainer.clientHeight);
    });
  });
}
