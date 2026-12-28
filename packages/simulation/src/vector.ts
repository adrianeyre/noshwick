export type Vec3 = readonly [x: number, y: number, z: number];
export type Quat = readonly [x: number, y: number, z: number, w: number];

/** Turns a point from an object's own axes to the Level's. */
export function rotate([x, y, z]: Vec3, [qx, qy, qz, qw]: Quat): Vec3 {
  const tx = 2 * (qy * z - qz * y);
  const ty = 2 * (qz * x - qx * z);
  const tz = 2 * (qx * y - qy * x);
  return [
    x + qw * tx + qy * tz - qz * ty,
    y + qw * ty + qz * tx - qx * tz,
    z + qw * tz + qx * ty - qy * tx,
  ];
}

/**
 * The sine and cosine of an angle in degrees. JavaScript engines may round Math.sin differently,
 * but they all agree on adding and multiplying, so this gives the same result everywhere.
 */
export function sinCos(degrees: number): readonly [sin: number, cos: number] {
  const quarters = Math.round(degrees / 90);
  const angle = ((degrees - quarters * 90) * Math.PI) / 180;
  const square = angle * angle;
  // Taylor series, exact to about 15 digits for the eighth of a turn that is left.
  let sin = 0;
  let cos = 0;
  for (let term = 16; term > 0; term -= 2) {
    cos = 1 - (square / (term * (term - 1))) * (term === 16 ? 1 : cos);
    sin = 1 - (square / (term * (term + 1))) * (term === 16 ? 1 : sin);
  }
  sin *= angle;
  switch (((quarters % 4) + 4) % 4) {
    case 1:
      return [cos, -sin];
    case 2:
      return [-sin, -cos];
    case 3:
      return [-cos, sin];
    default:
      return [sin, cos];
  }
}
