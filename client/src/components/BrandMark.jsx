export default function BrandMark({ className = '', size = 40, title }) {
  return (
    <span
      className={`brand-mark ${className}`.trim()}
      style={{ width: size, height: size }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <path
          d="M26 48V17h9.6c6.6 0 10.6 3.8 10.6 9.7 0 6-4.1 9.9-10.8 9.9h-3.1v11.4H26Zm6.3-16.6h2.9c3 0 4.8-1.9 4.8-4.7 0-2.9-1.8-4.6-4.8-4.6h-2.9v9.3Z"
          fill="currentColor"
        />
        <path d="M20 17h3.6v31H20z" fill="currentColor" opacity="0.45" />
      </svg>
    </span>
  );
}
