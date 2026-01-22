"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();

  // Listen for artwork changes and refresh when navigating to home
  useEffect(() => {
    const handleArtworkChange = () => {
      if (pathname === "/") {
        // Force a router refresh when on home page
        router.refresh();
      }
    };

    window.addEventListener("artworkDeleted", handleArtworkChange);
    window.addEventListener("artworkUploaded", handleArtworkChange);

    return () => {
      window.removeEventListener("artworkDeleted", handleArtworkChange);
      window.removeEventListener("artworkUploaded", handleArtworkChange);
    };
  }, [pathname, router]);

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/upload", label: "Upload" },
    { href: "/manage", label: "Manage" },
  ];

  return (
    <nav className="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-lg sm:text-xl font-bold text-white hover:text-gray-300 transition-colors duration-300">
            Baibhav Mallick
          </Link>
          <div className="flex gap-4 sm:gap-6">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-xs sm:text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? "text-white border-b-2 border-white pb-1"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
