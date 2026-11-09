// Isometric carton artwork in the RMT brand colors.

const FACES = {
  orange: ['#f09a1c', '#d98008', '#b86a05'],
  red: ['#d03a3f', '#b72025', '#8f1519'],
  charcoal: ['#4a4f4f', '#323636', '#262828'],
  brown: ['#8a4a22', '#5b2406', '#3e1804'],
}

function CubeShape({ color = 'orange' }) {
  const [top, left, right] = FACES[color]
  return (
    <g>
      <polygon points="0,0 55,32 0,64 -55,32" fill={top} />
      <polygon points="-55,32 0,64 0,134 -55,102" fill={left} />
      <polygon points="0,64 55,32 55,102 0,134" fill={right} />
    </g>
  )
}

// Small single carton used as a bullet or card icon.
export function Cube({ color = 'orange', size = 30 }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="-60 -2 120 140" aria-hidden="true" className="cube-icon">
      <CubeShape color={color} />
    </svg>
  )
}

// Hero stack: four cartons with an upward arrow on the top one.
export function CartonStack({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 220 350" role="img" aria-label="A stack of RMT cartons with an upward arrow">
      <g transform="translate(55 118)"><CubeShape color="charcoal" /></g>
      <g transform="translate(165 118)"><CubeShape color="red" /></g>
      <g transform="translate(110 150)"><CubeShape color="red" /></g>
      <g transform="translate(110 80)">
        <CubeShape color="orange" />
        <g transform="matrix(55 32 -55 32 0 0)">
          <polygon
            transform="rotate(-45 .5 .5)"
            points="0.5,0.2 0.7,0.44 0.57,0.44 0.57,0.78 0.43,0.78 0.43,0.44 0.3,0.44"
            fill="#ffffff"
          />
        </g>
      </g>
    </svg>
  )
}
