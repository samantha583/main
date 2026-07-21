import LoginForm from "@/components/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from = "/" } = await searchParams;

  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold">📄 Contract Manager</h1>
          <p className="text-sm text-black/60 dark:text-white/60 mt-1">Enter your password to continue.</p>
        </div>
        <LoginForm from={from} />
      </div>
    </div>
  );
}
