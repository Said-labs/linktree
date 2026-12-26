  export default function AboutSection({ about }: { about: string | null }) {
  if (!about?.trim()) return null
  return (
    <section id="about" className="card p-5">
      <h2 className="mb-2 text-lg font-bold">About</h2>
      <p className="whitespace-pre-line leading-relaxed">{about}</p>
    </section>
  )
}
