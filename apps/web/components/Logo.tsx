import React from "react";
import Image from "next/image";

interface LogoProps {
  className?: string;
  size?: number;
  priority?: boolean;
  alt?: string;
}

export function Logo({
  className = "h-10 w-10",
  size = 128,
  priority = false,
  alt = "Chand Mobile Expert",
}: LogoProps) {
  return (
    <Image
      src="/images/logo/cme-logo.png"
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      unoptimized
      className={`object-contain rounded-full shrink-0 ${className}`}
    />
  );
}
