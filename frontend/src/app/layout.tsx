import "./globals.css"
import { ThemeProvider } from "next-themes"
import { Outfit } from "next/font/google"
import Providers from "@/components/Providers"

// Outfit is self-hosted by next/font and exposed as a CSS variable used in --font-sans
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
})

export const metadata = {
  title: "Dagu",
  description: "Dagu SMS Gateway: send OTPs, notifications, and bulk SMS to your customers instantly.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={outfit.variable} suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Providers>{children}</Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}
