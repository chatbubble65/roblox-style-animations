// Small helpers shared by the bio stories.

// A piano placed at [x, 0, z] turned ry degrees: where its player sits on the stool, and which way they face.
export const seat = (x, z, ry) => {
  const r = (ry * Math.PI) / 180;
  return { at: [x + 2.6 * Math.sin(r), 0, z + 2.6 * Math.cos(r)], yaw: ry + 180 };
};
