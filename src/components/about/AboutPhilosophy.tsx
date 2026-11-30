"use client";
import React, { memo } from "react";
import { motion } from "framer-motion";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import { type AboutContent, has } from "@/lib/aboutContent";

// Fixed class names so Tailwind keeps them (1-4 cards per row on large screens).
const LG_COLS = ["lg:grid-cols-1", "lg:grid-cols-1", "lg:grid-cols-2", "lg:grid-cols-3", "lg:grid-cols-4"];

const AboutPhilosophy = memo(function AboutPhilosophy({ content: c }: { content: AboutContent["values"] }) {
  const valuesData = c.items.filter(
    (v) => has(v.num) || has(v.tag) || has(v.title) || has(v.subtitle) || has(v.desc)
  );
  const showHeading = has(c.headingStart) || has(c.headingHighlight) || has(c.headingEnd);
  const showHeader = has(c.eyebrow) || showHeading || has(c.sideNote);
  const showCardFooter = has(c.cardFooterLeft) || has(c.cardFooterRight);
  const gridCols = `${valuesData.length === 1 ? "grid-cols-1" : "grid-cols-2"} ${LG_COLS[Math.min(valuesData.length, 4)]}`;
  return (
    <section className="w-full h-[calc(100vh-4.5rem)] sm:h-[calc(100svh-5rem)] bg-[#faf9f7] text-[#101014] flex flex-col justify-between sm:justify-center py-5 sm:py-10 border-t border-gray-300 relative overflow-hidden">
      {/* Subtle architectural grid lines background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000005_1px,transparent_1px),linear-gradient(to_bottom,#00000005_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none"></div>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={staggerContainer}
        className="w-full px-4 sm:px-8 lg:px-16 flex flex-col justify-between sm:justify-center h-full relative z-10"
      >
        {/* Editorial Section Header - Compact for 1-Screen Frame */}
        {showHeader && (
        <motion.div
          variants={fadeInUp}
          className="flex flex-col sm:flex-row items-start sm:items-end justify-between border-b border-gray-300 pb-3 sm:pb-6 mb-3 sm:mb-10 shrink-0 gap-2 sm:gap-3"
        >
          <div>
            {has(c.eyebrow) && (
              <div className="flex items-center space-x-3 mb-1">
                <span className="w-6 sm:w-8 h-[2px] bg-[#d4af37]"></span>
                <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#d4af37] font-semibold">
                  {c.eyebrow}
                </span>
              </div>
            )}
            {showHeading && (
              <h2 className="text-lg sm:text-4xl lg:text-5xl font-serif font-normal text-[#101014] tracking-tight">
                {c.headingStart}
                {has(c.headingStart) && has(c.headingHighlight) ? " " : ""}
                {has(c.headingHighlight) && <span className="italic font-light text-[#d4af37]">{c.headingHighlight}</span>}
                {c.headingEnd}
              </h2>
            )}
          </div>
          {has(c.sideNote) && (
            <span className="text-[9px] sm:text-xs font-mono uppercase tracking-widest text-gray-500 font-semibold">
              {c.sideNote}
            </span>
          )}
        </motion.div>
        )}

        {/* Sculptural Architectural Pillars fitting inside 1 screen frame with adjustable flexible height */}
        {valuesData.length > 0 && (
        <div className={`grid ${gridCols} gap-3 sm:gap-6 lg:gap-8 flex-1 sm:flex-none min-h-0`}>
          {valuesData.map((val, i) => (
            <motion.div
              key={i}
              variants={fadeInUp}
              className="group bg-white border border-gray-200 hover:border-[#d4af37] rounded-xl sm:rounded-[2rem] p-4 sm:p-6 lg:p-7 flex flex-col justify-between shadow-xs hover:shadow-xl transition-all duration-300 relative overflow-hidden h-full min-h-0"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#d4af37] transition-colors duration-300"></div>

              <div className="flex flex-col justify-between flex-1">
                <div>
                  {/* Top Sculptural Number & Tag */}
                  {(has(val.num) || has(val.tag)) && (
                    <div className="flex items-start justify-between mb-2 sm:mb-5">
                      <span className="text-xl sm:text-3xl lg:text-4xl font-serif font-light text-gray-300 group-hover:text-[#d4af37] transition-colors">
                        {val.num}
                      </span>
                      {has(val.tag) && (
                        <span className="hidden sm:inline text-[9px] font-mono font-semibold uppercase tracking-widest text-gray-400 bg-gray-50 px-2.5 py-0.5 rounded-full border border-gray-200">
                          {val.tag}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Core Value Title */}
                  {has(val.title) && (
                    <h3 className="text-sm sm:text-lg lg:text-xl font-serif font-bold text-[#101014] tracking-[0.15em] mb-1 sm:mb-2 group-hover:text-[#d4af37] transition-colors">
                      {val.title}
                    </h3>
                  )}

                  {has(val.subtitle) && (
                    <h4 className="text-[10px] sm:text-xs font-mono text-gray-500 uppercase tracking-wider mb-2 sm:mb-3">
                      {val.subtitle}
                    </h4>
                  )}

                  <div className="w-8 sm:w-8 h-[1px] bg-[#d4af37]/60 mb-2 sm:mb-3"></div>
                </div>

                {has(val.desc) && (
                  <p className="text-xs sm:text-xs lg:text-sm text-gray-600 font-sans font-light leading-relaxed my-auto py-1 sm:py-0 line-clamp-none sm:line-clamp-3">
                    {val.desc}
                  </p>
                )}
              </div>

              {/* Bottom Architectural Signature */}
              {showCardFooter && (
                <div className="pt-3 sm:pt-4 mt-2 sm:mt-4 border-t border-gray-100 flex items-center justify-between text-[9px] sm:text-[10px] font-mono text-gray-400">
                  <span>{c.cardFooterLeft}</span>
                  <span className="text-[#d4af37] font-semibold">{c.cardFooterRight}</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
        )}

      </motion.div>
    </section>
  );
});

export default AboutPhilosophy;
