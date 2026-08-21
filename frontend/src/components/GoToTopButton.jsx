import { useState, useEffect, useRef, useCallback } from 'react';

export default function GoToTopButton() {
  const [visible, setVisible] = useState(false);
  const circumference = 113;
  const progressRef = useRef(null);

  useEffect(() => {
    let ticking = false;

    function updateProgress() {
      const scrollTop = document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = scrollTop / scrollHeight;

      if (progressRef.current) {
        progressRef.current.style.strokeDashoffset = circumference - (progress * circumference);
      }

      setVisible(scrollTop > 300);
      ticking = false;
    }

    function requestTick() {
      if (!ticking) {
        requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }

    window.addEventListener("scroll", requestTick, { passive: true });
    return () => window.removeEventListener("scroll", requestTick);
  }, []);

  const scrollToTop = useCallback(() => {
    const startY = document.documentElement.scrollTop;
    const duration = Math.min(startY * 1.2, 1800);
    const startTime = performance.now();

    function ease(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      window.scrollTo(0, startY * (1 - ease(progress)));
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }, []);

  return (
    <button className={`go-top-btn ${visible ? 'visible' : ''}`} onClick={scrollToTop}>
      <svg className="go-top-ring" viewBox="0 0 48 48">
        <circle className="go-top-track" cx="24" cy="24" r="18" />
        <circle className="go-top-progress" cx="24" cy="24" r="18" ref={progressRef} />
      </svg>
      <span className="go-top-arrow">↑</span>
    </button>
  );
}
