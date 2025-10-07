import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export class Animations {
  constructor() {
    this.init();
  }

  init() {
    this.parallaxEffect();
    this.fadeInElements();
    this.navigationAnimation();
  }

  parallaxEffect() {
    const parallaxElements = document.querySelectorAll('.parallax-content');
    
    parallaxElements.forEach((element) => {
      const speed = element.dataset.speed || 0.5;
      
      gsap.to(element, {
        y: () => -ScrollTrigger.maxScroll(window) * speed,
        ease: 'none',
        scrollTrigger: {
          start: 0,
          end: 'max',
          invalidateOnRefresh: true,
          scrub: 0
        }
      });
    });
  }

  fadeInElements() {
    const sections = document.querySelectorAll('section');
    
    sections.forEach((section) => {
      gsap.from(section.children, {
        opacity: 0,
        y: 50,
        duration: 1,
        stagger: 0.2,
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          end: 'bottom 20%',
          toggleActions: 'play none none reverse'
        }
      });
    });
  }

  navigationAnimation() {
    const nav = document.querySelector('nav');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
      const currentScroll = window.pageYOffset;

      if (currentScroll <= 0) {
        nav.style.transform = 'translateY(0)';
      } else if (currentScroll > lastScroll) {
        nav.style.transform = 'translateY(-100%)';
      } else {
        nav.style.transform = 'translateY(0)';
      }

      lastScroll = currentScroll;
    });
  }
}