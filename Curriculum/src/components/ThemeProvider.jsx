import React, { useEffect, useState } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({ children, ...props }) {
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch by rendering children only after mounting
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Return a fragment or a loading placeholder during SSR to avoid mismatch
    return <>{children}</>;
  }

  return (
    <NextThemesProvider 
      attribute="class" 
      defaultTheme="system" 
      enableSystem 
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
