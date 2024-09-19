import "@libs/globals.css";

import NavBar from "@includes/NavBar";
import Footer from "@includes/Footer";

export const metadata = {
  title: "Desirable Solutions",
  description: "We solve problems.",
};

/**
 * Creates the root layout for the application
 * @param {any} props - The props object containing the children components
 * @returns {JSX.Element} The HTML structure with NavBar, children components, and Footer
 */
export default function RootLayout(props: any) {

  const { children } = props;

  return (
    <html lang="en">
      <body>
        <NavBar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
