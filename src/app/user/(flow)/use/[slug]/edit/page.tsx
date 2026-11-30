import { redirect } from "next/navigation";

/** Old local-draft editor URL — works are created on form submit now. */
export default async function UseEditRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await params;
  redirect("/user/invitations");
}
