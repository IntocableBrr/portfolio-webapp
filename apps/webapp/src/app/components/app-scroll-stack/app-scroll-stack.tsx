import React, { useLayoutEffect, useRef, useCallback } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import Lenis from 'lenis';
import './app-scroll-stack.css';

const wheelIdleMs = 180;

type CardTransform = {
  translateY: number;
  scale: number;
  rotation: number;
  blur: number;
};

const canScrollVertically = (element: HTMLElement, deltaY: number) =>
  deltaY < 0
    ? element.scrollTop > 0
    : element.scrollTop < element.scrollHeight - element.clientHeight - 1;

export interface AppScrollStackItemProps {
  itemClassName?: string;
  children: ReactNode;
}

export const AppScrollStackItem: React.FC<AppScrollStackItemProps> = ({
  children,
  itemClassName = '',
}) => (
  <div className={`scroll-stack-card ${itemClassName}`.trim()}>{children}</div>
);

export interface AppScrollStackProps {
  className?: string;
  children: ReactNode;
  itemDistance?: number;
  itemScale?: number;
  itemStackDistance?: number;
  stackPosition?: string;
  scaleEndPosition?: string;
  baseScale?: number;
  scaleDuration?: number;
  rotationAmount?: number;
  blurAmount?: number;
  useWindowScroll?: boolean;
  onStackComplete?: () => void;
}

