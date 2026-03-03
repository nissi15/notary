export function formatRWF(amount: number): string {
    return new Intl.NumberFormat('fr-RW', {
        style: 'currency', currency: 'RWF', maximumFractionDigits: 0
    }).format(amount);
}

export function formatDate(date: string | Date, locale = 'fr-RW'): string {
    return new Intl.DateTimeFormat(locale, {
        day: '2-digit', month: 'long', year: 'numeric'
    }).format(new Date(date));
}

export function formatRef(ref: string): string {
    return ref;
}

export function validateRwandanId(id: string): boolean {
    return /^\d{16}$/.test(id.replace(/\s/g, ''));
}
