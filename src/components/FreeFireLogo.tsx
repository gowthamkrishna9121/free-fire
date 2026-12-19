interface FreeFireLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export function FreeFireLogo({ size = 'md' }: FreeFireLogoProps) {
  const sizes = {
    sm: { icon: 'w-5 h-6', text: 'text-xl tracking-[0.06em]' },
    md: { icon: 'w-6 h-7', text: 'text-2xl tracking-[0.07em]' },
    lg: { icon: 'w-7 h-8', text: 'text-3xl tracking-[0.07em]' },
  }[size];

  return (
    <div className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 28 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={sizes.icon}
        aria-hidden="true"
      >
        {/* Minimalist geometric flame-blade emblem */}
        <path
          d="M15.8 1L9.2 13.6L14.2 11.4L8.4 26.8L22.5 13.2L16.4 15L22.8 1H15.8Z"
          fill="#FF5A1F"
        />
        <path
          d="M6.2 16.5L1.8 25.4L8.2 33L10.6 26.2L6.2 16.5Z"
          fill="#F4F4F5"
        />
      </svg>
      <span
        className={`font-display font-extrabold uppercase leading-none text-[#F4F4F5] ${sizes.text}`}
      >
        Free Fire
      </span>
    </div>
  );
}
