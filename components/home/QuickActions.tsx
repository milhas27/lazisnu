import {
  BookOpenIcon,
  GiftIcon,
  HeartIcon,
  WalletIcon,
} from "@/components/ui/icons";

const worshipServices = [
  {
    name: "Zakat",
    description:
      "Menunaikan zakat sesuai ketentuan syariat dan menyalurkannya kepada para mustahik.",
    icon: WalletIcon,
  },
  {
    name: "Infak",
    description:
      "Berbagi melalui infak untuk mendukung kegiatan sosial dan kemaslahatan umat.",
    icon: GiftIcon,
  },
  {
    name: "Sedekah",
    description:
      "Menebar kebaikan dan kepedulian kepada sesama melalui sedekah.",
    icon: HeartIcon,
  },
  {
    name: "Wakaf",
    description:
      "Menghadirkan manfaat berkelanjutan bagi masyarakat melalui wakaf.",
    icon: BookOpenIcon,
  },
];

export function QuickActions() {
  return (
    <section
      aria-labelledby="quick-actions-title"
      className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-heading text-xs font-bold uppercase tracking-[0.6px] text-brand">
          Layanan ZISWAF
        </p>
        <h2
          id="quick-actions-title"
          className="mt-3 font-heading text-3xl font-extrabold leading-tight text-brand-dark md:text-4xl"
        >
          Pilihan Tunaikan Ibadah Sosial
        </h2>
        <span
          aria-hidden="true"
          className="mx-auto mt-5 block h-1 w-14 rounded-full bg-linear-to-r from-brand to-accent"
        />
      </div>

      <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {worshipServices.map((service) => {
          const Icon = service.icon;

          return (
            <li key={service.name} className="h-full">
              <article className="group flex h-full min-h-[196px] flex-col rounded-2xl border border-line bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-lg">
                <div className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                  <Icon className="size-6" />
                </div>
                <h3 className="mt-5 font-heading text-lg font-bold text-ink">
                  {service.name}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {service.description}
                </p>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
