// `enhanced-img` types only `?enhanced`. This covers imports that also pick widths, like `?w=128&enhanced`.
declare module "*&enhanced" {
  const value: import("@sveltejs/enhanced-img").Picture;
  export default value;
}
