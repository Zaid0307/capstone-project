import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

// Renders its children only once they come near the screen (IntersectionObserver,
// 400px ahead). Until then an empty block of `minHeight` keeps the page length
// roughly right. Used for long pages such as the analysis, so opening them does
// not build every card at once (E142). Without IntersectionObserver (tests, old
// browsers) the children are rendered right away.
export default function RenderWhenVisible({ children, minHeight = '240px', rootMargin = '400px 0px' }) {
  const [isVisible, setIsVisible] = useState(() => typeof IntersectionObserver === 'undefined');
  const placeholder = useRef(null);

  useEffect(() => {
    if (isVisible) return undefined;
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(placeholder.current);
    return () => observer.disconnect();
  }, [isVisible, rootMargin]);

  if (isVisible) return children;
  return <Placeholder ref={placeholder} $minHeight={minHeight} aria-hidden="true" />;
}

const Placeholder = styled.div`
  min-height: ${props => props.$minHeight};
`;
