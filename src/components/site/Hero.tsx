const heroImage = `${import.meta.env.BASE_URL}images/hero-studio.svg`

export default function Hero() {
  return (
    <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 md:grid-cols-2">
      <div className="relative z-10 space-y-8">
        <h1 className="text-6xl font-bold leading-none md:text-8xl">
          Creative <br /> Content <br /> Agency
          <span className="inline-block animate-rotate-exc text-marker" aria-hidden>
            !
          </span>
        </h1>
        <p className="max-w-md text-2xl opacity-90 md:text-3xl">
          We turn wild ideas into high-impact social stories. Documentaries, Reels, Advertising &amp; Podcasts.
        </p>
      </div>

      <div className="group relative">
        <div className="absolute -inset-4 -z-10 rotate-3 rounded-wobblyMd bg-muted" />
        <div className="relative -rotate-2 rounded-wobblyMd border-[3px] border-pencil bg-white p-4 shadow-hard-lg transition-transform duration-300 hover:rotate-1">
          <div className="absolute left-6 top-6 h-12 w-12 border-l-4 border-t-4 border-pencil opacity-30" />
          <div className="absolute bottom-6 right-6 h-12 w-12 border-b-4 border-r-4 border-pencil opacity-30" />
          {/* TODO: replace with a real studio/showreel photo (public/images/). */}
          <img
            src={heroImage}
            alt="Film clapperboard and camera illustration"
            width={600}
            height={400}
            className="h-auto w-full rounded-wobblyMd grayscale transition-all duration-500 hover:grayscale-0"
          />
        </div>
        <div className="absolute -bottom-10 -left-10 z-20 hidden h-24 w-24 animate-bounce-slow items-center justify-center rounded-wobbly bg-marker p-4 text-white shadow-hard md:flex">
          <span className="pt-1 text-center text-sm font-bold leading-tight">
            TOP
            <br />
            RATED
            <br />
            STUDIO
          </span>
        </div>
      </div>
    </section>
  )
}
