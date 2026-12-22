export default function Scene() {
  return (
    <svg aria-hidden className="scene" viewBox="0 0 510 230">
      <defs>
        <g id="tree">
          <path fill="#784332" d="M-7 0v-35H7V0z" />
          {[0, 1, 2].map((i) => (
            <g
              key={i}
              transform={
                "translate(0 " +
                (-16 - i * 36) +
                ") scale(" +
                (1 - i * 0.17) +
                ")"
              }
            >
              <path
                fill={["#094b3b", "#12604a", "#167c59"][i]}
                d="M0-94L-50-5Q0 11 50-5Z"
              />
              <path
                fill="white"
                d="M0-94L-33-35Q-22-25-12-40Q-3-17 9-38Q22-25 33-35Z"
              />
              <circle cx="-20" cy="-18" r="5" fill="#ffb831" />
              <circle cx="15" cy="-13" r="5" fill="#ff5233" />
            </g>
          ))}
        </g>
        <g id="home">
          <path fill="#cd3423" d="M0 0V-50L35-83L70-50V0Z" />
          <path fill="#873226" d="M70 0V-50H119V0Z" />
          <path fill="#18493c" d="M35-83H90L124-48H70Z" />
          <path
            stroke="white"
            strokeWidth="10"
            strokeLinejoin="round"
            strokeLinecap="round"
            fill="none"
            d="M-4-46L35-83H92L124-48H70L35-83"
          />
          <path
            fill="#ffd66a"
            d="M23 0V-34H46V0ZM79-33H93V-16H79ZM99-33H112V-16H99Z"
          />
        </g>
      </defs>
      <circle cx="290" cy="98" r="84" fill="#ffbd58" />
      <path fill="#ffe0bb" d="M0 230Q110 110 244 164Q355 85 510 122V230Z" />
      <use href="#tree" transform="translate(130 191) scale(.57)" />
      <use href="#home" transform="translate(173 185) scale(1.1)" />
      <use href="#tree" transform="translate(460 196) scale(.72)" />
      <use href="#tree" transform="translate(370 195) scale(1.03)" />
      <path
        fill="#ffe672"
        d="M370 8l6 12 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2Z"
      />
      <path fill="white" d="M0 230Q88 170 212 188T510 170V230Z" />
      <g transform="translate(260 176) rotate(-9)">
        <path stroke="#74331c" strokeWidth="5" d="M-20 0L-56-32M20 0L56-32" />
        <circle r="40" fill="#fff" />
        <circle cy="-50" r="31" fill="#fff" />
        <path
          stroke="#183729"
          strokeWidth="7"
          strokeLinecap="round"
          d="M-16-53h0M3-53h0M0-2h0M0 14h0"
        />
        <path fill="#ff701f" d="M-6-49L-38-43L-6-40Z" />
        <path
          stroke="#da3326"
          strokeWidth="13"
          fill="none"
          d="M-27-26Q0-19 27-26M16-23L26 9"
        />
        <path fill="#16463b" d="M-36-69V-78H-22V-105H22V-78H36V-69Z" />
        <path stroke="#e34422" strokeWidth="7" d="M-22-82H22" />
      </g>
      {Array.from({ length: 40 }, (_, i) => (
        <circle
          key={i}
          cx={40 + ((i * 131) % 460)}
          cy={10 + ((i * 67) % 165)}
          r={(i % 3) + 1}
          fill="white"
        />
      ))}
    </svg>
  );
}
