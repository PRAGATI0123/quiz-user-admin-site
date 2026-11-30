const styles = {
  error: "border-danger-200 bg-danger-50 text-danger-700",
  success: "border-primary-200 bg-primary-50 text-primary-800",
};

export default function Alert({ type, children }: { type: "error" | "success"; children: React.ReactNode }) {
  return (
    <div role={type === "error" ? "alert" : "status"} className={`rounded-lg border px-3 py-2.5 text-sm ${styles[type]}`}>
      {children}
    </div>
  );
}
