export default function Landscape() {
  return (
    <div
      className="landscape"
      aria-hidden="true"
    >
      {/* Sunset */}

      <div className="sun-glow" />

      <div className="sun" />

      {/* Colombian mountains */}

      <svg
        className="mountains"
        viewBox="0 0 1440 500"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient
            id="mountain-back"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor="#a4482e" />
            <stop offset="100%" stopColor="#500000" />
          </linearGradient>

          <linearGradient
            id="mountain-front"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor="#400d16" />
            <stop offset="100%" stopColor="#200008" />
          </linearGradient>
        </defs>

        {/* Distant mountains */}

        <path
          d="M0 185
          L100 145
          L180 195
          L290 120
          L390 200
          L525 155
          L650 235
          L780 180
          L900 240
          L1040 150
          L1150 195
          L1270 105
          L1360 155
          L1440 110
          V500 H0 Z"
          fill="url(#mountain-back)"
          opacity="0.65"
        />

        {/* Middle mountains */}

        <path
          d="M0 205
          Q130 135 250 245
          T520 270
          Q660 205 810 300
          Q1000 215 1110 230
          T1440 160
          V500 H0 Z"
          fill="#651923"
          opacity="0.85"
        />

        {/* Valley */}

        <path
          d="M0 220
          Q170 245 300 310
          T590 340
          Q780 385 965 310
          T1440 225
          V500 H0 Z"
          fill="#440c18"
        />

        {/* Foreground */}

        <path
          d="M0 290
          Q210 330 400 400
          T800 420
          Q1080 380 1220 325
          T1440 290
          V500 H0 Z"
          fill="url(#mountain-front)"
        />
      </svg>

      {/* Wax palms */}

      <svg
        className="palms"
        viewBox="0 0 400 500"
      >
        <defs>
          <g id="wax-palm">
            <path
              d="M0 0 Q-12 120 5 300"
              stroke="#23050e"
              strokeWidth="5"
              fill="none"
            />

            <g fill="#23050e">
              <path d="M0 0 Q-45 -35 -85 5 Q-40 -12 0 8Z" />
              <path d="M0 0 Q-45 -65 -65 -38 Q-30 -30 0 5Z" />
              <path d="M0 0 Q-15 -75 12 -67 Q-5 -35 5 5Z" />
              <path d="M0 0 Q45 -70 75 -35 Q32 -26 0 8Z" />
              <path d="M0 0 Q55 -28 85 15 Q45 -5 0 8Z" />
              <path d="M0 0 Q65 0 60 55 Q35 15 0 8Z" />
              <path d="M0 0 Q-65 5 -58 55 Q-32 17 0 8Z" />
              <path d="M0 0 Q-30 30 -15 65 Q0 35 0 0Z" />
            </g>
          </g>
        </defs>

        <use
          href="#wax-palm"
          transform="translate(240 100) scale(1.4)"
        />

        <use
          href="#wax-palm"
          transform="translate(100 220) scale(1)"
        />

        <use
          href="#wax-palm"
          transform="translate(340 270) scale(.8)"
        />
      </svg>
    </div>
  );
}