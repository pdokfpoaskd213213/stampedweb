import Scripts from "../components/Scripts";

export default function Page() {
  return (
    <>
      <div className="loadbar" id="loadbar" suppressHydrationWarning />
      <div id="root" suppressHydrationWarning />
      <div className="toasts" id="toasts" role="status" aria-live="polite" suppressHydrationWarning />
      <div id="overlay" suppressHydrationWarning />
      <Scripts />
    </>
  );
}
