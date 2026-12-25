"use client";

import dynamic from "next/dynamic";

// next/dynamic with ssr:false must originate from a Client Component —
// this thin wrapper is what lets page.tsx stay a Server Component.
const Hero3D = dynamic(() => import("./Hero3D"), {
  ssr: false,
  loading: () => <div className="h-[280px] w-full sm:h-[380px] lg:h-[460px]" />,
});

export default Hero3D;
