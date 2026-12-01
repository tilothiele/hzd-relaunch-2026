import Dexie, { type EntityTable } from 'dexie';
import type { KoerungVeranstaltung } from '@/types/koerung-veranstaltung';
import type { Wurfabnahme, WurfabnahmeFormData } from '@/types/wurfabnahme-form';
import type { LocalAuthSession, LocalAuthUser } from '@/types/local-auth';

interface WurfabnahmeDraft {
    id: string;
    recordId: string | null;
    formData: WurfabnahmeFormData;
    deletedWelpenIds: string[];
    activeTab: string;
    updatedAt: string;
}

interface Dog {
    documentId: string;
    fullkennelname: string;
    givenName?: string;
    dateofbirth: string;
    dateofdeath: string | null;
    microchipNo: string;
    sex: string;
    color: string;
    ownerName: string;
    ownerMembershipNumber: string;
    cStudBookNumber: string;
    cFertile: string;
}

interface Breeder {
    documentId: string;
    kennelName: string;
    name: string;
    street: string;
    zip: string;
    city: string;
    phone: string;
    email: string;
    role: string;
    isActive: boolean;
    disabled: boolean;
}

const db = new Dexie('HzdDatabase') as Dexie & {
    dogs: EntityTable<
        Dog,
        'documentId' // primary key "documentId" (for the typings only)
    >;
    wurfabnahmen: EntityTable<
        Wurfabnahme,
        'id'
    >;
    koerungVeranstaltungen: EntityTable<
        KoerungVeranstaltung,
        'id'
    >;
    breeders: EntityTable<
        Breeder,
        'documentId'
    >;
    wurfabnahmeDraft: EntityTable<
        WurfabnahmeDraft,
        'id'
    >;
    localAuthUsers: EntityTable<
        LocalAuthUser,
        'id'
    >;
    localAuthSession: EntityTable<
        LocalAuthSession,
        'id'
    >;
};

// Schema declaration:
db.version(1).stores({
    dogs: 'documentId, fullkennelname, microchipNo, cStudBookNumber' // Primary key and indexed props
});

db.version(2).stores({
    dogs: 'documentId, fullkennelname, microchipNo, cStudBookNumber',
    wurfabnahmen: 'id, updatedAt, zwingername, datum',
});

db.version(3).stores({
    dogs: 'documentId, fullkennelname, microchipNo, cStudBookNumber',
    wurfabnahmen: 'id, updatedAt, zwingername, datum',
}).upgrade(async (tx) => {
    await tx.table('wurfabnahmen').toCollection().modify((item) => {
        if (Array.isArray(item.records)) {
            return
        }

        if (!item.formData) {
            item.records = []
            return
        }

        const now = new Date().toISOString()
        item.records = [{
            id: crypto.randomUUID(),
            createdAt: item.createdAt ?? now,
            updatedAt: item.updatedAt ?? now,
            zwingername: item.zwingername ?? '',
            datum: item.datum ?? '',
            welpenCount: item.welpenCount ?? 0,
            formData: item.formData,
        }]
        delete item.formData
    })
})

db.version(4).stores({
    dogs: 'documentId, fullkennelname, microchipNo, cStudBookNumber',
    wurfabnahmen: 'id, updatedAt, zwingername, datum',
    koerungVeranstaltungen: 'id, updatedAt, datum, name',
})

db.version(5).stores({
    dogs: 'documentId, fullkennelname, microchipNo, cStudBookNumber',
    wurfabnahmen: 'id, updatedAt, zwingername, datum',
    koerungVeranstaltungen: 'id, updatedAt, datum, name',
    breeders: 'documentId, kennelName, name, email',
})

db.version(6).stores({
    dogs: 'documentId, fullkennelname, microchipNo, cStudBookNumber',
    wurfabnahmen: 'id, updatedAt, zwingername, datum',
    koerungVeranstaltungen: 'id, updatedAt, datum, name',
    breeders: 'documentId, kennelName, name, email',
    wurfabnahmeDraft: 'id, recordId, updatedAt',
})

db.version(7).stores({
    dogs: 'documentId, fullkennelname, microchipNo, cStudBookNumber',
    wurfabnahmen: 'id, updatedAt, zwingername, datum',
    koerungVeranstaltungen: 'id, updatedAt, datum, name',
    breeders: 'documentId, kennelName, name, email',
    wurfabnahmeDraft: 'id, recordId, updatedAt',
    localAuthUsers: 'id, updatedAt',
    localAuthSession: 'id',
})

export type { Dog, Breeder };
export { db };
