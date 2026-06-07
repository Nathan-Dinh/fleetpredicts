interface NamedMember {
  first_name: string | null
  last_name: string | null
  email: string
}

export function formatMemberName(member: NamedMember): string {
  const name = `${member.first_name ?? ''} ${member.last_name ?? ''}`.trim()
  return name || member.email
}

export function getMemberInitials(member: NamedMember): string {
  if (member.first_name && member.last_name) {
    return `${member.first_name.charAt(0)}${member.last_name.charAt(0)}`.toUpperCase()
  }
  return member.email.charAt(0).toUpperCase()
}
