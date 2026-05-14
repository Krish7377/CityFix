import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
};

export default function Logo({ size = "md", showText = true }: LogoProps) {
  const sizes = {
    sm: 28,
    md: 36,
    lg: 48,
  };

  const dimension = sizes[size];

  return (
    <Link href="/" className="flex items-center gap-2">
      <Image
        src="/logo.png"
        alt="CityFix Logo"
        width={dimension}
        height={dimension}
        priority
        className="object-contain"
      />
      {showText && (
        <span className="font-bold text-primary-700 text-lg">CityFix</span>
      )}
    </Link>
  );
}
