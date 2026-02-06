
import React, { useEffect, useState, useRef } from 'react';

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
  from?: { opacity: number; y: number };
  to?: { opacity: number; y: number };
  onLetterAnimationComplete?: () => void;
  threshold?: number;
  rootMargin?: string;
  textAlign?: 'left' | 'center' | 'right';
}

const SplitText: React.FC<SplitTextProps> = ({
  text,
  className = "",
  delay = 50,
  duration = 0.5,
  from = { opacity: 0, y: 40 },
  to = { opacity: 1, y: 0 },
  onLetterAnimationComplete,
  threshold = 0.1,
  rootMargin = "0px",
  textAlign = "center"
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [animatedLetters, setAnimatedLetters] = useState<boolean[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold, rootMargin }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  useEffect(() => {
    if (!isVisible) return;

    const lettersCount = text.length;
    setAnimatedLetters(new Array(lettersCount).fill(false));

    const timers = text.split('').map((_, i) => {
      return setTimeout(() => {
        setAnimatedLetters(prev => {
          const next = [...prev];
          next[i] = true;
          if (i === lettersCount - 1 && onLetterAnimationComplete) {
            onLetterAnimationComplete();
          }
          return next;
        });
      }, i * delay);
    });

    return () => timers.forEach(t => clearTimeout(t));
  }, [isVisible, text, delay, onLetterAnimationComplete]);

  return (
    <div 
      ref={containerRef}
      className={`flex flex-wrap ${className}`}
      style={{ justifyContent: textAlign === 'center' ? 'center' : textAlign === 'right' ? 'flex-end' : 'flex-start' }}
    >
      {text.split('').map((char, i) => (
        <span
          key={i}
          className="inline-block transition-all"
          style={{
            opacity: animatedLetters[i] ? to.opacity : from.opacity,
            transform: animatedLetters[i] 
              ? `translateY(${to.y}px)` 
              : `translateY(${from.y}px)`,
            transitionDuration: `${duration}s`,
            transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)', // "back.out" feel
            whiteSpace: char === ' ' ? 'pre' : 'normal'
          }}
        >
          {char}
        </span>
      ))}
    </div>
  );
};

export default SplitText;