const AppScrollStack: React.FC<AppScrollStackProps> = ({
  children,
  className = '',
  itemDistance,
  itemScale = 0.0,
  itemStackDistance,
  stackPosition,
  scaleEndPosition = '0%',
  baseScale = 0.97,
  scaleDuration = 0,
  rotationAmount = 0,
  blurAmount = 0,
  useWindowScroll = false,
  onStackComplete,
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const stackCompletedRef = useRef(false);
  const animationFrameRef = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const cardsRef = useRef<HTMLElement[]>([]);
  const lastTransformsRef = useRef(new Map<number, CardTransform>());
  const isUpdatingRef = useRef(false);

  const calculateProgress = useCallback(
    (scrollTop: number, start: number, end: number) => {
      if (scrollTop < start) return 0;
      if (scrollTop >= end) return 1;
      return (scrollTop - start) / (end - start);
    },
    [],
  );

  const parsePercentage = useCallback(
    (value: string | number, containerHeight: number) => {
      if (typeof value === 'string' && value.includes('%')) {
        return (parseFloat(value) / 100) * containerHeight;
      }
      return parseFloat(value as string);
    },
    [],
  );

  const getScrollData = useCallback(() => {
    if (useWindowScroll) {
      return {
        scrollTop: window.scrollY,
        containerHeight: window.innerHeight,
        scrollContainer: document.documentElement,
      };
    } else {
      const scroller = scrollerRef.current;
      if (!scroller) return null;
      return {
        scrollTop: scroller.scrollTop,
        containerHeight: scroller.clientHeight,
        scrollContainer: scroller,
      };
    }
  }, [useWindowScroll]);

  const getElementOffset = useCallback(
    (element: HTMLElement) => {
      if (useWindowScroll) {
        const rect = element.getBoundingClientRect();
        return rect.top + window.scrollY;
      } else {
        return element.offsetTop;
      }
    },
    [useWindowScroll],
  );

  const updateCardTransforms = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !cardsRef.current.length || isUpdatingRef.current) return;

    isUpdatingRef.current = true;

    const scrollData = getScrollData();
    if (!scrollData) {
      isUpdatingRef.current = false;
      return;
    }
    const { scrollTop, containerHeight, scrollContainer } = scrollData;
    const stackStyles = getComputedStyle(scroller);
    const stackPositionPx = parsePercentage(
      stackPosition ?? stackStyles.getPropertyValue('--scroll-stack-position'),
      containerHeight,
    );
    const stackOffsetPx =
      itemStackDistance ??
      parsePercentage(
        stackStyles.getPropertyValue('--scroll-stack-spread'),
        containerHeight,
      ) / Math.max(1, cardsRef.current.length - 1);
    const scaleEndPositionPx = parsePercentage(
      scaleEndPosition,
      containerHeight,
    );

    const endElement = useWindowScroll
      ? scroller.querySelector<HTMLElement>('.scroll-stack-end')
      : null;
    const pinEnd = endElement
      ? getElementOffset(endElement) - containerHeight / 2
      : scrollContainer.scrollHeight - containerHeight;

    cardsRef.current.forEach((card, i) => {
      if (!card) return;

      const cardTop = getElementOffset(card);
      const pinStart = cardTop - stackPositionPx - stackOffsetPx * i;
      const triggerEnd = cardTop - scaleEndPositionPx;

      const scaleProgress = calculateProgress(scrollTop, pinStart, triggerEnd);
      const targetScale = baseScale + i * itemScale;
      const scale = 1 - scaleProgress * (1 - targetScale);
      const rotation = rotationAmount ? i * rotationAmount * scaleProgress : 0;

      let blur = 0;
      if (blurAmount) {
        let topCardIndex = 0;
        for (let j = 0; j < cardsRef.current.length; j++) {
          const jCardTop = getElementOffset(cardsRef.current[j]);
          const jTriggerStart = jCardTop - stackPositionPx - stackOffsetPx * j;
          if (scrollTop >= jTriggerStart) {
            topCardIndex = j;
          }
        }

        if (i < topCardIndex) {
          const depthInStack = topCardIndex - i;
          blur = Math.max(0, depthInStack * blurAmount);
        }
      }

      const translateY = Math.max(0, Math.min(scrollTop, pinEnd) - pinStart);

      const newTransform = {
        translateY: Math.round(translateY * 100) / 100,
        scale: Math.round(scale * 1000) / 1000,
        rotation: Math.round(rotation * 100) / 100,
        blur: Math.round(blur * 100) / 100,
      };

      const lastTransform = lastTransformsRef.current.get(i);
      const hasChanged =
        !lastTransform ||
        Math.abs(lastTransform.translateY - newTransform.translateY) > 0.1 ||
        Math.abs(lastTransform.scale - newTransform.scale) > 0.001 ||
        Math.abs(lastTransform.rotation - newTransform.rotation) > 0.1 ||
        Math.abs(lastTransform.blur - newTransform.blur) > 0.1;

      if (hasChanged) {
        const transform = `translate3d(0, ${newTransform.translateY}px, 0) scale(${newTransform.scale}) rotate(${newTransform.rotation}deg)`;
        const filter =
          newTransform.blur > 0 ? `blur(${newTransform.blur}px)` : '';

        card.style.transform = transform;
        card.style.filter = filter;

        lastTransformsRef.current.set(i, newTransform);
      }

      if (i === cardsRef.current.length - 1) {
        const isInView = scrollTop >= pinStart && scrollTop <= pinEnd;
        if (isInView && !stackCompletedRef.current) {
          stackCompletedRef.current = true;
          onStackComplete?.();
        } else if (!isInView && stackCompletedRef.current) {
          stackCompletedRef.current = false;
        }
      }
    });

    isUpdatingRef.current = false;
  }, [
    itemScale,
    itemStackDistance,
    stackPosition,
    scaleEndPosition,
    baseScale,
    rotationAmount,
    blurAmount,
    useWindowScroll,
    onStackComplete,
    calculateProgress,
    parsePercentage,
    getScrollData,
    getElementOffset,
  ]);

  const handleScroll = useCallback(() => {
    updateCardTransforms();
  }, [updateCardTransforms]);

  const setupLenis = useCallback(() => {
    if (useWindowScroll) {
      const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 2,
        infinite: false,
        wheelMultiplier: 1,
        lerp: 0.1,
        syncTouch: true,
        syncTouchLerp: 0.075,
      });

      lenis.on('scroll', handleScroll);

      const raf = (time: number) => {
        lenis.raf(time);
        animationFrameRef.current = requestAnimationFrame(raf);
      };
      animationFrameRef.current = requestAnimationFrame(raf);

      lenisRef.current = lenis;
      return lenis;
    } else {
      const scroller = scrollerRef.current;
      if (!scroller) return;

      let touchTarget: 'content' | 'stack' | 'page' | undefined;
      let wheelScrolledLocally = false;
      let lastWheelInput = -Infinity;

      const lenis = new Lenis({
        wrapper: scroller,
        content: scroller.querySelector('.scroll-stack-inner') as HTMLElement,
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 2,
        infinite: false,
        gestureOrientation: 'vertical',
        wheelMultiplier: 1,
        lerp: 0.1,
        syncTouch: true,
        syncTouchLerp: 0.075,
        autoResize: false,
        virtualScroll: ({ event, deltaX, deltaY }) => {
          if (event.type === 'touchstart') {
            if ('touches' in event && event.touches.length > 1) {
              touchTarget = 'page';
              return false;
            }
            touchTarget = undefined;
            scroller.removeAttribute('data-contain-scroll');
            return true;
          }

          if (event.type === 'touchend') return touchTarget === 'stack';
          if (event.ctrlKey || Math.abs(deltaX) >= Math.abs(deltaY))
            return false;

          // A touch drag keeps its initial scroller through release and inertia.
          if ('touches' in event) {
            if (event.touches.length !== 1) return false;
            if (touchTarget) return touchTarget === 'stack';
          }

          const overflowPanel =
            event.target instanceof Element
              ? event.target.closest<HTMLElement>(
                  '[data-scroll-stack-overflow]',
                )
              : null;
          const contentCanScroll =
            overflowPanel !== null &&
            canScrollVertically(overflowPanel, deltaY);
          const stackCanScroll = canScrollVertically(scroller, deltaY);

          if (event.type === 'touchmove') {
            touchTarget = contentCanScroll
              ? 'content'
              : stackCanScroll
                ? 'stack'
                : 'page';
            scroller.toggleAttribute(
              'data-contain-scroll',
              touchTarget === 'content',
            );
            return touchTarget === 'stack';
          }

          // A wheel burst that scrolled locally cannot chain to the page at an edge.
          if (event.timeStamp - lastWheelInput >= wheelIdleMs)
            wheelScrolledLocally = false;
          lastWheelInput = event.timeStamp;
          wheelScrolledLocally ||= contentCanScroll || stackCanScroll;
          if (wheelScrolledLocally && !contentCanScroll && !stackCanScroll) {
            event.preventDefault();
          }
          scroller.removeAttribute('data-contain-scroll');
          return !contentCanScroll && stackCanScroll;
        },
      });

      lenis.on('scroll', handleScroll);

      const raf = (time: number) => {
        lenis.raf(time);
        animationFrameRef.current = requestAnimationFrame(raf);
      };
      animationFrameRef.current = requestAnimationFrame(raf);

      lenisRef.current = lenis;
      return lenis;
    }
  }, [handleScroll, useWindowScroll]);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const cards = Array.from(
      useWindowScroll
        ? document.querySelectorAll('.scroll-stack-card')
        : scroller.querySelectorAll('.scroll-stack-card'),
    ) as HTMLElement[];

    cardsRef.current = cards;
    const transformsCache = lastTransformsRef.current;

    cards.forEach((card) => {
      card.style.willChange = 'transform, filter';
      card.style.transformOrigin = 'top center';
      card.style.backfaceVisibility = 'hidden';
      card.style.transform = 'translateZ(0)';
      card.style.webkitTransform = 'translateZ(0)';
      card.style.perspective = '1000px';
      card.style.webkitPerspective = '1000px';
    });

    const lenis = setupLenis();

    updateCardTransforms();

    const getScrollLimit = () => scroller.scrollHeight - scroller.clientHeight;
    let scrollLimit = getScrollLimit();
    let lastScrollTop = scroller.scrollTop;

    const trackScroll = () => {
      if (getScrollLimit() === scrollLimit) lastScrollTop = scroller.scrollTop;
    };

    const resizeObserver = new ResizeObserver(() => {
      const nextLimit = getScrollLimit();
      if (nextLimit !== scrollLimit) {
        const progress = scrollLimit > 0 ? lastScrollTop / scrollLimit : 0;
        scrollLimit = nextLimit;
        lenis?.resize();
        lenis?.scrollTo(progress * scrollLimit, { immediate: true });
      }
      updateCardTransforms();
    });

    if (useWindowScroll) {
      window.addEventListener('resize', updateCardTransforms);
    } else {
      lenis?.on('scroll', trackScroll);
      resizeObserver.observe(scroller);
      const content = scroller.querySelector('.scroll-stack-inner');
      if (content) resizeObserver.observe(content);
    }

    return () => {
      resizeObserver.disconnect();
      scroller.removeAttribute('data-contain-scroll');
      window.removeEventListener('resize', updateCardTransforms);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
      }
      stackCompletedRef.current = false;
      cardsRef.current = [];
      transformsCache.clear();
      isUpdatingRef.current = false;
    };
  }, [
    itemScale,
    itemStackDistance,
    stackPosition,
    scaleEndPosition,
    baseScale,
    scaleDuration,
    rotationAmount,
    blurAmount,
    useWindowScroll,
    onStackComplete,
    setupLenis,
    updateCardTransforms,
  ]);

  return (
    <div
      className={`scroll-stack-scroller ${className}`.trim()}
      ref={scrollerRef}
      onScrollEndCapture={({ currentTarget, target }) => {
        if (
          target instanceof HTMLElement &&
          target.hasAttribute('data-scroll-stack-overflow')
        ) {
          currentTarget.removeAttribute('data-contain-scroll');
        }
      }}
      onTouchCancel={({ currentTarget }) =>
        currentTarget.removeAttribute('data-contain-scroll')
      }
      style={
        itemDistance === undefined
          ? undefined
          : ({
              '--scroll-stack-card-gap': `${itemDistance}px`,
            } as CSSProperties)
      }
    >
      <div className="scroll-stack-inner">
        {children}
        {/* Spacer so the last pin can release cleanly */}
        <div className="scroll-stack-end" />
      </div>
    </div>
  );
};

export default AppScrollStack;
