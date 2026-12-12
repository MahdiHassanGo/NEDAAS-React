import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import InitialLoader from "@/components/InitialLoader";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NEDAAS Lab - Neural Engineering, Data Analytics & Applied Science",
  description:
    "NEDAAS Lab led by Md. Mortuza Ahmmed. Neural Engineering, Data Analytics & Applied Science research, publications, and collaboration at nedaas.org.",
  keywords:
    "NEDAAS, Md Mortuza Ahmmed, Mortuza Ahmmed, neural engineering, data analytics, applied science, research lab, AI, healthcare analytics",
  authors: [{ name: "Md. Mortuza Ahmmed" }],
  robots: "index, follow",
  alternates: { canonical: "https://www.nedaas.org/" },
  icons: { icon: "/Images/logo.png" },
  openGraph: {
    type: "website",
    title: "NEDAAS Lab | Neural Engineering, Data Analytics & Applied Science",
    description:
      "NEDAAS Lab led by Md. Mortuza Ahmmed. Neural Engineering, Data Analytics & Applied Science research, publications, and collaboration at nedaas.org.",
    url: "https://www.nedaas.org/",
    siteName: "NEDAAS Lab",
    images: [{ url: "https://www.nedaas.org/Images/NEDAAS%204.0.png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NEDAAS Lab | Neural Engineering, Data Analytics & Applied Science",
    description:
      "NEDAAS Lab led by Md. Mortuza Ahmmed. Neural Engineering, Data Analytics & Applied Science research, publications, and collaboration at nedaas.org.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "NEDAAS Lab",
      url: "https://www.nedaas.org/",
      logo: "https://www.nedaas.org/Images/NEDAAS%204.0.png",
      sameAs: [
        "https://www.facebook.com/nedaas.lab",
        "https://www.linkedin.com/company/nedaas",
      ],
      description:
        "NEDAAS Lab is focused on neural engineering, data analytics, and applied science research.",
      founder: { "@type": "Person", name: "Md. Mortuza Ahmmed" },
    },
    {
      "@type": "Person",
      name: "Md. Mortuza Ahmmed",
      url: "https://www.nedaas.org/",
      jobTitle: "Founder & Research Lead",
      worksFor: { "@type": "Organization", name: "NEDAAS" },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <AuthProvider>
          <InitialLoader />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
