// Tela menor que a dos outros diagramas, para o texto continuar legível no celular.
export const W = 600
export const H = 480

export function Caption({ children }: { children: string }) {
  return (
    <text x={W / 2} y={H - 26} className="conn-caption" textAnchor="middle">
      {children}
    </text>
  )
}
