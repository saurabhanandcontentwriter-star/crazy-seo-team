import "./globals.css";
export const metadata = { title: "AgentVerse AI", description: "One workspace for multiple AI agents." };
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body>{children}</body></html>;
}
