export function CenteredCard({
  children,
  overlay = false,
  maxWidth = 400,
  padding = 32,
}) {
  return (
    <div
      style={
        overlay
          ? {
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,.7)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 2000,
            }
          : {
              minHeight: 'calc(100vh - 120px)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              padding: 24,
            }
      }
    >
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: 32,
          width: '100%',
          maxWidth,
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {children}
      </div>
    </div>
  )
}