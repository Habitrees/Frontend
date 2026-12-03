export default function App() {
  return (
    <main
      className="min-h-screen bg-background p-8 font-sans text-login-text"
      dir="rtl"
    >
      <section className="mx-auto max-w-4xl rounded-2xl border border-sage-border/70 bg-input-surface p-8 shadow-[0_10px_34px_rgba(55,48,52,0.05)]">
        <div
          className="mb-5 h-1.5 w-20 rounded-full bg-sage"
          aria-hidden="true"
        />
        <h1 className="text-3xl font-bold text-brand">باغچه من 🌱</h1>
        <p className="mt-4 text-login-muted">
          تنظیمات اولیه فرانت‌اند Habitree آماده است.
        </p>
      </section>
    </main>
  );
}
