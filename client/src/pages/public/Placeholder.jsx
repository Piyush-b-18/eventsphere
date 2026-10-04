export default function Placeholder({ title }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-gray-600">
        This page will be built in a later step.
      </p>
    </section>
  );
}