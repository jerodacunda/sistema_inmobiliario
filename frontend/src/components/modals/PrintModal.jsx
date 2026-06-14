import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'


export function usePrint() {
  const imprimir = (titulo, htmlContent) => {
    const ventana = window.open('', '_blank', 'width=820,height=700')
    ventana.document.write(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>${titulo}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: 'Segoe UI', Arial, sans-serif;
            font-size: 12px;
            color: #1a1a1a;
            padding: 28px 36px;
          }
          h1 { font-size: 20px; font-weight: 700; margin-bottom: 2px; }
          .subtitulo { font-size: 11px; color: #888; margin-bottom: 24px; }
          .seccion {
            font-size: 11px; font-weight: 700;
            text-transform: uppercase; letter-spacing: .06em;
            color: #128C7E; padding: 6px 0 4px;
            border-bottom: 2px solid #128C7E;
            margin: 20px 0 0;
          }
          .grupo {
            font-size: 11px; font-weight: 600; color: #555;
            background: #f7f7f7; padding: 5px 10px;
            border-bottom: 1px solid #e5e5e5;
            margin-top: 12px;
          }
          table { width: 100%; border-collapse: collapse; margin-top: 0; }
          th {
            text-align: left; padding: 6px 10px;
            font-size: 10px; font-weight: 700;
            text-transform: uppercase; letter-spacing: .05em;
            color: #888; border-bottom: 1px solid #ddd;
          }
          td { padding: 7px 10px; border-bottom: 1px solid #f0f0f0; }
          tr:last-child td { border-bottom: none; }
          .ok  { color: #128C7E; font-weight: 700; }
          .dim { color: #aaa; }
          .footer {
            margin-top: 28px; padding-top: 10px;
            border-top: 1px solid #ddd;
            font-size: 10px; color: #bbb; text-align: right;
          }
          @page { margin: 1.5cm; size: A4 portrait; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        ${htmlContent}
        <div class="footer">
          Impreso el ${new Date().toLocaleDateString('es-AR', {
            day: '2-digit', month: 'long', year: 'numeric'
          })}
        </div>
        <script>
          window.onload = () => {
            window.print()
            window.onafterprint = () => window.close()
          }
        </script>
      </body>
      </html>
    `)
    ventana.document.close()
  }

  return { imprimir }
}

export function PrintModal({ titulo, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ maxWidth: 420 }}>
        <div className="modal-header">
          <h3>{titulo}</h3>
          <button className="btn btn-ghost" style={{ padding: '4px 6px' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  )
}