import AusstellungAusschreibungForm from '@/components/ausstellung-ausschreibung/ausstellung-ausschreibung-form'

export const metadata = {
	title: 'Ausschreibung HZD-Ausstellung',
	description:
		'Ausschreibung einer HZD-Ausstellung als DOCX und PDF generieren.',
}

export default function AusstellungAusschreibungPage() {
	return <AusstellungAusschreibungForm />
}
