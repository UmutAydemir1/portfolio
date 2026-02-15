/**
 * Portfolio — Main JavaScript
 * No external dependencies. Pure vanilla JS.
 * Features: custom cursor, magnetic buttons, hero text reveal,
 * floating particles, spotlight, scroll progress, testimonials,
 * page load transition, and more.
 */

(function () {
  'use strict';

  /* ========================================
   * 1. PAGE LOAD TRANSITION
   * ======================================== */
  window.addEventListener('DOMContentLoaded', function () {
    // Small delay for dramatic effect
    setTimeout(function () {
      document.body.classList.add('loaded');
    }, 300);
  });

  /* ========================================
   * 2. CUSTOM CURSOR
   * ======================================== */
  var cursor = document.getElementById('cursor');
  var cursorTrail = document.getElementById('cursorTrail');
  var cursorX = 0, cursorY = 0;
  var trailX = 0, trailY = 0;

  if (cursor && cursorTrail && window.innerWidth > 768) {
    document.addEventListener('mousemove', function (e) {
      cursorX = e.clientX;
      cursorY = e.clientY;
      cursor.style.left = cursorX + 'px';
      cursor.style.top = cursorY + 'px';
    });

    // Smooth trail follow
    function animateTrail() {
      trailX += (cursorX - trailX) * 0.15;
      trailY += (cursorY - trailY) * 0.15;
      cursorTrail.style.left = trailX + 'px';
      cursorTrail.style.top = trailY + 'px';
      requestAnimationFrame(animateTrail);
    }
    animateTrail();

    // Hover state on interactive elements
    var hoverTargets = document.querySelectorAll('a, button, .skill-tag, .skill-chip, .project-link, .contact-link, .magnetic, .testimonials__btn, .testimonials__dot, .glass-card');
    hoverTargets.forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        cursor.classList.add('hover');
        cursorTrail.classList.add('hover');
      });
      el.addEventListener('mouseleave', function () {
        cursor.classList.remove('hover');
        cursorTrail.classList.remove('hover');
      });
    });
  }

  /* ========================================
   * 3. MAGNETIC BUTTONS
   * ======================================== */
  var magneticEls = document.querySelectorAll('.magnetic');
  if (window.innerWidth > 768) {
    magneticEls.forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = 'translate(' + x * 0.2 + 'px, ' + y * 0.2 + 'px)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = 'translate(0, 0)';
      });
    });
  }

  /* ========================================
   * 4. NAVBAR
   * ======================================== */
  var navbar = document.querySelector('.navbar');
  var menuBtn = document.querySelector('.navbar__menu-btn');
  var navLinks = document.querySelector('.navbar__links');
  var navOverlay = document.querySelector('.nav-overlay');

  function handleNavbarScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavbarScroll, { passive: true });

  /* ========================================
   * 4b. FLYING NAME ANIMATION
   * ======================================== */
  (function initFlyingName() {
    var fly = document.getElementById('flyingName');
    var logo = document.getElementById('navbarLogo');
    var heroEl = document.getElementById('hero');
    if (!fly || !logo || !heroEl) return;

    function getTarget() {
      return document.getElementById('heroNameTarget');
    }

    var state = 'none';

    // Animation locking to prevent lag
    var isAnimating = false;
    var animTimer = null;

    function startAnim() {
      fly.classList.add('flying-name--animate');
      isAnimating = true;
      if (animTimer) clearTimeout(animTimer);
      animTimer = setTimeout(function () {
        isAnimating = false;
        fly.classList.remove('flying-name--animate');
      }, 760);
    }

    function stopAnim() {
      isAnimating = false;
      if (animTimer) clearTimeout(animTimer);
      fly.classList.remove('flying-name--animate');
    }

    // Cached positions for HERO (since it's a moving target, we need absolute page coords)
    // Nav is read live (fixed target).
    var heroPos = null;

    function cacheHeroPos() {
      var t = getTarget();
      if (!t) return;
      var wasHidden = t.classList.contains('fn-hidden');
      if (wasHidden) t.classList.remove('fn-hidden');

      var r = t.getBoundingClientRect();
      var fs = parseFloat(window.getComputedStyle(t).fontSize) / 16;
      heroPos = { x: r.left, absY: r.top + window.scrollY, fs: fs };

      if (wasHidden) t.classList.add('fn-hidden');
    }

    function getRect(el) {
      if (!el) return { x: 0, y: 0, fs: 1 };
      var wasHidden = el.classList.contains('fn-hidden');
      if (wasHidden) el.classList.remove('fn-hidden');
      var r = el.getBoundingClientRect();
      var fs = parseFloat(window.getComputedStyle(el).fontSize) / 16;
      if (wasHidden) el.classList.add('fn-hidden');
      return { x: r.left, y: r.top, fs: fs };
    }

    function setPosition(x, y, fs, op) {
      fly.style.left = x + 'px';
      fly.style.top = y + 'px';
      fly.style.fontSize = fs + 'rem';
      fly.style.opacity = String(op);
    }

    function toHero(anim) {
      if (!heroPos) return;
      var vpY = heroPos.absY - window.scrollY;

      if (state !== 'hero') {
        state = 'hero';
        // Entering hero state: hide target AND logo (user request)
        var t = getTarget();
        if (t) t.classList.add('fn-hidden');
        logo.classList.add('fn-hidden'); // Changed from remove to add
        if (anim) startAnim(); else stopAnim();
      }

      // If we are settled in hero state, strict position lock (no anim class)
      // If we are transitioning, keep class (animTimer will remove it)
      if (!isAnimating) fly.classList.remove('flying-name--animate');

      setPosition(heroPos.x, vpY, heroPos.fs, 1);
    }

    function toNav(anim) {
      if (state !== 'nav') {
        state = 'nav';
        var t = getTarget();
        logo.classList.add('fn-hidden');
        if (t) t.classList.remove('fn-hidden');
        if (anim) startAnim(); else stopAnim();
      }

      // Nav logo might move (resize/shrink), so track live
      var m = getRect(logo);
      setPosition(m.x, m.y, m.fs, 1);
    }

    function heroVisible() {
      // Use larger threshold so it transitions before fully offscreen
      return heroEl.getBoundingClientRect().bottom > 200;
    }

    var scrollRAF = null;
    function onScroll() {
      if (scrollRAF) cancelAnimationFrame(scrollRAF);
      scrollRAF = requestAnimationFrame(function () {
        scrollRAF = null;
        if (heroVisible()) toHero(true);
        else toNav(true);
      });
    }

    function startAnimation() {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          // 1. Measure initial positions
          cacheHeroPos();
          var lm = getRect(logo);

          // 2. Start invisible at Logo position
          stopAnim();
          setPosition(lm.x, lm.y, lm.fs, 0);

          // 3. Fade in
          requestAnimationFrame(function () {
            startAnim();
            fly.style.opacity = '1';
            logo.classList.add('fn-hidden');

            // 4. Fly to Hero after delay
            setTimeout(function () {
              state = 'none'; // force transition
              cacheHeroPos(); // Ensure fresh coords
              toHero(true);
            }, 600);
          });

          window.addEventListener('scroll', onScroll, { passive: true });
          window.addEventListener('resize', function () {
            var prev = state;
            state = 'none';
            // Unhide all for accurate measurement
            var t = getTarget();
            if (t) t.classList.remove('fn-hidden');
            logo.classList.remove('fn-hidden');

            cacheHeroPos();

            if (prev === 'hero' || prev === 'none') {
              // Restore hidden if needed (toHero handles it)
              toHero(false);
            } else {
              toNav(false);
            }
          });
        });
      });
    }

    if (document.readyState === 'complete') {
      startAnimation();
    } else {
      window.addEventListener('load', startAnimation);
    }
  })();

  function toggleMenu() {
    menuBtn.classList.toggle('open');
    navLinks.classList.toggle('open');
    navOverlay.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  }

  if (menuBtn) menuBtn.addEventListener('click', toggleMenu);
  if (navOverlay) navOverlay.addEventListener('click', toggleMenu);

  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      if (navLinks.classList.contains('open')) toggleMenu();
    });
  });

  /* ========================================
   * 5. SMOOTH SCROLL
   * ======================================== */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;
      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        var offset = 80;
        var top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ========================================
   * 6. SCROLL PROGRESS BAR
   * ======================================== */
  var scrollProgress = document.getElementById('scrollProgress');
  function updateScrollProgress() {
    var scrollTop = window.scrollY;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var progress = (scrollTop / docHeight) * 100;
    if (scrollProgress) {
      scrollProgress.style.width = progress + '%';
    }
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });

  /* ========================================
   * 7. SCROLL REVEAL (Intersection Observer)
   * ======================================== */
  var revealSelectors = '.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-children';
  var revealEls = document.querySelectorAll(revealSelectors);

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('revealed');
    });
  }

  /* ========================================
   * 8. HERO TEXT REVEAL (Character Cascade)
   * ======================================== */
  var heroTitle = document.getElementById('heroTitle');
  if (heroTitle) {
    var html = heroTitle.innerHTML;
    // Split text nodes into individual characters, preserving HTML tags
    var result = '';
    var inTag = false;
    var charIndex = 0;

    for (var i = 0; i < html.length; i++) {
      var ch = html[i];
      if (ch === '<') {
        inTag = true;
        result += ch;
      } else if (ch === '>') {
        inTag = false;
        result += ch;
      } else if (inTag) {
        result += ch;
      } else if (ch === ' ') {
        result += ' ';
      } else {
        var delay = charIndex * 0.04;
        result += '<span class="char" style="animation-delay: ' + delay + 's">' + ch + '</span>';
        charIndex++;
      }
    }
    heroTitle.innerHTML = result;
  }

  /* ========================================
   * 9. HERO TYPING EFFECT
   * ======================================== */
  var typingEl = document.querySelector('.hero__typing-text');
  if (typingEl) {
    var phrases = [
      'Crafting pixel-perfect iOS experiences.',
      'Building Swift apps people love to use.',
      'From SwiftUI to the App Store.',
      'Designing native. Thinking different.',
    ];
    var phraseIdx = 0;
    var charIdx = 0;
    var isDeleting = false;
    var typingSpeed = 60;

    function typeLoop() {
      var current = phrases[phraseIdx];
      if (isDeleting) {
        typingEl.textContent = current.substring(0, charIdx - 1);
        charIdx--;
        typingSpeed = 30;
      } else {
        typingEl.textContent = current.substring(0, charIdx + 1);
        charIdx++;
        typingSpeed = 65;
      }

      if (!isDeleting && charIdx === current.length) {
        typingSpeed = 2200;
        isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        typingSpeed = 500;
      }

      setTimeout(typeLoop, typingSpeed);
    }
    setTimeout(typeLoop, 1200);
  }

  /* ========================================
   * 10. HERO SPOTLIGHT (follows cursor)
   * ======================================== */
  var heroSpotlight = document.getElementById('heroSpotlight');
  var heroSection = document.getElementById('hero');
  if (heroSpotlight && heroSection && window.innerWidth > 768) {
    heroSection.addEventListener('mousemove', function (e) {
      heroSpotlight.style.left = e.clientX + 'px';
      heroSpotlight.style.top = e.clientY + 'px';
    });
  }

  /* ========================================
   * 11. FLOATING PARTICLES
   * ======================================== */
  var particlesContainer = document.getElementById('heroParticles');
  if (particlesContainer) {
    function createParticle() {
      var p = document.createElement('div');
      p.className = 'particle';
      var size = Math.random() * 4 + 2;
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.left = Math.random() * 100 + '%';
      p.style.bottom = '-10px';
      var duration = Math.random() * 8 + 6;
      p.style.animationDuration = duration + 's';
      p.style.animationDelay = Math.random() * 4 + 's';

      // Randomize colors
      var colors = ['#88c0d0', '#b0c4d8', '#eceff4', 'rgba(255,255,255,0.4)'];
      p.style.background = colors[Math.floor(Math.random() * colors.length)];

      particlesContainer.appendChild(p);

      // Remove after animation
      setTimeout(function () {
        if (p.parentNode) p.parentNode.removeChild(p);
      }, (duration + 5) * 1000);
    }

    // Create initial batch
    for (var pi = 0; pi < 15; pi++) {
      setTimeout(createParticle, pi * 300);
    }

    // Keep creating particles
    setInterval(createParticle, 1200);
  }

  /* ========================================
   * 12. PROJECT CARD MOUSE GLOW
   * ======================================== */
  document.querySelectorAll('.project-card').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var rect = card.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      var y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mouse-x', x + '%');
      card.style.setProperty('--mouse-y', y + '%');
    });
  });

  /* ========================================
   * 13. PARALLAX ORB MOVEMENT
   * ======================================== */
  var heroOrbs = document.querySelectorAll('.hero__orb');
  if (heroOrbs.length && window.innerWidth > 768) {
    window.addEventListener(
      'mousemove',
      function (e) {
        var cx = (e.clientX / window.innerWidth - 0.5) * 2;
        var cy = (e.clientY / window.innerHeight - 0.5) * 2;
        heroOrbs.forEach(function (orb, i) {
          var speed = (i + 1) * 12;
          orb.style.transform =
            'translate(' + cx * speed + 'px, ' + cy * speed + 'px)';
        });
      },
      { passive: true }
    );
  }

  /* ========================================
   * 14. ACTIVE NAV LINK HIGHLIGHT
   * ======================================== */
  var sections = document.querySelectorAll('section[id]');
  function updateActiveNav() {
    var scrollY = window.scrollY + 120;
    sections.forEach(function (section) {
      var top = section.offsetTop;
      var height = section.offsetHeight;
      var id = section.getAttribute('id');
      var link = document.querySelector('.navbar__links a[href="#' + id + '"]');
      if (link) {
        if (scrollY >= top && scrollY < top + height) {
          link.style.color = 'var(--text-primary)';
        } else {
          link.style.color = '';
        }
      }
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });

  /* ========================================
   * 15. CONSTELLATION INTERACTION
   * ======================================== */
  // Glass Card Mouse Glow
  document.querySelectorAll('.glass-card').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var rect = card.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      var y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mouse-x', x + '%');
      card.style.setProperty('--mouse-y', y + '%');
    });
  });

  // ---- Mouse Parallax for Constellation ----
  var constellationEl = document.getElementById('constellation');
  if (constellationEl) {
    var svgLayer = constellationEl.querySelector('.constellation__svg');
    var starsLayer1 = constellationEl.querySelector('.constellation__stars');
    var starsLayer2 = constellationEl.querySelector('.constellation__stars--layer2');
    var nebulaLayer = constellationEl.querySelector('.constellation__nebula');

    constellationEl.addEventListener('mousemove', function (e) {
      var rect = constellationEl.getBoundingClientRect();
      var cx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;  // -1 to 1
      var cy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      // Move layers at different speeds for depth
      if (starsLayer1) {
        starsLayer1.style.transform = 'translate(' + (cx * 3) + 'px, ' + (cy * 3) + 'px)';
      }
      if (starsLayer2) {
        starsLayer2.style.transform = 'translate(' + (cx * -2) + 'px, ' + (cy * -2) + 'px)';
      }
      if (nebulaLayer) {
        nebulaLayer.style.marginLeft = (cx * 5) + 'px';
        nebulaLayer.style.marginTop = (cy * 5) + 'px';
      }
    });

    constellationEl.addEventListener('mouseleave', function () {
      if (starsLayer1) starsLayer1.style.transform = '';
      if (starsLayer2) starsLayer2.style.transform = '';
      if (nebulaLayer) {
        nebulaLayer.style.marginLeft = '';
        nebulaLayer.style.marginTop = '';
      }
    });
  }

  // ---- Constellation Node Hover — Highlight + Cascade ----
  var cNodes = document.querySelectorAll('.c-node');
  var cLines = document.querySelectorAll('.c-line');

  cNodes.forEach(function (node) {
    var style = node.getAttribute('style') || '';
    var leftMatch = style.match(/left:\s*([\d.]+)%/);
    var topMatch = style.match(/top:\s*([\d.]+)%/);
    if (!leftMatch || !topMatch) return;

    var nx = parseFloat(leftMatch[1]);
    var ny = parseFloat(topMatch[1]);

    node.addEventListener('mouseenter', function () {
      // Find connected lines and the nodes at their other endpoints
      var connectedNodeCoords = [];

      cLines.forEach(function (line) {
        var x1 = parseFloat(line.getAttribute('x1'));
        var y1 = parseFloat(line.getAttribute('y1'));
        var x2 = parseFloat(line.getAttribute('x2'));
        var y2 = parseFloat(line.getAttribute('y2'));

        var isConnected =
          (Math.abs(x1 - nx) < 2 && Math.abs(y1 - ny) < 2) ||
          (Math.abs(x2 - nx) < 2 && Math.abs(y2 - ny) < 2);

        if (isConnected) {
          line.style.strokeOpacity = '1';
          line.style.stroke = 'rgba(136, 192, 208, 0.6)';
          line.style.strokeWidth = '0.4';
          // Collect the other endpoint
          if (Math.abs(x1 - nx) < 2 && Math.abs(y1 - ny) < 2) {
            connectedNodeCoords.push({ x: x2, y: y2 });
          } else {
            connectedNodeCoords.push({ x: x1, y: y1 });
          }
        } else {
          line.style.strokeOpacity = '0.15';
        }
      });

      // Cascade glow to connected nodes
      cNodes.forEach(function (otherNode) {
        if (otherNode === node) return;
        var otherStyle = otherNode.getAttribute('style') || '';
        var ol = otherStyle.match(/left:\s*([\d.]+)%/);
        var ot = otherStyle.match(/top:\s*([\d.]+)%/);
        if (!ol || !ot) return;
        var ox = parseFloat(ol[1]);
        var oy = parseFloat(ot[1]);

        var isNeighbor = connectedNodeCoords.some(function (c) {
          return Math.abs(c.x - ox) < 2 && Math.abs(c.y - oy) < 2;
        });

        if (isNeighbor) {
          otherNode.classList.add('c-node--glow');
        } else {
          otherNode.classList.add('c-node--dim');
        }
      });
    });

    node.addEventListener('mouseleave', function () {
      cLines.forEach(function (line) {
        line.style.strokeOpacity = '';
        line.style.stroke = '';
        line.style.strokeWidth = '';
      });
      cNodes.forEach(function (n) {
        n.classList.remove('c-node--glow', 'c-node--dim');
      });
    });
  });



  /* ========================================
   * 17. STAR RATING ANIMATION
   * ======================================== */
  var starContainers = document.querySelectorAll('.stars');
  if (starContainers.length && 'IntersectionObserver' in window) {
    var starsObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var stars = entry.target.querySelectorAll('.star');
          stars.forEach(function (star, i) {
            setTimeout(function () {
              star.style.transform = 'scale(1.3)';
              star.style.transition = 'transform 0.3s ease';
              setTimeout(function () {
                star.style.transform = 'scale(1)';
              }, 200);
            }, i * 100);
          });
          starsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    starContainers.forEach(function (el) {
      starsObserver.observe(el);
    });
  }

  /* ========================================
   * 18. TIMELINE LINE ANIMATION
   * ======================================== */
  var timelineLine = document.querySelector('.timeline__line');
  if (timelineLine && 'IntersectionObserver' in window) {
    timelineLine.style.transform = 'scaleY(0)';
    timelineLine.style.transformOrigin = 'top';
    timelineLine.style.transition = 'transform 1.5s cubic-bezier(0.16, 1, 0.3, 1)';

    var timelineObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          timelineLine.style.transform = 'scaleY(1)';
          timelineObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    timelineObserver.observe(timelineLine);
  }

})();
