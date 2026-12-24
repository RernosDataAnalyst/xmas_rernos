import "@fontsource-variable/noto-sans-thai";
import "./style.css";
export const metadata = {
  title: "RERNOS • OPEN CHRISTMAS & HAPPY NEW YEAR 2027",
  referrer: "no-referrer",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
