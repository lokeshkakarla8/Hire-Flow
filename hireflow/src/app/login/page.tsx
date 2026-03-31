import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  let callbackUrl = params.callbackUrl ?? "/dashboard";
  if (!callbackUrl.startsWith("/") || callbackUrl.startsWith("//")) {
    callbackUrl = "/dashboard";
  }
  return <LoginForm callbackUrl={callbackUrl} />;
}
