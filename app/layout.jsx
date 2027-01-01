import "./globals.css";

export const metadata = {
  title: "Carol GPT",
  description: "Your AI assistant workspace"
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}