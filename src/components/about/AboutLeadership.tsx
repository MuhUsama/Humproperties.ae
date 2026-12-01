"use client";

import React, { memo } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import { type AboutContent, has } from "@/lib/aboutContent";

const AboutLeadership = memo(function AboutLeadership({ content: c }: { content: AboutContent["founder"] }) {
  const paragraphs = c.paragraphs.filter(has);
  return (
    <section className="relative w-full min-h-screen lg:min-h-0 lg:h-[calc(100svh-5rem)] bg-[#0a0a0a] overflow-hidden flex flex-col lg:flex-row items-center border-t border-white/5">
      
      {/* Massive Background Typography Watermark */}
      {has(c.watermark) && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center pointer-events-none select-none z-0 overflow-hidden opacity-5">
          <h2 className="text-[20vw] font-serif text-white tracking-tighter leading-none whitespace-nowrap">
            {c.watermark}
          </h2>
        </div>
      )}

      {/* Left: Cinematic Portrait */}
      {has(c.image) && (
      <div className="w-full lg:w-[45%] h-[50vh] lg:h-full relative z-10 shrink-0">
        <motion.div 
          initial={{ opacity: 0, scale: 1.05 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="w-full h-full relative"
        >
          <Image
            src={c.image}
            alt={c.imageAlt}
            fill
            className="object-cover object-[center_20%] grayscale contrast-125 brightness-90 hover:grayscale-0 transition-all duration-[3s]"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />
          {/* Gradients to blend into background */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent lg:hidden" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#0a0a0a]/30 to-[#0a0a0a] hidden lg:block" />
          
          {/* Subtle gold line accent */}
          <div className="absolute top-0 right-0 w-[1px] h-full bg-gradient-to-b from-transparent via-[#d4af37]/50 to-transparent hidden lg:block" />
        </motion.div>
      </div>
      )}

      {/* Right: Editorial Typography */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={staggerContainer}
        className={`w-full ${has(c.image) ? "lg:w-[55%]" : ""} relative z-20 px-8 lg:px-16 xl:px-24 py-16 lg:py-0 flex flex-col justify-center h-full`}
      >
        {(has(c.eyebrow) || has(c.nameLine1) || has(c.nameLine2)) && (
        <motion.div variants={fadeInUp} className="mb-12">
          {has(c.eyebrow) && (
            <span className="flex items-center gap-4 text-[#d4af37] font-mono text-[10px] sm:text-xs uppercase tracking-[0.4em] mb-6">
              <span className="w-8 h-[1px] bg-[#d4af37]"></span>
              {c.eyebrow}
            </span>
          )}

          {(has(c.nameLine1) || has(c.nameLine2)) && (
            <h2 className="text-5xl sm:text-6xl lg:text-7xl xl:text-[5rem] font-serif text-white tracking-tighter leading-[1.05] mb-6">
              {has(c.nameLine1) && <>{c.nameLine1} {has(c.nameLine2) && <br/>}</>}
              {has(c.nameLine2) && <span className="italic text-gray-500 font-light">{c.nameLine2}</span>}
            </h2>
          )}
        </motion.div>
        )}

        <motion.div variants={fadeInUp} className="relative">
          {/* Elegant Quote Block */}
          {has(c.quote) && (
            <div className="relative pl-6 sm:pl-8 border-l-2 border-[#d4af37] mb-10">
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-serif text-gray-200 leading-snug italic">
                {c.quote}
              </h3>
            </div>
          )}

          {paragraphs.length > 0 && (
            <div className="space-y-6 max-w-2xl">
              {paragraphs.map((p, i) => (
                <p key={i} className="text-sm sm:text-base text-gray-400 font-light leading-relaxed whitespace-pre-line">
                  {p}
                </p>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>

    </section>
  );
});

export default AboutLeadership;
