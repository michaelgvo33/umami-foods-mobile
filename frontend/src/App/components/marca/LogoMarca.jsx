import Svg, { Circle, Ellipse } from "react-native-svg";

import colors from "../../theme/colors";

export default function LogoMarca({ size = 44, cor = colors.primaryFundo }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel="Logo Umami Foods">
      <Circle cx="24" cy="24" r="22.5" fill={colors.white} stroke={cor} strokeWidth="1.5" />
      {[0, 60, 120, 180, 240, 300].map((graus) => (
        <Ellipse
          key={graus}
          cx="24"
          cy="14.5"
          rx="4.4"
          ry="7"
          fill={cor}
          opacity="0.9"
          transform={`rotate(${graus} 24 24)`}
        />
      ))}
      <Circle cx="24" cy="24" r="3.4" fill={colors.white} />
    </Svg>
  );
}
