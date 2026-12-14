import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Outfit } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import InitialLoader from "@/components/InitialLoader";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-outfit",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.nedaas.org"),
  title:
    "NEDAAS Lab — AI, Neural Engineering & Data Science Research Lab in Bangladesh",
  description:
    "NEDAAS Lab is an interdisciplinary AI, Neural Engineering, Brain-Computer Interface, and Data Science research lab in Bangladesh led by Md. Mortuza Ahmmed.",
  keywords: [
    "NEDAAS",
    "NEDAAS Lab",
    "AI lab in Bangladesh",
    "AI research lab Bangladesh",
    "AI lab BD",
    "research lab BD",
    "neural engineering Bangladesh",
    "machine learning research Bangladesh",
    "data analytics lab Bangladesh",
    "Md. Mortuza Ahmmed",
  ],
  authors: [{ name: "Md. Mortuza Ahmmed" }],
  robots: { index: true, follow: true },
  alternates: { canonical: "https://www.nedaas.org/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "NEDAAS Lab | AI & Neural Engineering Research Lab in Bangladesh",
    description:
      "Interdisciplinary AI, Neural Engineering, Explainable AI, and Data Analytics research lab in Bangladesh led by Md. Mortuza Ahmmed.",
    url: "https://www.nedaas.org/",
    siteName: "NEDAAS Lab",
    images: [{ url: "https://www.nedaas.org/Images/NEDAAS%204.1.0.jpg" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NEDAAS Lab | AI & Neural Engineering Research Lab in Bangladesh",
    description:
      "AI, Neural Engineering, and Applied Data Science research lab in Bangladesh led by Md. Mortuza Ahmmed.",
    images: ["https://www.nedaas.org/Images/NEDAAS%204.1.0.jpg"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ResearchOrganization",
      name: "NEDAAS Lab",
      alternateName: "Neural Engineering, Data Analytics & Applied Science Lab",
      url: "https://www.nedaas.org/",
      logo: "https://www.nedaas.org/Images/logo.png",
      image: "https://www.nedaas.org/Images/NEDAAS%204.1.0.jpg",
      sameAs: [
        "https://www.facebook.com/nedaas.lab",
        "https://www.linkedin.com/company/nedaas",
      ],
      address: {
        "@type": "PostalAddress",
        addressLocality: "Dhaka",
        addressCountry: "BD",
      },
      areaServed: "Bangladesh",
      knowsAbout: [
        "Artificial Intelligence",
        "Neural Engineering",
        "Brain-Computer Interfaces",
        "Explainable AI",
        "Machine Learning",
        "Data Analytics",
        "Healthcare Analytics",
        "Sustainable Development",
      ],
      description:
        "NEDAAS Lab is an AI, neural engineering, data analytics, and applied science research lab in Bangladesh.",
      founder: { "@type": "Person", name: "Md. Mortuza Ahmmed" },
    },
    {
      "@type": "Person",
      name: "Md. Mortuza Ahmmed",
      url: "https://www.nedaas.org/",
      jobTitle: "Founder & Lab Director",
      worksFor: { "@type": "ResearchOrganization", name: "NEDAAS Lab" },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const themeInitScript = `try{var t=localStorage.getItem("nedaas-theme");if(t==="dark"){document.documentElement.classList.add("dark");}}catch(e){}`;
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${outfit.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <ThemeProvider>
          <AuthProvider>
            <InitialLoader />
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
