import { useId } from "react";

export function FlagUK() {
  const clipId = useId();
  const diagonalId = useId();

  return (
    <svg className="flag-icon" viewBox="0 0 60 30" aria-hidden="true" focusable="false">
      <clipPath id={clipId}>
        <path d="M0 0v30h60V0z" />
      </clipPath>
      <clipPath id={diagonalId}>
        <path d="M30 15h30v15zv15H0zH0V0zV0h30z" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <path d="M0 0v30h60V0z" fill="#012169" />
        <path d="M0 0l60 30m0-30L0 30" stroke="#fff" strokeWidth="6" />
        <path
          d="M0 0l60 30m0-30L0 30"
          clipPath={`url(#${diagonalId})`}
          stroke="#C8102E"
          strokeWidth="4"
        />
        <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
        <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
}

export function FlagES() {
  return (
    <svg className="flag-icon" viewBox="0 0 60 40" aria-hidden="true" focusable="false">
      <rect width="60" height="40" fill="#AA151B" />
      <rect y="10" width="60" height="20" fill="#F1BF00" />
    </svg>
  );
}
