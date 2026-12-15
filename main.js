document.addEventListener('DOMContentLoaded', () => {
  const showcase = document.getElementById('showcase');
  const scrollContainer = document.querySelector('.hero-scroll-container');
  if (!showcase || !scrollContainer) return;

  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  const heroText = document.querySelector('.hero-center-text');
  const heroBtn = document.querySelector('.hero-pill-btn');
  const heroOverlay = document.querySelector('.hero-overlay'); // 新增遮罩

  let width, height;
  let particles = [];
  let mouse = { x: -1000, y: -1000, isHover: false };

  // 初始尺寸参数
  const startWidth = Math.min(1200, window.innerWidth * 0.95);
  const startHeight = window.innerHeight * 0.6;
  const startRadius = 24;

  // 修复：实时更新 Canvas 尺寸，保证粒子铺满全屏
  function resizeCanvas() { 
    const rect = showcase.getBoundingClientRect(); 
    width = canvas.width = rect.width; 
    height = canvas.height = rect.height; 
  }
  
  window.addEventListener('resize', resizeCanvas); 
  resizeCanvas();

  class Particle {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x = Math.random() * width; 
      this.y = init ? Math.random() * height : height + 10;
      
      // 基础速度
      this.vx = (Math.random() - 0.5) * 0.5; 
      this.vy = (Math.random() - 0.5) * 0.5 - 0.2;
      
      this.baseSize = Math.random() * 2 + 0.5; 
      this.size = this.baseSize;
      this.alpha = Math.random() * 0.5 + 0.1;
      
      // 每个粒子随机一个发光颜色
      this.isGlowing = false;
    }
    
    update(progress) {
      // 滚动时速度加剧，产生喷射感
      const speedMultiplier = 1 + progress * 4;
      this.x += this.vx * speedMultiplier; 
      this.y += this.vy * speedMultiplier;
      
      // 边界环绕
      if (this.x < -10) this.x = width + 10; 
      if (this.x > width + 10) this.x = -10;
      if (this.y < -10) this.y = height + 10; 
      if (this.y > height + 10) this.y = -10;
      
      // 鼠标交互
      if (mouse.isHover) {
        const dx = this.x - mouse.x; 
        const dy = this.y - mouse.y; 
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          const force = (150 - dist) / 150;
          this.alpha = Math.min(1, 0.2 + force * 0.8); 
          this.size = this.baseSize + force * 1.5;
          this.x += (dx / dist) * force * 1.5; 
          this.y += (dy / dist) * force * 1.5;
        }
      }
      
      // 动态发光逻辑：滑到一半时，粒子开始发光
      this.isGlowing = progress > 0.4;
    }
    
    draw() {
      ctx.beginPath(); 
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      
      if (this.isGlowing) {
        // 炫酷发光状态：青白色
        ctx.fillStyle = `rgba(100, 255, 255, ${Math.min(1, this.alpha * 2)})`;
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(0, 255, 255, 1)';
      } else {
        // 初始状态：深蓝色
        ctx.fillStyle = `rgba(26, 42, 54, ${Math.min(1, this.alpha * 1.5)})`;
        ctx.shadowBlur = 0;
      }
      
      if (mouse.isHover && !this.isGlowing) {
        const dx = this.x - mouse.x; 
        const dy = this.y - mouse.y;
        if (Math.sqrt(dx * dx + dy * dy) < 150) { 
          ctx.shadowBlur = 10; 
          ctx.shadowColor = 'rgba(26, 42, 54, 0.8)'; 
        }
      }
      ctx.fill();
      // 重置阴影避免影响其他粒子
      ctx.shadowBlur = 0; 
    }
  }

  function initParticles() { 
    particles = []; 
    const count = 60;
    for (let i = 0; i < count; i++) particles.push(new Particle()); 
  }
  
  initParticles();

  let scrollProgress = 0;

  function animate() { 
    ctx.clearRect(0, 0, width, height); 
    
    particles.forEach(p => { 
      p.update(scrollProgress); 
      p.draw(); 
    }); 
    requestAnimationFrame(animate); 
  }
  
  animate();

  // ================= 滚动监听与控制 =================
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const maxScroll = window.innerHeight * 1.2; // 滚动 1.2 个视口高度完成全部动画
    let progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);
    scrollProgress = progress;

    requestAnimationFrame(() => {
      const endWidth = window.innerWidth;
      const endHeight = window.innerHeight;
      
      // 1. 放大容器
      const currentWidth = startWidth + (endWidth - startWidth) * progress;
      const currentHeight = startHeight + (endHeight - startHeight) * progress;
      const currentRadius = startRadius * (1 - progress);

      showcase.style.width = `${currentWidth}px`;
      showcase.style.height = `${currentHeight}px`;
      showcase.style.borderRadius = `${currentRadius}px`;

      // 2. 动态更新 Canvas 尺寸（确保放大时粒子满屏）
      resizeCanvas();

      // 3. 文字放大与淡出（JZG 消失效果）
      if (heroText) {
        // 文字从原始大小放大 3 倍，同时淡出
        heroText.style.transform = `scale(${1 + progress * 3})`;
        heroText.style.opacity = 1 - progress * 1.5; // 在 60% 进度时完全消失
      }
      if (heroBtn) {
        heroBtn.style.opacity = 1 - progress * 2;
        heroBtn.style.transform = `translateY(${progress * 50}px)`;
      }

      // 4. 遮罩层加深（产生进入深海的炫酷感）
      if (heroOverlay) {
        heroOverlay.style.opacity = progress * 0.95; // 最大 95% 透明度，露出一点点底色
      }

      // 5. 粒子数量剧增逻辑
      const targetCount = Math.floor(60 + progress * 200); // 从 60 涨到 260
      if (targetCount > particles.length) {
        for (let i = particles.length; i < targetCount; i++) {
          particles.push(new Particle());
        }
      } else if (targetCount < particles.length) {
        particles = particles.slice(0, targetCount);
      }
    });
  });

  // 鼠标交互
  showcase.addEventListener('mousemove', (e) => {
    const rect = showcase.getBoundingClientRect(); 
    const x = e.clientX - rect.left; 
    const y = e.clientY - rect.top;
    mouse.x = x; 
    mouse.y = y; 
    mouse.isHover = true;
    showcase.style.setProperty('--mouse-x', `${x}px`); 
    showcase.style.setProperty('--mouse-y', `${y}px`);
  });
  
  showcase.addEventListener('mouseenter', () => { mouse.isHover = true; });
  showcase.addEventListener('mouseleave', () => { mouse.isHover = false; mouse.x = -1000; mouse.y = -1000; });
});