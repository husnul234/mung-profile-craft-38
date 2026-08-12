interface MemberIdentityProps {
  fullName?: string | null;
  email?: string | null;
  whatsapp?: string | null;
  className?: string;
}

/**
 * Identitas member untuk tampilan admin:
 * Nama (atau email bila nama kosong) → email → WhatsApp.
 */
export function MemberIdentity({ fullName, email, whatsapp, className }: MemberIdentityProps) {
  const name = (fullName || '').trim();
  const primary = name || email || '-';
  const showEmail = !!email && name.length > 0;

  return (
    <div className={`min-w-0 max-w-[220px] ${className ?? ''}`}>
      <p className="font-medium truncate" title={primary}>{primary}</p>
      {showEmail && (
        <p className="text-xs text-muted-foreground truncate" title={email ?? undefined}>{email}</p>
      )}
      {whatsapp && <p className="text-xs text-muted-foreground truncate">{whatsapp}</p>}
    </div>
  );
}
