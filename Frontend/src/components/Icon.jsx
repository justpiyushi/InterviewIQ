const paths = {
  logo: "M3 4h18v12H11l-5 4v-4H3z M7 12l3-4 3 4 4-5",
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  briefcase: "M3 7h18v13H3z M8 7V4h8v3 M3 12a20 20 0 0 0 18 0 M12 12v3",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2",
  file: "M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6",
  upload: "M12 16V4 M7 9l5-5 5 5 M4 16v4h16v-4",
  download: "M12 4v12 M7 11l5 5 5-5 M4 16v4h16v-4",
  spark: "M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z",
  arrow: "M4 12h15 M13 6l6 6-6 6",
  back: "M20 12H5 M11 6l-6 6 6 6",
  chevron: "M6 9l6 6 6-6",
  code: "M8 6l-6 6 6 6 M16 6l6 6-6 6 M14 4l-4 16",
  chat: "M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z M7 8h10 M7 12h7",
  route: "M3 6h15a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h14 M17 15l3 3-3 3",
  target: "M22 12a10 10 0 1 1-10-10 10 10 0 0 1 10 10z M17 12a5 5 0 1 1-5-5 5 5 0 0 1 5 5z M12 12h.01",
  check: "M5 12l4 4L19 6",
  close: "M6 6l12 12 M18 6L6 18",
  more: "M12 5h.01 M12 12h.01 M12 19h.01",
  pin: "M16 3l5 5-3 1-3 3v4l-2 2-7-7 2-2h4l3-3z M9.5 14.5 4 20",
  edit: "M4 20h4L20 8l-4-4L4 16z M14 6l4 4",
  trash: "M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v5 M14 11v5",
  info: "M22 12a10 10 0 1 1-10-10 10 10 0 0 1 10 10z M12 11v5 M12 8h.01",
  logout: "M10 20H4V4h6 M10 12h11 M17 8l4 4-4 4",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5 19 19 M19 5l-1.5 1.5 M6.5 17.5 5 19",
  moon: "M21 13a9 9 0 1 1-10-10 7.5 7.5 0 0 0 10 10z",
  monitor: "M3 4h18v13H3z M12 17v4 M8 21h8",
  eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  eyeOff: "M3 3l18 18 M10 6c7-1 12 6 12 6a18 18 0 0 1-3 3 M6 7a18 18 0 0 0-4 5s3.5 6 10 6c2 0 3.5-.5 4.8-1.2 M9 10a3 3 0 0 0 5 4",
};

export default function Icon({ name, size = 20, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
