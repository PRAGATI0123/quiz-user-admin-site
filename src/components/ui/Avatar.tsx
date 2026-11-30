const sizes = {
  sm: "h-8 w-8 text-sm",
  lg: "h-20 w-20 text-3xl",
};

// Circle with the first letter of the username
export default function Avatar({ name, size = "sm" }: { name: string; size?: keyof typeof sizes }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-linear-to-br from-primary-500 to-primary-700 shadow-md shadow-primary-500/20 font-bold uppercase text-white ${sizes[size]}`}
    >
      {name.charAt(0)}
    </span>
  );
}
