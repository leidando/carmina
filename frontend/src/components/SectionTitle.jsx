export default function SectionTitle({ headline, subheadline }) {
  return (
    <div className="mb-8 text-center">
      <p className="text-sm uppercase tracking-[0.35em] text-rose">{subheadline}</p>
      <h2 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">{headline}</h2>
    </div>
  )
}
