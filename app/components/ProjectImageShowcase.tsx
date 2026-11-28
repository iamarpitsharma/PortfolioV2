"use client";

import React, { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface ProjectImageShowcaseProps {
  name: string;
  domain: string;
  images: string[];
  liveUrl?: string;
  repoUrl?: string;
  accent?: string;
}

export default function ProjectImageShowcase({
  name,
  images = [],
  liveUrl,
}: ProjectImageShowcaseProps) {
  // Normalize images array (fallback to ACC.png if empty)
  const imageList = images && images.length > 0 ? images : ["ACC.png"];
  const [currentIndex, setCurrentIndex] = useState(0);

  // 3D Tilt & Spotlight states (Aceternity UI push & tilt effect)
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Safe image path builder
  const getImagePath = useCallback((fileName: string) => {
    if (!fileName) return "/projects/ACC.png";
    if (fileName.startsWith("/") || fileName.startsWith("http")) {
      return fileName;
    }
    return `/projects/${fileName}`;
  }, []);

  const currentImageSrc = getImagePath(imageList[currentIndex] || imageList[0]);

  // Handle 3D perspective mouse movement for push/tilt feel
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Smooth 3D tilt & push (clamped for elegant tactile depth)
    const rotX = -((y - centerY) / centerY) * 6;
    const rotY = ((x - centerX) / centerX) * 6;

    setRotateX(rotX);
    setRotateY(rotY);
    setSpotlight({
      x: Math.round((x / rect.width) * 100),
      y: Math.round((y / rect.height) * 100),
      opacity: 1,
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
    setSpotlight((prev) => ({ ...prev, opacity: 0 }));
  };

  // Gallery controls if multiple images are provided
  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? imageList.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === imageList.length - 1 ? 0 : prev + 1));
  };

  return (
    <div
      className="w-full relative [perspective:1200px]"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Animated 3D Tilt Card Container with Push Effect */}
      <div
        ref={containerRef}
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transition: isHovered
            ? "transform 0.12s ease-out"
            : "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
          transformStyle: "preserve-3d",
        }}
        className="relative group w-full bg-[#FFFDF5] dark:bg-[#121214] border-b-[3px] border-black dark:border-[#27272A] overflow-hidden select-none"
      >
        {/* Animated Border Highlight on Hover */}
        <div
          className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-500 ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="absolute inset-0 border-2 border-[#FFD23F]/60 dark:border-[#FFD23F]/40 shadow-[inset_0_0_15px_rgba(255,210,63,0.15)]" />
        </div>

        {/* Clicking Image Directly Redirects to Respective Live URL */}
        <a
          href={liveUrl || "#"}
          target={liveUrl ? "_blank" : undefined}
          rel={liveUrl ? "noopener noreferrer" : undefined}
          className="relative block w-full aspect-[16/9] sm:aspect-[1.87/1] bg-zinc-950 overflow-hidden cursor-pointer"
          title={liveUrl ? `Open ${name} (${liveUrl})` : name}
          aria-label={`Visit ${name} live site`}
        >
          {/* Project Screenshot Container - Full width uncropped */}
          <div className="relative w-full h-full">
            <Image
              src={currentImageSrc}
              alt={`${name} project screenshot`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
              className="object-contain object-top filter brightness-[0.98] contrast-[1.02]"
              priority={false}
            />
          </div>

          {/* Aceternity Dynamic Spotlight Glare Overlay (Subtle) */}
          <div
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
            style={{
              opacity: spotlight.opacity,
              background: `radial-gradient(circle 260px at ${spotlight.x}% ${spotlight.y}%, rgba(255, 255, 255, 0.18), transparent 75%)`,
            }}
          />

          {/* Gallery Navigation Arrows & Dots (only shown when multiple images exist) */}
          {imageList.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-30 p-1.5 bg-white/90 dark:bg-[#18181B]/90 text-black dark:text-white border-[2px] border-black shadow-[2px_2px_0_0_#000] opacity-0 group-hover:opacity-100 hover:bg-[#FFD23F] transition-all cursor-pointer"
                aria-label="Previous screenshot"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-30 p-1.5 bg-white/90 dark:bg-[#18181B]/90 text-black dark:text-white border-[2px] border-black shadow-[2px_2px_0_0_#000] opacity-0 group-hover:opacity-100 hover:bg-[#FFD23F] transition-all cursor-pointer"
                aria-label="Next screenshot"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Dot Indicators */}
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 pointer-events-none">
                {imageList.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === currentIndex
                        ? "w-5 bg-[#FFD23F] shadow-[0_0_6px_#FFD23F]"
                        : "w-1.5 bg-white/60"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </a>
      </div>
    </div>
  );
}
