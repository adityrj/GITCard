import "./studio.css";
export const metadata = {
  title: "GitCard — GitHub Developer Card Generator",
  description:
    "Turn your public GitHub profile into a shareable developer card.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
