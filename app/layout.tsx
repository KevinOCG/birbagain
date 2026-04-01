
import "./globals.css";

export const metadata = {
  title: "Birb Premium Reset",
  description: "Premium Birb prism proof of concept",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
