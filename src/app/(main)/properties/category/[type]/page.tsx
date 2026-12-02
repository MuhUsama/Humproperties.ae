"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Bed, Bath, Square, ExternalLink, ArrowLeft } from "lucide-react";
import PropertyFilterBar, { FilterState } from "@/components/property/PropertyFilterBar";
import { useSettings } from "@/context/SettingsContext";
import { isBuyStatus } from "@/lib/listingStatus";
import { isOfficeListing } from "@/lib/officeDetails";
import { parseAedAmount } from "@/lib/price";

type ListingLike = { status?: string | null; city?: string | null };

const matchesPurpose = (prop: ListingLike, purpose: string) =>
  purpose === "Buy" ? isBuyStatus(prop.status) : (prop.status || "").toUpperCase().includes("RENT");

const matchesCity = (prop: ListingLike, city: string) =>
  city === "All Cities" || (prop.city || "Dubai") === city;

export default function PropertyCategoryPage({ params }: { params: Promise<{ type: string }> }) {
  const unwrappedParams = use(params);
  const { formatPrice, formatArea } = useSettings();
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    purpose: "Buy",
    priceRange: "Any Price",
    areaRange: "Any Area (sqft)",
    city: "All Cities"
  });
  const [selectedCategory, setSelectedCategory] = useState("All Categories");

  // Capitalize the type for display (e.g. "industrial" -> "Industrial")
  const categoryType = unwrappedParams.type.charAt(0).toUpperCase() + unwrappedParams.type.slice(1).toLowerCase();

  useEffect(() => {
    fetch("/api/listings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          // Filter out the properties matching this specific category
          const filtered = data.data.filter(
            (prop: any) => prop.propertyType?.toLowerCase() === unwrappedParams.type.toLowerCase()
          );
          setProperties(filtered);
        }
      })
      .catch((err) => console.error("Error fetching listings:", err))
      .finally(() => setLoading(false));
  }, [unwrappedParams.type]);

  const fadeInUp: any = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <main className="min-h-screen bg-[#faf9f7] pb-20">

      {/* Hero Banner Area (Direct child of main) */}
      <section className="relative w-full flex flex-col h-[100svh] min-h-[560px]">
        <div className="relative w-full flex-1 min-h-[440px] bg-black isolate transform-gpu overflow-hidden flex items-center justify-center text-center shadow-none group px-6 pt-28 pb-12 md:px-24 md:pt-32 md:pb-20 animate-[fadeInUp_0.8s_ease-out_forwards]">
          <div className="absolute inset-0 bg-gradient-to-br from-[#d4af37]/20 to-transparent opacity-50 z-0"></div>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0"></div>
          
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="relative z-20 flex flex-col items-center"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif text-white mb-4">
              <span className="text-[#d4af37]">{categoryType}</span> Properties
            </h1>
            <p className="text-gray-300 text-sm md:text-base font-light max-w-xl mx-auto">
              Explore our exclusive collection of premium {categoryType.toLowerCase()} real estate tailored for your unique requirements.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="w-full mx-auto px-6 lg:px-12 mt-8 md:mt-16">
        {(() => {
          // Only offer cities that have a listing for the chosen purpose
          const availableCities = Array.from(
            new Set(
              properties
                .filter((p) => matchesPurpose(p, filters.purpose))
                .map((p) => p.city || "Dubai")
                .filter(Boolean)
            )
          ) as string[];
          return <PropertyFilterBar onFilterChange={setFilters} initialFilters={filters} availableCities={availableCities} />;
        })()}

        {/* Sub-categories that have listings (e.g. Office, Warehouse) */}
        {(() => {
          const counts: Record<string, number> = {};
          properties
            .filter((p) => matchesPurpose(p, filters.purpose) && matchesCity(p, filters.city))
            .forEach((p) => {
              if (p.category) counts[p.category] = (counts[p.category] || 0) + 1;
            });
          const cats = Object.keys(counts);
          if (cats.length < 2) return null;
          const total = cats.reduce((sum, c) => sum + counts[c], 0);
          const chip = (active: boolean) =>
            `px-5 py-2.5 rounded-xl border text-sm font-medium transition-all ${
              active
                ? "border-brand-gold bg-brand-gold/5 text-brand-gold"
                : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
            }`;
          return (
            <div className="flex flex-wrap gap-3 mt-8">
              <button onClick={() => setSelectedCategory("All Categories")} className={chip(selectedCategory === "All Categories")}>
                All Categories <span className="opacity-60 text-xs ml-1">({total})</span>
              </button>
              {cats.map((cat) => (
                <button key={cat} onClick={() => setSelectedCategory(cat)} className={chip(selectedCategory === cat)}>
                  {cat} <span className="opacity-60 text-xs ml-1">({counts[cat]})</span>
                </button>
              ))}
            </div>
          );
        })()}

        {/* Properties Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-12 h-12 border-4 border-brand-gold border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (() => {
          const displayedProperties = properties.filter(prop => {
            // Search Filter
            if (filters.search && !prop.title?.toLowerCase().includes(filters.search.toLowerCase()) && !prop.location?.toLowerCase().includes(filters.search.toLowerCase())) return false;
            
            // Purpose, City and Sub-category Filters
            if (!matchesPurpose(prop, filters.purpose)) return false;
            if (!matchesCity(prop, filters.city)) return false;
            if (selectedCategory !== "All Categories" && prop.category !== selectedCategory) return false;

            // Price Filter
            if (filters.priceRange !== "Any Price" && prop.price) {
              const numPrice = parseAedAmount(prop.price) ?? NaN;
              if (filters.priceRange === "Under 10M AED" && numPrice >= 10000000) return false;
              if (filters.priceRange === "10M - 25M AED" && (numPrice < 10000000 || numPrice > 25000000)) return false;
              if (filters.priceRange === "Above 25M AED" && numPrice <= 25000000) return false;
            }

            // Area Filter
            if (filters.areaRange !== "Any Area (sqft)" && prop.sqft) {
              const numArea = parseInt(prop.sqft.replace(/[^\d]/g, ''), 10);
              if (filters.areaRange === "Under 5,000 sqft" && numArea >= 5000) return false;
              if (filters.areaRange === "5,000 - 15,000 sqft" && (numArea < 5000 || numArea > 15000)) return false;
              if (filters.areaRange === "Above 15,000 sqft" && numArea <= 15000) return false;
            }

            return true;
          });

          if (displayedProperties.length === 0) {
            return (
              <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm mt-8">
                <h3 className="text-2xl font-serif text-brand-black mb-2">No Properties Found</h3>
                <p className="text-gray-500">There are currently no properties matching your exact search and filter criteria.</p>
              </div>
            );
          }

          return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8 mt-8">
              {displayedProperties.map((property, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -10 }}
                className="bg-white rounded-[2rem] overflow-hidden shadow-[0_15px_30px_-10px_rgba(0,0,0,0.08)] border border-gray-100/50 group cursor-pointer flex flex-col w-full h-full"
              >
                <Link href={`/properties/${property.id}`} className="flex flex-col w-full h-full">
                  <div className="relative h-[260px] w-full overflow-hidden flex-shrink-0">
                    <div className="absolute inset-0 bg-brand-black/10 group-hover:bg-transparent transition-colors duration-700 z-10"></div>
                    <motion.img 
                      src={property.image} 
                      alt={property.title} 
                      className="w-full h-full object-cover origin-center"
                      initial={{ scale: 1 }}
                      animate={{ scale: 1.15 }}
                      transition={{ duration: 20, repeat: Infinity, repeatType: "reverse", ease: "linear" }}
                    />
                    <div className="absolute top-5 right-5 bg-white/90 backdrop-blur-sm text-brand-black px-4 py-1.5 rounded-full text-xs font-bold tracking-wider shadow-lg z-20 uppercase">
                      {property.status || "For Sale"}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 opacity-80 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="absolute bottom-5 left-6 right-6 z-20 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                      <p className="text-2xl font-serif text-white">
                        {formatPrice(property.price)}
                        {property.status === "FOR RENT" && !property.price?.toLowerCase().includes("yearly") && " / Yearly"}
                      </p>
                    </div>
                  </div>
                  
                  <div className="p-6 md:p-8 flex-1 flex flex-col">
                    <h3 className="text-xl font-serif font-bold text-brand-black mb-4 group-hover:text-brand-gold transition-colors line-clamp-1">{property.title}</h3>
                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center text-gray-500 text-sm font-medium line-clamp-1 pr-2">
                        <MapPin className="w-4 h-4 text-red-500 relative z-10 mr-2 flex-shrink-0" />
                        <span className="truncate">{property.location}{property.city ? `, ${property.city}` : ''}</span>
                      </div>
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          window.open(`https://maps.google.com/?q=${encodeURIComponent(property.location + ' Dubai')}`, '_blank');
                        }}
                        className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-gray-50 border border-gray-200 text-gray-400 hover:text-brand-black hover:bg-brand-gold/10 hover:border-brand-gold/50 transition-all cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="bg-[#faf9f7] px-6 py-4 border-t border-gray-100 flex items-center justify-between text-gray-600 text-sm font-medium mt-auto">
                    {!isOfficeListing(property) && (
                      <>
                        <div className="flex items-center">
                          <Bed className="w-4 h-4 mr-1 text-brand-gold/70" /> {property.beds}
                        </div>
                        <div className="w-[1px] h-4 bg-gray-300"></div>
                        <div className="flex items-center">
                          <Bath className="w-4 h-4 mr-1 text-brand-gold/70" /> {property.baths}
                        </div>
                        <div className="w-[1px] h-4 bg-gray-300"></div>
                      </>
                    )}
                    <div className="flex items-center">
                      <Square className="w-4 h-4 mr-1 text-brand-gold/70" /> {formatArea(property.sqft)}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
          );
        })()}
      </div>
    </main>
  );
}
