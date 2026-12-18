import Link from "next/link";

export const metadata = { title: "Terms of Service · Milestone" };

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-[720px] px-5 py-16 text-[#131a15]">
      <Link href="/" className="text-[14px] font-semibold text-[#1d7347]">
        ← Milestone
      </Link>
      <h1 className="mt-6 text-[34px] font-bold tracking-[-0.03em]">
        Terms of Service
      </h1>
      <p className="mt-3 text-[15px] leading-[1.7] text-[#526158]">
        Milestone is a portfolio product built by Muhammad Bilal. It is
        provided as a working demonstration of a client delivery portal, not
        as a commercial service with a support guarantee.
      </p>
      <ul className="mt-6 grid gap-3 text-[15px] leading-[1.7] text-[#2e3b33]">
        <li>
          Payments and plan upgrades inside the app run in demo mode. No card
          is charged and no money moves.
        </li>
        <li>
          The seeded Fernwood Studio workspace is fictional. Anyone can sign
          in to it from the login page, so do not put real client work there.
          Create your own workspace for real data.
        </li>
        <li>
          You are responsible for what you upload. Files are limited to
          10 MB each in this build.
        </li>
        <li>
          The service may change or be taken offline at any time. Keep your
          own copies of anything important.
        </li>
      </ul>
      <p className="mt-8 text-[15px] text-[#526158]">
        Questions:{" "}
        <a
          href="mailto:hello@bilalworkfolio.me"
          className="font-semibold text-[#1d7347]"
        >
          hello@bilalworkfolio.me
        </a>
      </p>
    </main>
  );
}
