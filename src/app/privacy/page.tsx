import Link from "next/link";

export const metadata = { title: "Privacy Policy · Milestone" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[720px] px-5 py-16 text-[#131a15]">
      <Link href="/" className="text-[14px] font-semibold text-[#1d7347]">
        ← Milestone
      </Link>
      <h1 className="mt-6 text-[34px] font-bold tracking-[-0.03em]">
        Privacy Policy
      </h1>
      <p className="mt-3 text-[15px] leading-[1.7] text-[#526158]">
        Milestone stores only what the app needs to work: your name, email,
        a hashed password, and the clients, projects, tasks, files, comments
        and invoices you create in your workspace.
      </p>
      <ul className="mt-6 grid gap-3 text-[15px] leading-[1.7] text-[#2e3b33]">
        <li>Passwords are hashed with scrypt and never stored in plain text.</li>
        <li>
          Sessions use a signed, httpOnly cookie. There are no advertising
          trackers in the app.
        </li>
        <li>
          Invite links are stored as hashes and expire after 7 days. Invite
          emails are not sent by the app; the workspace owner copies and
          sends the link themselves.
        </li>
        <li>
          Workspace data is scoped on the server, so client users only see
          their own client&apos;s projects and invoices.
        </li>
        <li>
          This is a portfolio demonstration. Do not store sensitive personal
          or financial data in it.
        </li>
      </ul>
      <p className="mt-8 text-[15px] text-[#526158]">
        Questions or deletion requests:{" "}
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
