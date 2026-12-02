// tsc-only shim (the render uses esbuild and is unaffected).
// Root cause: the runtime is React 18.3.1, but @types/react@19.3.0 is installed
// (pulled in by @types/react-reconciler, a @react-three/fiber dependency).
// @react-three/fiber v8 augments the GLOBAL JSX namespace with its ThreeElements
// (mesh, primitive, ...), but with @types/react@19 tsc resolves intrinsic elements
// from React.JSX, where `primitive` is missing — hence 8 errors in Bridge.tsx,
// all `Property 'primitive' does not exist on type 'JSX.IntrinsicElements'`.
// This file restores the ONE R3F element this project actually uses as JSX
// (`<primitive object={...} dispose={null} />` in Bridge.tsx) in both namespaces.
// Do NOT extend this into a general R3F element list: if another three element is
// ever used as JSX, add it here with its real props type instead of `any`.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      primitive: any;
    }
  }
}
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      primitive: any;
    }
  }
}
export {};
