import Image from "next/image";

export default function AuthShell({
  title, subtitle, note, children,
}: {
  title: string;
  subtitle: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:px-8 lg:py-16">
      <div className="relative mx-auto hidden w-full max-w-md lg:block">
        <figure className="polaroid rotate-[-2.5deg]">
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=1000&auto=format&fit=crop"
              alt="A catering buffet being laid out before guests arrive"
              fill
              sizes="(min-width: 1024px) 28rem, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="polaroid-caption">last Friday’s holud spread!</figcaption>
        </figure>
        <p className="stamp absolute -bottom-4 right-2 text-secondary bg-base-100/80">
          Pay after your event
        </p>
      </div>
      <div className="card-paper mx-auto w-full max-w-xl rounded-3xl p-6 sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">CaterPro</p>
        <h1 className="!text-4xl mt-2">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed opacity-80">{subtitle}</p>
        {note && <p className="font-hand mt-2 text-2xl text-primary">{note}</p>}
        <div className="dashed-rule mt-6" aria-hidden="true" />
        <div className="mt-2">{children}</div>
      </div>
    </div>
  );
}
