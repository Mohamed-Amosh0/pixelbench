'use client';

import { useEffect, useMemo, useRef } from 'react';

export interface AdsterraIframeBannerProps {
  adKey: string;
  width: number;
  height: number;
  scriptSrc: string;
  className?: string;
}

export function AdsterraIframeBanner({
  adKey,
  width,
  height,
  scriptSrc,
  className = '',
}: AdsterraIframeBannerProps) {
  const srcDoc = useMemo(
    () => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  html, body {
    margin: 0;
    padding: 0;
    overflow: hidden;
    background: transparent;
  }
</style>
</head>
<body>
<script>
  atOptions = {
    'key' : '${adKey}',
    'format' : 'iframe',
    'height' : ${height},
    'width' : ${width},
    'params' : {}
  };
</script>
<script data-cfasync="false" src="${scriptSrc}"></script>
</body>
</html>`,
    [adKey, width, height, scriptSrc]
  );

  return (
    <div
      className={`flex max-w-full flex-col items-center overflow-hidden ${className}`.trim()}
    >
      <span className="mb-1 select-none text-[10px] leading-none tracking-wide text-slate-400">
        Advertisement
      </span>
      <div
        className="flex max-w-full items-center justify-center overflow-hidden"
        style={{ minHeight: height, width, maxWidth: '100%' }}
      >
        <iframe
          title={`Advertisement ${width}x${height}`}
          srcDoc={srcDoc}
          width={width}
          height={height}
          scrolling="no"
          frameBorder="0"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
          className="block max-w-full overflow-hidden border-0"
          style={{ width, height, border: 'none' }}
        />
      </div>
    </div>
  );
}

const NATIVE_BANNER_CONTAINER_ID = 'container-1589838dbe4a4c43f731baae63bdf13e';
const NATIVE_BANNER_SCRIPT_SRC =
  'https://bauval.org/21/1589838dbe4a4c43f731baae63bdf13e';

export interface AdsterraNativeBannerProps {
  className?: string;
}

export function AdsterraNativeBanner({ className = '' }: AdsterraNativeBannerProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const container = containerRef.current;
    if (!wrapper || !container) return;

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = NATIVE_BANNER_SCRIPT_SRC;

    wrapper.insertBefore(script, container);

    return () => {
      script.remove();
      container.innerHTML = '';
    };
  }, []);

  return (
    <div
      className={`w-full max-w-full overflow-hidden rounded-lg border border-[#E5E7EB]/80 bg-white/70 px-3 py-3 ${className}`.trim()}
    >
      <p className="mb-2 text-center select-none text-[10px] leading-none tracking-wide text-slate-400">
        Advertisement
      </p>
      <div
        ref={wrapperRef}
        className="flex min-h-[120px] w-full flex-col items-center justify-center overflow-hidden"
      >
        <div
          ref={containerRef}
          id={NATIVE_BANNER_CONTAINER_ID}
          className="w-full"
        />
      </div>
    </div>
  );
}

export function AdsterraTopBanner() {
  return (
    <aside aria-label="Advertisement" data-ad-slot="top-responsive-banner" className="w-full max-w-full overflow-hidden">
      <div className="my-4 hidden justify-center md:flex">
        <AdsterraIframeBanner
          adKey="1a634a072f1cf68db3f141709003d010"
          width={728}
          height={90}
          scriptSrc="https://bauval.org/22/1a634a072f1cf68db3f141709003d010"
        />
      </div>
      <div className="my-3 flex justify-center md:hidden">
        <AdsterraIframeBanner
          adKey="350f09c85927341f90292472bba8237b"
          width={320}
          height={50}
          scriptSrc="https://bauval.org/22/350f09c85927341f90292472bba8237b"
        />
      </div>
    </aside>
  );
}

export function AdsterraRectangleBanner() {
  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot="display-rectangle-300x250"
      className="my-8 flex w-full max-w-full justify-center overflow-hidden"
    >
      <AdsterraIframeBanner
        adKey="1ab43798ecc95324005370f91d9063d1"
        width={300}
        height={250}
        scriptSrc="https://bauval.org/22/1ab43798ecc95324005370f91d9063d1"
      />
    </aside>
  );
}
