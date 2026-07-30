import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = {
  size?: number;
  className?: string;
  priority?: boolean;
};

/** Logo officiel — chèvre Bamena. */
export default function Logo({
  size = 40,
  className,
  priority = false,
}: Props) {
  return (
    <Image
      src="/bamena-goat.png"
      alt="Logo Bamena goat de la famille Tamendjong"
      width={size}
      height={size}
      priority={priority}
      className={cn(
        "rounded-full border border-gold/40 object-cover bg-white shadow-sm",
        className,
      )}
    />
  );
}
