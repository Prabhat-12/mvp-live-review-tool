import type { AnnotationPath } from "../types";

export interface AnnotationCanvasProps {
  livePath?: string | null;
  color: string;
  savedAnnotations: AnnotationPath[][];
}

export function AnnotationCanvas({
  livePath = null,
  color,
  savedAnnotations,
}: AnnotationCanvasProps) {
  const strokeProps = {
    fill: "none" as const,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    opacity: 0.8,
    vectorEffect: "non-scaling-stroke" as const,
  };

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
      style={{
        zIndex: 25,
        pointerEvents: "none",
      }}
    >
      {savedAnnotations.map((paths, i) =>
        paths.map((path, j) => (
          <path
            key={`${i}-${j}`}
            {...strokeProps}
            d={path.d}
            stroke={path.color}
            strokeWidth={path.strokeWidth}
            style={{ pointerEvents: "none" }}
          />
        )),
      )}

      {livePath ? (
        <path
          {...strokeProps}
          d={livePath}
          stroke={color}
          strokeWidth={3}
          style={{ pointerEvents: "none" }}
        />
      ) : null}
    </svg>
  );
}
