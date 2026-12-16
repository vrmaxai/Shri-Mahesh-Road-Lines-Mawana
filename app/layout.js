/* =====================================================================
   ROOT LAYOUT — Shri Mahesh Road Lines Mawana (Uttar Pradesh)
   ===================================================================== */

export const metadata = {
  title: "Shri Mahesh Road Lines | AI Review Generator",
  description:
    "Share your experience with Shri Mahesh Road Lines at Behind Police Station (Moh Hiralal), Mawana, Uttar Pradesh 250401 — daily parcel service, goods transportation, commercial cargo, GST billing and routes across Mawana, Meerut, Delhi, Ghaziabad, Hastinapur, Kila Parikshitgarh, Phalawda, Behsuma, Ramraj, Miranpur and Jansath.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f8f1ea",
        }}
      >
        {children}
      </body>
    </html>
  );
}
