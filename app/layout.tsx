export const metadata = {
  title: "Neuro-Symbolic CARS (LDOS-CoMoDa)",
  description: "Compositional generalization via habits and context"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'Inter, system-ui, Arial, sans-serif', background: '#0b1020', color: '#e6edf3', margin: 0 }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '24px' }}>
          <header style={{ marginBottom: 24 }}>
            <h1 style={{ margin: 0, fontSize: 24 }}>Neuro-Symbolic CARS ? LDOS-CoMoDa</h1>
            <p style={{ margin: '8px 0 0', color: '#9ba7b0' }}>Habits = Context [Behaviors (Repetition + Positive Reinforcement)]</p>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
