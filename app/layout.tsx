import "@fontsource-variable/noto-sans-thai";
import "./style.css";
export const metadata = {
  title: "RERNOS • Christmas Contest 2026",
  referrer: "no-referrer",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
